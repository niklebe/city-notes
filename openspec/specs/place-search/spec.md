# place-search Specification

## Purpose
Lets the Owner find a point by name (a street, square or landmark in the city) on any pin map, so a Location can be given without scrolling the map or typing coordinates.

## Requirements

### Requirement: Place search on every pin map
Every map on which the Owner places or moves a Location's pin SHALL have a search box above it. Choosing a suggestion SHALL centre the map on that place and put the pin there, and the Owner SHALL still be able to tap the map or drag the pin afterwards.

#### Scenario: Street found
- **WHEN** the Owner of the `athens` deployment types "Ερμού" and chooses the first suggestion
- **THEN** the map centres on Ermou Street and the pin is placed there

#### Scenario: Adjusting after a search
- **WHEN** the Owner has chosen a suggestion and then drags the pin a few metres
- **THEN** the Location is where the pin was dropped

### Requirement: Suggestions stay inside the city's area
Suggestions SHALL come only from inside the City Entry's area, SHALL favour places near the current map view, and SHALL be few enough to read on a phone (at most 5).

#### Scenario: Same street name elsewhere
- **WHEN** the Owner of the `athens` deployment searches for a street name that also exists outside Attica
- **THEN** only the streets inside Attica are suggested, and the ones nearest the map view come first

### Requirement: Suggestions in the Site Language where possible
Each suggestion SHALL show the place's name with enough context to tell places apart, such as street, Neighbourhood or Municipality. Names SHALL be in the Site Language of the Owner page when the search service has them in that language, and otherwise in the city's local language.

#### Scenario: English Owner pages
- **WHEN** the Owner on `/en/owner/capture` searches for "Ermou"
- **THEN** suggestions are named in Latin script where the map data has an English or Latin name

#### Scenario: Greek Owner pages
- **WHEN** the Owner on `/el/owner/capture` searches for "Ερμού"
- **THEN** suggestions are named in Greek

### Requirement: A coordinate pair is never sent to the search service
When the search text is a latitude and longitude pair in decimal degrees, the pin SHALL move to that point without contacting the search service.

#### Scenario: Pasted coordinates
- **WHEN** the Owner pastes "37.9838, 23.7275" into the search box
- **THEN** the pin moves to that point and no search request is made

### Requirement: Search requests stay within fair use
The search service SHALL be asked only while the Owner types in the search box: not before 3 characters, not more than once per pause in typing, and not for an earlier query that a newer one has replaced. Viewers SHALL never cause a search request.

#### Scenario: Typing a street name
- **WHEN** the Owner types "Πατησίων" without pausing
- **THEN** one search request is made, after the typing stops

#### Scenario: Public pages
- **WHEN** a Viewer browses the wall, the map or a City Note's details
- **THEN** no request goes to the search service

### Requirement: The search service is configurable
The address of the search service SHALL be a setting with a public default, changeable without a code change. When it is empty, the search box SHALL NOT be shown, and pin maps SHALL work as before.

#### Scenario: Self-hosted service
- **WHEN** the setting names another compatible server and the web service is restarted
- **THEN** searches go to that server

#### Scenario: Search turned off
- **WHEN** the setting is empty
- **THEN** pin maps have no search box, and the Owner places the pin by map or coordinates

### Requirement: Saving never depends on the search
If the search service fails, answers slowly or the device is offline, the search box SHALL say that the search is unavailable. The pin map and coordinate entry SHALL keep working, and a draft or a Location change SHALL be saveable as without the search.

#### Scenario: Service down
- **WHEN** the search service answers with an error
- **THEN** the search box says the search is unavailable, and the Owner can still place the pin and save

#### Scenario: No match
- **WHEN** a search returns no suggestions
- **THEN** the search box says nothing was found

### Requirement: Search data is credited
The search box SHALL credit the search data's source (© OpenStreetMap contributors) wherever suggestions are shown.

#### Scenario: Suggestions shown
- **WHEN** suggestions are listed
- **THEN** an OpenStreetMap credit is visible with them
