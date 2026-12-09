# Tasks

## 1. Details routes

- [x] 1.1 Confirm `image-first-public-pages` is removed and not applied; then spike the route group, slot and intercepted note route and verify against `next build` that soft navigation fills the slot, reload gives the full page, note-to-note replace works and Back clears it
- [x] 1.2 Extract `NoteDetail`, move the home page into `(browse)`, add the slot files and `DetailFrame` (panel and modal), with the mini map only on the page and modal; verify with unit tests for the frame and `pnpm typecheck`
- [x] 1.3 Make wall tiles links that open details, fix `go()` to target `/{lang}`, restore the scroll position on close; add e2e tests for panel, modal, Back, Escape, filter change, reload and new tab on desktop and phone viewports and verify they pass

## 2. Map

- [x] 2.1 Replace the popup with navigation from markers and Pinned Photos, delete `PreviewCard`, `/api/notes/[id]` (and its `PUBLIC_ROUTES` entry) and unused messages; update `e2e/map.spec.ts` and verify it passes
- [x] 2.2 Mark the selected City Note, move the map only when it is out of view, and hold "only this area" updates while details are open; add e2e checks for each and verify they pass

## 3. Print look

- [x] 3.1 Add the colour tokens and shared print style and a contrast unit test; verify it passes
- [x] 3.2 Restyle the wall, header and toolbar (tilted prints, Joke on the margin); add e2e checks for stable tilt, 44 px targets, no sideways scroll at 320 px and the first photo in the top quarter at 390×844, and verify they pass
- [x] 3.3 Restyle City Note details (whole photo in a print, quiet facts, places on one line) in page, panel and modal; verify `e2e/public.spec.ts` passes
- [x] 3.4 Restyle the filter sheet, feedback board, offline and not-found pages; verify `e2e/feedback.spec.ts` and `e2e/pwa.spec.ts` pass

## 4. Checks and docs

- [x] 4.1 Screenshot every public page at 390 and 1440 px in both themes on a second stack, compare with the spec scenarios, and look at one Owner page for the new background
- [x] 4.2 Run lint, typecheck, unit, integration and e2e tests (2 workers at most) and verify all pass
- [x] 4.3 Add ADRs 0023 and 0024, update the Pinned Photo entry in `GLOSSARY.md`, `apps/web/README.md` and `docs/architecture.md`, check `@feature` tags on touched files and run `graphify update .`

## 5. Second round: pale, uncluttered layout

- [ ] 5.1 Apply the pale tokens, Origin colours, dark cluster counts and manifest and theme colours; extend the contrast test to the cluster counts and the duplicated colours and verify it passes
- [ ] 5.2 Remove borders and fills from the toolbar, filter sheet, wall, details and feedback controls, with the selected states; verify `e2e/public.spec.ts` and `e2e/feedback.spec.ts` pass
- [ ] 5.3 Split the home page in half with the full-bleed sticky map and move the toolbar and "only this area" into the wall's column; add e2e checks for the widths, map edges and phone views and verify they and `e2e/map.spec.ts` pass
- [ ] 5.4 Rebuild City Note details as a post (header line, full-width unframed photo limited to 4:5, Joke, Caption, facts) in page, panel and modal; add e2e checks for photo width and crop and verify they and the frame unit tests pass
- [ ] 5.5 Screenshot every public page at 390 and 1440 px in both themes on a second stack, compare with the spec scenarios, and look at one Owner page
- [ ] 5.6 Run lint, typecheck, unit, integration and e2e tests (2 workers at most) and verify all pass
- [ ] 5.7 Update ADR 0024, `apps/web/README.md` and `docs/architecture.md`, check `@feature` tags on touched files and run `graphify update .`
