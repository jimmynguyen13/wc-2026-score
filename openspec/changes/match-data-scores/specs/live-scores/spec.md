## ADDED Requirements

### Requirement: Live score data refreshed during active matches
The system SHALL poll the external API every 60 seconds for any match with status `IN_PLAY` or `PAUSED` and persist updated scores and goal events to the database.

#### Scenario: Match enters live status
- **WHEN** a match's status changes from `TIMED` or `SCHEDULED` to `IN_PLAY`
- **THEN** the sync job SHALL switch to a 60-second polling interval for that match

#### Scenario: Match score updates
- **WHEN** a goal is scored during a live match
- **THEN** the system SHALL update the `home_score` and `away_score` on the `matches` row
- **AND** SHALL insert a row into `goals` with scorer name, minute, and team

#### Scenario: Match ends
- **WHEN** a match status changes to `FINISHED`
- **THEN** the system SHALL store the final score and set `status = FINISHED`
- **AND** the sync interval for that match SHALL revert to the default off-day schedule

### Requirement: Live score ticker on article pages
The system SHALL render a live score ticker component on article pages when at least one match is currently `IN_PLAY`. The ticker SHALL show the current score and match minute, and SHALL update client-side every 60 seconds by polling `/api/live-scores`.

#### Scenario: Ticker visible during live match
- **WHEN** a reader views any article page while a match is in play
- **THEN** the ticker SHALL be visible at the top of the page showing the live score

#### Scenario: Ticker hidden when no matches are live
- **WHEN** no matches have status `IN_PLAY` or `PAUSED`
- **THEN** the live score ticker SHALL NOT be rendered

#### Scenario: Ticker polling API endpoint
- **WHEN** the ticker component polls `/api/live-scores`
- **THEN** the endpoint SHALL return JSON with an array of in-play matches, each with home team, away team, home score, away score, and match minute

### Requirement: API endpoint for live scores
The system SHALL expose `GET /api/live-scores` returning all currently in-play or paused WC 2026 matches. The response SHALL be a JSON array. The endpoint SHALL respond in under 200ms by reading from the database, not the external API.

#### Scenario: Matches are live
- **WHEN** `GET /api/live-scores` is called while matches are in play
- **THEN** the response SHALL be HTTP 200 with a JSON array of live match objects

#### Scenario: No matches are live
- **WHEN** `GET /api/live-scores` is called with no active matches
- **THEN** the response SHALL be HTTP 200 with an empty JSON array `[]`
