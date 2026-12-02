# Design

## Context

See proposal.md. Where the one city is built in today:

- **Copy**: `PRODUCT_NAME` (`packages/core/src/index.ts`), `apps/web/lib/i18n/messages/{en,el}.ts`, `app/manifest.ts`, Owner page titles, both L1 fallback and L2 prompts (`analysis/prompts.ts`), the boundary credit in the footer.
- **Languages**: `LOCALES = ['el','en']`, the proxy matcher, two cache rules in `lib/cache-headers.ts`, `pick()` and `formatDate()`, the locale switch, `*_el`/`*_en` columns on `judgement`, `city_note` (Overrides and `address_road_*`), `municipality`, `district`, `quarter`, `neighbourhood`, `category_name` and the `public_city_note` view, the trigger last replaced in migration 0008 (`greek` and `english` search configs), `tsQuery` in `browse/queries.ts`, `judgementOutputSchema` (`caption_el`, ...), Taxonomy labels, the Owner review form.
- **Geography**: `ATTICA_BBOX` (`geo.ts`), `ATHENS_SLUG` (`places.ts`) deciding in `location.ts` where polygons rule, `ATHENS_CENTRE` twice (`lib/map-style.ts`, `lib/capture/coordinates.ts`), `Europe/Athens` (`captured-at.ts`, `i18n/index.ts`, `browse/queries.ts`, the review page), `places-seed.ts` (parses City of Athens and ELSTAT properties), `geocoder.ts` (asks in `el` and `en`, detects Greek letters), `transliterate.ts` (ELOT 743), the `rediculous-athens/1.0` User-Agent, `SEED_DIR=…/seed/athens` in `Dockerfile` and `migrate-cli.ts`.

Constraints: the web app prerenders with `cacheComponents`; client components need the area, time zone and languages; a Next.js proxy `matcher` must be a static constant; applied migrations cannot be edited; nothing is deployed.

## Goals / Non-Goals

**Goals:** one typed file to describe a city; languages as data from database to prompt; behaviour of the Athens site unchanged apart from the spelling and from copy and prompts that name "Athens and Attica" where they said central Athens; proof of neutrality through a second, test-only city.

**Non-Goals:** several cities in one deployment; choosing a city at web runtime; right-to-left layout; per-city icons, theme or Taxonomy; more or fewer than four place levels; renaming the levels per city; drawing borders; changing how or when lookups run (ADR 0016).

## Decisions

### D1. `cities.config.ts` at the repository root
Plain serialisable data in TypeScript, with two maps: `languages` and `cities`.

```ts
languages: { el: { nativeName: 'Ελληνικά', englishName: 'Greek', intlLocale: 'el-GR',
                   searchConfig: 'greek', writingRules: '…' }, en: { … } }
cities: { athens: {
  siteName: 'Ridiculous Athens', shortName: 'Ridiculous',
  languages: ['el', 'en'], defaultLanguage: 'en', timeZone: 'Europe/Athens',
  localLanguage: 'el',
  area: { bbox: { minLon: 22.85, minLat: 35.8, maxLon: 24.15, maxLat: 38.35 } },   // Attica
  map: { center: [23.7317, 37.9792], zoom: 13.2, pinStart: [23.7348, 37.9755] },
  text: { tagline: { el, en }, cityName: { el: 'Αθήνα', en: 'Athens' }, placesCredit: { el, en } },
  analysis: { areaName: 'Athens and Attica', jokeVoice: 'Dry, observational, Athenian.' },
  places: { dir: 'cities/athens/places' },   // credits are in text.placesCredit
} }
```

A Zod schema and `resolveCity(id)` live in `packages/core/src/city.ts`, which imports the file and returns a typed `City`. Core functions that depend on the city (area test, prompts, judgement schema, queries, wall time) take it, or the values they need, as a parameter; only the entry points (web, worker, migrator, scripts) read `CITY`. Language codes are two-letter ISO 639-1.

Alternatives: YAML or JSON (needs a loader for the client bundle, no types or comments in JSON); one file per city (the request is for one configuration file with Athens as an entry); a `cities` workspace package (a fourth package against ADR 0001 for one data file). Cost: core imports a file outside its directory, so `compose.yaml` watch must sync it and `cities/`.

