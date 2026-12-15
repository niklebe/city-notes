## MODIFIED Requirements

### Requirement: Header on every page
Every page, including the Owner screens, the offline page and the not-found page, SHALL show the same one-row header in the page's language:
- the site name plate, linking to the home page;
- a Wall icon button and a Map icon button;
- a menu button.

The entries, their order and their places SHALL be the same on every page, public and Owner. The offline page SHALL omit the language entries of the menu.

#### Scenario: Same header on an Owner screen
- **WHEN** the Owner moves from the public wall to the review queue
- **THEN** the header shows the same plate, icons and menu button in the same places

#### Scenario: Unknown address
- **WHEN** a Viewer opens `/en/no-such-page`
- **THEN** a not-found page appears with the header, and the response status is 404

#### Scenario: Offline
- **WHEN** the offline page is shown in Greek
- **THEN** it carries the header in Greek, and its menu has no language entries

### Requirement: Current page is marked
The entry for the current page SHALL be marked visibly by more than colour (a bar under or beside it) and for assistive technology. In the header this applies to the Wall and Map icons; in the menu it applies to the Owner entries. A page below an entry, such as one City Note in review, SHALL mark that entry. On wide screens, where the wall and the map are shown together, both icons SHALL be marked.

#### Scenario: Review detail
- **WHEN** the Owner reviews one City Note and opens the menu
- **THEN** Review is marked as current

#### Scenario: Map on a phone
- **WHEN** a Viewer shows the map on a phone
- **THEN** the Map icon is marked and the Wall icon is not

### Requirement: Sign out
Sign out SHALL be the last entry of the menu on Owner screens. It SHALL end the Owner's session and open the public home page in the current locale. If it fails, the Owner SHALL be told and stays on the screen.

#### Scenario: Signed out
- **WHEN** the Owner selects Sign out in the menu and then opens the review queue
- **THEN** they are sent to sign-in

#### Scenario: No connection
- **WHEN** the Owner selects Sign out while offline
- **THEN** a message says sign-out failed

### Requirement: An unsaved capture is not lost
While the capture screen holds a photo that has not been saved, every header and menu entry that would leave the screen, change the language or end the session SHALL be unavailable, with a hint saying why.

#### Scenario: Photo held
- **WHEN** the Owner has taken a photo and not saved it
- **THEN** the header icons and the menu entries cannot be used to leave, and the hint is shown

#### Scenario: Saved or discarded
- **WHEN** the Owner saves the City Note or discards the photo
- **THEN** the entries work again

### Requirement: Usable on phones
The header SHALL be one row at every width from 320 CSS pixels, without sideways scrolling or hidden entries. Every header and menu entry SHALL have a touch target of at least 44×44 CSS pixels. An icon-only entry SHALL have an accessible name and show it as a tooltip on hover or focus.

#### Scenario: Narrow Greek screen
- **WHEN** an Owner screen is shown in Greek at 320 pixels
- **THEN** the plate, the icons and the menu button are on one row and the page does not scroll sideways

#### Scenario: Screen reader
- **WHEN** a screen reader reaches the Map icon
- **THEN** it announces a link named "Map"

## ADDED Requirements

### Requirement: The menu holds what is not central
The menu button SHALL open a menu anchored to it, without dimming the page. While it is open, the button SHALL show a close icon. It SHALL close on Escape, on choosing an entry, or on selecting outside it, and focus SHALL return to the button. The menu SHALL hold, in this order:
- on Owner screens: Dashboard, New City Note, Review and Feedback, each with an icon;
- Suggest a feature;
- the language: a globe followed by the code of each Site Language, with the current one marked;
- on Owner screens: Sign out, last.

The Wall and Map entries SHALL NOT be repeated in the menu.

#### Scenario: Visitor opens the menu
- **WHEN** a Viewer opens the menu on the wall
- **THEN** it shows Suggest a feature and the language, and no Owner entries

#### Scenario: Owner opens the menu by keyboard
- **WHEN** the Owner focuses the menu button, presses Enter and then Escape
- **THEN** the menu opens with the Owner entries first, then closes, and focus is back on the button

#### Scenario: Switch language from the menu
- **WHEN** a Viewer on the English wall chooses ΕΛ in the menu
- **THEN** the same page opens in Greek

### Requirement: Public pages show the same menu to everyone
Public pages SHALL show the visitor menu to every visitor, signed in or not, and SHALL NOT depend on the session.

#### Scenario: Signed-in Owner on the wall
- **WHEN** the signed-in Owner opens the home page and the menu
- **THEN** no Owner entries are shown and the response stays edge-cacheable

## REMOVED Requirements

### Requirement: Owner row
**Reason**: The Owner entries move into the header's menu, so every page has the same single row.
**Migration**: Dashboard, New City Note, Review, Feedback and Sign out are entries of the menu on Owner screens (see "The menu holds what is not central"). The sign-in page shows the header, and its menu has no Owner entries.

### Requirement: Public pages carry no Owner row
**Reason**: There is no Owner row any more. Public pages show the same header to everyone by construction.
**Migration**: Replaced by "Public pages show the same menu to everyone". The Owner reaches Owner screens from an Owner screen's menu or from the footer's sign-in link.

### Requirement: The header is made of road signs
**Reason**: The Owner asked for a subtle header. The green direction signs give way to icon buttons, and the name plate's look is now set in public-visual-design ("The name plate is a Greek street sign").
**Migration**: Wall and Map are icon buttons in the header, and Suggest a feature is in the menu. The current-page mark is described in "Current page is marked".
