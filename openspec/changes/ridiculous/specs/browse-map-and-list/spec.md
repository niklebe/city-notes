# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Bilingual interface`
- TO: `### Requirement: Site language interface`

## MODIFIED Requirements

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

### Requirement: Text search
Viewers SHALL be able to search City Notes by free text across Captions, Jokes, Remarks, Category names and Neighbourhood names, in every Site Language. Search SHALL tolerate missing accents and small typos, and it combines with the active filters.

#### Scenario: Accent-insensitive Greek search
- **WHEN** a Viewer of the `athens` deployment searches "λακουβα" (without the accent)
- **THEN** City Notes whose text contains "λακούβα" are returned

#### Scenario: English search with filters
- **WHEN** a Viewer of a city offering English searches "scooter" with the Severity filter set to `hazard`
- **THEN** only hazard-level City Notes mentioning scooters are returned

### Requirement: Site language interface
The interface SHALL be available in each Site Language of the City Entry, defaulting from the browser language, with a visible switch when there is more than one. The Caption and Joke SHALL be shown in the active language. Dates SHALL be formatted for the active language in the city's time zone.

#### Scenario: Switch to Greek
- **WHEN** a Viewer of the `athens` deployment switches the language to Greek
- **THEN** interface labels, Captions and Jokes appear in Greek
