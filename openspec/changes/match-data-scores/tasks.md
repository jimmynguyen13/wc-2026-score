## 1. Project & Environment Setup

- [x] 1.1 Initialize Next.js 14 project with TypeScript and App Router (`npx create-next-app@latest`)
- [x] 1.2 Add database dependency: install Drizzle ORM + `drizzle-kit` + `postgres` driver
- [x] 1.3 Create `.env.local` with `DATABASE_URL`, `FOOTBALL_DATA_API_KEY`, and `WC2026_COMPETITION_ID` placeholders
- [ ] 1.4 Register for a football-data.org API key and obtain the WC 2026 competition ID  ← manual step

## 2. Database Schema & Migrations

- [x] 2.1 Define Drizzle schema: `teams` table (id, name, short_name, crest_url)
- [x] 2.2 Define Drizzle schema: `matches` table (id, home_team_id, away_team_id, kick_off, stage, group_name, status, home_score, away_score, minute, venue, raw_json)
- [x] 2.3 Define Drizzle schema: `goals` table (id, match_id, team_id, scorer_name, minute, own_goal)
- [x] 2.4 Define Drizzle schema: `group_standings` table (group_name, team_id, mp, w, d, l, gf, ga, gd, pts)
- [x] 2.5 Run `drizzle-kit generate` and apply initial migration to the database

## 3. Data Sync Layer

- [x] 3.1 Create `lib/football-api.ts` — typed wrapper around the football-data.org REST API (fetch fixtures, fetch standings, fetch live matches)
- [x] 3.2 Create `lib/sync.ts` — `syncFixtures()` function that upserts matches and teams from API response
- [x] 3.3 Create `lib/sync.ts` — `syncStandings()` function that upserts group standings from API response
- [x] 3.4 Create `lib/sync.ts` — `syncLiveMatches()` function that polls in-play matches and upserts scores + goals
- [x] 3.5 Create `app/api/sync/route.ts` — POST handler that triggers a full sync cycle (protected by a `SYNC_SECRET` header)
- [x] 3.6 Configure Vercel Cron in `vercel.json`: every 15 min on match days, every 6 hours off days (use a single `/api/sync` endpoint; schedule logic inside)

## 4. Database Query Functions

- [x] 4.1 Create `lib/db/matches.ts` — `getFixtures()`: returns all matches ordered by kick-off, with team names
- [x] 4.2 Create `lib/db/matches.ts` — `getMatch(id)`: returns a single match with goals and team info (returns null if not found)
- [x] 4.3 Create `lib/db/matches.ts` — `getLiveMatches()`: returns matches with status IN_PLAY or PAUSED
- [x] 4.4 Create `lib/db/standings.ts` — `getGroupStandings()`: returns all groups with rows sorted by pts/gd/gf

## 5. API Endpoints

- [x] 5.1 Create `app/api/live-scores/route.ts` — GET handler returning live match JSON array from `getLiveMatches()` (target <200ms)

## 6. Fixtures Page

- [x] 6.1 Create `app/fixtures/page.tsx` — server component fetching `getFixtures()` with `revalidate: 900`
- [x] 6.2 Build `FixturesList` component: groups matches by matchday/round, links each row to `/matches/[id]`
- [x] 6.3 Add group filter UI to the fixtures page (client-side filter, no page reload needed)
- [x] 6.4 Highlight today's matches at the top of the fixtures list

## 7. Standings Page

- [x] 7.1 Create `app/standings/page.tsx` — server component fetching `getGroupStandings()` with `revalidate: 900`
- [x] 7.2 Build `StandingsTable` component: renders one table per group with MP/W/D/L/GF/GA/GD/Pts columns

## 8. Match Detail Page

- [x] 8.1 Create `app/matches/[id]/page.tsx` — server component calling `getMatch(id)` with `revalidate: 60` for live matches, `revalidate: 0` (static) for finished
- [x] 8.2 Render score header: home team, score (or kick-off time if scheduled), away team, match minute if live
- [x] 8.3 Render goal timeline: chronological list of goals with minute, scorer, and team
- [x] 8.4 Add 404 page response when `getMatch` returns null
- [x] 8.5 Add "Related News" section: query articles tagged with either team name and list them as links

## 9. Live Score Ticker Component

- [x] 9.1 Create `components/LiveTicker.tsx` — client component that fetches `/api/live-scores` every 60s using `setInterval`
- [x] 9.2 Render ticker only when the API response contains at least one live match
- [x] 9.3 Integrate `LiveTicker` into the article page layout (renders above article content)

## 10. Navigation & Polish

- [x] 10.1 Add "Fixtures" and "Standings" links to the site navigation
- [x] 10.2 Add "Last updated: <timestamp>" display to fixtures and standings pages
- [x] 10.3 Handle loading and error states on all data-fetching pages
- [x] 10.4 Verify all pages are mobile-responsive
