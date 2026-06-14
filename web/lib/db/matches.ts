import { eq, inArray, asc } from 'drizzle-orm';
import { db } from './client';
import { matches, goals, teams } from './schema';

export type MatchWithTeams = typeof matches.$inferSelect & {
  homeTeam: typeof teams.$inferSelect;
  awayTeam: typeof teams.$inferSelect;
};

export type MatchWithDetails = MatchWithTeams & {
  goals: (typeof goals.$inferSelect & { team: typeof teams.$inferSelect })[];
};

export async function getFixtures(): Promise<MatchWithTeams[]> {
  const rows = await db
    .select()
    .from(matches)
    .leftJoin(teams, eq(matches.homeTeamId, teams.id))
    .orderBy(asc(matches.kickOff));

  // Re-join away teams separately
  const matchIds = rows.map((r) => r.matches.id);
  if (matchIds.length === 0) return [];

  const awayTeamsMap = new Map(
    (
      await db
        .select()
        .from(teams)
        .where(inArray(teams.id, rows.map((r) => r.matches.awayTeamId)))
    ).map((t) => [t.id, t])
  );

  return rows.map((r) => ({
    ...r.matches,
    homeTeam: r.teams!,
    awayTeam: awayTeamsMap.get(r.matches.awayTeamId)!,
  }));
}

export async function getMatch(id: number): Promise<MatchWithDetails | null> {
  const matchRows = await db
    .select()
    .from(matches)
    .where(eq(matches.id, id))
    .limit(1);

  if (matchRows.length === 0) return null;

  const match = matchRows[0];

  const [homeTeamRows, awayTeamRows, goalRows] = await Promise.all([
    db.select().from(teams).where(eq(teams.id, match.homeTeamId)).limit(1),
    db.select().from(teams).where(eq(teams.id, match.awayTeamId)).limit(1),
    db.select().from(goals).where(eq(goals.matchId, id)).orderBy(asc(goals.minute)),
  ]);

  if (!homeTeamRows[0] || !awayTeamRows[0]) return null;

  const goalTeamIds = [...new Set(goalRows.map((g) => g.teamId))];
  const goalTeamsMap = new Map(
    goalTeamIds.length > 0
      ? (await db.select().from(teams).where(inArray(teams.id, goalTeamIds))).map(
          (t) => [t.id, t]
        )
      : []
  );

  return {
    ...match,
    homeTeam: homeTeamRows[0],
    awayTeam: awayTeamRows[0],
    goals: goalRows.map((g) => ({ ...g, team: goalTeamsMap.get(g.teamId)! })),
  };
}

export async function getLiveMatches(): Promise<MatchWithTeams[]> {
  const rows = await db
    .select()
    .from(matches)
    .where(inArray(matches.status, ['IN_PLAY', 'PAUSED']))
    .orderBy(asc(matches.kickOff));

  if (rows.length === 0) return [];

  const teamIds = [...new Set(rows.flatMap((r) => [r.homeTeamId, r.awayTeamId]))];
  const teamsMap = new Map(
    (await db.select().from(teams).where(inArray(teams.id, teamIds))).map((t) => [t.id, t])
  );

  return rows.map((r) => ({
    ...r,
    homeTeam: teamsMap.get(r.homeTeamId)!,
    awayTeam: teamsMap.get(r.awayTeamId)!,
  }));
}
