## MODIFIED Requirements

### Requirement: The form is reachable on phones
On phones, the board SHALL start with the Suggestions, without an introduction. A "Write a suggestion" button SHALL stay pinned to the bottom of the screen until the form is in view, and selecting it SHALL bring the form into view and focus its first field. On wide screens, where the form sits beside the list, no pinned button is shown. The page SHALL keep a heading for assistive technology.

#### Scenario: Long board on a phone
- **WHEN** a Viewer opens the board at 390 px and 20 Suggestions are approved
- **THEN** the "Write a suggestion" button is visible at the bottom without scrolling, and it brings the form into view

#### Scenario: Form in view
- **WHEN** the Viewer scrolls until the form is visible
- **THEN** the pinned button is hidden and covers nothing of the form
