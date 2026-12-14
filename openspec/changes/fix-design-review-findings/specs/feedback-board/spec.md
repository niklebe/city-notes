## ADDED Requirements

### Requirement: The form is reachable on phones
On phones, the Suggestion form SHALL be reachable without scrolling past the list of Suggestions: through a control at the top of the page, or by placing the form before the list.

#### Scenario: Long board on a phone
- **WHEN** a Viewer opens the board at 390 px and 20 Suggestions are approved
- **THEN** a control to write a Suggestion is visible without scrolling, and it brings the form into view

### Requirement: A Suggestion's status has one place
In the board, a Suggestion's roadmap status SHALL appear in the same place on every card, whatever the length of its title.

#### Scenario: Short and long titles
- **WHEN** one card has a short title and another a long one
- **THEN** both show the status under the title

### Requirement: Moderation survives long words
The moderation list SHALL NOT widen the page: a display name, title or text with a long unbroken word is broken to fit the column, and the Approve, Reject and Merge controls stay on screen.

#### Scenario: A 40-character name without spaces
- **WHEN** a pending Suggestion has a 40-character display name without spaces and the Owner opens the moderation list at 320 px
- **THEN** the page does not scroll sideways and every control is fully visible
