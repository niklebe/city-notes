## ADDED Requirements

### Requirement: Dashboard labels stay whole
Statistic tiles SHALL show their labels without breaking inside a word, in every Site Language, at every width from 320 px.

#### Scenario: Greek tiles at 390 px
- **WHEN** the dashboard is shown in Greek at 390 px
- **THEN** no tile label is broken inside a word

### Requirement: One name for the feedback area
The Owner side SHALL use one name for the area where Suggestions are moderated, in the menu, the page heading, the dashboard link and the dashboard section.

#### Scenario: Names agree
- **WHEN** the Owner reads the menu, the page heading and the dashboard
- **THEN** all four use the same word

### Requirement: The review item is easy to read and use
The review item SHALL: set the place levels like the other values; leave space between the photo, the facts, the actions and the Overrides; use one row layout for every Attribute; show the generated Caption once, as the field's default or beside it; and name the analysis layers by their glossary terms without layer codes (L1, L2, L3).

#### Scenario: Review item on a phone
- **WHEN** the Owner opens a City Note in the review queue at 390 px
- **THEN** the facts do not touch the photo, every Attribute row has the same layout, and no label contains "L1", "L2" or "L3"

### Requirement: Back to the queue is a control
The review item SHALL show its way back to the queue with the same boxed control as the public details' back control, at least 24 px tall.

#### Scenario: Tap target
- **WHEN** the Owner opens a review item at 390 px
- **THEN** the back control is at least 24 × 24 px

### Requirement: Missing photos have a placeholder
A City Note in the review queue whose original photo is missing SHALL show a plain "No photo" placeholder, never the browser's broken-image icon.

#### Scenario: Original missing
- **WHEN** a queue item's photo cannot be loaded
- **THEN** the thumbnail shows the placeholder text, not a broken-image icon
