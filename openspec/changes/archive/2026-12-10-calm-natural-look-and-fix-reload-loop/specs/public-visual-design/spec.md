# Spec Delta

## REMOVED Requirements

### Requirement: Controls without boxes
**Reason**: Controls without a border or fill were hard to recognise.
**Migration**: Replaced by "Subtle control surfaces".

## ADDED Requirements

### Requirement: Subtle control surfaces
Buttons, selects, toggles, checkboxes and text fields SHALL each have a visible background, border or both, in a tone close to the page's. A selected or active control SHALL be marked by more than colour alone.

#### Scenario: Wall toolbar
- **WHEN** a Viewer opens the home page
- **THEN** search, filter, order and view controls are each recognisable as a control without hovering

#### Scenario: Active choice
- **WHEN** a filter option is selected
- **THEN** it is told apart from the others by a mark or weight as well as colour

### Requirement: Three prints across
The wall SHALL show at least three prints in a row at every width from 320 CSS pixels, and more where the wall is wide enough, without scrolling sideways.

#### Scenario: Small phone
- **WHEN** a Viewer opens the home page 320 pixels wide
- **THEN** three prints stand side by side in the first row

#### Scenario: Wide screen
- **WHEN** the wall and map are side by side on a 1440 pixel screen
- **THEN** the wall shows at least three prints across, each smaller than half its column

### Requirement: Controls behave the same everywhere
Public and Owner pages SHALL present the same kind of control with the same look and the same keyboard behaviour, and selects, checkboxes, toggle groups and dialogs SHALL be usable by keyboard and named for assistive technology.

#### Scenario: Order by keyboard
- **WHEN** a Viewer focuses the order control and picks an option with the keyboard
- **THEN** the wall is reordered and focus returns to the control

#### Scenario: Owner form
- **WHEN** the Owner changes a select and a radio choice while reviewing and saves
- **THEN** the chosen values are saved

## MODIFIED Requirements

### Requirement: Pale palette
Public and Owner pages SHALL use a pale, low-saturation palette of natural tones in both themes, on a soft brown ground, with no pure black or saturated fills. The three Category Origins and "none" SHALL remain distinguishable from each other on the wall and map, and cluster counts SHALL stay legible.

#### Scenario: Light theme ground
- **WHEN** the Viewer's device prefers light mode
- **THEN** pages are on a soft brown paper, darker than the prints on it

#### Scenario: Dark theme palette
- **WHEN** the Viewer's device prefers dark mode
- **THEN** pages use the dark variant of the same palette
