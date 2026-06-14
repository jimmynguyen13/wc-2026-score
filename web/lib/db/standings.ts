import { asc, desc, inArray } from 'drizzle-orm';
import { db } from './client';
import { groupStandings, teams } from './schema';

export type StandingRow = typeof groupStandings.$inferSelect & {
  team: typeof teams.$inferSelect;
};

export type GroupTable = {
  groupName: string;
  rows: StandingRow[];
};

export async function getGroupStandings(): Promise<GroupTable[]> {
  const rows = await db
    .select()
    .from(groupStandings)
    .orderBy(
      asc(groupStandings.groupName),
      desc(groupStandings.pts),
      desc(groupStandings.gd),
      desc(groupStandings.gf)
    );

  if (rows.length === 0) return [];

  const teamIds = [...new Set(rows.map((r) => r.teamId))];
  const teamsMap = new Map(
    (await db.select().from(teams).where(inArray(teams.id, teamIds))).map((t) => [t.id, t])
  );

  const groups = new Map<string, StandingRow[]>();
  for (const row of rows) {
    const team = teamsMap.get(row.teamId);
    if (!team) continue;
    const group = groups.get(row.groupName) ?? [];
    group.push({ ...row, team });
    groups.set(row.groupName, group);
  }

  return Array.from(groups.entries()).map(([groupName, rows]) => ({ groupName, rows }));
}
