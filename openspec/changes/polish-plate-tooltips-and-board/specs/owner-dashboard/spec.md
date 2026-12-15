## ADDED Requirements

### Requirement: Owner tags explain themselves
On the Owner screens, every chip, pill and count badge that shows a value SHALL show a tooltip on hover that names the kind of value and the value in the Owner's language. This covers the review queue's status and hidden chips, the dashboard's count badges, and the tags the review item shares with City Note details. Assistive technology SHALL hear the same kind and value.

#### Scenario: Failed chip
- **WHEN** the Owner hovers the "failed" chip of a queue item in English
- **THEN** a tooltip names it as the City Note's status, failed

#### Scenario: Review count badge
- **WHEN** the Owner hovers the badge on the dashboard's review link while 4 City Notes wait
- **THEN** a tooltip says that 4 City Notes are waiting for review
