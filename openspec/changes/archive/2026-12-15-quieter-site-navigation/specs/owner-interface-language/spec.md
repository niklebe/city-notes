## MODIFIED Requirements

### Requirement: Language switch on Owner screens
Owner screens SHALL offer the language switch in the header's menu, as on public pages. It opens the same screen, with the same query, in the other language, and remembers the choice for public and Owner pages alike. It SHALL NOT discard an unsaved capture: while the capture screen holds a photo that has not been saved, the switch is unavailable.

#### Scenario: Choice is shared
- **WHEN** the Owner chooses Greek in the menu on the review queue and later opens the public home page without a locale
- **THEN** both are in Greek

#### Scenario: Photo not yet saved
- **WHEN** the Owner has chosen a photo and not saved it
- **THEN** the language entries of the menu cannot be used until the City Note is saved or the photo is discarded
