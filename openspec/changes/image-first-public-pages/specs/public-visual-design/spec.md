# Spec Delta

## Purpose

Keeps the public pages photo-first and calm for non-technical Viewers, with text and metadata clearly secondary and always legible.

## ADDED Requirements

### Requirement: Photos lead every page that has them
On the wall and the City Note page, photos SHALL be the most prominent content. Titles, descriptions and metadata SHALL be smaller or lighter than would compete with the photo, and controls SHALL be compact.

#### Scenario: First screen of the wall on a phone
- **WHEN** a Viewer opens the home page on a 390×844 screen
- **THEN** the first photos start within the top quarter of the screen

#### Scenario: First screen of a City Note on a phone
- **WHEN** a Viewer opens a City Note on a 390×844 screen
- **THEN** the whole photo is visible without scrolling

### Requirement: Metadata ranks lowest
Field labels, Category, Origin, Severity, Ridiculousness, address, places, dates, result counts and credits SHALL be set no larger than body text, in a quieter colour than body text, without capitalised labels. Required attribution SHALL stay visible and legible.

#### Scenario: City Note facts
- **WHEN** a Viewer reads a City Note page
- **THEN** no fact or label is larger or heavier than the Joke

#### Scenario: Narrow screen
- **WHEN** a City Note page is shown at any width from 320 pixels up
- **THEN** no label or value overlaps another and the page does not scroll sideways

### Requirement: Calm colour palette
Public pages SHALL use a pale, low-saturation palette in both light and dark themes, with no pure black or saturated fills. The three Category Origins and "none" SHALL remain distinguishable from each other on the map.

#### Scenario: Dark theme
- **WHEN** the Viewer's device prefers dark mode
- **THEN** pages use the dark variant of the same palette

### Requirement: Legibility is kept
Text SHALL meet a contrast ratio of at least 4.5:1 against its background in both themes, and controls SHALL keep a visible focus indicator and a touch target of at least 44×44 CSS pixels.

#### Scenario: Muted metadata
- **WHEN** muted text is shown on the page background or a surface, in either theme
- **THEN** its contrast ratio is at least 4.5:1
