## ADDED Requirements

### Requirement: Match detail page shows full match information
The system SHALL expose a page at `/matches/[id]` for each WC 2026 match. The page SHALL display: fixture info (teams, venue, date/time, stage), current or final score, a chronological list of goal events (minute, scorer, team), and a section linking to related news articles tagged with either team.

#### Scenario: Match detail page for a finished match
- **WHEN** a user visits `/matches/[id]` for a completed match
- **THEN** the page SHALL show the final score, the full list of goals with scorers and minutes, and the match venue and date

#### Scenario: Match detail page for a live match
- **WHEN** a user visits `/matches/[id]` during an in-play match
- **THEN** the page SHALL show the current score and elapsed minute
- **AND** SHALL refresh score and goal events every 60 seconds client-side

#### Scenario: Match detail page for a scheduled match
- **WHEN** a user visits `/matches/[id]` before kick-off
- **THEN** the page SHALL show the kick-off date/time, venue, and teams
- **AND** SHALL NOT show a score section

#### Scenario: Related articles linked on match page
- **WHEN** the match detail page renders
- **THEN** the page SHALL display a section titled "Related News" listing articles tagged with either team's name
- **AND** each article link SHALL navigate to the article page

### Requirement: Match detail page linked from fixtures list
The system SHALL link each match on the `/fixtures` page to its corresponding `/matches/[id]` detail page.

#### Scenario: Fixture row is clickable
- **WHEN** a user clicks on a match row on the `/fixtures` page
- **THEN** the browser SHALL navigate to `/matches/[id]` for that match

### Requirement: Match data available via internal fetch function
The system SHALL expose a typed server-side function `getMatch(id: string)` that returns a match with its goals and team info. This function SHALL be used by the match detail page and SHALL read from the database.

#### Scenario: getMatch returns match with goals
- **WHEN** `getMatch(id)` is called with a valid match ID
- **THEN** the function SHALL return the match row joined with its goal events and team names

#### Scenario: getMatch returns null for unknown ID
- **WHEN** `getMatch(id)` is called with an ID that does not exist in the database
- **THEN** the function SHALL return `null` and the page SHALL render a 404 response
