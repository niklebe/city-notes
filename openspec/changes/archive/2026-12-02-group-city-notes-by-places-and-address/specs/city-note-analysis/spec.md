## MODIFIED Requirements

### Requirement: L0 deterministic checks
L0 SHALL compute, without any model call: the places containing the Location that official boundaries give (Municipality, District and, in the City of Athens, Quarter and Neighbourhood), whether the Location is outside Attica, image quality flags (too dark, too blurry), and a near-duplicate flag. A City Note is a near-duplicate when an earlier City Note has a similar perceptual hash and lies within 30 m.

#### Scenario: Near-duplicate is flagged, not merged
- **WHEN** the Owner uploads a second photo of the same pothole 5 m from an existing City Note
- **THEN** the new City Note is marked as a possible duplicate of the earlier one and both remain separate

#### Scenario: Elsewhere in Attica is not flagged
- **WHEN** L0 runs for a City Note located in Marathon
- **THEN** it has a Municipality and is not marked out-of-area
