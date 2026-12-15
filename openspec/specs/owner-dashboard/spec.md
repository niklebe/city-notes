# owner-dashboard Specification

## Purpose

Gives the Owner a landing screen that summarises the state of the gallery and the feedback board and links to every Owner page, so the Owner sees what needs attention without opening each page.

## Requirements

### Requirement: Owner home is a dashboard
The Owner home at `/{code}/owner` SHALL show, for a signed-in Owner, a dashboard with City Note statistics, feedback board statistics and links to the Owner pages. It SHALL be usable on a phone-width screen. Requests without an Owner session SHALL still be redirected to sign-in as for every Owner page.

#### Scenario: Signed-in Owner opens the home
- **WHEN** the signed-in Owner opens `/en/owner`
- **THEN** the dashboard appears with the statistics and links

#### Scenario: No session
- **WHEN** a visitor without an Owner session opens `/en/owner`
- **THEN** they are redirected to sign-in and see no statistics

### Requirement: City Note statistics
The dashboard SHALL show the number of City Notes in total and per Status (`uploaded`, `analysing`, `published`, `needs-review`, `failed`), the number of hidden City Notes, the number captured in the last 7 days and the last 30 days, the number captured on each of the last 30 days, and the most frequent Categories among published, not hidden City Notes (using the effective Category, so an Override counts). Counts SHALL be live values read from the database, not cached.

#### Scenario: Counts match the data
- **WHEN** the database holds 5 published, 2 needs-review and 1 failed City Note, one of the published ones hidden
- **THEN** the dashboard shows 8 in total, those per-Status counts, and 1 hidden

#### Scenario: Recent captures
- **WHEN** three City Notes were captured today and one 20 days ago
- **THEN** the last-7-days count is 3, the last-30-days count is 4, and today's bar in the per-day series shows 3

#### Scenario: Empty gallery
- **WHEN** no City Note exists yet
- **THEN** every count shows 0, the per-day series is empty bars, and the Category list shows an empty-state message instead of an error

#### Scenario: Override counts as the Category
- **WHEN** a published City Note has an Override Category different from its generated one
- **THEN** the top-Categories list counts it under the Override Category

### Requirement: Feedback statistics
The dashboard SHALL show the number of Suggestions awaiting moderation (pending) and the number of approved Suggestions per roadmap status.

#### Scenario: Pending suggestions
- **WHEN** four Suggestions are pending and six are approved
- **THEN** the dashboard shows 4 awaiting moderation and the approved ones split by roadmap status

### Requirement: Links to Owner pages
The dashboard SHALL link to New City Note (capture), the review queue, feedback moderation, and the public wall and map, all in the current locale. The review link SHALL show the number of City Notes in `needs-review` or `failed`, and the feedback link SHALL show the pending Suggestion count, each badge hidden or shown as 0 consistently when nothing is waiting.

#### Scenario: Work is waiting
- **WHEN** 3 City Notes need review and 2 Suggestions are pending
- **THEN** the review link shows 3 and the feedback link shows 2

#### Scenario: Capture is prominent
- **WHEN** the signed-in Owner sees the dashboard on a phone
- **THEN** a large New City Note button is the first control below the header and Owner row

#### Scenario: Open the capture screen
- **WHEN** the Owner taps New City Note on the dashboard
- **THEN** the capture screen opens in the same locale

### Requirement: Public footer links to the Owner sign-in
Every public page SHALL carry an Owner sign-in link in its footer, in the page's language, that leads a signed-in Owner to the dashboard and anyone else to sign-in.

#### Scenario: Signed-out Owner in the installed app
- **WHEN** a visitor without a session follows the footer link on `/el`
- **THEN** the Greek sign-in page opens

### Requirement: Dashboard stays private
The dashboard and its statistics SHALL be served as private, non-cacheable and `noindex`, like every Owner page, and SHALL expose no data publicly.

#### Scenario: Cache headers
- **WHEN** the dashboard is requested
- **THEN** the response carries the private cache headers used for Owner pages

### Requirement: Dashboard labels stay whole
Statistic tiles SHALL show their labels without breaking inside a word, in every Site Language, at every width from 320 px.

#### Scenario: Greek tiles at 390 px
- **WHEN** the dashboard is shown in Greek at 390 px
- **THEN** no tile label is broken inside a word

### Requirement: One name for the feedback area
The Owner side SHALL use one name for the area where Suggestions are moderated, in the menu, the page heading, the dashboard link and the dashboard section.

#### Scenario: Names agree
- **WHEN** the Owner reads the menu, the page heading and the dashboard
- **THEN** all four use the same word

### Requirement: The review item is easy to read and use
The review item SHALL: set the place levels like the other values; leave space between the photo, the facts, the actions and the Overrides; use one row layout for every Attribute; show the generated Caption once, as the field's default or beside it; and name the analysis layers by their glossary terms without layer codes (L1, L2, L3).

#### Scenario: Review item on a phone
- **WHEN** the Owner opens a City Note in the review queue at 390 px
- **THEN** the facts do not touch the photo, every Attribute row has the same layout, and no label contains "L1", "L2" or "L3"

### Requirement: Back to the queue is a control
The review item SHALL show its way back to the queue with the same boxed control as the public details' back control, at least 24 px tall.

#### Scenario: Tap target
- **WHEN** the Owner opens a review item at 390 px
- **THEN** the back control is at least 24 × 24 px

### Requirement: Missing photos have a placeholder
A City Note in the review queue whose original photo is missing SHALL show a plain "No photo" placeholder, never the browser's broken-image icon.

#### Scenario: Original missing
- **WHEN** a queue item's photo cannot be loaded
- **THEN** the thumbnail shows the placeholder text, not a broken-image icon
