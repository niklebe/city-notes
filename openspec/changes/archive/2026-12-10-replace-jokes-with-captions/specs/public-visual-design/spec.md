# Spec Delta

## MODIFIED Requirements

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
