# Proposal

## Why

City Notes are about the photo. The generated Jokes and the large headline text compete with it, so the Owner wants an image-first gallery where the only text with a photo is a short caption, as on Instagram: it describes or complements the picture.

## What Changes

- **BREAKING** Jokes are removed everywhere: the Analysis output, the database, Owner Overrides, the review screen, search and every public view. The City Entry's `jokeVoice` setting goes with them.
- The Caption becomes a short line that describes or complements the photo, with no jokes or punchlines. The Joke guardrails now apply to Captions.
- Where the Owner wrote a Remark, it is shown as the City Note's caption in place of the generated one, and no longer as a separate quoted block. An Owner Override of the Caption still wins over both.
- Wall prints show the photo only: no caption, Category or place.
- City Note details no longer set any caption as a headline: the header line (Category and most local place), the photo, the caption in body text, then the facts.
- Ridiculousness stays as it is: shown in details, filterable, and the wall's default order (the Owner's choice).

This change applies **after `polaroid-public-pages` is finished and archived** (the Owner's choice) and replaces the Joke parts of what that change builds.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `city-note-analysis`: no Joke; the Caption's content and guardrails.
- `browse-map-and-list`: photo-only prints, which caption is shown, search fields, languages.
- `public-visual-design`: order and weight of City Note details (capability added by `polaroid-public-pages`).
- `owner-interface-language`: only Captions are shown and editable.
- `city-configuration`: the fallback scenario no longer names Jokes.

## Open questions

- Settles: Jokes are dropped, not hidden; the AI keeps writing Captions; the Remark replaces the Caption; wall tiles carry no text; Ridiculousness stays.
- Leaves open: whether the site's "comedic" framing, taglines and name should change now that Ridiculousness is its only comedic part.

## Impact

- `packages/core`: L2 schema and prompt (new prompt version), a migration that drops the Joke columns and rebuilds the public view and search trigger, Owner review, browse queries.
- `apps/web`: wall tile, City Note details, page metadata, Owner review screens, message packs, e2e seed and tests.
- `cities.config.ts`: `jokeVoice` removed. No dependency, env variable or deploy change. Nothing is deployed yet, so no production data is lost.
- ADR 0025; `GLOSSARY.md`, `README.md`, `docs/architecture.md`, `docs/development.md`, `CLAUDE.md`.
