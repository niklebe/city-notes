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
