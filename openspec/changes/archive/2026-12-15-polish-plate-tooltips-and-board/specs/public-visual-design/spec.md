## MODIFIED Requirements

### Requirement: Every public page matches
The filter sheet, feedback board, offline and not-found pages SHALL use the same paper background, type hierarchy and controls as the wall. Cards on the offline and not-found pages SHALL be prints. The feedback board's Suggestions and its form SHALL lie on the page's ground, without a print's frame, fill or shadow, and stay apart from each other by spacing or a quiet divider.

#### Scenario: Feedback board
- **WHEN** a Viewer opens the feedback board
- **THEN** its Suggestions, form and empty state use the wall's ground, type and controls, and no Suggestion or form sits on a white card

#### Scenario: Dark theme
- **WHEN** the feedback board is shown in dark mode
- **THEN** the Suggestions and the form are on the dark ground and all their text meets the contrast ratio

### Requirement: Text cards have room
Cards that hold only text (not-found, offline, empty states) SHALL have padding from the Utopia space scale of at least the step used inside the sign-in card, so text never sits within a few pixels of the card edge.

#### Scenario: Not-found card
- **WHEN** the not-found page is shown at 390 px
- **THEN** the heading and text are at least one space step away from the card edge

## ADDED Requirements

### Requirement: The red letter is centred
The name plate's red, slightly larger letter SHALL be centred vertically on the other capitals: it SHALL reach as far above their tops as below their baseline, in every Site Language.

#### Scenario: Red letter centred
- **WHEN** the Greek plate is shown
- **THEN** the red Ο extends equally above the tops and below the baseline of the white capitals beside it, within one CSS pixel

### Requirement: The plate's inset line is clean
The name plate's white inset line SHALL be one continuous line of even width. No stray line, seam, gap or halo SHALL show at its corners or along the plate's edge, at any zoom from 100% to 400% and at device pixel ratios 1, 2 and 3, in both themes.

#### Scenario: Clean corners when zoomed
- **WHEN** the plate is viewed at 400% zoom on a screen with device pixel ratio 2
- **THEN** each curved corner of the inset line joins its straight edges without a gap, and no thin white or blue line shows outside the inset line

### Requirement: Tags explain themselves
Every tag, chip, pill and badge that shows a value SHALL show a tooltip on hover that names the kind of value and the value in the page's language, such as "Origin: Neglect" or "Roadmap status: Planned". This SHALL hold for City Note details (fact tags, Attribute chips, the Category badge) and the feedback board's status tag. Assistive technology SHALL hear the same kind and value.

#### Scenario: Hovering a fact tag
- **WHEN** a Viewer hovers the Severity tag of a City Note with Severity hazard
- **THEN** a tooltip reads "Severity: Hazard, 2 of 3"

#### Scenario: Attribute chip
- **WHEN** a Viewer hovers the "Standing water" chip
- **THEN** a tooltip reads "Attribute: Standing water"

#### Scenario: Category badge
- **WHEN** a Viewer hovers the Category icon beside the details' title
- **THEN** a tooltip names the Category, such as "Category: Pothole"

#### Scenario: Tags stay out of the tab order
- **WHEN** a keyboard user tabs through City Note details
- **THEN** focus moves only through links and controls, and each tag's kind and value is still announced when read
