## ADDED Requirements

### Requirement: The header is made of road signs
In the header, the site name SHALL be a blue street name plate and the links to the wall and the feedback board SHALL be green direction signs with a decorative arrow. The link of the current page SHALL be marked by more than colour (an inverted plate with an underline), and a link that is unavailable SHALL look faded. The language switch stays a plain control; on a phone it sits on the first row beside the name plate, the signs on the second.

#### Scenario: Current page
- **WHEN** a Viewer is on the feedback board
- **THEN** its sign carries a visible mark that the wall's sign does not

#### Scenario: Small phone
- **WHEN** any page is shown at 320 pixels in English or Greek
- **THEN** the signs are whole, the header takes at most two rows and nothing scrolls sideways
