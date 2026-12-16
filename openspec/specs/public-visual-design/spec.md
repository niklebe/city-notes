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
City Note details SHALL show, in this order: a header line, then the photo, the caption and the other facts. The header line holds the way back or close control as an icon button, then a left-aligned title: the Category's icon in a round badge on its Origin tint, the Category, and below it the most local place known. The back or close control SHALL be visually separate from the title.

#### Scenario: Phone modal
- **WHEN** details open on a phone
- **THEN** the close control is in the header line, not over the photo, and the title is left-aligned beside it

### Requirement: Facts stay quiet and readable
In details, the caption SHALL be set as body text, not as a headline. Origin, Severity, Ridiculousness, address, places and date SHALL be smaller or lighter than the caption. The known places SHALL read as one line of links separated by "·", each still linking to its filtered wall. In rows that wrap, the space between lines SHALL be smaller than the space between items.

#### Scenario: Narrow screen
- **WHEN** details are shown at any width from 320 pixels up
- **THEN** no label or value overlaps another and the page does not scroll sideways

#### Scenario: Long Remark
- **WHEN** the caption is a 500-character Remark
- **THEN** it reads in full as body text below the photo

#### Scenario: Four place levels on a phone
- **WHEN** details with four place levels are shown at 320 pixels
- **THEN** the places are one run of underlined links separated by "·", wrapping as text, with no plates

### Requirement: Photos start high on phones
The header and wall controls SHALL be compact on phones.

#### Scenario: First screen
- **WHEN** a Viewer opens the home page on a 390×844 screen
- **THEN** the first photo starts within the top quarter of the screen

### Requirement: Every public page matches
The filter sheet, feedback board, offline and not-found pages SHALL use the same paper background, type hierarchy and controls as the wall. Cards on the offline and not-found pages SHALL be prints. The feedback board's Suggestions and its form SHALL lie on the page's ground, without a print's frame, fill or shadow, and stay apart from each other by spacing or a quiet divider.

#### Scenario: Feedback board
- **WHEN** a Viewer opens the feedback board
- **THEN** its Suggestions, form and empty state use the wall's ground, type and controls, and no Suggestion or form sits on a white card

#### Scenario: Dark theme
- **WHEN** the feedback board is shown in dark mode
- **THEN** the Suggestions and the form are on the dark ground and all their text meets the contrast ratio

### Requirement: Pale palette
Public and Owner pages SHALL use a pale, low-saturation palette of natural tones in both themes, on a soft brown ground, with no pure black or saturated fills. The name plate is the one exception, as "The name plate is a Greek street sign" describes. The three Category Origins and "none" SHALL remain distinguishable from each other on the wall, on the map and in their tags, and cluster counts SHALL stay legible. Tints for Origin and Ridiculousness tags SHALL be pale mixes on the page ground, with a dark variant in dark mode.

#### Scenario: Light theme ground
- **WHEN** the Viewer's device prefers light mode
- **THEN** pages are on a soft brown paper, darker than the prints on it

#### Scenario: Dark theme palette
- **WHEN** the Viewer's device prefers dark mode
- **THEN** pages use the dark variant of the same palette, including the tag tints

### Requirement: Subtle control surfaces
Buttons, selects, toggles, checkboxes and text fields SHALL each have a visible background, border or both, in a tone close to the page's. Icon buttons in the header and toolbars MAY have no surface of their own, provided their icon is the control's only content and is at least 18 px. A selected or active control SHALL be marked by more than colour alone.

#### Scenario: Wall toolbar
- **WHEN** a Viewer opens the home page
- **THEN** the search, filter and order icons are each recognisable as a control without hovering, and each shows its name on hover or focus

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
At 320 px wide the header SHALL be one row holding the name plate, the Wall and Map icons and the menu button.

#### Scenario: Header at 320 px
- **WHEN** any page is shown at 320 px in English or Greek
- **THEN** the plate, the icons and the menu button fit in one row

### Requirement: Text cards have room
Cards that hold only text (not-found, offline, empty states) SHALL have padding from the Utopia space scale of at least the step used inside the sign-in card, so text never sits within a few pixels of the card edge.

#### Scenario: Not-found card
- **WHEN** the not-found page is shown at 390 px
- **THEN** the heading and text are at least one space step away from the card edge

### Requirement: Footer links keep their own row
The footer SHALL show the attribution lines, then a row holding the privacy-and-contact link and the Owner sign-in link, aligned to the start, in every Site Language and at every width.

#### Scenario: Greek footer at 1440 px
- **WHEN** a page is shown in Greek at 1440 px
- **THEN** the privacy link and the sign-in link start their own row at the left edge, as in English

