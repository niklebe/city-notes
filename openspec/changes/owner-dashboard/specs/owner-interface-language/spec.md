# Spec Delta

## MODIFIED Requirements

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
