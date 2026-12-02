# Tasks

## 1. Project name and identifiers

- [x] 1.1 Rename the root package to `city-notes` and the `@ra/*` scope to `@city-notes/*` in package files, imports, `next.config.ts`, build configs, `Dockerfile` and `compose.yaml`; verify `pnpm install`, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass
- [x] 1.2 Rename cookies, the outbox database, buckets, local database, user and S3 key per design D8 in code, tests, `.env.example`, `compose.yaml` and `scripts/db/`; verify `pnpm test:integration` passes and `docker compose up --watch` from a fresh `.env` turns healthy in a second stack
- [x] 1.3 Update every command, bucket, cookie and database name in `README.md`, the three package READMEs and `docs/{development,architecture,operations}.md`, including how to start fresh and to upload waiting captures first; verify `git grep -nE '@ra/|\bra[-_.](photos|backups|outbox|locale|voter|session)'` finds nothing outside history and vendored docs

## 2. City configuration

- [ ] 2.1 Add `cities.config.ts` with the `en` and `el` languages and the `athens` entry (site name "Ridiculous Athens"), with taglines and the Analysis area naming "Athens and Attica", plus the Zod schema and `resolveCity` in `packages/core/src/city.ts`; verify unit tests cover an unknown id, a missing translation, a default language outside the list and a valid fixture city with other languages
- [ ] 2.2 Add `CITY` to the env schema, `compose.yaml` (migrate, web, worker, watch sync of the config file and `cities/`), `.env.example` and `Dockerfile` (`ARG CITY`, `CITIES_DIR`); verify `compose.test.ts` and `env.test.ts` pass and a start without `CITY` fails naming it
- [ ] 2.3 Inline `BUILT_CITY` in the web build, add `apps/web/lib/city.ts` and the start-up check in `instrumentation.ts`; verify a test shows a mismatching `CITY` stops start-up with both ids

## 3. Languages and data model

- [ ] 3.1 Turn Taxonomy and Origin labels (and Attribute labels wherever they are defined) into per-code maps and add the test that every shipped city's languages have a complete pack, Owner catalogue included; verify unit tests pass
- [ ] 3.2 Add the migration of design D4 and D5 (JSONB values with backfill including the four place tables, renamed address columns and rekeyed lookup names, `deployment`, `site_language`, new trigger and view) and update `schema.ts`; verify an integration test migrates a database holding Greek and English rows with places and addresses and reads the same text from the new columns
- [ ] 3.3 Make the migrator check the city, seed `site_language` and `category_name` and reindex; verify integration tests for adopting an existing database, refusing a changed city and refusing an unknown search config
- [ ] 3.4 Update search, filters, public queries, Owner review, `publishNote` and Overrides to per-language values and the city time zone; verify the browse and owner-review integration tests pass, including accent-less Greek search and an English-only fixture city
- [ ] 3.5 Write the Athens converter and `fetch-places.sh` under `cities/athens/` and make `seedPlaces` read the neutral format of design D6; verify the seed test reports 66 Municipalities, 124 Districts, 53 Quarters (38 official) and 143 Neighbourhoods with unchanged slugs, that rerunning the converter reproduces the files, and that cities with no places and with two levels seed
- [ ] 3.6 Make place assignment follow design D6a; verify the existing Athens place tests pass unchanged and tests cover a city without Municipality boundaries
- [ ] 3.7 Make the geocoder, address columns, search and public queries use local and Latin forms (D6b) and move transliteration into the `el` language pack; verify unit tests for a non-Latin local language, a Latin one (one request) and one without transliteration, and the street search tests

## 4. Analysis

- [ ] 4.1 Build both prompts and the judgement schema from the City Entry, store per-language Captions and Jokes, bump the prompt versions and add city and prompt hash; verify unit tests pin the rendered Athens prompt, naming "Athens and Attica", and reject output missing a language
- [ ] 4.2 Reshape the recorded fixtures and update `run-sample.ts` and `record-fixtures.ts`; verify the adapter and pipeline tests pass with no paid call
- [ ] 4.3 Use the configured area for the provisional out-of-area flag at upload and pin moves and for the warning on the capture screen; verify the location, upload and coordinate tests pass, including Lavrio and swapped coordinates

## 5. Web app

- [ ] 5.1 Drive locales, proxy, public and Owner cache rules, service worker matcher, offline page, locale switch, `pick` and date formatting from the City Entry; verify unit tests for one, two and three languages, including the fallback order and an unoffered path
- [ ] 5.2 Take site name, short name, tagline, city name, boundary credits, manifest, metadata and Owner titles from the entry, and offer only the place levels the city has; verify the PWA e2e test sees "Ridiculous Athens" and the detail page credits ELSTAT with its notice
- [ ] 5.3 Take map views, pin start, time zone and the out-of-area and Captured at wording from the entry, and render the review form's Caption and Joke fields per Site Language; verify component tests and `pnpm test:e2e` pass

## 6. Docs and spelling

- [ ] 6.1 Retitle the docs to city-notes and rewrite them as city-neutral, with Athens as the example entry and a "Add a city or a language" section in `docs/development.md`; cover `README.md`, `CLAUDE.md`, `GLOSSARY.md`, package READMEs, `docs/{development,architecture,operations}.md`, `openspec/config.yaml` (drop the on-purpose spelling rule) and code comments; verify the documented steps add a scratch city that starts locally
- [ ] 6.2 Update the Purpose sections of the main specs that name Athens or Rediculous Athens (`browse-map-and-list`, `city-note-capture`, `city-note-places`, `platform-infrastructure`, and any other found by search); verify `openspec validate --specs` passes
- [ ] 6.3 Correct "Athenias", "subornly" and "mistepping" in the landing page draft, move it to `cities/athens/landing-page-copy.md`, drop the verbatim note and fix its links; verify no link to the old path remains
- [ ] 6.4 Spell-check the Markdown, comments and interface strings in both languages with the installed `aspell`, and fix real mistakes; verify `git grep -i rediculous` finds only `docs/archive/`, `openspec/changes/`, and generated graph files
- [ ] 6.5 Add the ADR of design D9, point the affected ADRs to it, add **City Entry** and **Site Language** to `GLOSSARY.md` and update the vendored-docs and knowledge index in `CLAUDE.md`; verify every new link resolves

## 7. Integration

- [ ] 7.1 Run `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test:all` and `pnpm test:e2e`; verify all pass
- [ ] 7.2 Start a second stack for `athens` with data migrated from before the change, and one for a scratch English-only city on a fresh database; verify wall, map, detail, search, capture and the other Owner screens in both, then remove the stacks with `down -v`
- [ ] 7.3 Verify neutrality: `git grep -niE 'athens|attica|elstat|greek|elot|europe/' -- apps packages` shows only language packs, tests, fixtures and applied migrations
- [ ] 7.4 Check the `@feature` tags on all touched files (new capability tag `City Configuration (city-configuration)`) and run `graphify update .`

## Workflow follow-up

- Verify the change with `openspec-verify-change`, then archive it and sync the specs.
- Run the paid `run-sample.ts` once with real keys to confirm the new Judgement shape live.
