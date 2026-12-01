<!-- Copied verbatim from https://github.com/niklebe/city-notes/issues/9 (closed) on 2026-12-01. Historical record: CONTEXT.md is now GLOSSARY.md. -->

# #9 Prototype: list and map UI direction [CLOSED]

## Body

Part of #1

## Question

What should the photo-forward list and map UI look and feel like (card design, map markers, filters, how the funny description is presented)? Build a rough throwaway prototype with the /prototype skill to react to.


## Comment (2026-10-11T11:49:30Z)

Prototype built (not yet resolved — needs the Owner's reaction).

Branch: `prototype/ui-direction`, file `prototype/ui-direction/index.html` (single file, no build; open it in a browser, needs internet for MapLibre + OpenFreeMap). Switch with ←/→, the bottom bar, or `?variant=A|B|C&lang=en|el`.

- **A — Feed + sticky map**: photo-first vertical feed, joke as the headline under each photo, map pinned beside it with hover/click linking.
- **B — Map-first + photo tray**: full-screen map with photo-thumbnail pins, swipeable card tray; joke appears on the card/popup.
- **C — Wall of shame**: dark masonry wall ranked by Ridiculousness, joke overlaid on the photo, neighbourhood league table + small map below.

Mock data: 12 invented Sightings, bilingual, with Tone, Severity, Ridiculousness chips and filters (Category/Severity/Ridiculousness). Placeholder SVG photos stand in for real ones. Category slugs are invented; the real Taxonomy isn't enumerated in the repo yet.

Questions for the Owner: which variant (or which bits of each)? Is the Tone chip worth showing? How prominent should Caption vs Joke be? Does Severity need to be loud given the comedic framing? Also check pins/photo scaling on iOS Safari.

## Comment (2026-10-11T11:57:47Z)

**Resolution (Owner verdict):** keep variant C, the *wall of shame* mosaic, as the list of Sightings, and put the map in a vertical panel on a 50/50 vertical split (wall left, map right; stacks with the map on top on narrow screens).

Prototype updated accordingly on branch `prototype/ui-direction` (variant C, `?variant=C`): photo mosaic ranked by Ridiculousness, joke overlaid on the photo with LEGENDARY stamp, Category/Severity/Ridiculousness filters, neighbourhood league table under the wall, photo-thumbnail pins linked to tiles.

Not decided here, carry to the spec: whether the Tone chip shows (not shown in C as built), Caption vs Joke weight (joke headline, caption small), and Severity prominence (chip only). Variants A and B are dropped. Owner screen for `needs-review`/Override stays in the fog.

