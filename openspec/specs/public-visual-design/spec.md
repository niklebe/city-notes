# public-visual-design Specification

## Purpose

Gives the public pages one pale, uncluttered look, with photos as instant prints on the wall and map and edge to edge in details, in which photos lead, text stays legible and secondary information stays quiet.

## Requirements

### Requirement: Instant-print look
Photos on the wall and on the map SHALL appear as prints: an off-white frame with a deeper lower margin and a soft shadow, in both themes. Wall prints SHALL be tilted by at most 3 degrees, the same angle for a City Note on every visit, and straighten on hover or keyboard focus.

#### Scenario: Same angle after reload
- **WHEN** a Viewer reloads the home page
- **THEN** each print has the angle it had before

#### Scenario: Reduced motion
- **WHEN** the Viewer's device prefers reduced motion
- **THEN** prints change angle without animation

### Requirement: Photo fills the details width
City Note details, on the page, in the panel and in the modal, SHALL show the photo without a frame, across the full width of the details, with no filler bars. A photo taller than 4:5 (width to height) SHALL be cropped to 4:5 around its centre; any other photo SHALL be shown whole.

#### Scenario: In the panel
- **WHEN** the details panel is open on a wide screen
- **THEN** the photo reaches both sides of the panel

#### Scenario: Tall portrait photo
- **WHEN** the details of a City Note with a 3:4 photo are shown
- **THEN** the photo is as wide as the details and 4:5 in proportion

#### Scenario: Landscape photo
- **WHEN** the details of a City Note with a 4:3 photo are shown
- **THEN** the whole photo is shown, as wide as the details

### Requirement: Details read like a post
City Note details SHALL show, in this order: a header line with the way back or close control, the Category and the most local place known; the photo; the caption; then the other facts.

#### Scenario: Phone modal
- **WHEN** details open on a phone
- **THEN** the close control is in the header line, not over the photo

### Requirement: Facts stay quiet and readable
In details, the caption SHALL be set as body text, not as a headline. Origin, Severity, Ridiculousness, address, places and date SHALL be smaller or lighter than the caption, and the known places SHALL read as one line, each still linking to its filtered wall.

#### Scenario: Narrow screen
- **WHEN** details are shown at any width from 320 pixels up
- **THEN** no label or value overlaps another and the page does not scroll sideways

#### Scenario: Long Remark
- **WHEN** the caption is a 500-character Remark
- **THEN** it reads in full as body text below the photo

### Requirement: Photos start high on phones
The header and wall controls SHALL be compact on phones.

#### Scenario: First screen
- **WHEN** a Viewer opens the home page on a 390×844 screen
- **THEN** the first photo starts within the top quarter of the screen

### Requirement: Every public page matches
The filter sheet, feedback board, offline and not-found pages SHALL use the same paper background, type hierarchy and controls as the wall, and cards on them SHALL be prints.

#### Scenario: Feedback board
- **WHEN** a Viewer opens the feedback board
- **THEN** its Suggestions, form and empty state use the same look as the wall

### Requirement: Pale palette
Public and Owner pages SHALL use a pale, low-saturation palette of natural tones in both themes, on a soft brown ground, with no pure black or saturated fills. The three Category Origins and "none" SHALL remain distinguishable from each other on the wall and map, and cluster counts SHALL stay legible.

#### Scenario: Light theme ground
- **WHEN** the Viewer's device prefers light mode
- **THEN** pages are on a soft brown paper, darker than the prints on it

#### Scenario: Dark theme palette
- **WHEN** the Viewer's device prefers dark mode
- **THEN** pages use the dark variant of the same palette

### Requirement: Subtle control surfaces
Buttons, selects, toggles, checkboxes and text fields SHALL each have a visible background, border or both, in a tone close to the page's. A selected or active control SHALL be marked by more than colour alone.

#### Scenario: Wall toolbar
- **WHEN** a Viewer opens the home page
- **THEN** search, filter, order and view controls are each recognisable as a control without hovering

#### Scenario: Active choice
- **WHEN** a filter option is selected
- **THEN** it is told apart from the others by a mark or weight as well as colour

### Requirement: Legibility is kept
Text SHALL have a contrast ratio of at least 4.5:1 against its background in both themes, and controls SHALL have a visible focus indicator and a touch target of at least 44×44 CSS pixels.

#### Scenario: Dark theme
- **WHEN** the Viewer's device prefers dark mode
- **THEN** pages use dark paper surroundings, prints stay off-white and all text meets the contrast ratio

### Requirement: Three prints across
The wall SHALL show at least three prints in a row at every width from 320 CSS pixels, and more where the wall is wide enough, without scrolling sideways.

#### Scenario: Small phone
- **WHEN** a Viewer opens the home page 320 pixels wide
- **THEN** three prints stand side by side in the first row

