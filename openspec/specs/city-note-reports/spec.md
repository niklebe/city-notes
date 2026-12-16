# city-note-reports Specification

## Purpose

Lets any Viewer report a public City Note with a reason, takes a reported City Note off the site at once, and gives the Owner a place to restore it or keep it hidden.

## Requirements

### Requirement: Report a City Note
A Viewer SHALL be able to report any public City Note from its details (full page, panel and modal) without an account. A Report has one reason from `personal-data`, `wrong-information`, `offensive` and `other`, and a text of up to 500 characters in the Viewer's own words. The text SHALL be required for `other` and optional for the other reasons.

#### Scenario: Valid Report
- **WHEN** a Viewer picks `personal-data`, writes "A face is visible on the left" and passes the humanity check
- **THEN** the Report is stored as open with that reason and text, and the Viewer is told the City Note is hidden until the Owner looks at it

#### Scenario: Other without a text
- **WHEN** a Viewer picks `other` and leaves the text empty
- **THEN** the Report is refused, the form says a reason must be written, and nothing is stored

#### Scenario: City Note that is not public
- **WHEN** a Report is sent for a City Note that is Hidden, not `published`, or does not exist
- **THEN** it is refused as not found and nothing is stored

### Requirement: Reports pass a humanity check
Every Report SHALL pass a Cloudflare Turnstile check verified on the server before anything is stored or hidden.

#### Scenario: Bot Report
- **WHEN** a Report arrives with a missing, expired or failing Turnstile token
- **THEN** it is refused, nothing is stored, and the City Note stays public

### Requirement: Report rate limit
Reports SHALL be limited to 3 per client IP per hour. The client IP SHALL be stored only as a salted hash, and no other personal data SHALL be collected.

#### Scenario: Report flood
- **WHEN** one client sends a fourth Report within an hour
- **THEN** it is refused with a rate-limit message and the City Note stays public

### Requirement: One Report hides the City Note
An accepted Report SHALL make its City Note Hidden at once, unless a guard applies. The City Note SHALL leave every public view (Wall, map, details, search) within the same bound as an Owner hide.

#### Scenario: First Report
- **WHEN** a Viewer's Report on a published City Note is accepted
- **THEN** the City Note is Hidden and no longer appears on the Wall, on the map or at its details URL

### Requirement: Restored City Notes are not hidden again
Once the Owner has restored a City Note after a Report, later Reports on it SHALL be stored as open but SHALL NOT hide it.

#### Scenario: Report after a restore
- **WHEN** the Owner has restored a City Note and a Viewer reports it again
- **THEN** the Report appears in the Owner's Reports page and the City Note stays public

### Requirement: Daily cap on hiding by Report
At most 10 City Notes per day (in the city's time zone) SHALL be hidden by Reports, across the whole site. Past the cap, accepted Reports SHALL be stored as open without hiding.

#### Scenario: Eleventh City Note in a day
- **WHEN** 10 City Notes have been hidden by Reports today and an accepted Report arrives for an eleventh
- **THEN** the Report is stored as open and the eleventh City Note stays public

### Requirement: The Viewer is told the outcome
After an accepted Report, the Viewer SHALL see a confirmation in the page's language that says whether the City Note is now hidden or has been passed to the Owner. The form SHALL never say whether a City Note was restored before, or that the daily cap was reached.

#### Scenario: Report that does not hide
- **WHEN** a Report on a restored City Note is accepted
- **THEN** the Viewer is told the Report was passed to the Owner

### Requirement: Owner Reports page
The Owner SHALL see open Reports at `/{code}/owner/reports`, grouped by City Note, oldest first. Each group shows the City Note's photo, whether it is Hidden, a link to its review item, and every open Report's reason, text and time. The page SHALL be private, non-cacheable and `noindex` like every Owner page.

#### Scenario: Two Reports on one City Note
- **WHEN** a City Note has two open Reports
- **THEN** the Reports page shows it once, with both Reports under it

#### Scenario: No session
- **WHEN** a visitor without an Owner session opens `/en/owner/reports`
- **THEN** they are redirected to sign-in and see no Report

### Requirement: Owner decides on a reported City Note
For each reported City Note the Owner SHALL be able to choose Restore or Keep hidden. Restore SHALL unhide the City Note, close its open Reports as dismissed and mark it restored. Keep hidden SHALL close its open Reports as upheld and leave the City Note Hidden. Unhiding a City Note that has open Reports from its review item SHALL count as Restore.

#### Scenario: Restore
- **WHEN** the Owner restores a City Note hidden by a Report
- **THEN** it reappears in public views, its Reports leave the Reports page, and a later Report does not hide it

#### Scenario: Keep hidden
- **WHEN** the Owner keeps a reported City Note hidden
- **THEN** its Reports leave the Reports page and the City Note stays out of every public view

### Requirement: Report text is plain text
Report text SHALL be rendered to the Owner as plain text, never as HTML or Markdown, and links in it SHALL not be clickable. Reports SHALL never be shown publicly.

#### Scenario: Script in a Report
- **WHEN** a Report's text contains `<script>` tags
- **THEN** the Owner's Reports page shows them as literal text and never runs them

### Requirement: The review item names a Report
The Owner's review item for a City Note with open Reports SHALL say so, with a tag naming each open Report's reason and a link to the Reports page.

#### Scenario: Reported City Note's review item
- **WHEN** the Owner opens the review item of a City Note hidden by a `personal-data` Report
- **THEN** it shows a tag naming the Report and its reason, and links to the Reports page
