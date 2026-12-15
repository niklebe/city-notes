## MODIFIED Requirements

### Requirement: Site name and copy come from the City Entry
The site name, taglines, city name, installed app names, social preview text and data credits SHALL come from the selected City Entry. The site name SHALL be written per Site Language. The page title, the installed app and the plate's accessible name SHALL show it with the entry's capitalisation. The header's name plate SHALL show it in capitals, in the Site Language's script, with the letter the entry marks as interjected set apart. Where one name serves every language, as in the installed app, the default Site Language's SHALL be used. The shipped `athens` entry SHALL name the site "ΠαρΟδία" in Greek and "ParoAdy" in English, with the interjected letter Ο in Greek and A in English.

#### Scenario: Athens site
- **WHEN** a Viewer opens the English pages of a deployment of the `athens` entry
- **THEN** the page title reads "ParoAdy", and the header plate reads PAROADY with the A set apart

#### Scenario: Athens site in Greek
- **WHEN** a Viewer opens the Greek pages
- **THEN** the page title reads "ΠαρΟδία", and the header plate reads ΠΑΡΟΔΙΑ, without accents, with the Ο set apart

#### Scenario: Installed app
- **WHEN** the Owner installs the app of the `athens` entry
- **THEN** it is named "ParoAdy"

#### Scenario: A language without a name
- **WHEN** a City Entry has no site name for one of its Site Languages
- **THEN** the entry is refused with a message naming the missing language
