## ADDED Requirements

### Requirement: The search field names itself fully
The search field's placeholder SHALL fit the field at every width in every Site Language, without a word cut off; a short placeholder or a field that takes its own row is acceptable.

#### Scenario: Placeholder at 390 and 1440 px
- **WHEN** the wall is shown at 390 or 1440 px in English or Greek
- **THEN** the placeholder is shown whole, not clipped mid-word

### Requirement: Empty wall states
When no City Note is published and no filter or search is set, the wall SHALL say there is nothing here yet. When filters or a search are set and nothing matches, it SHALL say so and offer a "Clear filters" action.

#### Scenario: Nothing published yet
- **WHEN** a Viewer opens the wall of a deployment with no published City Note
- **THEN** the message says nothing is here yet and does not mention filters

#### Scenario: Filters match nothing
- **WHEN** the Viewer's filters match no City Note
- **THEN** the message says no City Note matches, and "Clear filters" resets them

### Requirement: The map key
The map SHALL explain its markers with a short key: what a Pinned Photo, a numbered circle and a dot mean, and what any colour of the circles means or that colour carries no meaning. The key SHALL be reachable on phones and SHALL NOT cover the markers or the attribution.

#### Scenario: Map on a phone
- **WHEN** a Viewer opens the map at 390 px
- **THEN** a key control is visible and opens a short explanation in the Site Language
