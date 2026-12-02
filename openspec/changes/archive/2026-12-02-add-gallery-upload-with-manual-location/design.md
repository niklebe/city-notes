# Design

## Context

See proposal.md (Why). Observed in the code:
- `apps/web/components/capture/capture-screen.tsx` has two file inputs (`camera-input` with `capture="environment"`, `library-input`). Both labels call `startLocating`, and both feed the same `onFile`. There is one Location state, derived from the device fix or the fallback pin.
- `captured_at` is taken from `file.lastModified`.
- `pin-map.tsx` requires a `value` and only uses it for the initial view; the marker follows later changes but the view does not.
- The upload API and `acceptUpload` already accept `manual-pin` with no `accuracyM`, any past or future `capturedAt`, and flag out-of-area points using `isInAthensArea` (`packages/core/src/geo.ts`, pure, importable in the browser as `@ra/core/geo`).
- `downscaleImage` re-encodes on a canvas, which drops EXIF, so any EXIF read must use the original file.

## Goals / Non-Goals

**Goals:**
- The two paths cannot leak state into each other.
- Everything new is client-side.

**Non-Goals:**
- Server-side changes, including new validation of Captured at (the only uploader is the signed-in Owner).
- Detecting whether a "Take photo" file really came from a camera. On a desktop that input opens a file dialog and records the desktop's own location; desktop testing uses the gallery/files path.

## Decisions

### D1. The photo carries its origin; each path has its own Location state
The draft photo is `camera` or `chosen`, set by which input delivered it. The Location shown and saved is derived from that origin: device fix state for `camera`, coordinate fields for `chosen`. Only the camera label starts geolocation, still on tap so the fix is ready. Because the two states are separate, a late device fix cannot overwrite typed coordinates, and a cancelled picker changes nothing. Picking a new chosen photo clears the coordinate and date fields so they are not carried over from the previous photo.
- Rejected: an explicit mode toggle before adding a photo. It is one more tap for the common camera case and duplicates what the two buttons already say.

### D2. Reuse the `manual-pin` source
Typed coordinates are the same fact as a placed pin: the Owner chose the point. No enum value, migration or glossary change for Location. Rejected: a `manual-coords` source, which nothing would treat differently.

### D3. Two text fields plus the existing pin map
- Fields are labelled Latitude and Longitude (latitude first, matching what map apps copy), with `inputMode="decimal"`. A pasted pair separated by comma plus space, semicolon or space fills both. A single decimal comma ("37,9838") is read as a decimal point.
- Parsing and range checks live in a pure module, `apps/web/lib/capture/coordinates.ts`, with unit tests.
- `PinMap` gets an optional `value`: no marker and a Syntagma view until a point exists; when the value changes to a point outside the current view, the map recentres. The fallback-pin flow keeps passing a value and keeps its confirm button. The chosen path needs no confirm step, since typing or tapping is already deliberate.
- Rejected: fields only (hard to catch a wrong digit) and map only (the request is to enter lon/lat).

### D4. Captured at: exifr for the prefill, Athens wall time for editing
- `exifr` (lite build, loaded on demand) reads only `DateTimeOriginal` and `OffsetTimeOriginal`, with `reviveValues: false`. Picking only those tags means GPS is never read. See `docs/vendor/exifr/README.md`.
- Without an offset the EXIF value is taken as Athens wall time. With an offset it is converted to Athens wall time.
- The field is a native `datetime-local` input. Its value is converted to an ISO instant as Europe/Athens, whatever the device's time zone, matching how public dates are formatted. This conversion and the EXIF parsing live in `apps/web/lib/capture/captured-at.ts`, unit tested across both DST offsets.
- exifr does not read WebP, and any read failure falls back to `file.lastModified`.
- Rejected: a hand-written EXIF parser (HEIC containers make it more code than it is worth) and server-side reading (the Owner needs the value before saving).

## Risks / Trade-offs

- [HEIC chosen on a desktop browser has no preview and is uploaded unconverted; the worker's `sharp` build may not decode it, leaving the City Note in `needs-review` as `unreadable_photo`. Not verified] → Show the file name when the preview cannot render; test one real HEIC file during apply and report the result. Fixing HEIC decoding would be its own change.
- [Photos received through messaging apps usually lose EXIF] → The field says the date came from the file and should be checked.
- [Other people's photos are published with no credit or recorded permission] → The Owner is responsible; crediting is left open in the proposal.
- [exifr's last release is 7.1.3 (2022)] → Used only for an optional prefill with a fallback, behind one module.

## Open Questions

- Should EXIF GPS later prefill the coordinate fields for chosen photos? It would reopen the "EXIF GPS is never used" requirement.
