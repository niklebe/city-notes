# Spec Delta

## MODIFIED Requirements

### Requirement: Links to Owner pages
The dashboard SHALL link to New City Note (capture), the review queue, feedback moderation, and the public wall and map, all in the current locale. The review link SHALL show the number of City Notes in `needs-review` or `failed`, and the feedback link SHALL show the pending Suggestion count, each badge hidden or shown as 0 consistently when nothing is waiting.

#### Scenario: Work is waiting
- **WHEN** 3 City Notes need review and 2 Suggestions are pending
- **THEN** the review link shows 3 and the feedback link shows 2

#### Scenario: Capture is prominent
- **WHEN** the signed-in Owner sees the dashboard on a phone
- **THEN** a large New City Note button is the first control below the header and Owner row

#### Scenario: Open the capture screen
- **WHEN** the Owner taps New City Note on the dashboard
- **THEN** the capture screen opens in the same locale
