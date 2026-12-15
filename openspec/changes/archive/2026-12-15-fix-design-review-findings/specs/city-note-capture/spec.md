## ADDED Requirements

### Requirement: A disabled Save says what is missing
While Save City Note is disabled, the screen SHALL say what is still needed (for example a photo) next to the button.

#### Scenario: No photo yet
- **WHEN** the Owner opens New City Note and has taken no photo
- **THEN** a line near the disabled button says a photo is needed

### Requirement: The Remark's helper text belongs to the Remark
The note that the Remark is shown publicly as the caption, and the character counter, SHALL sit directly under the Remark field, in small text, with even gaps between the screen's sections.

#### Scenario: Remark field at 390 px
- **WHEN** the capture screen is shown at 390 px
- **THEN** the helper text and counter are within one space step of the field
