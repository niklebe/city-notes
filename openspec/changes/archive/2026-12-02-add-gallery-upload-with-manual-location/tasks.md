# Tasks

## 1. Coordinate entry

- [x] 1.1 Add `apps/web/lib/capture/coordinates.ts` (parse a field, split a pasted pair, decimal comma, range checks) with unit tests covering the spec's typed, pasted, invalid and swapped cases; verify with `pnpm test`
- [x] 1.2 Make `PinMap`'s value optional and recentre when a new value is out of view; verify the existing fallback-pin component and e2e tests still pass

## 2. Captured at prefill

- [x] 2.1 Add `exifr` to `apps/web` and verify the install and `pnpm build` succeed
- [x] 2.2 Add `apps/web/lib/capture/captured-at.ts` (read EXIF capture time and offset only, fall back to the file date and report which; convert Athens wall time to an ISO instant) with unit tests using fixture files with and without EXIF, an unreadable file, and summer and winter dates under a non-Athens `TZ`; verify with `pnpm test`

## 3. Capture screen

- [x] 3.1 Track the photo's origin: only "Take photo" starts geolocation; rename the other button "Choose from gallery or files"; verify with component tests that choosing a photo never calls geolocation and that a late device fix is not applied to a chosen photo
- [x] 3.2 For chosen photos show Latitude and Longitude fields synced with the pin map, errors for invalid values and the out-of-area warning, saved as `manual-pin` with no accuracy; style with the Utopia scales; verify with component tests for each manual-coordinate scenario
- [x] 3.3 For chosen photos show the Captured at field with its source hint and block empty or future values; clear coordinate and date fields when another photo is picked; show the file name when the preview cannot render; verify with component tests for each Captured at scenario
- [x] 3.4 Add an e2e test in `apps/web/e2e/capture.spec.ts`: choose a file with geolocation granted, type coordinates, set the date, save, and check the upload body carries `manual-pin`, those values and no `accuracyM`; verify at desktop and phone viewport with `pnpm test:e2e`

## 4. Docs

- [x] 4.1 Update **Captured at** in `GLOSSARY.md` (for chosen photos: from the photo's data or the file date, correctable by the Owner before saving); no ADR is needed; verify the entry matches the spec
- [x] 4.2 Add a device test to `docs/operations.md`: choose a gallery photo on iPhone and Android (does the date prefill, does HEIC upload and process), and mention the gallery/files path as the way to capture from a desktop; verify the table has the new row

## 5. Checks

- [x] 5.1 Upload one real HEIC photo from a desktop browser against the dev stack and record whether the worker processes it; verify by the City Note's Status and report the outcome
  - Result 2026-12-02: a public HEVC-coded HEIC (libheif `examples/example.heic`) uploaded from desktop Chromium with no preview, as `manual-pin` with no accuracy, then went to `needs-review` as `unreadable_photo`: the bundled libheif of `sharp` has no HEVC decoder. HEIC decoding needs its own change.
- [x] 5.2 Run `pnpm lint`, `pnpm typecheck`, `pnpm test:all` and `pnpm test:e2e`; verify all pass
- [x] 5.3 Check the `@feature City Note Capture (city-note-capture)` tag on every new or touched code file and run `graphify update .`; verify with `grep -rn "@feature City Note Capture" apps`
