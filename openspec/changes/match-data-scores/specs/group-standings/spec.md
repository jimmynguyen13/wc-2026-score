## ADDED Requirements

### Requirement: Group standings table displays current standings for all groups
The system SHALL display a standings table for each WC 2026 group on the `/standings` page. Each row SHALL show team name, matches played (MP), wins (W), draws (D), losses (L), goals for (GF), goals against (GA), goal difference (GD), and points (Pts). Rows SHALL be sorted by points descending, then GD, then GF.

#### Scenario: Standings page renders all groups
- **WHEN** a user visits `/standings`
- **THEN** the system SHALL render one standings table per group (A through F, or as defined by WC 2026 format)
- **AND** each table SHALL list all teams in that group with current MP/W/D/L/GF/GA/GD/Pts

#### Scenario: Standings sorted correctly
- **WHEN** two teams in a group have equal points
- **THEN** the team with the higher goal difference SHALL appear above the other

#### Scenario: Standings updated after a match finishes
- **WHEN** a match with status `FINISHED` is synced
- **THEN** the `group_standings` table SHALL reflect updated stats for both teams within one sync cycle

### Requirement: Group standings data synced from external API
The system SHALL sync group standings from the external API after each completed match. On non-match days, standings SHALL be refreshed with the same 6-hour cadence as fixtures.

#### Scenario: Sync updates standings after match
- **WHEN** the sync job runs and a match has transitioned to `FINISHED` since the last sync
- **THEN** standings for the affected group SHALL be recalculated and stored

#### Scenario: Standings data unavailable from API
- **WHEN** the external API does not return standings for a group
- **THEN** the system SHALL retain the last successfully synced standings and display them with a "Last updated" timestamp
