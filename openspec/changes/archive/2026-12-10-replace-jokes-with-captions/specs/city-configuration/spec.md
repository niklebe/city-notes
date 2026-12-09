# Spec Delta

## MODIFIED Requirements

### Requirement: Missing generated text falls back
Where generated or overridden text is missing in the active Site Language, the public view SHALL show it in the default Site Language, or else in any language that has it.

#### Scenario: Language added later
- **WHEN** a city adds a Site Language and a Viewer opens an older City Note without a Remark in it
- **THEN** the Caption appears in the default Site Language until the City Note is analysed again
