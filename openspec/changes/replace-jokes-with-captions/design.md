# Design

## Context

See proposal.md. `judgement.caption`/`joke` and `city_note.override_caption`/`override_joke` are maps by language code. `public_city_note` merges Override over generated, and the search trigger indexes both (latest: `drizzle/0009_site_languages.sql`). The L2 schema and prompt are built from the City Entry (`analysis/types.ts`, `analysis/prompts.ts`). `NoteDetail` and `Tile` render the text; `polaroid-public-pages` task 5.4 rebuilds `NoteDetail`, so this change starts from its result. Nothing is deployed.

## Goals / Non-Goals

**Goals:** one caption per City Note, chosen in one place; no trace of Jokes in the schema.

**Non-Goals:** Ridiculousness, the Taxonomy, L1, generating alt text separately, an editable Remark, re-analysing existing City Notes, new copy or branding.

## Decisions

**Drop the Joke columns.** A migration drops the view and trigger, drops `judgement.joke` and `city_note.override_joke`, recreates both without them, and touches every City Note so the search document is rebuilt. Old Jokes remain in `judgement.raw`. Alternative: keep the columns unused, rejected as dead schema while there is no production data. This departs from "never overwritten" (ADR 0004) once, as 0009 did.

**Choose the caption in the app, not the view.** The view keeps `caption` (generated with Override merged) and gains `caption_override`. One function returns `override[locale] ?? remark ?? pick(locale, caption)`, used by wall `alt`, details, metadata and the review queue (Pinned Photos are named by Category). Alternative: merge the Remark in SQL, which would lose the generated Caption that search still needs.

**Override above Remark.** The Remark cannot be edited after upload, so without this the review screen's Caption fields would do nothing for a City Note with a Remark. The review screen says that the Remark is the caption until a field is filled in.

**Alt text is the shown caption.** A complementary caption may not describe the photo; a separate alt text field is left for later.

**Prompt.** The L2 prompt asks for the Caption only, as the spec describes, applies the guardrails to it, drops "comedic gallery" for "photo gallery", and keeps the 120-character limit. Bump `L2_PROMPT_VERSION`. `analysis.jokeVoice` is removed from the City Entry schema and not replaced by a caption voice setting.

**Wall and details.** The print keeps its frame and deeper lower margin, now empty. In details the header line (Category, place) becomes the `h1` that takes focus and names the modal; the caption is a paragraph. The Remark blockquote and its label go.

**ADR 0025** records: no Jokes, image-first, the Remark replaces the Caption. ADR 0004 and 0005 get a pointer to it.

## Risks / Trade-offs

- [A Remark written as context for the Analysis becomes the public caption in every language] → it was already public; the capture screen gains a hint that it is shown as the caption.
- [A Remark is shown in one language to all Viewers] → accepted: the Owner's own words; an Override per language replaces it.
- [Photo-only prints say less at a glance] → details are one tap away, and filters and map are unchanged.
- [New prompt wording is untested against the models] → a paid sample run, only with the Owner's go-ahead.

## Migration Plan

A normal image deploy; the migrator applies the schema change. `cities.config.ts` ships in the same image. Rollback after the migration needs a database restore, which today only matters locally.
