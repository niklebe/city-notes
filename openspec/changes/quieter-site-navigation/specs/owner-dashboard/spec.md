## MODIFIED Requirements

### Requirement: Links to Owner pages
The dashboard SHALL link to New City Note (capture), the review queue, feedback moderation, and the public wall and map, all in the current locale. The review link SHALL show the number of City Notes in `needs-review` or `failed`, and the feedback link SHALL show the pending Suggestion count, each badge hidden or shown as 0 consistently when nothing is waiting.

#### Scenario: Work is waiting
- **WHEN** 3 City Notes need review and 2 Suggestions are pending
- **THEN** the review link shows 3 and the feedback link shows 2

#### Scenario: Capture is prominent
- **WHEN** the signed-in Owner sees the dashboard on a phone
- **THEN** a large New City Note button is the first control below the header

#### Scenario: Open the capture screen
- **WHEN** the Owner taps New City Note on the dashboard
- **THEN** the capture screen opens in the same locale

### Requirement: The review item is easy to read and use
The review item SHALL:
- open with the same header line as City Note details: a back icon button, the Category's badge and name, and the most local place with the Status;
- set the place levels like the other values;
- leave space between the photo, the facts, the actions and the Overrides;
- show the first four facts (Status, reason, Captured at, Neighbourhood) and the rest behind a "See more" control;
- use one row layout for every Attribute, showing the first three and the rest behind a "See all" control that names how many there are;
- show the generated Caption once, as the field's default or beside it;
- name the analysis layers by their glossary terms, without layer codes (L1, L2, L3).

The place search SHALL have no visible label, but keep an accessible name. The location map SHALL offer a full-screen icon button.

#### Scenario: Review item on a phone
- **WHEN** the Owner opens a City Note in the review queue at 390 px
- **THEN** the facts do not touch the photo, every Attribute row has the same layout, and no label contains "L1", "L2" or "L3"

#### Scenario: See more
- **WHEN** the Owner selects "See more" under the facts
- **THEN** the remaining facts appear, and the control's expanded state is announced

### Requirement: Back to the queue is a control
The review item SHALL show its way back to the queue as the same icon button as the public details' back control, with a 44×44 px target and the accessible name of the queue.

#### Scenario: Tap target
- **WHEN** the Owner opens a review item at 390 px
- **THEN** the back control is at least 44 × 44 px and is announced as the review queue

## ADDED Requirements

### Requirement: Review filters are one row of segments
The review queue SHALL show its filters (needs review, failed, low confidence) as one row of equal segments. Each segment SHALL hold an icon, its count and its name. The current segment SHALL be marked by a border and weight as well as colour, and for assistive technology. The page heading SHALL be plain text.

#### Scenario: Greek at 320 px
- **WHEN** the review queue is shown in Greek at 320 px
- **THEN** the three segments fit in one row without sideways scrolling, and each shows its count
