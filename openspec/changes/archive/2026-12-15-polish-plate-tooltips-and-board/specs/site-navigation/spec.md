## MODIFIED Requirements

### Requirement: Header on every page
Every page, including the Owner screens, the offline page and the not-found page, SHALL show the same one-row header in the page's language:
- the site name plate, linking to the home page;
- a Wall icon button and a Map icon button, except on wide screens (see "Wide screens drop the Wall and Map icons");
- a menu button.

At a given width, the entries, their order and their places SHALL be the same on every page, public and Owner. The offline page SHALL omit the language entries of the menu.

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
The entry for the current page SHALL be marked visibly by more than colour (a bar under or beside it) and for assistive technology. In the header this applies to the Wall and Map icons where they are shown; in the menu it applies to the Owner entries. A page below an entry, such as one City Note in review, SHALL mark that entry.

#### Scenario: Review detail
- **WHEN** the Owner reviews one City Note and opens the menu
- **THEN** Review is marked as current

#### Scenario: Map on a phone
- **WHEN** a Viewer shows the map on a phone
- **THEN** the Map icon is marked and the Wall icon is not

## ADDED Requirements

### Requirement: Wide screens drop the Wall and Map icons
On wide screens, where the home page shows the wall and the map side by side, the header SHALL NOT show the Wall and Map icons, on any page. The plate SHALL be the way to the wall and the map there. On phones both icons SHALL stay.

#### Scenario: Wide screen
- **WHEN** a Viewer opens the home page at 1440 px
- **THEN** the header shows the plate and the menu button only, and the wall and the map are both on screen

#### Scenario: Back to the wall from a wide feedback board
- **WHEN** a Viewer on the feedback board at 1440 px selects the plate
- **THEN** the home page opens with the wall and the map side by side
