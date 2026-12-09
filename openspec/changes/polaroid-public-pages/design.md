# Design

## Context

See proposal.md. Styling is CSS Modules with tokens in `app/globals.css` and the generated `app/styles/utopia.css` (ADR 0010). `BrowseView` (client) holds the toolbar, the wall pane and the map pane; side by side from 60rem. Selecting on the map opens `PreviewCard` in a MapLibre `Popup`; wall tiles are plain `<a>` (a full document load). `cacheComponents` is on. The instant-print styles and the id-based tilt already exist (`map.module.css`, `angleFor` in `lib/pinned-photos.ts`).

Docs: `docs/vendor/nextjs/` intercepting routes, parallel routes and `default.js` (fetched 2026-12-09).

## Goals / Non-Goals

**Goals:** one visual language; details without losing the wall or map; shareable URLs unchanged; photos and map large, controls quiet.

**Non-Goals:** Owner layouts, basemap style, Pinned Photo placement, new fonts or dependencies, data or schema changes.

## Decisions

**Intercepting route plus a slot, in a route group.**

```
app/(public)/[lang]/
  (browse)/layout.tsx                      children + detail slot
  (browse)/page.tsx                        the wall and map (moved)
  (browse)/@detail/default.tsx             null
  (browse)/@detail/page.tsx                null (closes on filter/search navigation)
  (browse)/@detail/(.)notes/[id]/page.tsx  details, intercepted
  notes/[id]/page.tsx                      full page (unchanged URL)
```

A slot keeps its content on soft navigation to a route it does not match, hence the `page.tsx` returning null. The group keeps the slot off the feedback board. Alternatives: client state with `history.pushState` (needs a second, client-side rendering of the details and loses server rendering); a query parameter such as `?note=` (not the City Note's URL, so sharing and previews differ).

**One server component, three frames.** `NoteDetail` is extracted from the note page and used by the full page and the intercepted one. The layout renders the slot beside the page, and the wide panel portals into the wall's column: `BrowseView` hands the target element up through context. Rendering the slot node itself inside `BrowseView` left the home page's response streaming forever (Next.js 16.4, `cacheComponents`). A client `DetailFrame` renders it as an inline region (wide: moves focus to its heading, Escape closes) or a full-screen Radix Dialog (narrow). The server renders neither differently. The wall is hidden, not unmounted, so loaded pages survive; the window scroll position is saved on open and restored on close.

**History.** Wall tiles become `next/link` with `scroll={false}`; markers and Pinned Photos use `router.push`. When details are already open, selection uses `replace`, so one Back always returns to the wall. Close is `router.back()`: the slot only fills after a soft navigation, so there is always an entry to go back to.

**URL-dependent code.** `go()` builds `/{lang}` rather than `usePathname()`, which is the note URL while details are open. "Only this area" updates are held while details are open and applied on close, otherwise moving the map would close them. The map reads the selected id from the path.

**Selected marker.** A separate one-point GeoJSON source with a ring in the Origin colour, from the already loaded feed; independent of clustering. `easeTo` only when the point is outside the bounds.

**Mini map.** Omitted in the wide panel (the real map is beside it), kept on the full page and in the phone modal. Decided on the client so the panel never creates a second WebGL context.

**Prints.** A shared `Print` style (frame, margin, shadow) used by wall, details and Suggestion cards; the Pinned Photo keeps its own sizing. Wall: one column on narrow phones, more from about 16rem per print, square cropped photo, `legendary` spanning two columns, Joke clamped to four lines. Details no longer use `Print`. Tilt reuses the id hash, scaled to ±1–3°. Tokens: `--color-bg` as the table, `--color-paper` for frames in both themes with its own ink. Exact values are tuned against screenshots; a unit test enforces the contrast pairs.

**Pale palette.** Starting values, tuned against screenshots and held by the contrast test:

| Token | Light | Dark |
|---|---|---|
| bg | `#f5f2ec` | `#1c1b1a` |
| surface | `#fffefd` | `#262523` |
| text, ink | `#33312e` | `#e9e5de` (ink as light) |
| muted, ink-muted | `#6b6760` | `#a9a49b` (ink-muted as light) |
| border | `#e8e3db` | `#3b3935` |
| accent, ink-accent | `#9f5648` | `#e3a595` (ink-accent as light) |
| danger, ink-danger | `#a0454c` | `#e8969a` (ink-danger as light) |
| focus | `#4a6fa5` | `#9db8e0` |
| paper | `#fffefd` | as light |

Origin colours, both themes: neglect `#c99449`, misuse `#8b7fc0`, municipal-made `#c96f80`, none `#8b96a5`, kept in step in `lib/map-style.ts`. Cluster counts turn dark, as white fails on these. Manifest and theme colours follow `--color-bg`.

**Controls without boxes.** Text and icons on the page background; search is a borderless field with a leading magnifier. Selection is accent colour, weight and an underline (a check mark for filter options). Primary actions are bold accent text. Focus rings and 44 px targets stay. The filter badge is a plain accent number.

**Half-and-half home page.** From 60rem the browse grid is two equal columns with no outer padding on the right or bottom. Toolbar and wall share the left column, inset by `--grid-gutter`; the map pane is sticky below a header height token and fills the rest of the viewport. The window still scrolls, so scroll restoration and endless scroll are unchanged. "Only this area" moves from over the map into the toolbar, shown while the map is. Alternative: a separately scrolling list column, rejected because it changes both of those.

**Details as a post.** `NoteDetail` is one column: header line (the frames' back or close control, Category, most local place), photo, Joke at `--step-1`, Caption, facts at `--step-n1`/`--step-n2`, mini map. The 4:5 limit is CSS only (`width: 100%`, `max-height: 125cqi`, `object-fit: cover`). The full page is a centred column of about 40rem; the panel and modal use their whole width. Spacing uses the Utopia space pairs.

**ADRs.** 0023: details open through intercepting routes, no map popup. 0024: the public pages use the instant-print look on a pale palette, with unframed photos in details (adds to ADR 0010).

## Risks / Trade-offs

- [Interception behaves differently in a production build, behind Cloudflare, or from a note URL to a note URL] → spike first (task 1.1) against `next build`; check that RSC responses for a note URL are not served for a document load.
- [`cacheComponents` keeps hidden routes alive and the slot shows stale details] → covered by the spike and e2e tests for close, reopen and filter change.
- [Opening details re-renders or remounts the map] → e2e check that centre and zoom survive open and close.
- [In a half-width panel on a large screen a 4:5 photo is taller than the viewport] → accepted: the Owner asked for full width.
- [Pale pins get lost on the basemap] → check dots and clusters on both styles; darken the stroke if needed.
- [Borderless controls are not recognised as controls] → icons, accent colour and underlines; check the screenshots.
- [The footer pushes the sticky map up at the end of the wall] → accepted: only once the list is exhausted.
- [Tilted prints overlap neighbours or cause sideways scroll] → grid gap larger than the tilt's reach; checked at 320 px.
- [`image-first-public-pages` is applied first or in parallel] → remove it, or stop, before applying this change.

## Migration Plan

A normal image deploy; no data or configuration change. Rollback is the previous image.
