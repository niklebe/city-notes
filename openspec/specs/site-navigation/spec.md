# site-navigation Specification

## Purpose

Lets Viewers and the Owner move between pages through one header that looks and behaves the same everywhere.

## Requirements

### Requirement: Header on every page
Every page, including the Owner screens, the offline page and the not-found page, SHALL show the same top header: the site name linking to the home page, links to the wall and the feedback board, and the language switch, all in the page's language. The offline page SHALL omit the language switch.

#### Scenario: Same header on an Owner screen
- **WHEN** the Owner moves from the public wall to the review queue
- **THEN** the header shows the same entries in the same order and style

#### Scenario: Unknown address
- **WHEN** a Viewer opens `/en/no-such-page`
- **THEN** a not-found page appears with the header, and the response status is 404

#### Scenario: Offline
- **WHEN** the offline page is shown in Greek
- **THEN** it carries the header in Greek without a language switch

### Requirement: Owner row
Every Owner screen except sign-in SHALL show below the header links to the dashboard, New City Note, the review queue and feedback moderation, and a sign-out control, in the current locale.

#### Scenario: From review to capture
- **WHEN** the Owner on the Greek review queue selects New City Note
- **THEN** the Greek capture screen opens

#### Scenario: Sign-in page
- **WHEN** a visitor opens the sign-in page
- **THEN** the header is shown without the Owner row

### Requirement: Public pages carry no Owner row
Public pages SHALL show the same navigation to every visitor, signed in or not.

#### Scenario: Signed-in Owner on the wall
- **WHEN** the signed-in Owner opens the home page
- **THEN** no Owner row is shown and the response stays edge-cacheable

### Requirement: Current page is marked
The entry for the current page SHALL be marked visibly and for assistive technology. A page below an entry, such as one City Note in review, SHALL mark that entry.

#### Scenario: Review detail
- **WHEN** the Owner reviews one City Note
- **THEN** Review is marked as current

### Requirement: Sign out
Sign out SHALL end the Owner's session and open the public home page in the current locale. If it fails, the Owner SHALL be told and stays on the screen.

#### Scenario: Signed out
- **WHEN** the Owner selects Sign out and then opens the review queue
- **THEN** they are sent to sign-in

#### Scenario: No connection
- **WHEN** the Owner selects Sign out while offline
- **THEN** a message says sign-out failed

### Requirement: An unsaved capture is not lost
While the capture screen holds a photo that has not been saved, every header and Owner row control that would leave the screen or end the session SHALL be unavailable, with a hint saying why.

#### Scenario: Photo held
- **WHEN** the Owner has taken a photo and not saved it
- **THEN** the header and Owner row cannot be used to leave and the hint is shown

#### Scenario: Saved or discarded
- **WHEN** the Owner saves the City Note or discards the photo
- **THEN** the controls work again

### Requirement: Usable on phones
The header and Owner row SHALL fit any width from 320 CSS pixels without sideways scrolling or hidden entries, with touch targets of at least 44×44 CSS pixels.

#### Scenario: Narrow Greek screen
- **WHEN** an Owner screen is shown in Greek at 320 pixels
- **THEN** all entries are visible and the page does not scroll sideways

### Requirement: The offline page speaks to everyone
The offline page SHALL open with a sentence for any visitor (the page cannot be loaded; check the connection) and offer a "Try again" action. The sentence about saved captures waiting in the outbox SHALL come after it, as a separate note.

#### Scenario: A Viewer goes offline
- **WHEN** a Viewer who has never captured anything sees the offline page
- **THEN** the first sentence applies to them, and "Try again" reloads the page

### Requirement: The header is made of road signs
In the header, the site name SHALL be a blue street name plate and the links to the wall and the feedback board SHALL be green direction signs with a decorative arrow. The link of the current page SHALL be marked by more than colour (an inverted plate with an underline), and a link that is unavailable SHALL look faded. The language switch stays a plain control; on a phone it sits on the first row beside the name plate, the signs on the second.

#### Scenario: Current page
- **WHEN** a Viewer is on the feedback board
- **THEN** its sign carries a visible mark that the wall's sign does not

#### Scenario: Small phone
- **WHEN** any page is shown at 320 pixels in English or Greek
- **THEN** the signs are whole, the header takes at most two rows and nothing scrolls sideways
