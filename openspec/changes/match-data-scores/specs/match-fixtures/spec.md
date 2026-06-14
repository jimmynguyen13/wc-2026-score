## ADDED Requirements

### Requirement: Fixtures list displays all WC 2026 matches
The system SHALL fetch and store all WC 2026 match fixtures from the external football data API. The `/fixtures` page SHALL display matches grouped by matchday/round, showing home team, away team, kick-off date/time (UTC), venue, and match status (Scheduled / Live / Finished).

#### Scenario: Fixtures page loads with data
- **WHEN** a user visits `/fixtures`
- **THEN** the system SHALL render a list of all WC 2026 matches grouped by matchday
- **AND** each match SHALL show home team name, away team name, kick-off datetime, and status

#### Scenario: Fixtures page filters by group stage
- **WHEN** a user selects a group (e.g., "Group A") on the fixtures page
- **THEN** the system SHALL display only matches belonging to that group

#### Scenario: Fixtures page shows today's matches prominently
- **WHEN** a user visits `/fixtures` on a day when matches are scheduled
- **THEN** today's matches SHALL appear at the top or in a highlighted section

#### Scenario: Fixtures data is stale
- **WHEN** the sync job has not run for more than 6 hours on a non-match day
- **THEN** the page SHALL display a "Last updated: <timestamp>" notice

### Requirement: Fixture data synced from external API
The system SHALL run a scheduled sync job that pulls fixture data from the football data API and persists it to the database. On non-match days the sync SHALL run at most every 6 hours. On match days the sync SHALL run at most every 15 minutes for unstarted matches.

#### Scenario: Sync job runs successfully
- **WHEN** the sync cron job executes
- **THEN** the system SHALL upsert all fixtures for the WC 2026 competition into the `matches` table
- **AND** SHALL update match status, score, and any changed fields

#### Scenario: Sync job fails due to API error
- **WHEN** the external API returns a non-2xx response
- **THEN** the sync job SHALL log the error and exit without modifying the database
- **AND** the previously stored fixture data SHALL remain available to readers
