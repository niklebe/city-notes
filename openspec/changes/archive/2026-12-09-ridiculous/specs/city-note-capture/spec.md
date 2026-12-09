# Spec Delta

## MODIFIED Requirements

### Requirement: Installable PWA
The site SHALL be installable to a phone's home screen as a standalone app titled with the City Entry's site name, with an app icon, a manifest and a service worker. The Owner's capture screen SHALL open directly from the installed app.

#### Scenario: Install on a phone
- **WHEN** the Owner adds the site to the home screen on iOS Safari or Android Chrome
- **THEN** it launches in standalone mode without browser chrome and shows the capture screen when signed in

#### Scenario: Athens app title
- **WHEN** the Owner installs the `athens` deployment
- **THEN** the app is titled "Ridiculous Athens"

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

### Requirement: Upload validation
The server SHALL reject uploads with a missing photo or a missing Location, or with a photo larger than 15 MB, with a clear error and nothing stored. A Location outside the City Entry's area SHALL be accepted but flagged.

#### Scenario: Missing location
- **WHEN** an upload arrives without a Location
- **THEN** it is rejected with a validation error and nothing is stored

#### Scenario: Out-of-area location
- **WHEN** an upload's Location is outside the City Entry's area
- **THEN** the City Note is stored and marked out-of-area for the Owner to review
