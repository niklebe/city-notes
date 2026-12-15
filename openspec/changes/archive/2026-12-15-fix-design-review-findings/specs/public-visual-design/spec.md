## ADDED Requirements

### Requirement: The header fits the smallest phone
At 320 px wide the header SHALL take no more than two rows, with the language switch on the same row as another header item.

#### Scenario: Header at 320 px
- **WHEN** any page is shown at 320 px in English or Greek
- **THEN** the site name, the links and the language switch fit in two rows

### Requirement: Text cards have room
Cards that hold only text (not-found, offline, empty states, the suggestion form) SHALL have padding from the Utopia space scale of at least the step used inside the sign-in card, so text never sits within a few pixels of the card edge.

#### Scenario: Not-found card
- **WHEN** the not-found page is shown at 390 px
- **THEN** the heading and text are at least one space step away from the card edge

### Requirement: Footer links keep their own row
The footer SHALL show the attribution lines, then the Owner sign-in link on its own row aligned to the start, in every Site Language and at every width.

#### Scenario: Greek footer at 1440 px
- **WHEN** a page is shown in Greek at 1440 px
- **THEN** the sign-in link starts its own row at the left edge, as in English

### Requirement: Place lists read without stray punctuation
The place levels of a City Note SHALL be listed so that no separator ends a line or stands alone: either one level per line without separators, or separators only between levels that share a line.

#### Scenario: Four place levels at 390 px
- **WHEN** details with four place levels are shown at 390 px
- **THEN** no "·" appears at a line end or alone at the right edge

### Requirement: The address uses the width
On the detail page the address SHALL span the full facts row when the facts are in columns, so it does not wrap into a narrow column beside empty ones.

#### Scenario: Address at 1440 px
- **WHEN** the detail page is shown at 1440 px
- **THEN** the address sits on one row below the three facts and wraps only at the text column's edge

### Requirement: The mini-map is not a control
The mini-map on details SHALL NOT be exposed as an interactive control that contains controls: it has no interactive role or tab stop of its own, and its attribution links stay visible and reachable.

#### Scenario: Accessibility check
- **WHEN** an automated accessibility check (axe) runs on the detail page
- **THEN** it reports no `nested-interactive` violation
