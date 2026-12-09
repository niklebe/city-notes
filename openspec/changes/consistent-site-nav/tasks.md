# Tasks

## 1. Shared header

- [ ] 1.1 Confirm `polaroid-public-pages` is applied; extract `SiteHeader` (with current-page marking and its own styles) from the public layout and use it there; verify with a unit test for the marking and `e2e/public.spec.ts`
- [ ] 1.2 Add the not-found page and catch-all, and the header on the offline page; verify with e2e checks for a 404 with the header, `/{lang}/start` and `/{lang}/owner` still answering, and `e2e/pwa.spec.ts`

## 2. Owner screens

- [ ] 2.1 Use `SiteHeader` in the Owner layout with the Owner row (not on sign-in) and add its messages in every language; remove `LanguageBar` and the "Capture" and "home" one-off links with their unused messages; verify with updated `e2e/owner-language.spec.ts` and `e2e/review.spec.ts`
- [ ] 2.2 Add Sign out with its failure message; verify with an e2e test that signs in with its own session (not the shared one), signs out and is redirected from the review queue, and a unit test for the failure
- [ ] 2.3 Disable header and Owner row controls while capture holds an unsaved photo, replacing the capture screen's own switch; verify with unit tests for hold, save and discard and `e2e/capture.spec.ts`

## 3. Checks and docs

- [ ] 3.1 Add an e2e check at 320 px in every language for no sideways scroll, all entries visible and 44 px targets; screenshot a public page, an Owner screen and capture at 390 and 1440 px in both themes
- [ ] 3.2 Run lint, typecheck, unit, integration and e2e tests (2 workers at most) and verify all pass
- [ ] 3.3 Update `apps/web/README.md`, check `@feature Site Navigation (site-navigation)` and the other tags on touched files, and run `graphify update .`
