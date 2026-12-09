# Design

## Context

See proposal.md. Styling is CSS Modules with tokens in `app/globals.css` and the generated `app/styles/utopia.css` (ADR 0010). `BrowseView` (client) holds the toolbar, the wall pane and the map pane; side by side from 60rem. Selecting on the map opens `PreviewCard` in a MapLibre `Popup`; wall tiles are plain `<a>` (a full document load). `cacheComponents` is on. The instant-print styles and the id-based tilt already exist (`map.module.css`, `angleFor` in `lib/pinned-photos.ts`).

Docs: `docs/vendor/nextjs/` intercepting routes, parallel routes and `default.js` (fetched 2026-12-09).

## Goals / Non-Goals

**Goals:** one visual language; details without losing the wall or map; shareable URLs unchanged.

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

**Prints.** A shared `Print` style (frame, margin, shadow) used by wall, details and Suggestion cards; the Pinned Photo keeps its own sizing. Wall: one column on narrow phones, more from about 16rem per print, square cropped photo, `legendary` spanning two columns, Joke clamped to four lines. Tilt reuses the id hash, scaled to ±1–3°. Tokens: a warmer, slightly darker `--color-bg` as the table, `--color-paper` `#fbfaf6` for frames in both themes with its own dark ink; Origin colours unchanged, since pins and clusters already read well. Exact values are tuned against screenshots; a unit test enforces the contrast pairs.

**ADRs.** 0023: details open through intercepting routes, no map popup. 0024: the public pages use the instant-print look (adds to ADR 0010).

## Risks / Trade-offs

- [Interception behaves differently in a production build, behind Cloudflare, or from a note URL to a note URL] → spike first (task 1.1) against `next build`; check that RSC responses for a note URL are not served for a document load.
- [`cacheComponents` keeps hidden routes alive and the slot shows stale details] → covered by the spike and e2e tests for close, reopen and filter change.
- [Opening details re-renders or remounts the map] → e2e check that centre and zoom survive open and close.
- [Tilted prints overlap neighbours or cause sideways scroll] → grid gap larger than the tilt's reach; checked at 320 px.
- [`image-first-public-pages` is applied first or in parallel] → remove it, or stop, before applying this change.

## Migration Plan

A normal image deploy; no data or configuration change. Rollback is the previous image.
