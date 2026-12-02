# Spec Delta

## MODIFIED Requirements

### Requirement: Photo capture
The capture screen SHALL offer two separate ways to add a photo: taking a new photo with the rear camera, or choosing an existing photo from the gallery or files. Only JPEG, PNG, HEIC and WebP images SHALL be accepted.

#### Scenario: Take a photo
- **WHEN** the Owner taps "Take photo" on the phone
- **THEN** the rear camera opens and the taken photo appears as a preview

#### Scenario: Choose an existing photo
- **WHEN** the Owner chooses "Choose from gallery or files" and picks a photo, on a phone or a desktop browser
- **THEN** the photo is attached to the draft and the screen asks for its Location and Captured at

#### Scenario: Unsupported file
- **WHEN** the Owner picks a non-image file
- **THEN** the capture screen rejects it with a message and nothing is queued

### Requirement: Device location at capture
Taking a photo with the camera SHALL request a high-accuracy device location. The result SHALL record latitude, longitude, accuracy in metres and the fix time, with source `device`. Choosing a photo from the gallery or files SHALL NOT request or record a device location. EXIF GPS in the photo SHALL NOT be used as the Location.

#### Scenario: Location ready with the photo
- **WHEN** the Owner takes a photo with location permission granted
- **THEN** a device fix with its accuracy is attached to the City Note draft

#### Scenario: Existing photo gets no device location
- **WHEN** the Owner chooses a photo from the gallery or files with location permission granted
- **THEN** no device location is requested and the draft has no Location until the Owner gives one

#### Scenario: Switching from camera to gallery
- **WHEN** a draft has a camera photo and its device fix, and the Owner then chooses a photo from the gallery or files
- **THEN** the device fix is not applied to the chosen photo, even if it arrives afterwards

### Requirement: Manual pin fallback
When the device fix for a camera photo is denied, times out or is less accurate than 50 m, the Owner SHALL be offered a map to place or adjust the pin, and the Location source SHALL become `manual-pin`.

#### Scenario: Location denied
- **WHEN** geolocation is denied or times out
- **THEN** the Owner can place a pin on a map and the City Note is saved with source `manual-pin`

#### Scenario: Owner adjusts a poor fix
- **WHEN** the device fix has 120 m accuracy
- **THEN** the Owner is prompted to confirm or drag the pin before upload

## ADDED Requirements

### Requirement: Manual coordinates for chosen photos
For a photo chosen from the gallery or files, the Owner SHALL give the Location by entering latitude and longitude in decimal degrees or by placing a pin on a map, and the two SHALL stay in step. The draft SHALL NOT be saveable without a valid Location. The Location source SHALL be `manual-pin`, with no accuracy and no device Location.

#### Scenario: Typed coordinates
- **WHEN** the Owner enters latitude 37.9838 and longitude 23.7275 and saves
- **THEN** the City Note is uploaded with that Location and source `manual-pin`, and the pin showed that point

#### Scenario: Pasted pair
- **WHEN** the Owner pastes "37.9838, 23.7275" into the latitude field
- **THEN** latitude and longitude are both filled

#### Scenario: Pin placed instead
- **WHEN** the Owner taps the map or drags the pin
- **THEN** the latitude and longitude fields show the pin's coordinates

#### Scenario: Invalid or missing value
- **WHEN** a coordinate is empty, not a number, or outside -90 to 90 latitude or -180 to 180 longitude
- **THEN** the draft cannot be saved and an invalid value is pointed out

### Requirement: Out-of-area warning for manual coordinates
When manually given coordinates fall outside the Athens bounding area, the capture screen SHALL warn the Owner before saving and SHALL still allow saving.

#### Scenario: Latitude and longitude swapped
- **WHEN** the Owner enters latitude 23.7275 and longitude 37.9838
- **THEN** a warning says the point is outside Athens and asks whether the values are swapped, and saving stays possible

### Requirement: Captured at for chosen photos
For a photo chosen from the gallery or files, the capture screen SHALL show an editable Captured at date and time in Athens time, prefilled from the photo's recorded capture time, or from the file's date when the photo records none, and SHALL say which was used. An empty or future value SHALL NOT be saveable. Camera photos need no such field.

#### Scenario: Prefilled from the photo
- **WHEN** the Owner chooses a photo that records its capture time
- **THEN** the field shows that time and the City Note's Captured at is saved as it

#### Scenario: Photo records no time
- **WHEN** the Owner chooses a photo with no recorded capture time
- **THEN** the field shows the file's date and says it should be checked

#### Scenario: Owner corrects the date
- **WHEN** the Owner changes the field and saves
- **THEN** the City Note's Captured at is the entered Athens time

#### Scenario: Future date
- **WHEN** the entered date and time is in the future
- **THEN** the draft cannot be saved and the reason is shown
