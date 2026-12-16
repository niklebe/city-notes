# Spec Delta

## MODIFIED Requirements

### Requirement: Feedback statistics
The dashboard SHALL show the number of Suggestions awaiting moderation (pending) and the number of approved Suggestions per roadmap status. It SHALL also show the number of City Notes with open Reports, and how many of them are Hidden.

#### Scenario: Pending suggestions
- **WHEN** four Suggestions are pending and six are approved
- **THEN** the dashboard shows 4 awaiting moderation and the approved ones split by roadmap status

#### Scenario: Open Reports
- **WHEN** three City Notes have open Reports and two of them are Hidden
- **THEN** the dashboard shows 3 reported City Notes, 2 of them hidden

### Requirement: Links to Owner pages
The dashboard SHALL link to New City Note (capture), the review queue, feedback moderation, Reports, and the public wall and map, all in the current locale. The review link SHALL show the number of City Notes in `needs-review` or `failed`, the feedback link SHALL show the pending Suggestion count, and the Reports link SHALL show the number of City Notes with open Reports, each badge hidden or shown as 0 consistently when nothing is waiting.

#### Scenario: Work is waiting
- **WHEN** 3 City Notes need review, 2 Suggestions are pending and 1 City Note has open Reports
- **THEN** the review link shows 3, the feedback link shows 2 and the Reports link shows 1

#### Scenario: Capture is prominent
- **WHEN** the signed-in Owner sees the dashboard on a phone
- **THEN** a large New City Note button is the first control below the header

#### Scenario: Open the capture screen
- **WHEN** the Owner taps New City Note on the dashboard
- **THEN** the capture screen opens in the same locale
