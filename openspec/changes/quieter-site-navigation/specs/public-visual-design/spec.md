## MODIFIED Requirements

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

### Requirement: Details read like a post
City Note details SHALL show, in this order: a header line, then the photo, the caption and the other facts. The header line holds the way back or close control as an icon button, then a left-aligned title: the Category's icon in a round badge on its Origin tint, the Category, and below it the most local place known. The back or close control SHALL be visually separate from the title.

#### Scenario: Phone modal
- **WHEN** details open on a phone
- **THEN** the close control is in the header line, not over the photo, and the title is left-aligned beside it

### Requirement: The header fits the smallest phone
At 320 px wide the header SHALL be one row holding the name plate, the Wall and Map icons and the menu button.

#### Scenario: Header at 320 px
- **WHEN** any page is shown at 320 px in English or Greek
- **THEN** the plate, the icons and the menu button fit in one row

### Requirement: One road-sign style
The site's name plate SHALL be the only sign element. It SHALL look the same in both themes and for every city, with lettering at a contrast ratio of at least 4.5:1 against the plate. Sign colours SHALL appear only on the plate and on the current-page mark.

#### Scenario: Both themes
- **WHEN** a page is shown in light and in dark mode
- **THEN** the plate is identical and its white lettering is at least 4.5:1

## ADDED Requirements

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

## REMOVED Requirements

### Requirement: Places are street name plates
**Reason**: The Owner found four blue plates under the details cluttered.
**Migration**: Places are one line of links, as "Facts stay quiet and readable" describes.

### Requirement: Page headings are direction signs
**Reason**: The Owner asked for plain headings ("no need for this styling"). The name plate stays the only sign.
**Migration**: Page headings, including those of the not-found and offline pages, are plain text headings in the type scale.
