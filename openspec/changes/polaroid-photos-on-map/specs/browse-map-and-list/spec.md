# Spec Delta

## ADDED Requirements

### Requirement: Pinned Photos on the map
The map SHALL show some single (unclustered) City Notes as a Pinned Photo in place of their dot: the City Note's photo in a white instant-print frame, tilted, held by a pushpin in its Origin colour at its Location. Where not all fit, those first in the wall's default order get one. The rest keep their dots.

#### Scenario: A lone marker becomes a photo
- **WHEN** the map view holds one unclustered City Note with room around it
- **THEN** it is shown as a Pinned Photo whose pushpin sits at its Location

#### Scenario: The most ridiculous first
- **WHEN** a `legendary` and a `mild` City Note are so close that only one Pinned Photo fits
- **THEN** the `legendary` one gets it and the `mild` one stays a dot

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
Pinned Photos SHALL NOT overlap each other, cover a cluster's count, cover the map controls, logo or attribution, or reach outside the map. Together they SHALL cover at most about 15% of the map area and never number more than 12. Photo size SHALL scale with the width of the map.

#### Scenario: Dense view
- **WHEN** 40 unclustered City Notes are in view
- **THEN** at most 12 are Pinned Photos, none overlapping, and the others stay dots

#### Scenario: Phone and desktop
- **WHEN** the same view is opened on a narrow phone and on a wide screen
- **THEN** the Pinned Photos are smaller on the phone

#### Scenario: Attribution stays clear
- **WHEN** a City Note lies next to the attribution or a map control
- **THEN** no Pinned Photo covers it

### Requirement: Pinned Photo interaction
Selecting a Pinned Photo, by tap, click or keyboard, SHALL open the preview card of the City Note it shows. Selecting a cluster circle SHALL still zoom into the cluster. Each Pinned Photo SHALL have an accessible name in the interface language. Entrance and hover motion SHALL be absent when the Viewer prefers reduced motion.

#### Scenario: Tap a photo on a cluster
- **WHEN** a Viewer taps the Pinned Photo above a cluster
- **THEN** the preview card of the pictured City Note opens, with a link to its page

#### Scenario: Reduced motion
- **WHEN** the Viewer's device prefers reduced motion
- **THEN** Pinned Photos appear without animation

### Requirement: Pinned Photos keep the map smooth
The map SHALL load photos only for the Pinned Photos it shows, using the smallest photo variant, and SHALL choose them only after the map comes to rest, so panning and zooming stay smooth on a mid-range phone with at least 2,000 City Notes.

#### Scenario: Many City Notes
- **WHEN** 2,000 published City Notes exist and the map is opened
- **THEN** no more than 12 photos are requested for the first view and the map pans without errors