#### Scenario: Smallest phone
- **WHEN** a page is shown at 320 px in either Site Language
- **THEN** both links stay readable and tappable, wrapping onto a second row rather than overflowing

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
The site's name plate SHALL be the only sign element. It SHALL look the same in both themes and for every city, with lettering at a contrast ratio of at least 4.5:1 against the plate. Sign colours SHALL appear only on the plate and on the current-page mark.

#### Scenario: Both themes
- **WHEN** a page is shown in light and in dark mode
- **THEN** the plate is identical and its white lettering is at least 4.5:1

### Requirement: The name plate is a Greek street sign
The site name SHALL be drawn as a Greek street name plate:
- a deep blue plate, with a white inset line whose corners curve inwards;
- the name in capitals, in a condensed typeface that covers every Site Language's script;
- proportions of about 1.85:1, like the reference sign;
- tilted about 3° so that it rises to the right.

The letter interjected by the name's pun (A in PAROADY, Ο in ΠΑΡΟΔΙΑ) SHALL be bright red and slightly larger than the other letters. The plate's accessible name SHALL be the site name as written in the City Entry, not in capitals. The red letter is decoration and is exempt from the 4.5:1 rule, because the full name is readable without it.

#### Scenario: English header
- **WHEN** the English home page is shown
- **THEN** the plate reads PAROADY with a red, slightly larger A, and assistive technology hears "ParoAdy"

#### Scenario: Greek header
- **WHEN** the Greek home page is shown
- **THEN** the plate reads ΠΑΡΟΔΙΑ with a red, slightly larger Ο, in a face that has Greek glyphs

#### Scenario: Tilt stays inside the header
- **WHEN** any page is shown at 320 px
- **THEN** the tilted plate stays within the header row and covers no other control

### Requirement: Facts are tags with icons
In City Note details:
- Origin SHALL be a tag on its Origin tint, with an icon for each Origin.
- Severity SHALL be a tag with a gauge icon, the level and a three-step meter. Assistive technology hears the level and its step, such as "Severity: Hazard, 2 of 3".
- Ridiculousness SHALL be a tag with its own pale tint for each level and an icon.
- Each Attribute SHALL be a chip with its own icon.

Every Category and every Attribute in the Taxonomy SHALL have an icon. An unknown one SHALL show a fallback icon.

#### Scenario: Legendary hazard
- **WHEN** details show a City Note with Severity hazard and Ridiculousness legendary
- **THEN** the Severity tag shows two of three steps, and the Ridiculousness tag is in the legendary tint

#### Scenario: Colour is not the only mark
- **WHEN** the tags are seen without colour
- **THEN** each still names its value in text

### Requirement: Icon-only controls are named
Every control that shows only an icon SHALL have an accessible name in the page's language and show that name as a tooltip on hover and on keyboard focus. Its touch target SHALL be at least 44×44 CSS pixels.

#### Scenario: Keyboard focus
- **WHEN** a keyboard user tabs to the Filters icon
- **THEN** a tooltip "Filters" appears, and the control is announced as "Filters"

### Requirement: The red letter is centred
The name plate's red, slightly larger letter SHALL be centred vertically on the other capitals: it SHALL reach as far above their tops as below their baseline, in every Site Language.

#### Scenario: Red letter centred
- **WHEN** the Greek plate is shown
- **THEN** the red Ο extends equally above the tops and below the baseline of the white capitals beside it, within one CSS pixel

### Requirement: The plate's inset line is clean
The name plate's white inset line SHALL be one continuous line of even width. No stray line, seam, gap or halo SHALL show at its corners or along the plate's edge, at any zoom from 100% to 400% and at device pixel ratios 1, 2 and 3, in both themes.

#### Scenario: Clean corners when zoomed
- **WHEN** the plate is viewed at 400% zoom on a screen with device pixel ratio 2
- **THEN** each curved corner of the inset line joins its straight edges without a gap, and no thin white or blue line shows outside the inset line

### Requirement: Tags explain themselves
Every tag, chip, pill and badge that shows a value SHALL show a tooltip on hover that names the kind of value and the value in the page's language, such as "Origin: Neglect" or "Roadmap status: Planned". This SHALL hold for City Note details (fact tags, Attribute chips, the Category badge) and the feedback board's status tag. Assistive technology SHALL hear the same kind and value.

#### Scenario: Hovering a fact tag
- **WHEN** a Viewer hovers the Severity tag of a City Note with Severity hazard
- **THEN** a tooltip reads "Severity: Hazard, 2 of 3"

#### Scenario: Attribute chip
- **WHEN** a Viewer hovers the "Standing water" chip
- **THEN** a tooltip reads "Attribute: Standing water"

#### Scenario: Category badge
- **WHEN** a Viewer hovers the Category icon beside the details' title
- **THEN** a tooltip names the Category, such as "Category: Pothole"

#### Scenario: Tags stay out of the tab order
- **WHEN** a keyboard user tabs through City Note details
- **THEN** focus moves only through links and controls, and each tag's kind and value is still announced when read
