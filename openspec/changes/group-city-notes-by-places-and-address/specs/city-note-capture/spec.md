## MODIFIED Requirements

### Requirement: Out-of-area warning for manual coordinates
When manually given coordinates fall outside the Attica bounding area, the capture screen SHALL warn the Owner before saving and SHALL still allow saving.

#### Scenario: Latitude and longitude swapped
- **WHEN** the Owner enters latitude 23.7275 and longitude 37.9838
- **THEN** a warning says the point is outside Attica and asks whether the values are swapped, and saving stays possible

#### Scenario: Elsewhere in Attica
- **WHEN** the Owner enters a point in Lavrio
- **THEN** no warning is shown

### Requirement: Upload validation
The server SHALL reject uploads with a missing photo or a missing Location, or with a photo larger than 15 MB, with a clear error and nothing stored. A Location outside Attica SHALL be accepted but flagged.

#### Scenario: Missing location
- **WHEN** an upload arrives without a Location
- **THEN** it is rejected with a validation error and nothing is stored

#### Scenario: Out-of-area location
- **WHEN** an upload's Location is outside Attica
- **THEN** the City Note is stored and marked out-of-area for the Owner to review

### Requirement: Owner can correct Location
The Owner SHALL be able to move a City Note's Location after upload. The original device Location SHALL be kept, and fields derived from Location (the four place levels, the address and the out-of-area flag) SHALL be recomputed.

#### Scenario: Pin moved
- **WHEN** the Owner drags a City Note's pin to a new place
- **THEN** the public Location changes, the device Location is preserved, the official places are recomputed at once and the address is looked up again
