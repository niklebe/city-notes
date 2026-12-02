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
The home page SHALL show published City Notes as a photo mosaic. Each tile shows the photo, the Joke over the photo, the Category and the most local place known: the Neighbourhood, else the Quarter, else the Municipality. By default the wall is ordered by Ridiculousness, then by most recent Captured at. It SHALL load more tiles as the Viewer scrolls.

#### Scenario: Legendary first
- **WHEN** a Viewer opens the home page
- **THEN** `legendary` City Notes appear before `notable` and `mild` ones

#### Scenario: Endless scroll
- **WHEN** a Viewer scrolls to the end of the loaded tiles
- **THEN** the next page of City Notes loads without a full page reload

#### Scenario: No Neighbourhood
- **WHEN** a City Note has a Municipality but no Quarter or Neighbourhood
- **THEN** its tile shows the Municipality

### Requirement: Alternative orderings
The Viewer SHALL be able to order the wall by most recent or by Severity, in addition to the default.

#### Scenario: Newest first
- **WHEN** the Viewer picks "newest"
- **THEN** the wall is ordered by Captured at, latest first

### Requirement: City Note detail page
Each published City Note SHALL have a shareable page at a stable URL. It shows the large photo, Caption, Joke, Category and Origin, Severity, Ridiculousness, Attributes, Remark, Captured at, its street address, its Neighbourhood, Quarter, District and Municipality (those that are known), and a small map. Each place SHALL link to the wall filtered by it. It SHALL carry social preview metadata including the photo.

#### Scenario: Shared link preview
- **WHEN** a City Note's URL is pasted into a messaging app
- **THEN** the preview shows the photo and the Caption

#### Scenario: Browse from a place
- **WHEN** a Viewer selects the Quarter on a City Note's page
- **THEN** the wall shows the published City Notes of that Quarter

### Requirement: Interactive map
The site SHALL show published City Notes on a MapLibre map of Attica, opening on central Athens, using maptoolkit.org vector tiles, with the required attribution. Markers SHALL be styled by Category Origin. Nearby markers SHALL cluster at low zoom and separate as the Viewer zooms in.

#### Scenario: Clusters split on zoom
- **WHEN** a Viewer zooms into a cluster of 12 City Notes
- **THEN** the cluster breaks into smaller clusters and individual markers

#### Scenario: Attribution shown
- **WHEN** the map is displayed
- **THEN** the maptoolkit.org and OpenStreetMap attribution is visible

### Requirement: Map and wall are linked
On wide screens the wall and the map SHALL appear side by side. On phones the Viewer SHALL be able to switch between wall and map. Selecting a marker SHALL show a preview card linking to the City Note. Moving the map SHALL be able to limit the wall to the visible area.

#### Scenario: Marker preview
- **WHEN** a Viewer taps a marker
- **THEN** a card with the photo thumbnail, Caption and a link to the detail page appears

#### Scenario: Search this area
- **WHEN** a Viewer pans the map and turns on "only this area"
- **THEN** the wall shows only City Notes inside the visible map area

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
Viewers SHALL be able to search City Notes by free text across Captions, Jokes, Remarks, Category names, the names of all four place levels, and street addresses (street, house number, postcode), in Greek and in English. Search SHALL tolerate missing Greek accents and small typos, and it combines with the active filters.

#### Scenario: Accent-insensitive Greek search
- **WHEN** a Viewer searches "λακουβα" (without the accent)
- **THEN** City Notes whose text contains "λακούβα" are returned

#### Scenario: English search with filters
- **WHEN** a Viewer searches "scooter" with the Severity filter set to `hazard`
- **THEN** only hazard-level City Notes mentioning scooters are returned

#### Scenario: Street in Latin letters
- **WHEN** a Viewer searches "trikoupi"
- **THEN** City Notes on Σπύρου Τρικούπη are returned

#### Scenario: Street in Greek without accents
- **WHEN** a Viewer searches "τρικουπη"
- **THEN** City Notes on Σπύρου Τρικούπη are returned

### Requirement: Bilingual interface
The interface SHALL be available in Greek and English, defaulting from the browser language, with a visible switch. The Caption and Joke SHALL be shown in the active language.

#### Scenario: Switch to Greek
- **WHEN** a Viewer switches the language to Greek
- **THEN** interface labels, Captions and Jokes appear in Greek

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