### D2. Web is built for a city; worker and migrator read it at run time
`CITY` joins `commonEnvSchema`, with no default. `next.config.ts` resolves it during the build and inlines it as `BUILT_CITY`; web code reads the city through `apps/web/lib/city.ts`. `instrumentation.ts` fails start-up when `CITY` differs from `BUILT_CITY`. The Dockerfile takes `ARG CITY`; Coolify sets it for build and run. `compose.yaml` passes it to `migrate`, `web` and `worker`; `.env.example` sets `CITY=athens`. Tests build for `athens`; unit tests inject a fixture city.

Alternative: render everything per request so one image serves any city. Rejected: it gives up prerendering (ADR 0001, cache policy) for a case that does not exist.

### D3. A language pack plus a list in the entry
A language is supported when it has: an entry in `languages`, interface catalogues for public and Owner screens (`apps/web/lib/i18n/messages/<code>.ts` and `owner.<code>.ts`), and Category, Origin and Attribute labels in `taxonomy.ts` (`Record<code, string>`). A language written in another script may also provide transliteration to Latin; `el` provides ELOT 743, today's `transliterate.ts`. Catalogue strings that mention the site or city become functions of the City Entry's text. A test checks every shipped city against these. So a new city in known languages is configuration only; a new language is a language pack.

`LOCALES` becomes the city's list. The proxy matcher excludes only non-page routes, and the function passes through paths that start with a configured code. Cache rules build the `:locale(…)` pattern from the list. The Owner redirects, the private cache rules for `/{code}/owner`, the service worker matcher and the offline page, which `localise-owner-screens` builds for `el` and `en`, are driven by the same list. The switch is a link for two languages, a short list for more, nothing for one. `pick(locale, values)` falls back to default, then any.

### D4. Per-language values become JSONB
New migration: `judgement.caption`, `judgement.joke`, `city_note.override_caption`, `city_note.override_joke`, `municipality.names`, `district.names`, `quarter.names`, `neighbourhood.names` and `category_name.names` are JSONB maps keyed by code; the `_el`/`_en` columns are backfilled into them and dropped. `address_road_el`/`_en` are renamed `address_road_local`/`_latin`, and the area names inside `geocode_result` are rekeyed the same way; no address is looked up again. `public_city_note` and the search trigger are recreated. This rewrites stored Judgement rows once, a change of shape only; ADR 0004's append-only rule is unaffected.

Alternatives: a translation table (extra joins on every public read for at most a handful of languages); keeping two columns as "local" and "English" (the Owner chose configured languages).

### D5. The migrator seeds city, languages and places
New tables `deployment(city_id)` (one row) and `site_language(code, search_config)`. After migrating, the migrator: checks or records the city; replaces `site_language`, failing on a search config absent from `pg_ts_config`; upserts `category_name` from the Taxonomy labels; seeds places; then touches every City Note so the trigger reindexes. The trigger and `tsQuery` loop over `site_language`, with `unaccent` as today; languages without a Postgres stemmer use `simple`. The local street is indexed with the local language's configuration, the Latin street with `simple`, and the postcode with and without its space (ADR 0011 stays: search maintained by trigger).

As built: `deployment` also holds `local_search_config`, so the local street is indexed correctly when the local language is not a Site Language, and the query side of the loop is the SQL function `city_search_query`, so the app passes no languages to search.

### D6. A neutral place data format
Up to four GeoJSON files, each optional: `municipalities`, `districts`, `quarters` and `neighbourhoods`. Features carry `slug`, `names` (by language code) and the slugs of their parents; a Quarter also `official`. Features sharing a slug are merged. `seedPlaces` reads only this and then places every City Note again, as today. All Athens logic (ELSTAT prefixes and placeholder communities, transliterated English community names, a Neighbourhood's Quarter by largest area share, the suffix for a repeated name) moves into the converter `cities/athens/convert-places.ts`, run on downloads kept in `cities/athens/source/`, which `cities/athens/fetch-places.sh` (today's script plus the two original City layers) refreshes. Seeded counts and slugs must match today's: 66 Municipalities, 124 Districts, 53 Quarters (38 official), 143 Neighbourhoods. ELSTAT's modification notice stays in the files it produces. `SEED_DIR` is replaced by `CITIES_DIR`.

Alternative: let `seedPlaces` keep parsing source formats, one parser per city. Rejected: a new city would need code.

As built: in a city with Municipality boundaries every District, Quarter and Neighbourhood feature must name its `municipality`, which placing goes by.

