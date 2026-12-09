# Spec Delta

## Purpose

Gives the public pages one instant-print look, in which photos lead, text stays legible and secondary information stays quiet.

## ADDED Requirements

### Requirement: Instant-print look
Photos on the wall, in City Note details and on the map SHALL appear as prints: an off-white frame with a deeper lower margin and a soft shadow, in both themes. Wall prints SHALL be tilted by at most 3 degrees, the same angle for a City Note on every visit, and straighten on hover or keyboard focus.

#### Scenario: Same angle after reload
- **WHEN** a Viewer reloads the home page
- **THEN** each print has the angle it had before

#### Scenario: Reduced motion
- **WHEN** the Viewer's device prefers reduced motion
- **THEN** prints change angle without animation

### Requirement: Whole photo in details
City Note details SHALL show the whole photo in a print that follows the photo's proportions, with no filler bars, and the Joke on its margin.

#### Scenario: Portrait photo
- **WHEN** the details of a City Note with a portrait photo are shown
- **THEN** the frame fits the photo and no grey bars appear beside it

### Requirement: Facts stay quiet and readable
In details, Category, Origin, Severity, Ridiculousness, address, places and date SHALL be smaller or lighter than the Joke, and the known places SHALL read as one line, each still linking to its filtered wall.

#### Scenario: Narrow screen
- **WHEN** details are shown at any width from 320 pixels up
- **THEN** no label or value overlaps another and the page does not scroll sideways

### Requirement: Photos start high on phones
The header and wall controls SHALL be compact on phones.

#### Scenario: First screen
- **WHEN** a Viewer opens the home page on a 390×844 screen
- **THEN** the first photo starts within the top quarter of the screen

### Requirement: Every public page matches
The filter sheet, feedback board, offline and not-found pages SHALL use the same paper background, frames, type hierarchy and controls as the wall.

#### Scenario: Feedback board
- **WHEN** a Viewer opens the feedback board
- **THEN** its Suggestions, form and empty state use the same look as the wall

### Requirement: Legibility is kept
Text SHALL have a contrast ratio of at least 4.5:1 against its background in both themes, and controls SHALL have a visible focus indicator and a touch target of at least 44×44 CSS pixels.

#### Scenario: Dark theme
- **WHEN** the Viewer's device prefers dark mode
- **THEN** pages use dark paper surroundings, prints stay off-white and all text meets the contrast ratio
