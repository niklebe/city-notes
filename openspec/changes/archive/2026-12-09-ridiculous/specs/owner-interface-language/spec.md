# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Owner screens are available in Greek and English`
- TO: `### Requirement: Owner screens are available in every Site Language`

## MODIFIED Requirements

### Requirement: Owner screens are available in every Site Language
Every Owner screen (sign-in, Owner home, capture, review queue, City Note review and feedback moderation) SHALL present its interface text, page title, notices and errors in the language of its locale, which is one of the Site Languages.

#### Scenario: Capture in Greek
- **WHEN** the Owner of the `athens` deployment opens the capture screen in the Greek locale
- **THEN** its headings, buttons, hints, warnings and outbox states are in Greek

#### Scenario: A failed action in Greek
- **WHEN** a publish is refused on the review page in the Greek locale
- **THEN** the reason is shown in Greek

### Requirement: Owner addresses carry the locale
Owner screens SHALL have addresses under `/{code}/owner` for each Site Language. A request for an Owner address without a locale SHALL be redirected, keeping its path and query, to the remembered language choice, else the browser's language, else the default Site Language. Links, sign-in and completed actions SHALL stay in the current locale.

#### Scenario: Installed app opens in the remembered language
- **WHEN** an Owner who chose Greek opens the installed app
- **THEN** the capture screen appears at its Greek address

#### Scenario: Old bookmark
- **WHEN** a browser that prefers Greek, with no remembered choice, opens `/owner/review?filter=failed` on the `athens` deployment
- **THEN** it arrives at `/el/owner/review?filter=failed`

#### Scenario: Staying in the language
- **WHEN** the Owner signs in on the Greek sign-in page
- **THEN** the capture screen opens in Greek

#### Scenario: Signed out
- **WHEN** a request without an Owner session asks for `/el/owner/review`
- **THEN** it is sent to the Greek sign-in page

### Requirement: Owner screens show content in the locale
Category, Origin, Severity, Ridiculousness and Attribute names, review reasons and statuses, the Caption in the review queue, place names, the street address and dates SHALL be shown in the locale's language, with dates in the city's time zone and the street address in local script in the city's local language and in Latin script otherwise. Where a value does not exist in that language, it is shown as missing generated text is. The Caption and Joke of every Site Language SHALL remain editable in any locale.

#### Scenario: Address in English
- **WHEN** the Owner reviews a City Note on Τοσίτσα in the English locale
- **THEN** the address reads "Tositsa" with its number and postcode, and the places are in English

#### Scenario: Address in Greek
- **WHEN** the Owner reviews the same City Note in the Greek locale
- **THEN** the address reads "Τοσίτσα" and the places, labels and Category are in Greek

#### Scenario: Editing the other language
- **WHEN** the Owner is in one Site Language's locale
- **THEN** the Caption and Joke of every Site Language can be overridden
