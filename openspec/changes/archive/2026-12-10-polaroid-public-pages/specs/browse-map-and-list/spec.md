# Spec Delta

## MODIFIED Requirements

### Requirement: Photo wall
The home page SHALL show published City Notes as a wall of instant prints. Each print shows the photo, uncovered, with the Joke on its lower margin, then the Category and the most local place known: the Neighbourhood, else the Quarter, else the Municipality. By default the wall is ordered by Ridiculousness, then by most recent Captured at. It SHALL load more prints as the Viewer scrolls.

#### Scenario: Legendary first
- **WHEN** a Viewer opens the home page
- **THEN** `legendary` City Notes appear before `notable` and `mild` ones

#### Scenario: Endless scroll
- **WHEN** a Viewer scrolls to the end of the loaded prints
- **THEN** the next page of City Notes loads without a full page reload

#### Scenario: No Neighbourhood
- **WHEN** a City Note has a Municipality but no Quarter or Neighbourhood
- **THEN** its print shows the Municipality

#### Scenario: Photo stays clear
- **WHEN** a print is shown
- **THEN** no text or shading lies over its photo

### Requirement: Pinned Photo interaction
Selecting a Pinned Photo, by tap, click or keyboard, SHALL open the details of the City Note it shows. Selecting a cluster circle SHALL still zoom into the cluster. Each Pinned Photo SHALL have an accessible name in the interface language. Entrance and hover motion SHALL be absent when the Viewer prefers reduced motion.

#### Scenario: Tap a photo on a cluster
- **WHEN** a Viewer taps the Pinned Photo above a cluster
- **THEN** the details of the pictured City Note open

#### Scenario: Reduced motion
- **WHEN** the Viewer's device prefers reduced motion
- **THEN** Pinned Photos appear without animation

## ADDED Requirements

### Requirement: Wall and map together
On wide screens the wall and the map SHALL appear side by side, each taking half the width. The map SHALL fill its half from below the header to the bottom of the screen and to the screen's edge, with no margin or rounded corners, and stay in place while the wall scrolls. On phones the Viewer SHALL be able to switch between wall and map. Selecting a marker SHALL open the City Note's details; the map SHALL NOT show a popup. Moving the map SHALL be able to limit the wall to the visible area.

#### Scenario: Half each
- **WHEN** a Viewer opens the home page on a wide screen
- **THEN** the map covers the right half of the screen below the header

#### Scenario: Marker selected
- **WHEN** a Viewer selects a marker
- **THEN** the details of that City Note open and no card appears on the map

#### Scenario: Search this area
- **WHEN** a Viewer pans the map and turns on "only this area"
- **THEN** the wall shows only City Notes inside the visible map area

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
- **WHEN** the panel is open, "only this area" is on and the map moves
- **THEN** the panel stays open, and the wall reflects the new area once it is closed

### Requirement: Details modal on phones
On phones, selecting a City Note on the home page SHALL open its details in a modal over the wall or map. Closing it, by its close control, Escape or the browser's Back, SHALL return to the same view with the same position.

#### Scenario: From the map
- **WHEN** a Viewer on a phone selects a marker and then closes the modal
- **THEN** the map is shown again at the same centre and zoom

#### Scenario: Back gesture
- **WHEN** the modal is open and the Viewer goes back
- **THEN** the modal closes and the Viewer stays on the home page

### Requirement: Details are addressable
While details are open in the panel or modal, the address SHALL be the City Note's own URL. Opening that URL directly, reloading it or opening it in a new tab SHALL show the full City Note page.

#### Scenario: Reload
- **WHEN** a Viewer reloads while the panel or modal is open
- **THEN** the full City Note page is shown

#### Scenario: New tab
- **WHEN** a Viewer opens a print in a new tab
- **THEN** that tab shows the full City Note page

### Requirement: Selected City Note on the map
While a City Note's details are open beside the map, the map SHALL mark its Location, also when it lies inside a cluster, and SHALL move to it only if it is out of view.

#### Scenario: Selected from the wall
- **WHEN** a Viewer selects a print of a City Note outside the visible map area
- **THEN** the map moves to it and marks it

## REMOVED Requirements

### Requirement: Map and wall are linked
**Reason**: Selecting a marker no longer shows a preview card on the map.
**Migration**: Replaced by "Wall and map together" and the details panel and modal requirements.
