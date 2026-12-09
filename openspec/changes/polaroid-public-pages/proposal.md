# Proposal

## Why

The public pages look plain and cluttered, while the one part that works is the Pinned Photo's instant-print look. Screenshots taken on 2026-12-09 show: Jokes and labels covering and truncating most of each wall photo; a map popup that is cut off at the top of the map and collides with "only this area"; a detail page with a grey letterbox around portrait photos, a very large Joke and nine capitalised fields, two of whose labels overlap; and a phone header and toolbar that push the first photo far down.

## What Changes

- Every public page takes the instant-print look: warm paper background, off-white print frames, slight tilts, the Joke written on a print's lower margin instead of over the photo.
- The map preview card (popup) is removed. **BREAKING** for the current spec.
- Selecting a City Note on the home page (wall tile, map marker or Pinned Photo) shows its details without leaving the page: on wide screens the details panel replaces the wall beside the map; on phones the details open in a modal.
- The City Note's own URL stays: opening or reloading it shows the full page.
- The selected City Note is marked on the map.
- Compact header and toolbar; the City Note page, filter sheet, feedback board, offline and not-found pages are restyled to match.

This change **replaces the open change `image-first-public-pages`** (the Owner's choice on 2026-12-09): its photo-only tiles and pale palette contradict the print look. That change should be removed before this one is applied.

## Capabilities

### New Capabilities
- `public-visual-design`: the instant-print look of the public pages and its legibility rules.

### Modified Capabilities
- `browse-map-and-list`: what a wall print shows; selecting a City Note opens details in place instead of a preview card.

## Open questions

- Settles: no map popup; panel on wide screens and modal on phones; prints on the wall.
- Leaves open: a handwritten typeface (needs Greek coverage and a font download, so system fonts for now); new app icons; the landing text in `cities/athens/landing-page-copy.md`.

## Impact

- `apps/web`: public route structure (parallel and intercepting routes), `components/public/*`, `components/feedback/*`, City Note, offline and not-found pages, `app/globals.css`, message packs.
- `/api/notes/[id]` served only the popup and is removed.
- Owner pages share the colour tokens, so their background changes; their layouts do not.
- `GLOSSARY.md` (Pinned Photo), two ADRs. No schema, dependency, env variable or deploy change.
