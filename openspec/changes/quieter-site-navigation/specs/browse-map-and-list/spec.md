## MODIFIED Requirements

### Requirement: Wall and map together
On wide screens the wall and the map SHALL appear side by side, each taking half the width. The map SHALL fill its half from below the header to the bottom of the screen and to the screen's edge, with no margin or rounded corners, and stay in place while the wall scrolls. On phones the Viewer SHALL switch between wall and map with the header's Wall and Map icons. Selecting a marker SHALL open the City Note's details; the map SHALL NOT show a popup. Moving the map SHALL NOT change which City Notes the wall shows.

#### Scenario: Half each
- **WHEN** a Viewer opens the home page on a wide screen
- **THEN** the map covers the right half of the screen below the header

#### Scenario: Marker selected
- **WHEN** a Viewer selects a marker
- **THEN** the details of that City Note open and no card appears on the map

#### Scenario: Map on a phone
- **WHEN** a Viewer on a phone selects the Map icon in the header
- **THEN** the map replaces the wall, with the same filters applied

#### Scenario: Search this area
- **WHEN** a Viewer on a wide screen pans and zooms the map
- **THEN** the wall still shows every City Note that matches the filters, and no "only this area" control is offered

#### Scenario: Old area link
- **WHEN** a Viewer opens a home page URL that carries a `bbox` parameter
- **THEN** the parameter is ignored and the wall shows every City Note that matches the other filters

### Requirement: Details panel on wide screens
On wide screens, selecting a City Note on the home page SHALL show its details in place of the wall, with the map staying beside it. The details SHALL offer a way back that restores the wall with the same filters, loaded prints and scroll position, and so SHALL the browser's Back.

#### Scenario: From the wall
- **WHEN** a Viewer on a wide screen selects a print
- **THEN** the wall's column shows that City Note's details and the map stays visible

#### Scenario: Another City Note
- **WHEN** the panel is open and the Viewer selects a different marker, then goes back once
- **THEN** the second City Note's details were shown, and going back returns to the wall

#### Scenario: Filters while open
- **WHEN** the Viewer changes a filter or search while the panel is open
- **THEN** the panel closes and the filtered wall is shown

#### Scenario: Map moves while open
- **WHEN** the panel is open and the map moves
- **THEN** the panel stays open, and the wall is unchanged once it is closed

### Requirement: City Note detail page
Each published City Note SHALL have a shareable page at a stable URL. The page shows:
- the large photo and its caption;
- Category and Origin, Severity, Ridiculousness and Attributes;
- Captured at;
- its street address, and the Neighbourhood, Quarter, District and Municipality that are known;
- a small map.

Each place SHALL link to the wall filtered by it. The address SHALL link to Google Maps at the City Note's Location, opening in a new tab, and SHALL say so to assistive technology. The small map SHALL offer two icon buttons:
- Open in Google Maps, with the same link as the address;
- Full screen, which opens the map over the page in a dialog that has a close button and closes on Escape.

The page SHALL carry social preview metadata including the photo.

#### Scenario: Shared link preview
- **WHEN** a City Note's URL is pasted into a messaging app
- **THEN** the preview shows the photo and the City Note's caption

#### Scenario: Browse from a place
- **WHEN** a Viewer selects the Quarter on a City Note's page
- **THEN** the wall shows the published City Notes of that Quarter

#### Scenario: Open in Google Maps
- **WHEN** a Viewer selects the address
- **THEN** Google Maps opens in a new tab at the City Note's Location, and the site sends nothing to Google before the click

#### Scenario: Full-screen map
- **WHEN** a Viewer selects the full-screen button on the small map, then presses Escape
- **THEN** the map fills the screen with the City Note's marker, then closes, and focus returns to the button
