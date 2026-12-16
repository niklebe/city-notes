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
The dashboard SHALL show the number of Suggestions awaiting moderation (pending) and the number of approved Suggestions per roadmap status. It SHALL also show the number of City Notes with open Reports, and how many of them are Hidden.

#### Scenario: Pending suggestions
- **WHEN** four Suggestions are pending and six are approved
- **THEN** the dashboard shows 4 awaiting moderation and the approved ones split by roadmap status

#### Scenario: Open Reports
- **WHEN** three City Notes have open Reports and two of them are Hidden
- **THEN** the dashboard shows 3 reported City Notes, 2 of them hidden

### Requirement: Links to Owner pages
The dashboard SHALL link to New City Note (capture), the review queue, feedback moderation, Reports, and the public wall and map, all in the current locale. The review link SHALL show the number of City Notes in `needs-review` or `failed`, the feedback link SHALL show the pending Suggestion count, and the Reports link SHALL show the number of City Notes with open Reports, each badge hidden or shown as 0 consistently when nothing is waiting.

#### Scenario: Work is waiting
- **WHEN** 3 City Notes need review, 2 Suggestions are pending and 1 City Note has open Reports
- **THEN** the review link shows 3, the feedback link shows 2 and the Reports link shows 1

#### Scenario: Capture is prominent
- **WHEN** the signed-in Owner sees the dashboard on a phone
- **THEN** a large New City Note button is the first control below the header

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
The review item SHALL:
- open with the same header line as City Note details: a back icon button, the Category's badge and name, and the most local place with the Status;
- set the place levels like the other values;
- leave space between the photo, the facts, the actions and the Overrides;
- show the first four facts (Status, reason, Captured at, Neighbourhood) and the rest behind a "See more" control;
- use one row layout for every Attribute, showing the first three and the rest behind a "See all" control that names how many there are;
- show the generated Caption once, as the field's default or beside it;
- name the analysis layers by their glossary terms, without layer codes (L1, L2, L3).

The place search SHALL have no visible label, but keep an accessible name. The location map SHALL offer a full-screen icon button.

#### Scenario: Review item on a phone
- **WHEN** the Owner opens a City Note in the review queue at 390 px
- **THEN** the facts do not touch the photo, every Attribute row has the same layout, and no label contains "L1", "L2" or "L3"

#### Scenario: See more
- **WHEN** the Owner selects "See more" under the facts
- **THEN** the remaining facts appear, and the control's expanded state is announced

### Requirement: Back to the queue is a control
The review item SHALL show its way back to the queue as the same icon button as the public details' back control, with a 44×44 px target and the accessible name of the queue.

#### Scenario: Tap target
- **WHEN** the Owner opens a review item at 390 px
- **THEN** the back control is at least 44 × 44 px and is announced as the review queue

### Requirement: Missing photos have a placeholder
A City Note in the review queue whose original photo is missing SHALL show a plain "No photo" placeholder, never the browser's broken-image icon.

#### Scenario: Original missing
- **WHEN** a queue item's photo cannot be loaded
- **THEN** the thumbnail shows the placeholder text, not a broken-image icon

### Requirement: Review filters are one row of segments
The review queue SHALL show its filters (needs review, failed, low confidence) as one row of equal segments. Each segment SHALL hold an icon, its count and its name. The current segment SHALL be marked by a border and weight as well as colour, and for assistive technology. The page heading SHALL be plain text.

#### Scenario: Greek at 320 px
- **WHEN** the review queue is shown in Greek at 320 px
- **THEN** the three segments fit in one row without sideways scrolling, and each shows its count

### Requirement: Owner tags explain themselves
On the Owner screens, every chip, pill and count badge that shows a value SHALL show a tooltip on hover that names the kind of value and the value in the Owner's language. This covers the review queue's status and hidden chips, the dashboard's count badges, and the tags the review item shares with City Note details. Assistive technology SHALL hear the same kind and value.

#### Scenario: Failed chip
- **WHEN** the Owner hovers the "failed" chip of a queue item in English
- **THEN** a tooltip names it as the City Note's status, failed

#### Scenario: Review count badge
- **WHEN** the Owner hovers the badge on the dashboard's review link while 4 City Notes wait
- **THEN** a tooltip says that 4 City Notes are waiting for review