### D6a. Place assignment without a named city
`recomputePlace` stays the only writer (ADR 0015). Where it tests for `ATHENS_SLUG` it asks instead whether the Municipality has Quarter or Neighbourhood polygons: if so they rule and such a District wins a border overlap, else the stored lookup names are used. A city with no Municipality boundaries flags out-of-area from `area.bbox` and ignores lookup area names, which need a Municipality to belong to.

Alternative: list the polygon Municipalities in the City Entry. Rejected: the data already says it, and the two could disagree.

### D6b. Addresses in local and Latin script
The geocoder asks in the city's `localLanguage`, and in English only when that answer has non-Latin letters. The Latin form is the English answer if Latin, else the language's transliteration, else empty. Pages show the local form in the local language and the Latin form otherwise, each falling back to the other. The default `GEOCODER_USER_AGENT` becomes `city-notes/1.0`. Limits, retries and the 40 m rule are unchanged (ADR 0016).

Alternative: one address per Site Language. Rejected: a request per language against a service limited to one a second, for names it mostly does not have.

### D7. Prompts and judgement schema are built from the city
`buildL2SystemPrompt(city)`, `buildL1FallbackPrompt(city)` and `judgementOutputSchema(languages)`, whose output has `caption` and `joke` objects with one required string per code. Writing rules come from the language, area name and voice from the entry; the Athens text stays equivalent to today's except that the area reads "Athens and Attica" instead of central Athens, so the model is not told that a photo from Lavrio was taken in the centre. The `athens` taglines say the same, written whole in each language. The L2 user text names the Neighbourhood in the Site Languages. `L2_PROMPT_VERSION` and `L1_PROMPT_VERSION` are bumped, and stored prompt versions add the city and a short hash of the rendered prompt, so a configuration edit stays attributable. Recorded Sonnet and Haiku fixtures are reshaped mechanically; no paid re-recording.

### D8. Rename `ra` and "Rediculous" identifiers
| From | To |
|---|---|
| `rediculous-athens`, `@ra/*` | `city-notes`, `@city-notes/*` |
| cookies `ra.session_token`, `ra_locale`, `ra_voter` | `cn.session_token`, `cn_locale`, `cn_voter` |
| IndexedDB `ra-outbox` | `cn-outbox` |
| buckets `ra-photos`, `ra-backups` | `city-notes-photos`, `city-notes-backups` |
| local database and user `ra`, S3 key `ra-s3` | `city_notes`, `city-notes-s3` |
| geocoder User-Agent `rediculous-athens/1.0` | `city-notes/1.0` |

The backup bucket stays a literal in compose and the scripts' defaults. Identifiers are neutral, not per city. Alternative: keep `ra` as an opaque prefix; rejected, since it is the Athens site's initials.

### D9. Records
One new ADR (next free number): one deployment serves one city from a committed configuration, languages are data. ADRs that describe Greek-and-English or Athens behaviour (0005, 0011, 0015, 0016 and any other found by the final search) get a one-line pointer to it. Glossary: new terms **City Entry** and **Site Language**; Remark, Caption, Joke, Address and the four places lose their Athens and Greek wording.

## Risks / Trade-offs

- [The converter drifts from today's seed logic] → counts, slugs and the places of the existing test points are pinned by tests.
- [A city whose local script has no transliteration shows no Latin address] → the local form is shown instead.
- [Reshaped fixtures differ from what the model would now return] → the schema is checked in tests; the first paid `run-sample` run after merging confirms the live shape.
- [Prompt rewording changes joke quality] → a test pins the rendered Athens prompt so differences are reviewed.
- [Anthropic limits structured output complexity as languages grow] → two to four languages are well within it; the schema has two strings per language.
- [A developer's old `.env` still says `ra`] → it keeps working except for the missing `CITY`, which fails by name; the docs say how to start fresh.
- [Unsent captures in the old outbox are lost] → upload any waiting captures before updating; noted in the development docs.
- [The Greek catalogue's grammar breaks when a name is substituted] → city text that needs inflection is written whole in the entry (tagline), not assembled.

## Migration Plan

1. Apply after `localise-owner-screens` is archived.
2. Update `.env` (`CITY`, new names) or recreate it from the example and `down -v`.
3. The migrator converts existing rows, records `athens` as the database's city, seeds the converted places and places every City Note again.
4. Rollback: revert the commits and recreate the local database; nothing is deployed.
