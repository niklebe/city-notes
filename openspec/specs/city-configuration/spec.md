# city-configuration Specification

## Purpose

Lets one codebase serve any city: a committed configuration describes each city and its languages, and every deployment is tied to exactly one of those entries.

## Requirements

### Requirement: One configuration file describes the cities
The project SHALL hold one committed configuration file with a City Entry per city. Adding a city that uses already supported languages and the standard place data format SHALL need only a new entry and its data files, with no change to application code or database migrations.

#### Scenario: A second city
- **WHEN** a developer adds an entry for another city and selects it
- **THEN** the site shows that city's name, copy, map, languages and places, and nothing of Athens

### Requirement: A deployment serves one selected city
Each deployment SHALL serve exactly one City Entry, selected by a required `CITY` setting. No entry SHALL be assumed when the setting is missing.

#### Scenario: Unknown city
- **WHEN** a service starts or is built with a `CITY` that has no entry
- **THEN** it fails, naming the setting and listing the known entries

#### Scenario: Web build and runtime disagree
- **WHEN** a web app built for one city is started with another
- **THEN** it does not become healthy and says which two cities differ

### Requirement: Invalid configuration is refused
The selected City Entry SHALL be validated before anything uses it, including that every Site Language it lists has complete interface text, Category and Attribute names, and city text.

#### Scenario: Missing translation
- **WHEN** an entry lists a Site Language and gives no tagline in it
- **THEN** start-up fails naming the entry, the language and the missing value

### Requirement: Database belongs to one city
A database SHALL record the city it was first prepared for, and preparing it for a different city SHALL fail without changing data. A database with data from before this record existed SHALL adopt the selected city.

#### Scenario: City switched on a used database
- **WHEN** `CITY` is changed and the migrator runs against the same database
- **THEN** it fails naming both cities, and the City Notes are unchanged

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

### Requirement: Site Languages are configured
A City Entry SHALL list one or more Site Languages and one default among them. The public and Owner interface, their URLs and the language switch SHALL offer exactly those languages. The switch SHALL be absent when there is only one.

#### Scenario: Single-language city
- **WHEN** an entry lists only English
- **THEN** pages are served under `/en`, no language switch is shown and a path for another language is not found

#### Scenario: Three languages
- **WHEN** an entry lists three languages
- **THEN** the switch lets the Viewer pick any of the other two

#### Scenario: No matching browser language
- **WHEN** a Viewer's browser asks only for languages the city does not offer
- **THEN** the default Site Language is used

### Requirement: Missing generated text falls back
Where generated or overridden text is missing in the active Site Language, the public view SHALL show it in the default Site Language, or else in any language that has it.

#### Scenario: Language added later
- **WHEN** a city adds a Site Language and a Viewer opens an older City Note without a Remark in it
- **THEN** the Caption appears in the default Site Language until the City Note is analysed again

### Requirement: Places come from the City Entry
Municipalities, Districts, Quarters and Neighbourhoods, their names, their nesting and their credits SHALL come from the boundary data of the selected City Entry. Boundaries are optional at every level.

#### Scenario: City without place boundaries
- **WHEN** an entry provides no boundary data
- **THEN** City Notes publish without places, no place filter or boundary credit is shown, a City Note is out-of-area when outside the entry's area, and street addresses are still looked up
