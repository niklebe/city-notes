# Spec Delta

## ADDED Requirements

### Requirement: Photo grid wall
The home page SHALL show published City Notes as a grid of square photo tiles with small gaps and no text over them at rest: three across on phones, more on wider screens, with `legendary` City Notes twice as wide and tall. By default the wall is ordered by Ridiculousness, then by most recent Captured at. It SHALL load more tiles as the Viewer scrolls.

#### Scenario: Legendary first
- **WHEN** a Viewer opens the home page
- **THEN** `legendary` City Notes appear before `notable` and `mild` ones

#### Scenario: Endless scroll
- **WHEN** a Viewer scrolls to the end of the loaded tiles
- **THEN** the next page of City Notes loads without a full page reload

#### Scenario: Phone grid
- **WHEN** a Viewer opens the home page on a 390 pixel wide screen
- **THEN** ordinary tiles are three across and a `legendary` tile covers two columns and two rows

#### Scenario: Joke on pointer or keyboard
- **WHEN** a Viewer with a pointer hovers a tile, or moves keyboard focus to it
- **THEN** the Joke appears over that photo

#### Scenario: Screen reader
- **WHEN** a screen reader reaches a tile
- **THEN** it announces a link with the Caption and the Joke

#### Scenario: Touch screen
- **WHEN** a Viewer taps a tile on a touch screen
- **THEN** the City Note page opens at once, without an intermediate overlay

## REMOVED Requirements

### Requirement: Photo wall
**Reason**: Tiles no longer carry the Joke, Category or place, so the "No Neighbourhood" case does not exist on the wall.
**Migration**: Replaced by "Photo grid wall". The City Note page still shows every known place.

## MODIFIED Requirements

### Requirement: City Note detail page
Each published City Note SHALL have a shareable page at a stable URL, led by the large photo, then the Joke and Caption, then small rows with Category and Origin, Severity, Ridiculousness, Attributes, Remark, Captured at, street address and the known Neighbourhood, Quarter, District and Municipality, and a small map. Each place SHALL link to the wall filtered by it. It SHALL carry social preview metadata including the photo.

#### Scenario: Shared link preview
- **WHEN** a City Note's URL is pasted into a messaging app
- **THEN** the preview shows the photo and the Caption

#### Scenario: Browse from a place
- **WHEN** a Viewer selects the Quarter on a City Note's page
- **THEN** the wall shows the published City Notes of that Quarter

#### Scenario: Reading order
- **WHEN** a Viewer opens a City Note on a phone
- **THEN** the photo comes first, the Joke and Caption next, and the facts after them
