## ADDED Requirements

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
