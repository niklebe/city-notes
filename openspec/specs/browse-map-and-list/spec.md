# browse-map-and-list Specification

## Purpose

Lets anonymous Viewers explore published City Notes as an engaging photo wall and an interactive map of the city, with shared filters, search and an interface in its Site Languages.

## Requirements

### Requirement: Public visibility rule
Public views SHALL show only City Notes whose Status is `published` and that are not Hidden. Every generated field SHALL be shown as its Override when one exists. Private data SHALL never be exposed publicly: originals, L2 observations, confidences, raw model output and device Location accuracy.

#### Scenario: Review items stay private
- **WHEN** a Viewer loads any public page
- **THEN** no City Note in `needs-review`, `failed` or Hidden appears, and no confidence value is present in the response

### Requirement: Photo wall
The home page SHALL show published City Notes as a wall of instant prints, each showing the photo only, with no caption, Category or place. By default the wall is ordered by Ridiculousness, then by most recent Captured at. It SHALL load more prints as the Viewer scrolls.

#### Scenario: Legendary first
- **WHEN** a Viewer opens the home page
- **THEN** `legendary` City Notes appear before `notable` and `mild` ones

#### Scenario: Endless scroll
- **WHEN** a Viewer scrolls to the end of the loaded prints
- **THEN** the next page of City Notes loads without a full page reload

#### Scenario: No Neighbourhood
- **WHEN** a City Note has a Municipality but no Quarter or Neighbourhood
- **THEN** the header line of its details shows the Municipality

#### Scenario: Photo stays clear
- **WHEN** a print is shown
- **THEN** no text or shading lies over its photo

#### Scenario: Photo only
- **WHEN** a print is shown
- **THEN** it holds the photo and no text, and its link is still named by the City Note's caption for assistive technology

### Requirement: Alternative orderings
The Viewer SHALL be able to order the wall by most recent or by Severity, in addition to the default.

#### Scenario: Newest first
- **WHEN** the Viewer picks "newest"
- **THEN** the wall is ordered by Captured at, latest first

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

### Requirement: Interactive map
The site SHALL show published City Notes on a MapLibre map of the configured city, opening on the City Entry's map view, using maptoolkit.org vector tiles, with the required attribution. Markers SHALL be styled by Category Origin. Nearby markers SHALL cluster at low zoom and separate as the Viewer zooms in.

#### Scenario: Clusters split on zoom
- **WHEN** a Viewer zooms into a cluster of 12 City Notes
- **THEN** the cluster breaks into smaller clusters and individual markers

#### Scenario: Attribution shown
- **WHEN** the map is displayed
- **THEN** the maptoolkit.org and OpenStreetMap attribution is visible

#### Scenario: Opening view
- **WHEN** a Viewer opens the map of the `athens` deployment with no area in the URL
- **THEN** it is centred on central Athens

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
On wide screens, selecting a City Note on the home page SHALL show its details in place of the wall, with the map staying beside it. While the details are shown, the wall's toolbar (the count, Search, Filters and Order) SHALL be hidden, so the details start right below the header. The details SHALL offer a way back that restores the wall with its toolbar, the same filters, loaded prints and scroll position, and so SHALL the browser's Back.

#### Scenario: From the wall
- **WHEN** a Viewer on a wide screen selects a print
- **THEN** the wall's column shows that City Note's details without the wall's toolbar, and the map stays visible

#### Scenario: Another City Note
- **WHEN** the panel is open and the Viewer selects a different marker, then goes back once
- **THEN** the second City Note's details were shown, and going back returns to the wall

#### Scenario: Filters while open
- **WHEN** the panel is open and the Viewer selects one of the City Note's place links
- **THEN** the panel closes and the wall is shown filtered by that place, with its toolbar

#### Scenario: Map moves while open
- **WHEN** the panel is open and the map moves
- **THEN** the panel stays open, and the wall is unchanged once it is closed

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

### Requirement: Light and dark basemap
The map SHALL follow the Viewer's light or dark theme, using the matching maptoolkit.org style.

#### Scenario: Dark mode
- **WHEN** the Viewer's device prefers dark mode
- **THEN** the map uses the dark basemap style

### Requirement: Filters
Viewers SHALL be able to filter by Category, Origin, Severity, Ridiculousness, Attributes, Captured-at date range and place. The same active filters SHALL apply to both the wall and the map. The active filters SHALL be encoded in the URL, so a filtered view can be shared.

#### Scenario: Shared filtered view
- **WHEN** a Viewer filters to `dangerous` City Notes in Exarchia and copies the URL
- **THEN** opening that URL shows the same filtered wall and map

#### Scenario: Filter applies to both views
- **WHEN** a Viewer selects Origin "Municipal-made"
- **THEN** both the wall and the map show only Municipal-made City Notes

### Requirement: Text search
Viewers SHALL be able to search City Notes by free text across Captions, Remarks, Category names, the names of every place level, and street addresses (street, house number, postcode) in local and Latin script, in every Site Language. Search SHALL tolerate missing accents and small typos, and it combines with the active filters.

