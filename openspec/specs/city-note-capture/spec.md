# city-note-capture Specification

## Purpose

Lets the Owner turn a phone photo of a city's infrastructure problem into a City Note from the installed PWA, with a trustworthy Location and safe delivery over unreliable mobile networks.

## Requirements

### Requirement: Installable PWA
The site SHALL be installable to a phone's home screen as a standalone app titled with the City Entry's site name, with an app icon, a manifest and a service worker. The installed app SHALL start at an address that sends a signed-in Owner to the Owner home and anyone else to the public wall, in their language. That address SHALL be private and never cached. The capture screen SHALL be one tap from the Owner home.

#### Scenario: Install on a phone
- **WHEN** the Owner adds the site to the home screen on iOS Safari or Android Chrome and opens it signed in
- **THEN** it launches in standalone mode without browser chrome and shows the Owner home

#### Scenario: A Viewer installs the app
- **WHEN** a Viewer without an Owner session opens the installed app
- **THEN** the public wall appears, not a sign-in page

#### Scenario: Athens app title
- **WHEN** the Owner installs the `athens` deployment
- **THEN** the app is titled "ParoAdy"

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

### Requirement: Photo is downscaled on the phone
Before upload, the photo SHALL be downscaled on the device to at most 2048 px on its long edge.

#### Scenario: Large photo is shrunk
- **WHEN** the Owner captures a 12 MP photo
- **THEN** the uploaded image is at most 2048 px on its long edge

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

### Requirement: Out-of-area warning for manual coordinates
When manually given coordinates fall outside the City Entry's area, the capture screen SHALL warn the Owner before saving and SHALL still allow saving.

#### Scenario: Latitude and longitude swapped
- **WHEN** the Owner of the `athens` deployment enters latitude 23.7275 and longitude 37.9838
- **THEN** a warning says the point is outside Attica and asks whether the values are swapped, and saving stays possible

#### Scenario: Elsewhere in Attica
- **WHEN** the Owner of the `athens` deployment enters a point in Lavrio
- **THEN** no warning is shown

### Requirement: Captured at for chosen photos
For a photo chosen from the gallery or files, the capture screen SHALL show an editable Captured at date and time in the city's time zone, prefilled from the photo's recorded capture time, or from the file's date when the photo records none, and SHALL say which was used. An empty or future value SHALL NOT be saveable. Camera photos need no such field.

#### Scenario: Prefilled from the photo
- **WHEN** the Owner chooses a photo that records its capture time
- **THEN** the field shows that time and the City Note's Captured at is saved as it

#### Scenario: Photo records no time
- **WHEN** the Owner chooses a photo with no recorded capture time
- **THEN** the field shows the file's date and says it should be checked

#### Scenario: Owner corrects the date
- **WHEN** the Owner changes the field and saves
- **THEN** the City Note's Captured at is the entered time in the city's time zone

#### Scenario: Future date
- **WHEN** the entered date and time is in the future
- **THEN** the draft cannot be saved and the reason is shown

### Requirement: Optional Remark
The Owner MAY add a Remark of up to 500 characters, normally in one of the Site Languages. The Remark SHALL be shown publicly with the City Note and passed to Analysis as context.

#### Scenario: Remark is kept
- **WHEN** the Owner adds a Remark and uploads
- **THEN** the City Note stores the Remark verbatim

### Requirement: Offline-safe outbox
Each capture SHALL be stored in an on-device outbox before upload. The outbox SHALL retry when the app returns to the foreground or the network comes back. It SHALL NOT depend on background sync.

#### Scenario: No signal while capturing
- **WHEN** the Owner captures a City Note with no network
- **THEN** it waits in the outbox and uploads automatically once the app is open and online

#### Scenario: Outbox status is visible
- **WHEN** captures are waiting or failing in the outbox
- **THEN** the capture screen shows how many are pending and lets the Owner retry or discard each one

### Requirement: Idempotent upload
Each City Note SHALL be identified by an id generated on the device at capture time. Uploading the same id again SHALL NOT create a duplicate.

#### Scenario: Upload retried after a timeout
- **WHEN** an upload whose response was lost is retried with the same id
- **THEN** the server returns the existing City Note and creates nothing new

### Requirement: Upload creates a City Note and queues processing
A successful upload SHALL store the original photo, create the City Note with status `uploaded`, and queue it for processing. The response SHALL return as soon as the City Note is stored, without waiting for Analysis.

#### Scenario: Upload accepted
- **WHEN** the Owner's upload succeeds
- **THEN** the City Note exists with status `uploaded`, Captured at and Uploaded at are recorded, and processing is queued

### Requirement: Upload validation
The server SHALL reject uploads with a missing photo or a missing Location, or with a photo larger than 15 MB, with a clear error and nothing stored. A Location outside the City Entry's area SHALL be accepted but flagged.

#### Scenario: Missing location
- **WHEN** an upload arrives without a Location
- **THEN** it is rejected with a validation error and nothing is stored

#### Scenario: Out-of-area location
- **WHEN** an upload's Location is outside the City Entry's area
- **THEN** the City Note is stored and marked out-of-area for the Owner to review

### Requirement: Image variants
For each City Note, the system SHALL produce fixed WebP variants at 320, 800 and 1600 px on the long edge, with EXIF metadata stripped, and keep the original for re-analysis. Public pages SHALL only ever show variants.

#### Scenario: Variants generated
- **WHEN** a City Note's photo has been processed
- **THEN** three WebP variants exist with no EXIF metadata, and the original is retained privately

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

### Requirement: A disabled Save says what is missing
While Save City Note is disabled, the screen SHALL say what is still needed (for example a photo) next to the button.

#### Scenario: No photo yet
- **WHEN** the Owner opens New City Note and has taken no photo
- **THEN** a line near the disabled button says a photo is needed

### Requirement: The Remark's helper text belongs to the Remark
The note that the Remark is shown publicly as the caption, and the character counter, SHALL sit directly under the Remark field, in small text, with even gaps between the screen's sections.

#### Scenario: Remark field at 390 px
- **WHEN** the capture screen is shown at 390 px
- **THEN** the helper text and counter are within one space step of the field
