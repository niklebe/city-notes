# Spec Delta

## MODIFIED Requirements

### Requirement: Manual pin fallback
When the device fix for a camera photo is denied, times out or is less accurate than 50 m, the Owner SHALL be offered a map with the place search to place or adjust the pin, and the Location source SHALL become `manual-pin`.

#### Scenario: Location denied
- **WHEN** geolocation is denied or times out
- **THEN** the Owner can place a pin on a map and the City Note is saved with source `manual-pin`

#### Scenario: Owner adjusts a poor fix
- **WHEN** the device fix has 120 m accuracy
- **THEN** the Owner is prompted to confirm or drag the pin before upload

#### Scenario: Searching in the fallback
- **WHEN** the device fix is denied and the Owner searches for a street and chooses a suggestion
- **THEN** the pin moves there and still has to be confirmed before upload

### Requirement: Manual coordinates for chosen photos
For a photo chosen from the gallery or files, the Owner SHALL give the Location with the place search and the pin map. Latitude and longitude in decimal degrees SHALL be offered behind a closed-by-default "Enter coordinates" control and SHALL stay in step with the pin. The draft SHALL NOT be saveable without a valid Location. The Location source SHALL be `manual-pin`, with no accuracy and no device Location.

#### Scenario: Searched and pinned
- **WHEN** the Owner searches for a street, chooses a suggestion and saves
- **THEN** the City Note is uploaded with the pin's Location and source `manual-pin`

#### Scenario: Typed coordinates
- **WHEN** the Owner opens "Enter coordinates", enters latitude 37.9838 and longitude 23.7275 and saves
- **THEN** the City Note is uploaded with that Location and source `manual-pin`, and the pin showed that point

#### Scenario: Pasted pair
- **WHEN** the Owner pastes "37.9838, 23.7275" into the latitude field
- **THEN** latitude and longitude are both filled

#### Scenario: Pin placed instead
- **WHEN** the Owner taps the map or drags the pin
- **THEN** the latitude and longitude fields, if opened, show the pin's coordinates

#### Scenario: Invalid or missing value
- **WHEN** a coordinate is empty, not a number, or outside -90 to 90 latitude or -180 to 180 longitude
- **THEN** the draft cannot be saved and an invalid value is pointed out

### Requirement: Owner can correct Location
The Owner SHALL be able to move a City Note's Location after upload from its review page, with a pin map showing the current public Location and the place search, and an explicit Save Location action. The original device Location SHALL be kept, and fields derived from Location (the four place levels, the address and the out-of-area flag) SHALL be recomputed.

#### Scenario: Pin moved
- **WHEN** the Owner drags a City Note's pin to a new place
- **THEN** the public Location changes, the device Location is preserved, the official places are recomputed at once and the address is looked up again

#### Scenario: Moved by search in review
- **WHEN** the Owner on a City Note's review page searches for a street, chooses a suggestion and presses Save Location
- **THEN** the City Note's public Location is the chosen point, and the page shows the recomputed places

#### Scenario: Not saved
- **WHEN** the Owner moves the pin in review and leaves the page without pressing Save Location
- **THEN** the City Note's Location is unchanged