#### Scenario: Accent-insensitive Greek search
- **WHEN** a Viewer of the `athens` deployment searches "λακουβα" (without the accent)
- **THEN** City Notes whose text contains "λακούβα" are returned

#### Scenario: English search with filters
- **WHEN** a Viewer of a city offering English searches "scooter" with the Severity filter set to `hazard`
- **THEN** only hazard-level City Notes mentioning scooters are returned

#### Scenario: Street in Latin letters
- **WHEN** a Viewer of the `athens` deployment searches "trikoupi"
- **THEN** City Notes on Σπύρου Τρικούπη are returned

#### Scenario: Street in Greek without accents
- **WHEN** a Viewer of the `athens` deployment searches "τρικουπη"
- **THEN** City Notes on Σπύρου Τρικούπη are returned

### Requirement: Site language interface
The interface SHALL be available in each Site Language of the City Entry, defaulting from the browser language, with a visible switch when there is more than one. The Caption SHALL be shown in the active language. Dates SHALL be formatted for the active language in the city's time zone.

#### Scenario: Switch to Greek
- **WHEN** a Viewer of the `athens` deployment switches the language to Greek
- **THEN** interface labels and generated Captions appear in Greek

### Requirement: Performance on phones
The photo wall's first screen SHALL load with responsive image variants. Map data SHALL be served as a compact cached feed of points with only the fields markers need. The map SHALL stay responsive on a mid-range phone with at least 2,000 City Notes.

#### Scenario: Many City Notes
- **WHEN** 2,000 published City Notes exist
- **THEN** the map renders them with clustering and pans smoothly on a mid-range phone

### Requirement: Place filters
Viewers SHALL be able to select places at any of the four levels (Municipality, District, Quarter, Neighbourhood), with each option grouped under its parent where it has one and only places with published City Notes offered. Several selected places, at the same or different levels, SHALL match City Notes in any of them, and combine with the other filters.

#### Scenario: Places add up
- **WHEN** a Viewer selects the Quarter Κολωνάκι and the Municipality Piraeus
- **THEN** City Notes from either place are shown

### Requirement: Pinned Photos on the map
The map SHALL draw every City Note in view as its marker (a dot, or part of a cluster circle) at all times, and SHALL show some single (unclustered) City Notes as a Pinned Photo above the markers: the City Note's photo in a white instant-print frame, tilted, held by a pushpin in its Origin colour at its Location. A City Note's dot SHALL stay visible under its own Pinned Photo's pushpin. Where not all fit, those first in the wall's default order get one.

#### Scenario: A lone marker becomes a photo
- **WHEN** the map view holds one unclustered City Note with room around it
- **THEN** it is shown as a Pinned Photo whose pushpin sits at its Location, and its dot is still drawn there

#### Scenario: The most ridiculous first
- **WHEN** a `legendary` and a `mild` City Note are so close that only one Pinned Photo fits
- **THEN** the `legendary` one gets it, and both keep their dots

#### Scenario: Photo cannot load
- **WHEN** a City Note's photo fails to load
- **THEN** its dot stays on the map and no empty frame is shown

### Requirement: Tilt looks hand-pinned and stays put
Each Pinned Photo SHALL be tilted by a varied angle, to either side, between 4 and 12 degrees. A City Note SHALL keep the same angle across pans, zooms, reloads and Viewers. A Pinned Photo that still fits after the map moves SHALL stay, rather than being swapped for another.

#### Scenario: Same angle after reload
- **WHEN** a Viewer reloads the map
- **THEN** each City Note's Pinned Photo has the angle it had before

#### Scenario: Small pan
- **WHEN** a Viewer pans slightly and a Pinned Photo remains in view with room around it
- **THEN** that Pinned Photo is still shown

### Requirement: Pinned Photos on clusters
When the map view has no unclustered City Note but has clusters, the map SHALL show Pinned Photos above at most 3 of the largest clusters, each showing the City Note of that cluster that comes first in the wall's default order. The cluster circle and its count SHALL stay readable.

#### Scenario: Only clusters in view
- **WHEN** the current map view contains clusters and no single markers
- **THEN** between one and three clusters that have room show a Pinned Photo above them

#### Scenario: Single markers in view
- **WHEN** the current map view contains at least one unclustered City Note
- **THEN** no cluster carries a Pinned Photo

### Requirement: The map stays uncrowded
Pinned Photos SHALL NOT overlap each other, cover a cluster's count, cover the map controls, logo or attribution, or reach outside the map. They MAY cover dots, preferring placements that cover fewer. Together they SHALL cover at most about 15% of the map area and never number more than 12. Photo size SHALL scale with the width of the map.

#### Scenario: Dense view
- **WHEN** 40 unclustered City Notes are in view
- **THEN** at most 12 are Pinned Photos, none overlapping, and all 40 dots are still drawn

