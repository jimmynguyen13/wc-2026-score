import { eq } from 'drizzle-orm';
import { db } from './db/client';
import { teams, matches, goals, groupStandings } from './db/schema';
import {
  fetchFixtures,
  fetchStandings,
  fetchLiveMatches,
  fetchMatch,
  type ApiMatch,
} from './football-api';

const COMPETITION_ID = process.env.WC2026_COMPETITION_ID ?? '2000';

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function hasTeams(m: ApiMatch): boolean {
  return m.homeTeam?.id != null && m.awayTeam?.id != null;
}

async function upsertTeams(apiMatches: ApiMatch[]) {
  const seen = new Map<number, { id: number; name: string; shortName: string; crestUrl: string | null }>();
  for (const m of apiMatches) {
    if (!hasTeams(m)) continue;
    for (const t of [m.homeTeam, m.awayTeam]) {
      if (t?.id != null && !seen.has(t.id)) {
        seen.set(t.id, {
          id: t.id,
          name: t.name ?? t.shortName ?? String(t.id),
          shortName: t.shortName ?? t.name ?? String(t.id),
          crestUrl: t.crest ?? null,
        });
      }
    }
  }
  if (seen.size === 0) return;
  await db
    .insert(teams)
    .values([...seen.values()])
    .onConflictDoUpdate({
      target: teams.id,
      set: { name: teams.name, shortName: teams.shortName, crestUrl: teams.crestUrl },
    });
}

export async function syncFixtures() {
  const apiMatches = await fetchFixtures(COMPETITION_ID);
  if (apiMatches.length === 0) return;

  // Only upsert matches where both teams are known (TBD knockout slots have null IDs)
  const knownMatches = apiMatches.filter(hasTeams);
  await upsertTeams(knownMatches);

  for (const m of knownMatches) {
    await db
      .insert(matches)
      .values({
        id: m.id,
        homeTeamId: m.homeTeam.id,
        awayTeamId: m.awayTeam.id,
        kickOff: new Date(m.utcDate),
        stage: m.stage,
        groupName: m.group ?? null,
        status: m.status,
        homeScore: m.score.fullTime.home,
        awayScore: m.score.fullTime.away,
        minute: m.minute ?? null,
        venue: m.venue ?? null,
        rawJson: m as unknown as Record<string, unknown>,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: matches.id,
        set: {
          status: m.status,
          homeScore: m.score.fullTime.home,
          awayScore: m.score.fullTime.away,
          minute: m.minute ?? null,
          rawJson: m as unknown as Record<string, unknown>,
          updatedAt: new Date(),
        },
      });
  }

  console.log(`[sync] fixtures: upserted ${knownMatches.length}/${apiMatches.length} matches (${apiMatches.length - knownMatches.length} TBD skipped)`);
}

export async function syncStandings() {
  const standings = await fetchStandings(COMPETITION_ID);
  if (standings.length === 0) return;

  for (const group of standings) {
    if (group.type !== 'TOTAL') continue;
    for (const row of group.table) {
      await db
        .insert(groupStandings)
        .values({
          groupName: group.group ?? group.stage,
          teamId: row.team.id,
          mp: row.playedGames,
          w: row.won,
          d: row.draw,
          l: row.lost,
          gf: row.goalsFor,
          ga: row.goalsAgainst,
          gd: row.goalDifference,
          pts: row.points,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [groupStandings.groupName, groupStandings.teamId],
          set: {
            mp: row.playedGames,
            w: row.won,
            d: row.draw,
            l: row.lost,
            gf: row.goalsFor,
            ga: row.goalsAgainst,
            gd: row.goalDifference,
            pts: row.points,
            updatedAt: new Date(),
          },
        });
    }
    await delay(500); // stay within rate limit
  }

  console.log(`[sync] standings: upserted ${standings.length} groups`);
}

export async function syncLiveMatches() {
  const liveMatches = await fetchLiveMatches(COMPETITION_ID);

  for (const m of liveMatches) {
    // Fetch full match detail to get goal events
    const detail = await fetchMatch(m.id);
    if (!detail) continue;

    await db
      .update(matches)
      .set({
        status: detail.status,
        homeScore: detail.score.fullTime.home ?? detail.score.halfTime.home,
        awayScore: detail.score.fullTime.away ?? detail.score.halfTime.away,
        minute: detail.minute ?? null,
        rawJson: detail as unknown as Record<string, unknown>,
        updatedAt: new Date(),
      })
      .where(eq(matches.id, detail.id));

    // Upsert goal events: delete all for this match then re-insert
    if (detail.goals && detail.goals.length > 0) {
      await db.delete(goals).where(eq(goals.matchId, detail.id));
      await db.insert(goals).values(
        detail.goals.map((g) => ({
          matchId: detail.id,
          teamId: g.team.id,
          scorerName: g.scorer?.name ?? null,
          minute: g.minute,
          ownGoal: g.type === 'OWN',
        }))
      );
    }

    await delay(6000); // ~10 req/min limit
  }

  if (liveMatches.length > 0) {
    console.log(`[sync] live: updated ${liveMatches.length} live matches`);
  }
}

export async function runFullSync() {
  await syncFixtures();
  await delay(7000);
  await syncStandings();
  await delay(7000);
  await syncLiveMatches();
}
