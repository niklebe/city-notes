# city-note-capture Specification

## Purpose

Lets the Owner turn a phone photo of an Athens infrastructure problem into a City Note from the installed PWA, with a trustworthy Location and safe delivery over unreliable mobile networks.

## Requirements

### Requirement: Installable PWA
The site SHALL be installable to a phone's home screen as a standalone app titled "Rediculous Athens", with an app icon, a manifest and a service worker. The Owner's capture screen SHALL open directly from the installed app.

#### Scenario: Install on a phone
- **WHEN** the Owner adds the site to the home screen on iOS Safari or Android Chrome
- **THEN** it launches in standalone mode without browser chrome and shows the capture screen when signed in

### Requirement: Photo capture
The capture screen SHALL let the Owner take a new photo with the rear camera or pick an existing photo. Only JPEG, PNG, HEIC and WebP images SHALL be accepted.

#### Scenario: Take a photo
- **WHEN** the Owner taps "capture" on the phone
- **THEN** the rear camera opens and the taken photo appears as a preview

#### Scenario: Unsupported file
- **WHEN** the Owner picks a non-image file
- **THEN** the capture screen rejects it with a message and nothing is queued

### Requirement: Photo is downscaled on the phone
Before upload, the photo SHALL be downscaled on the device to at most 2048 px on its long edge.

#### Scenario: Large photo is shrunk
- **WHEN** the Owner captures a 12 MP photo
- **THEN** the uploaded image is at most 2048 px on its long edge

### Requirement: Device location at capture
Starting a capture SHALL request a high-accuracy device location. The result SHALL record latitude, longitude, accuracy in metres and the fix time, with source `device`. EXIF GPS in the photo SHALL NOT be used as the Location.

#### Scenario: Location ready with the photo
- **WHEN** the Owner starts a capture with location permission granted
- **THEN** a device fix with its accuracy is attached to the City Note draft

### Requirement: Manual pin fallback
When the device fix is denied, times out or is less accurate than 50 m, the Owner SHALL be offered a map to place or adjust the pin, and the Location source SHALL become `manual-pin`.

#### Scenario: Location denied
- **WHEN** geolocation is denied or times out
- **THEN** the Owner can place a pin on a map and the City Note is saved with source `manual-pin`

#### Scenario: Owner adjusts a poor fix
- **WHEN** the device fix has 120 m accuracy
- **THEN** the Owner is prompted to confirm or drag the pin before upload

### Requirement: Optional Remark
The Owner MAY add a Remark of up to 500 characters in Greek or English. The Remark SHALL be shown publicly with the City Note and passed to Analysis as context.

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
The server SHALL reject uploads with a missing photo or a missing Location, or with a photo larger than 15 MB, with a clear error and nothing stored. A Location outside the Athens bounding area SHALL be accepted but flagged.

#### Scenario: Missing location
- **WHEN** an upload arrives without a Location
- **THEN** it is rejected with a validation error and nothing is stored

#### Scenario: Out-of-area location
- **WHEN** an upload's Location is outside the Athens bounding area
- **THEN** the City Note is stored and marked out-of-area for the Owner to review

### Requirement: Image variants
For each City Note, the system SHALL produce fixed WebP variants at 320, 800 and 1600 px on the long edge, with EXIF metadata stripped, and keep the original for re-analysis. Public pages SHALL only ever show variants.

#### Scenario: Variants generated
- **WHEN** a City Note's photo has been processed
- **THEN** three WebP variants exist with no EXIF metadata, and the original is retained privately

### Requirement: Owner can correct Location
The Owner SHALL be able to move a City Note's Location after upload. The original device Location SHALL be kept, and fields derived from Location (such as Neighbourhood) SHALL be recomputed.

#### Scenario: Pin moved
- **WHEN** the Owner drags a City Note's pin to a new place
- **THEN** the public Location changes, the device Location is preserved, and the Neighbourhood is recomputed
