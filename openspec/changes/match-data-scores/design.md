## Context

Greenfield WC 2026 news site. No existing backend, no existing data models. The site's primary product is editorial news content; match data is additive — it drives repeat visits and provides live utility during the tournament (June–July 2026). Match data must come from an external football API since building our own data pipeline from broadcasters is out of scope.

Tech stack assumption (to be confirmed): **Next.js 14 (App Router), TypeScript, PostgreSQL** (via Supabase or Railway), deployed on Vercel.

## Goals / Non-Goals

**Goals:**
- Ingest match fixtures, live scores, and group standings from a football data API
- Persist data in a relational DB to avoid hammering the API on every page load
- Expose data through typed server-side fetching functions for Next.js pages
- Refresh live match data frequently (every 60s) and non-live data lazily (every 15min)
- Display fixtures list, standings table, and individual match pages

**Non-Goals:**
- Building our own score data pipeline or scraper
- Real-time WebSocket push to clients (polling from the browser or ISR is sufficient at this scale)
- Knockout bracket / tournament tree visualization (post-group phase, future change)
- Player profiles, team squad pages, statistics beyond match-level events

## Decisions

### 1. External API: football-data.org (free tier)

**Chosen**: [football-data.org](https://www.football-data.org/) — covers FIFA World Cup, provides fixtures, live scores, standings, and goal events. Free tier allows 10 req/min, sufficient for a polling sync job.

**Alternatives**:
- *API-Football (RapidAPI)*: richer data (lineups, player stats) but costs money for live data. Overkill for MVP.
- *OpenLigaDB*: European leagues only, no World Cup.

### 2. Data sync strategy: server-side cron polling, not client-side real-time

**Chosen**: A Next.js Route Handler (or Vercel Cron Job) polls the API on a schedule and writes to PostgreSQL. Pages read from the DB.

**Rationale**: Decouples API rate limits from user traffic. 10k concurrent readers all hitting a 10 req/min API would be impossible without a cache layer. The DB is the cache.

**Schedule**:
- Live window (match is `IN_PLAY` or `PAUSED`): poll every 60 seconds
- Day of match (not yet started): poll every 15 minutes
- Off-day: poll every 6 hours (just to catch postponements/changes)

**Alternative**: Stream API events via webhook — football-data.org doesn't support webhooks on the free plan.

### 3. Data model: normalized relational schema

Four core tables: `teams`, `matches`, `goals`, `groups` + `group_standings`.

Keeping it normalized (separate `goals` table) makes it easy to render match timelines and query "all goals in Group A". Denormalizing into a JSONB `events` column on `matches` would simplify writes but complicate queries.

### 4. Frontend data fetching: Next.js Server Components + ISR

Match pages use `fetch` with `next: { revalidate: 60 }` for live matches, `revalidate: 900` for completed or scheduled matches. This removes the need for client-side polling in most cases and keeps pages fast and cacheable.

For the live score ticker on article pages, a lightweight client component polls `/api/live-scores` every 60 seconds (only rendered when matches are in play).

## Risks / Trade-offs

- **API downtime / data gaps** → Mitigation: serve stale DB data with a "last updated" timestamp; never show empty states due to API failure.
- **football-data.org rate limit (10 req/min)** → Mitigation: sync job runs sequentially with 7s delay between requests; matches + standings fetched in one call where the API supports it.
- **WC 2026 competition ID unknown until API confirms** → Mitigation: store competition ID in `.env`; document where to find it in the football-data.org dashboard.
- **Schema changes mid-tournament** → Mitigation: API responses stored in a raw `raw_json` column alongside parsed fields, so we can re-parse without re-fetching if our schema needs updating.

## Migration Plan

1. Provision PostgreSQL instance; add `DATABASE_URL` to environment
2. Run DB migrations (Drizzle or Prisma) to create tables
3. Add `FOOTBALL_DATA_API_KEY` and `WC2026_COMPETITION_ID` to environment
4. Deploy sync cron job; verify fixtures and standings populate
5. Deploy frontend pages pointed at DB
6. Rollback: cron job is additive; disabling it leaves the site functional (stale data only)

## Open Questions

- Confirm tech stack (Next.js + PostgreSQL assumed — adjust if different)
- Which ORM/query builder: Drizzle ORM (lighter, type-safe) vs Prisma (more mature)?
- Vercel Cron vs external cron (e.g., trigger.dev) for the sync job?
- Do we want a `/api/sync` webhook endpoint triggerable from an admin UI, or purely scheduled?
