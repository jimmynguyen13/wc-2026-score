## Why

The WC 2026 news site needs authoritative match data to serve readers who come for live scores, fixtures, and standings alongside editorial content. Without structured match data, the site is a pure editorial tool that misses the high-traffic lookup use case that drives repeat visits during the tournament.

## What Changes

- Add a data layer for ingesting and storing match fixtures, live scores, and group standings from an external football data API
- Expose structured match data to frontend pages (fixtures list, live score ticker, standings tables, individual match pages)
- Schedule automated data refresh during live windows and lighter polling outside match times

## Capabilities

### New Capabilities

- `match-fixtures`: Full schedule of all WC 2026 matches — date, time (UTC + local), stage (group/knockout), teams, venue, status (scheduled/live/finished)
- `live-scores`: Near-real-time score updates during active matches, including goals, half-time, full-time events; polling-based refresh with configurable interval
- `group-standings`: Group stage tables showing MP/W/D/L/GF/GA/GD/Pts per team, updated after each match
- `match-detail`: Per-match page aggregating fixture info, live/final score, goal events with minute + scorer, and a link to related news articles

### Modified Capabilities

<!-- No existing specs to modify — greenfield project -->

## Impact

- **New external dependency**: Football data API (e.g., API-Football / football-data.org) requiring an API key
- **Backend**: New scheduled jobs / cron for data sync; new data models for Match, Team, Group, Goal
- **Frontend**: New pages — `/fixtures`, `/standings`, `/matches/[id]`; shared score ticker component usable across article pages
- **No breaking changes** — all additions to a currently empty codebase
