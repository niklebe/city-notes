## MODIFIED Requirements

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

### Requirement: The map key
The map SHALL explain its markers with a short key: what a Pinned Photo, a numbered circle and a dot mean, and what any colour of the circles means or that colour carries no meaning. The key SHALL be opened by an icon button named "Key" (Υπόμνημα in Greek), with a tooltip, like the other icon-only controls. It SHALL be reachable on phones and SHALL NOT cover the markers or the attribution.

#### Scenario: Map on a phone
- **WHEN** a Viewer opens the map at 390 px
- **THEN** a key icon button is visible and opens a short explanation in the Site Language

#### Scenario: Key control is named
- **WHEN** a keyboard user tabs to the key control
- **THEN** a tooltip shows its name, and the control is announced as a button with that name
