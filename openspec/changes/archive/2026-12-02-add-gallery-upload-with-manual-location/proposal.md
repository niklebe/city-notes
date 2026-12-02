# Proposal

## Why

The capture screen offers "Take photo" and "Choose from library", but both attach the device's current Location. For an existing photo that is wrong: the phone, or a desktop, is usually somewhere else by then. The Owner needs a second path for existing photos, to test capture from a desktop and to record photos that other people send in.

## What Changes

- The capture screen has two distinct ways to add a photo: **take a photo** (camera plus device Location, as today) and **choose from gallery or files** (manual Location).
- Choosing from gallery or files no longer requests or records a device Location. The Owner types latitude and longitude (or pastes a "lat, lon" pair), or places the pin on a map; fields and pin stay in step. The Location source is `manual-pin`.
- Coordinates outside the Athens bounding area show a warning before saving, mentioning swapped values. Saving is still allowed.
- For a gallery or file photo, **Captured at** is an editable date and time, prefilled from the photo's EXIF capture time, otherwise from the file's date.
- Only the Owner uploads. Photos from other people are uploaded by the Owner on the signed-in capture screen.

Not in this change: Viewer or public photo submissions, a photo credit field, using EXIF GPS as a Location, batch upload.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `city-note-capture`: photo capture splits into a camera path and a gallery/files path; device Location applies only to the camera path; new requirements for manual coordinates and an editable Captured at on the gallery/files path.

## Impact

- Web: the capture screen, the pin map, and new helpers under `apps/web/lib/capture/` for coordinate parsing and photo capture time.
- Dependency: `exifr` in `apps/web` (reads the EXIF capture time); docs vendored in `docs/vendor/exifr/`.
- No change to the upload API, database schema, worker or outbox format: the existing fields already carry a `manual-pin` Location and any Captured at.
- Docs: `GLOSSARY.md` (Captured at), `docs/operations.md` (device test).
- Open questions: this change settles none of the foundation design's open questions (official neighbourhood dataset; Jev question wording and confidence thresholds; final Turnstile and rate-limit numbers). It leaves open whether Viewers may ever submit photos, which would reopen the single-Owner definition and need its own change, and whether to credit other photographers.
