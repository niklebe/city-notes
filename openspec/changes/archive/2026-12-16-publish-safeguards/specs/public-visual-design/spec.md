# Spec Delta

## MODIFIED Requirements

### Requirement: Footer links keep their own row
The footer SHALL show the attribution lines, then a row holding the privacy-and-contact link and the Owner sign-in link, aligned to the start, in every Site Language and at every width.

#### Scenario: Greek footer at 1440 px
- **WHEN** a page is shown in Greek at 1440 px
- **THEN** the privacy link and the sign-in link start their own row at the left edge, as in English

#### Scenario: Smallest phone
- **WHEN** a page is shown at 320 px in either Site Language
- **THEN** both links stay readable and tappable, wrapping onto a second row rather than overflowing
