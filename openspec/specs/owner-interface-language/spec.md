# owner-interface-language Specification

## Purpose
Lets the Owner work in any Site Language: which language the Owner screens and the offline page appear in, how it is chosen and switched, and how their addresses relate to the locale.

## Requirements

### Requirement: Owner screens are available in Greek and English
Every Owner screen (sign-in, Owner home, capture, review queue, City Note review and feedback moderation) SHALL present its interface text, page title, notices and errors in the language of its locale, Greek or English.

#### Scenario: Capture in Greek
- **WHEN** the Owner opens the capture screen in the Greek locale
- **THEN** its headings, buttons, hints, warnings and outbox states are in Greek

#### Scenario: A failed action in Greek
- **WHEN** a publish is refused on the review page in the Greek locale
- **THEN** the reason is shown in Greek

### Requirement: Owner addresses carry the locale
Owner screens SHALL have addresses under `/el/owner` and `/en/owner`. A request for an Owner address without a locale SHALL be redirected, keeping its path and query, to the remembered language choice, else the browser's language, else English. Links, sign-in and completed actions SHALL stay in the current locale.

#### Scenario: Installed app opens in the remembered language
- **WHEN** an Owner who chose Greek opens the installed app
- **THEN** the capture screen appears at its Greek address

#### Scenario: Old bookmark
- **WHEN** a browser that prefers Greek, with no remembered choice, opens `/owner/review?filter=failed`
- **THEN** it arrives at `/el/owner/review?filter=failed`

#### Scenario: Staying in the language
- **WHEN** the Owner signs in on the Greek sign-in page
- **THEN** the capture screen opens in Greek

#### Scenario: Signed out
- **WHEN** a request without an Owner session asks for `/el/owner/review`
- **THEN** it is sent to the Greek sign-in page

### Requirement: Owner pages stay private in every locale
Owner pages SHALL be marked private and never stored by Cloudflare or the service worker, at their addresses with and without a locale.

#### Scenario: Localised review queue is not cached
- **WHEN** the Owner loads `/el/owner/review`
- **THEN** the response is marked private, no-store

### Requirement: Language switch on Owner screens
Owner screens SHALL offer a visible language switch that opens the same screen, with the same query, in the other language and remembers the choice for public and Owner pages alike. It SHALL NOT discard an unsaved capture: while the capture screen holds a photo that has not been saved, the switch is unavailable.

#### Scenario: Choice is shared
- **WHEN** the Owner switches to Greek on the review queue and later opens the public home page without a locale
- **THEN** both are in Greek

#### Scenario: Photo not yet saved
- **WHEN** the Owner has chosen a photo and not saved it
- **THEN** the language cannot be switched until the City Note is saved or the photo is discarded

### Requirement: Owner screens show content in the locale
Category, Origin, Severity, Ridiculousness and Attribute names, review reasons and statuses, the Caption in the review queue, place names, the street address and dates SHALL be shown in the locale's language, with the street address in Greek script in Greek and in Latin script in English. Where a value exists only in the other language, that one is shown. The Greek and English Caption and Joke SHALL both remain editable in either locale.

#### Scenario: Address in English
- **WHEN** the Owner reviews a City Note on Τοσίτσα in the English locale
- **THEN** the address reads "Tositsa" with its number and postcode, and the places are in English

#### Scenario: Address in Greek
- **WHEN** the Owner reviews the same City Note in the Greek locale
- **THEN** the address reads "Τοσίτσα" and the places, labels and Category are in Greek

#### Scenario: Editing the other language
- **WHEN** the Owner is in the Greek locale
- **THEN** both the Greek and the English Caption and Joke can be overridden

### Requirement: Offline page follows the language
The offline page SHALL appear in the locale of the address that was asked for; for an address without one, in the remembered choice, else the browser's language.

#### Scenario: Offline in Greek
- **WHEN** the device is offline and the Owner who chose Greek opens the installed app
- **THEN** the offline page is in Greek
