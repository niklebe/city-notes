# Tasks

## 1. Place data

- [x] 1.1 Confirm ELSTAT's reuse terms for the 2021 boundary files ("Πνευματικά δικαιώματα και επαναχρησιμοποίηση στοιχείων" on statistics.gr) and record the licence and required credit in `packages/core/README.md`; verify the quoted terms permit redistribution, and stop and ask the Owner if they do not
- [x] 1.2 Write `packages/core/scripts/fetch-places.sh` (D3) and commit `synoikies.geojson`, `elstat_dimoi.geojson` and `elstat_koinotites.geojson` with source, layer and fetch date; verify counts of 53, 66 and 152 features and that rerunning the script reproduces the files
- [x] 1.3 Add a migration and Drizzle schema for `municipality`, `quarter`, the new foreign keys and nullable geometry (D1); verify `drizzle-kit` reports no drift and the migration applies to a database holding City Notes
- [x] 1.4 Add ELOT 743 style transliteration to `packages/core` with unit tests covering digraphs, accents and capitals
- [x] 1.5 Extend `seedPlaces` to seed all levels (D3); verify in `places-seed.int.test.ts`: 66 municipalities, 124 districts, 53 quarters (38 official), 143 neighbourhoods, two distinct Πλατεία Αττικής, Καμπά in Κάτω Πετράλωνα, every City neighbourhood with a quarter, and an idempotent rerun
- [x] 1.6 Rewrite `recomputePlace` (D1, D4) and call it for all City Notes after seeding; verify integration tests for Exarcheia, Kifisia, a municipality without communities, a quay point within 100 m, Thessaloniki, geocoder-named areas shared within a municipality and ignored inside the City, and a repeat call changing nothing
- [x] 1.7 Replace `ATHENS_BBOX` with `ATTICA_BBOX` in upload, location and manual-location, and change "Outside Athens" copy; verify upload tests and the capture component warn for swapped coordinates and not for Lavrio

## 2. Address lookup

- [x] 2.1 Add a migration for the address and geocode columns (D7) and make `moveLocation` clear them; verify an integration test shows a moved City Note with no old address and recomputed places
- [x] 2.2 Implement the geocoder adapter (D5) after reading `docs/vendor/nominatim/`; verify unit tests on recorded answers for field mapping, transliteration fallback, the 40 m house-number rule, "Unable to geocode", error responses, the User-Agent and the spacing between the two requests
- [x] 2.3 Add the `geocode` queue, job and worker (D6), `GEOCODER_URL` and `GEOCODER_USER_AGENT` to the worker env schema, `.env.example` and compose; verify integration tests with a fake geocoder for success, outage leaving Status unchanged, a stale answer after a pin move being discarded, 429 pausing the queue, and cache revalidation
- [x] 2.4 Enqueue from the upload and location routes and extend `sweep` (at most 20, none attempted in 6 hours, none already looked up); verify integration tests for each condition
- [x] 2.5 Update `apps/worker/README.md`, `docs/architecture.md` (path of a City Note), `docs/development.md` (new variables, how to avoid the public service locally) and `docs/operations.md` (provider policy, outage, switching provider, dashboard shows the `geocode` queue); verify against a running local stack that the dashboard lists both queues

## 3. Browsing and review

- [x] 3.1 Add a migration that replaces the search trigger and `public_city_note` (D7) and backfills; verify integration tests that search finds "trikoupi", "τρικουπη", a postcode and a Quarter name, that raw answers are not in the view, and that hidden City Notes stay private
- [x] 3.2 Add the four place filters (D8) to the filter model and queries; verify unit tests for URL encoding and integration tests for union across levels combined with another filter
- [x] 3.3 Update the filter dialog, tiles, detail page (address, place links, credits), search placeholder and Greek and English messages, using Utopia scales and existing Radix components; verify Playwright tests for filtering by Quarter, following a place link and searching a street
- [x] 3.4 Show the places, address and lookup state ("pending", "no address") on the Owner review page; verify with a Playwright test
- [x] 3.5 Update `README.md`, `apps/web/README.md` and `packages/core/README.md` (Attica coverage, seed files, sources and licences); verify every documented command runs

## 4. Wrap-up

- [x] 4.1 With the Owner's real stack, look up one City Note each in central Athens, Piraeus and Kifisia against public Nominatim; verify the stored street, Latin form and places by eye
- [x] 4.2 Update `GLOSSARY.md` (Municipality, Quarter, Address; District, Neighbourhood, Location, Filters; the opening line's "Athens city centre") and the same coverage sentence in `CLAUDE.md`; add ADRs in `docs/adr/` for the place levels and their sources and for the geocoder outside Analysis; verify terms match the code
- [x] 4.3 Run `pnpm lint`, type checks, unit, integration and end-to-end tests, check `@feature` tags (`City Note Places (city-note-places)`) on every touched file, and run `graphify update .`; verify all pass
