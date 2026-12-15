# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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

### Requirement: Pinned Photos keep the map smooth
The map SHALL load photos only for the Pinned Photos it shows, using the smallest photo variant, and SHALL choose them only after the map comes to rest, so panning and zooming stay smooth on a mid-range phone with at least 2,000 City Notes. While Pinned Photos are turned off, the map SHALL request no photos.

#### Scenario: Many City Notes
- **WHEN** 2,000 published City Notes exist and the map is opened
- **THEN** no more than 12 photos are requested for the first view and the map pans without errors

#### Scenario: Photos off
- **WHEN** a Viewer with Pinned Photos turned off pans and zooms the map
- **THEN** no photo is requested

### Requirement: The map key
The map SHALL explain its markers with a short key: what a Pinned Photo, a numbered circle and a dot mean, that Pinned Photos can be turned off with the toggle beside the key, and what any colour of the circles means or that colour carries no meaning. The key SHALL be opened by an icon button named "Key" (Υπόμνημα in Greek), with a tooltip, like the other icon-only controls. It SHALL be reachable on phones and SHALL NOT cover the markers or the attribution.

#### Scenario: Map on a phone
- **WHEN** a Viewer opens the map at 390 px
- **THEN** a key icon button is visible and opens a short explanation in the Site Language

#### Scenario: Key control is named
- **WHEN** a keyboard user tabs to the key control
- **THEN** a tooltip shows its name, and the control is announced as a button with that name
