# Proposal: rename the site and add road signs

## Why

The site gets its own name, a pun on parody and road: ΠαρΟδία (Παρωδία + Οδός) in Greek, ParoAdy (Parody + Road) in English. A look borrowed from Greek road signs makes the name and the subject, the city's streets, readable at a glance.

## What Changes

- The site name becomes **per Site Language**: "ΠαρΟδία" and "ParoAdy" for the `athens` entry, spelled with those capitals everywhere. **BREAKING** for City Entries: `siteName` is written per language.
- The installed app's name is the default Site Language's (there is one manifest).
- Road-sign elements in muted sign blue and green:
  - the site name in the header, as a blue street name plate;
  - the place names in City Note details, each a blue name plate;
  - the header's links (wall, feedback board) as green direction signs with arrows;
  - visible page headings, and the not-found and offline headings, as blue direction signs.
- One sign style for every city; the rest of the pale look is unchanged.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `city-configuration`: the site name is written per Site Language.
- `public-visual-design`: road-sign elements for place names and headings; sign colours and lettering.
- `site-navigation`: the header's name and links look like road signs.

## Impact

- Code: `cities.config.ts`, `packages/core/src/city.ts` and its test cities, `packages/core/src/analysis/prompts.ts`, `apps/worker/src/main.ts`, `apps/web` (site copy, manifest, offline layout and notice, sign-in page, header, note details, page headings, global tokens, a shared sign stylesheet).
- Docs: README, CLAUDE.md, GLOSSARY.md and docs that say "Ridiculous Athens"; a new ADR 0027 for the sign style.
- Data: none. Stored City Notes are not re-analysed; "Ridiculousness" keeps its name. The city id stays `athens`, and domain, repository and icons are unchanged.
- Other changes: apply after `fix-design-review-findings`, which edits the same header, place list and cards. Its "Place lists read without stray punctuation" holds here, as plates have no separators.
- Tests: none new; the existing PWA e2e expectation is renamed.

## Open questions

- Settled here: where the signs appear (all four places above), muted colours rather than real sign colours, one style for all cities (ADR 0018 keeps per-city colours unsupported).
- Left open: a new app icon to match the name; a sign look on the map itself.
