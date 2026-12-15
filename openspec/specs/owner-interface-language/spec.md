# owner-interface-language Specification

## Purpose
Lets the Owner work in any Site Language: which language the Owner screens and the offline page appear in, how it is chosen and switched, and how their addresses relate to the locale.

## Requirements

### Requirement: Owner screens are available in every Site Language
Every Owner screen (sign-in, Owner home dashboard, capture, review queue, City Note review and feedback moderation) SHALL present its interface text, page title, notices and errors in the language of its locale, which is one of the Site Languages. On the dashboard this includes statistic labels, Status and roadmap status names, Category names, and the formatting of numbers and dates.

#### Scenario: Capture in Greek
- **WHEN** the Owner of the `athens` deployment opens the capture screen in the Greek locale
- **THEN** its headings, buttons, hints, warnings and outbox states are in Greek

#### Scenario: A failed action in Greek
- **WHEN** a publish is refused on the review page in the Greek locale
- **THEN** the reason is shown in Greek

#### Scenario: Dashboard in Greek
- **WHEN** the Owner opens the Owner home in the Greek locale
- **THEN** the statistic labels, link texts, Status names and Category names are in Greek and the dates follow the Greek locale

### Requirement: Owner addresses carry the locale
Owner screens SHALL have addresses under `/{code}/owner` for each Site Language. A request for an Owner address without a locale SHALL be redirected, keeping its path and query, to the remembered language choice, else the browser's language, else the default Site Language. Links, sign-in and completed actions SHALL stay in the current locale.

#### Scenario: Installed app opens in the remembered language
- **WHEN** a signed-in Owner who chose Greek opens the installed app
- **THEN** the Owner home appears at its Greek address

#### Scenario: Old bookmark
- **WHEN** a browser that prefers Greek, with no remembered choice, opens `/owner/review?filter=failed` on the `athens` deployment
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
Owner screens SHALL offer the language switch in the header's menu, as on public pages. It opens the same screen, with the same query, in the other language, and remembers the choice for public and Owner pages alike. It SHALL NOT discard an unsaved capture: while the capture screen holds a photo that has not been saved, the switch is unavailable.

#### Scenario: Choice is shared
- **WHEN** the Owner chooses Greek in the menu on the review queue and later opens the public home page without a locale
- **THEN** both are in Greek

#### Scenario: Photo not yet saved
- **WHEN** the Owner has chosen a photo and not saved it
- **THEN** the language entries of the menu cannot be used until the City Note is saved or the photo is discarded

### Requirement: Owner screens show content in the locale
Category, Origin, Severity, Ridiculousness and Attribute names, review reasons and statuses, the caption in the review queue, place names, the street address and dates SHALL be shown in the locale's language, with dates in the city's time zone and the street address in local script in the city's local language and in Latin script otherwise. Where a value does not exist in that language, it is shown as missing generated text is. The Caption of every Site Language SHALL remain editable in any locale.

#### Scenario: Address in English
- **WHEN** the Owner reviews a City Note on Τοσίτσα in the English locale
- **THEN** the address reads "Tositsa" with its number and postcode, and the places are in English

#### Scenario: Address in Greek
- **WHEN** the Owner reviews the same City Note in the Greek locale
- **THEN** the address reads "Τοσίτσα" and the places, labels and Category are in Greek

#### Scenario: Editing the other language
- **WHEN** the Owner is in one Site Language's locale
- **THEN** the Caption of every Site Language can be overridden

### Requirement: Offline page follows the language
The offline page SHALL appear in the locale of the address that was asked for; for an address without one, in the remembered choice, else the browser's language.

#### Scenario: Offline in Greek
- **WHEN** the device is offline and the Owner who chose Greek opens the installed app
- **THEN** the offline page is in Greek
