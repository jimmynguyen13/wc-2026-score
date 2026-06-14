import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  primaryKey,
} from 'drizzle-orm/pg-core';

export const teams = pgTable('teams', {
  id: integer('id').primaryKey(),
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  crestUrl: text('crest_url'),
});

export const matches = pgTable('matches', {
  id: integer('id').primaryKey(),
  homeTeamId: integer('home_team_id').notNull().references(() => teams.id),
  awayTeamId: integer('away_team_id').notNull().references(() => teams.id),
  kickOff: timestamp('kick_off', { withTimezone: true }).notNull(),
  stage: text('stage').notNull(),
  groupName: text('group_name'),
  status: text('status').notNull().default('SCHEDULED'),
  homeScore: integer('home_score'),
  awayScore: integer('away_score'),
  minute: integer('minute'),
  venue: text('venue'),
  rawJson: jsonb('raw_json'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const goals = pgTable('goals', {
  id: serial('id').primaryKey(),
  matchId: integer('match_id').notNull().references(() => matches.id),
  teamId: integer('team_id').notNull().references(() => teams.id),
  scorerName: text('scorer_name'),
  minute: integer('minute').notNull(),
  ownGoal: boolean('own_goal').notNull().default(false),
});

export const groupStandings = pgTable(
  'group_standings',
  {
    groupName: text('group_name').notNull(),
    teamId: integer('team_id').notNull().references(() => teams.id),
    mp: integer('mp').notNull().default(0),
    w: integer('w').notNull().default(0),
    d: integer('d').notNull().default(0),
    l: integer('l').notNull().default(0),
    gf: integer('gf').notNull().default(0),
    ga: integer('ga').notNull().default(0),
    gd: integer('gd').notNull().default(0),
    pts: integer('pts').notNull().default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.groupName, table.teamId] })],
);

export type Team = typeof teams.$inferSelect;
export type Match = typeof matches.$inferSelect;
export type Goal = typeof goals.$inferSelect;
export type GroupStanding = typeof groupStandings.$inferSelect;