#### Scenario: Phone and desktop
- **WHEN** the same view is opened on a narrow phone and on a wide screen
- **THEN** the Pinned Photos are smaller on the phone

#### Scenario: Attribution stays clear
- **WHEN** a City Note lies next to the attribution or a map control
- **THEN** no Pinned Photo covers it

### Requirement: Pinned Photo interaction
Selecting a Pinned Photo, by tap, click or keyboard, SHALL open the details of the City Note it shows. Selecting a cluster circle SHALL still zoom into the cluster. Each Pinned Photo SHALL have an accessible name in the interface language. Entrance and hover motion SHALL be absent when the Viewer prefers reduced motion.

#### Scenario: Tap a photo on a cluster
- **WHEN** a Viewer taps the Pinned Photo above a cluster
- **THEN** the details of the pictured City Note open

#### Scenario: Reduced motion
- **WHEN** the Viewer's device prefers reduced motion
- **THEN** Pinned Photos appear without animation

### Requirement: Pinned Photos keep the map smooth
The map SHALL load photos only for the Pinned Photos it shows, using the smallest photo variant, and SHALL choose them only after the map comes to rest, so panning and zooming stay smooth on a mid-range phone with at least 2,000 City Notes. While Pinned Photos are turned off, the map SHALL request no photos.

#### Scenario: Many City Notes
- **WHEN** 2,000 published City Notes exist and the map is opened
- **THEN** no more than 12 photos are requested for the first view and the map pans without errors

#### Scenario: Photos off
- **WHEN** a Viewer with Pinned Photos turned off pans and zooms the map
- **THEN** no photo is requested

### Requirement: Which caption is shown
A City Note's public caption SHALL be, in the active language: the Owner's Override of the Caption if there is one, else the Remark as the Owner wrote it, else the generated Caption. Only one of them SHALL be shown.

#### Scenario: Owner wrote a Remark
- **WHEN** a City Note has a Remark and no Override
- **THEN** every Site Language shows the Remark as its caption and the generated Caption is not shown

#### Scenario: No Remark
- **WHEN** a City Note has no Remark and no Override
- **THEN** the generated Caption in the active language is shown

#### Scenario: Override in one language
- **WHEN** a City Note with a Remark has an Override of the English Caption only
- **THEN** English shows the Override and Greek shows the Remark

### Requirement: The search field names itself fully
The search field's placeholder SHALL fit the field at every width in every Site Language, without a word cut off; a short placeholder or a field that takes its own row is acceptable.

#### Scenario: Placeholder at 390 and 1440 px
- **WHEN** the wall is shown at 390 or 1440 px in English or Greek
- **THEN** the placeholder is shown whole, not clipped mid-word

### Requirement: Empty wall states
When no City Note is published and no filter or search is set, the wall SHALL say there is nothing here yet. When filters or a search are set and nothing matches, it SHALL say so and offer a "Clear filters" action.

#### Scenario: Nothing published yet
- **WHEN** a Viewer opens the wall of a deployment with no published City Note
- **THEN** the message says nothing is here yet and does not mention filters

#### Scenario: Filters match nothing
- **WHEN** the Viewer's filters match no City Note
- **THEN** the message says no City Note matches, and "Clear filters" resets them

### Requirement: The map key
The map SHALL explain its markers with a short key: what a Pinned Photo, a numbered circle and a dot mean, that Pinned Photos can be turned off with the toggle beside the key, and what any colour of the circles means or that colour carries no meaning. The key SHALL be opened by an icon button named "Key" (Υπόμνημα in Greek), with a tooltip, like the other icon-only controls. It SHALL be reachable on phones and SHALL NOT cover the markers or the attribution.

#### Scenario: Map on a phone
- **WHEN** a Viewer opens the map at 390 px
- **THEN** a key icon button is visible and opens a short explanation in the Site Language

#### Scenario: Key control is named
- **WHEN** a keyboard user tabs to the key control
- **THEN** a tooltip shows its name, and the control is announced as a button with that name

### Requirement: Pinned Photos can be turned off
The map SHALL offer an icon-only toggle next to the Key button that shows or hides all Pinned Photos, named in the interface language, with a tooltip and its on or off state announced. Pinned Photos SHALL be on by default, and the Viewer's choice SHALL be remembered on that device across visits. Turning them off SHALL leave every marker as it was.

#### Scenario: Turn photos off
- **WHEN** a Viewer selects the toggle while Pinned Photos are shown
- **THEN** every Pinned Photo disappears, every dot and cluster stays, and the toggle is announced as off

#### Scenario: Choice remembered
- **WHEN** a Viewer who turned Pinned Photos off reloads the map on the same device
- **THEN** the map opens without Pinned Photos and the toggle is off

#### Scenario: Toggle on a phone
- **WHEN** a Viewer opens the map at 390 px
- **THEN** the toggle is visible beside the Key button, and no Pinned Photo covers either