#### Scenario: Wide screen
- **WHEN** the wall and map are side by side on a 1440 pixel screen
- **THEN** the wall shows at least three prints across, each smaller than half its column

### Requirement: Wall prints stay small
An ordinary wall print SHALL be about the size of a Pinned Photo on the map, and no wider than 170 CSS pixels at any width. A wider wall SHALL show more prints in a row, and the prints SHALL stretch to fill the row without leaving an empty column or scrolling sideways. A print spanning two columns MAY be twice as wide.

#### Scenario: Tablet
- **WHEN** a Viewer opens the home page 768 pixels wide
- **THEN** at least five prints stand side by side and no ordinary print is wider than 170 pixels

#### Scenario: Resizing
- **WHEN** the window is widened from 320 to 1920 pixels
- **THEN** the number of columns grows as the wall widens, and the row stays filled

### Requirement: Controls behave the same everywhere
Public and Owner pages SHALL present the same kind of control with the same look and the same keyboard behaviour, and selects, checkboxes, toggle groups and dialogs SHALL be usable by keyboard and named for assistive technology.

#### Scenario: Order by keyboard
- **WHEN** a Viewer focuses the order control and picks an option with the keyboard
- **THEN** the wall is reordered and focus returns to the control

#### Scenario: Owner form
- **WHEN** the Owner changes a select and a radio choice while reviewing and saves
- **THEN** the chosen values are saved

### Requirement: The header fits the smallest phone
At 320 px wide the header SHALL take no more than two rows, with the language switch on the same row as another header item.

#### Scenario: Header at 320 px
- **WHEN** any page is shown at 320 px in English or Greek
- **THEN** the site name, the links and the language switch fit in two rows

### Requirement: Text cards have room
Cards that hold only text (not-found, offline, empty states, the suggestion form) SHALL have padding from the Utopia space scale of at least the step used inside the sign-in card, so text never sits within a few pixels of the card edge.

#### Scenario: Not-found card
- **WHEN** the not-found page is shown at 390 px
- **THEN** the heading and text are at least one space step away from the card edge

### Requirement: Footer links keep their own row
The footer SHALL show the attribution lines, then the Owner sign-in link on its own row aligned to the start, in every Site Language and at every width.

#### Scenario: Greek footer at 1440 px
- **WHEN** a page is shown in Greek at 1440 px
- **THEN** the sign-in link starts its own row at the left edge, as in English

### Requirement: Place lists read without stray punctuation
The place levels of a City Note SHALL be listed so that no separator ends a line or stands alone: either one level per line without separators, or separators only between levels that share a line.

#### Scenario: Four place levels at 390 px
- **WHEN** details with four place levels are shown at 390 px
- **THEN** no "·" appears at a line end or alone at the right edge

### Requirement: The address uses the width
On the detail page the address SHALL span the full facts row when the facts are in columns, so it does not wrap into a narrow column beside empty ones.

#### Scenario: Address at 1440 px
- **WHEN** the detail page is shown at 1440 px
- **THEN** the address sits on one row below the three facts and wraps only at the text column's edge

### Requirement: The mini-map is not a control
The mini-map on details SHALL NOT be exposed as an interactive control that contains controls: it has no interactive role or tab stop of its own, and its attribution links stay visible and reachable.

#### Scenario: Accessibility check
- **WHEN** an automated accessibility check (axe) runs on the detail page
- **THEN** it reports no `nested-interactive` violation

### Requirement: One road-sign style
Sign elements SHALL look like Greek road signs: a muted blue or green plate with light lettering, and a light inner border on every sign that can be pressed (a heading sign has none), the same in both themes and for every city, with text at a contrast ratio of at least 4.5:1. Sign colours SHALL appear only on sign elements.

#### Scenario: Both themes
- **WHEN** a page is shown in light and in dark mode
- **THEN** each sign has the same plate and lettering, and its text is at least 4.5:1

### Requirement: Places are street name plates
In City Note details, each known place SHALL be a blue name plate that links to its filtered wall. The plates SHALL wrap within the width without separators, SHALL be quieter in size than the caption, and SHALL keep a 44×44 pixel touch target.

#### Scenario: Four place levels on a phone
- **WHEN** details with four place levels are shown at 320 pixels
- **THEN** four plates are shown, wrapping as needed, with no "·" and no sideways scrolling

### Requirement: Page headings are direction signs
Each visible page heading, including those of the not-found and offline pages, SHALL be a blue direction sign, whole at every width from 320 pixels. City Note details headers keep their post form.

#### Scenario: Long Greek heading
- **WHEN** the not-found page is shown in Greek at 320 pixels
- **THEN** the heading wraps inside its sign without breaking a word or scrolling sideways

#### Scenario: Screen reader
- **WHEN** a heading sign with an arrow is read by assistive technology
- **THEN** it is announced as a heading with its text only
