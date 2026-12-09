# Design

## Context

See proposal.md. Styling is CSS Modules plus tokens in `apps/web/app/globals.css` and the generated `app/styles/utopia.css`. The Origin colours are duplicated in `lib/map-style.ts` (`ORIGIN_COLORS`), and the background and accent hex values are repeated in `app/manifest.ts`, three layout `viewport` exports, `components/public/map.module.css` and `components/capture/pin-map.tsx`.

Baseline screenshots (2026-12-09, dev stack, mobile 390 and desktop 1440): wall, City Note, feedback board, offline. The map did not render in headless Chromium, so its look has no baseline.

## Goals / Non-Goals

**Goals:** photo-first public pages, one quiet type hierarchy, one pale palette.

**Non-Goals:** Owner layouts, app icons, basemap style, Pinned Photo behaviour, new fonts, infinite-scroll or data changes.

## Decisions

**Square grid with explicit column counts.** The wall keeps its dense CSS grid. Columns are 3, then 4 and 5 at container widths, and `grid-auto-rows` is computed from `cqi` so cells stay square and a `legendary` tile can span 2×2. Alternative: `auto-fill` with `aspect-ratio` per tile, rejected because spanned tiles then cannot share a row height. `sizes` on the images is updated to the new widths.

**Joke overlay is CSS only.** The Joke stays in the link's DOM (so it is in the accessible name) and is revealed under `@media (hover: hover)` and `:focus-visible`. No JavaScript and no tap-to-reveal. Category and place leave the tile entirely; `data-*` attributes stay for tests.

**Hierarchy by tokens.** Metadata uses `--step--1`/`--step--2` in `--color-muted`, weight 400, sentence case. The Joke on the City Note page drops from `--step-3`/800 to `--step-1`/600. Page headings drop to `--step-2`. Facts become label–value rows (`grid-template-columns: auto 1fr`), which also fixes the overlapping labels. All facts stay visible; a collapsed "Details" section was rejected as one more thing to discover.

**Palette.** Starting values, adjusted only if the contrast check fails:

| Token | Light | Dark |
|---|---|---|
| bg | `#faf8f5` | `#1c1b1a` |
| surface | `#fffefd` | `#262523` |
| text | `#33312e` | `#e9e5de` |
| muted | `#6b6760` | `#a9a49b` |
| border | `#e8e3db` | `#3b3935` |
| accent | `#9f5648` | `#e3a595` |
| accent-soft (new) | `#f4e0da` | `#43302c` |
| danger | `#a0454c` | `#e8969a` |
| focus | `#4a6fa5` | `#9db8e0` |

Origin colours (both themes): neglect `#c99449`, misuse `#8b7fc0`, municipal-made `#c96f80`, none `#8b96a5`. They are softer than today's but not near-white, because dots must read on the basemap. Selected pills use `accent-soft` with body text instead of solid black.

**Contrast and duplication are tested.** A unit test reads the tokens from `globals.css`, checks the 4.5:1 text pairs in both themes, and checks that `ORIGIN_COLORS`, the manifest and theme colours match the tokens.

**ADR.** A new ADR 0023 records photo-first with a pale palette. It adds to ADR 0010 and contradicts none.

## Risks / Trade-offs

- [Humour is less visible on touch screens] → chosen by the Owner; the Joke is one tap away.
- [Pale markers get lost on the map] → check cluster counts and dots on both basemap styles in a real browser; darken the stroke if needed.
- [Three-across tiles hide detail in some photos] → `legendary` tiles stay large; the City Note page shows the whole photo.
- [Owner pages change colour untested] → run the Owner e2e tests and look at capture and review once.
