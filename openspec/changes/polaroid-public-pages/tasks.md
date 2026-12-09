# Tasks

## 1. Details routes

- [ ] 1.1 Confirm `image-first-public-pages` is removed and not applied; then spike the route group, slot and intercepted note route and verify against `next build` that soft navigation fills the slot, reload gives the full page, note-to-note replace works and Back clears it
- [ ] 1.2 Extract `NoteDetail`, move the home page into `(browse)`, add the slot files and `DetailFrame` (panel and modal), with the mini map only on the page and modal; verify with unit tests for the frame and `pnpm typecheck`
- [ ] 1.3 Make wall tiles links that open details, fix `go()` to target `/{lang}`, restore the scroll position on close; add e2e tests for panel, modal, Back, Escape, filter change, reload and new tab on desktop and phone viewports and verify they pass

## 2. Map

- [ ] 2.1 Replace the popup with navigation from markers and Pinned Photos, delete `PreviewCard`, `/api/notes/[id]` (and its `PUBLIC_ROUTES` entry) and unused messages; update `e2e/map.spec.ts` and verify it passes
- [ ] 2.2 Mark the selected City Note, move the map only when it is out of view, and hold "only this area" updates while details are open; add e2e checks for each and verify they pass

## 3. Print look

- [ ] 3.1 Add the colour tokens and shared print style and a contrast unit test; verify it passes
- [ ] 3.2 Restyle the wall, header and toolbar (tilted prints, Joke on the margin); add e2e checks for stable tilt, 44 px targets, no sideways scroll at 320 px and the first photo in the top quarter at 390×844, and verify they pass
- [ ] 3.3 Restyle City Note details (whole photo in a print, quiet facts, places on one line) in page, panel and modal; verify `e2e/public.spec.ts` passes
- [ ] 3.4 Restyle the filter sheet, feedback board, offline and not-found pages; verify `e2e/feedback.spec.ts` and `e2e/pwa.spec.ts` pass

## 4. Checks and docs

- [ ] 4.1 Screenshot every public page at 390 and 1440 px in both themes on a second stack, compare with the spec scenarios, and look at one Owner page for the new background
- [ ] 4.2 Run lint, typecheck, unit, integration and e2e tests (2 workers at most) and verify all pass
- [ ] 4.3 Add ADRs 0023 and 0024, update the Pinned Photo entry in `GLOSSARY.md`, `apps/web/README.md` and `docs/architecture.md`, check `@feature` tags on touched files and run `graphify update .`
