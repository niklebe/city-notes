## ADDED Requirements

### Requirement: Wall prints stay small
An ordinary wall print SHALL be about the size of a Pinned Photo on the map, and no wider than 170 CSS pixels at any width. A wider wall SHALL show more prints in a row, and the prints SHALL stretch to fill the row without leaving an empty column or scrolling sideways. A print spanning two columns MAY be twice as wide.

#### Scenario: Tablet
- **WHEN** a Viewer opens the home page 768 pixels wide
- **THEN** at least five prints stand side by side and no ordinary print is wider than 170 pixels

#### Scenario: Resizing
- **WHEN** the window is widened from 320 to 1920 pixels
- **THEN** the number of columns grows as the wall widens, and the row stays filled
