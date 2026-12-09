# Tasks

## 1. Palette

- [ ] 1.1 Apply the design.md palette to `globals.css`, `lib/map-style.ts`, `app/manifest.ts`, layout theme colours, `map.module.css` and `pin-map.tsx`; add a unit test for contrast and colour agreement and verify it passes

## 2. Photo wall

- [ ] 2.1 Make the wall a square photo-only grid with 2×2 `legendary` tiles, hover/focus Joke and updated `sizes`; update `e2e/public.spec.ts` with checks for three columns at 390 px and the tile's accessible name, and verify it passes
- [ ] 2.2 Compact the header, toolbar, view toggle, result count and footer; verify the first photos start in the top quarter at 390×844 and every control is at least 44×44 px

## 3. Other public pages

- [ ] 3.1 Restyle the City Note page (photo first and fully visible on a phone, modest Joke and Caption, label–value fact rows); add e2e checks for no sideways scroll at 320 px and verify they pass
- [ ] 3.2 Restyle the feedback board (heading, filter pills, cards, form) and the offline page; verify `e2e/feedback.spec.ts` and `e2e/pwa.spec.ts` pass
- [ ] 3.3 Restyle the map toggle, preview card and status to match; verify `e2e/map.spec.ts` passes and look at markers and clusters in a real browser on light and dark

## 4. Checks

- [ ] 4.1 Retake screenshots of wall, map, City Note, feedback and offline at 390 and 1440 px in both themes, and compare them with the `public-visual-design` scenarios
- [ ] 4.2 Run lint, typecheck, unit tests and e2e (2 workers at most), including the Owner e2e tests, and verify all pass
- [ ] 4.3 Add `docs/adr/0023-photo-first-pale-public-design.md`, update `apps/web/README.md` if it describes the wall, check `@feature` tags on touched files and run `graphify update .`
