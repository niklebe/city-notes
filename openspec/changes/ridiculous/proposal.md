# Proposal

## Why

The repository is called city-notes, but its docs, code and behaviour are all one site about one city: "Rediculous Athens" (misspelled), Athens and Attica, Greek and English. Running the same system for another city means editing code, migrations and prompts in dozens of places.

## What Changes

- A committed **city configuration** file holds one **City Entry** per city: site name and copy, Site Languages and the default one, local language, time zone, area, map views, place boundaries for up to four levels with their credits, and the wording given to the Analysis. A deployment picks one entry with a `CITY` setting.
- "Ridiculous Athens", spelled correctly, becomes the `athens` entry. Its taglines and Analysis prompts say "Athens and Attica" instead of central Athens; Captions and Jokes may read slightly differently. No product code names Athens, Greek or the site name outside that entry, its data files and its language pack.
- **Site Languages come from the configuration**: any number, one of them the default. Interface, URLs, Captions, Jokes, Overrides, place and Category names, search and the Analysis output all follow the list. Greek and English stop being built in. Owner screens follow the Site Languages too.
- The project is **city-notes** everywhere: README, docs, glossary, agent instructions, package names, and the `ra` prefixes of cookies, buckets, the local database and the phone outbox. **BREAKING** (nothing is deployed): sessions, the remembered language, voter cookies and unsent captures from before the change are dropped; local `.env` files need `CITY` and the new names.
- **Places and addresses** become city-neutral: which levels have boundaries decides where names come from, and addresses are stored in local and Latin script.
- **BREAKING** (data): the Greek and English columns become per-language values, and the address columns local and Latin ones. A migration keeps existing City Notes.
- Spelling: "Rediculous" becomes "Ridiculous"; the landing page draft is corrected ("Athenians", "stubbornly", "misstepping") and moves into the Athens entry, no longer marked verbatim.
- Left as they are: `docs/archive/`, `openspec/changes/archive/` (history), `docs/vendor/` (third-party copies) and already-applied migrations.

## Capabilities

### New Capabilities

- `city-configuration`: how a deployment is tied to one City Entry, what the entry sets, how Site Languages behave, and how a bad or mismatched configuration is refused.

### Modified Capabilities

- `browse-map-and-list`: map, search and interface language follow the City Entry; "Bilingual interface" becomes "Site language interface".
- `city-note-analysis`: "outside" is judged against the configured area; Captions and Jokes are produced in every Site Language.
- `city-note-capture`: installed app title, out-of-area warning, upload flag, Captured at time zone and Remark language follow the City Entry.
- `city-note-places`: levels, boundaries, lookup names, address scripts and credits follow the City Entry instead of Athens and Greek.
- `platform-infrastructure`: the local database is seeded with the configured city's places and languages.
- `owner-interface-language`: Owner screens, their addresses and the offline page follow the Site Languages instead of Greek and English.

## Impact

- **Code**: `packages/core` (configuration and its schema, taxonomy labels, schema and a migration, search, places seed, place assignment, geocoder, transliteration, prompts and judgement schema, env), `apps/web` (locales, routing, cache rules, messages, manifest and metadata, map views, capture and review screens), `apps/worker`, `Dockerfile`, `compose.yaml`, `.env.example`, backup scripts, recorded model fixtures.
- **Deploy**: `CITY` is a build and runtime variable; a web image serves the city it was built for.
- **Docs**: README, GLOSSARY, CLAUDE.md, `openspec/config.yaml`, per-package READMEs, architecture, development, operations, spec purposes, ADRs that describe Greek-and-English or Athens behaviour, plus a new ADR.
- **Other open changes**: `localise-owner-screens` is applied before this one. It builds on `group-city-notes-by-places-and-address`, already archived. `polaroid-photos-on-map` only adds behaviour; its copy and fields follow whichever lands first.
- **Open questions**: settles the archived places change's question of widening copy and Analysis prompts beyond central Athens, by making both configurable. Leaves open: several cities in one deployment, right-to-left languages, per-city icons and colours, more than the four place levels, and per-city names for the levels themselves.
