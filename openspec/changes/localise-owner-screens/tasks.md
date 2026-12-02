# Tasks

## 1. Localised Owner routes

- [ ] 1.1 Move public pages to `app/(public)/[lang]` and Owner pages to `app/(owner)/[lang]/owner` with their own root layout (D1), leaving `~offline` unprefixed; verify `pnpm typecheck`, `pnpm build` and unchanged public URLs
- [ ] 1.2 Narrow the public cache rule and add private Owner rules, and widen the service worker matcher (D3); verify unit tests in `cache-headers.test.ts` show every `/owner`, `/el/owner` and `/en/owner` path matches private rules only
- [ ] 1.3 Redirect `/owner/…` in `proxy.ts` and carry the locale through `requireOwnerPage`, sign-in, links and Server Actions (D2); verify `owner.int.test.ts` still refuses every Owner page and action without a session and sends `/el` pages to the Greek sign-in
- [ ] 1.4 Add end-to-end tests for the redirect with query, Greek sign-in to Greek capture, the private header on `/el/owner/review` and the installed app's start URL; verify `pwa`, `sign-in` and the new tests pass

## 2. Greek and English Owner screens

- [ ] 2.1 Add `owner.{en,el}` catalogues and use them on sign-in, Owner home and feedback moderation, with localised titles (D4); verify unit tests for catalogue shape and a Playwright check of moderation in Greek
- [ ] 2.2 Localise the capture screen, manual coordinates, Captured at field, pin map and outbox states; verify `capture-screen.test.tsx` passes in English and covers the Greek warnings and states
- [ ] 2.3 Return both languages from `owner-review.ts` and localise the review queue and City Note review, including Taxonomy names, reasons, places, address and dates (D5); verify integration tests and a Playwright test showing "Tositsa" on `/en` and "Τοσίτσα" on `/el`, with all four Override text fields present in both
- [ ] 2.4 Add the language switch (D6); verify Playwright tests that the choice carries to the public site and that the switch is unavailable while a chosen photo is unsaved
- [ ] 2.5 Make the offline page pick its language (D7); verify a Playwright test of an offline launch with the Greek choice remembered, and one with an `/en` address

## 3. Docs and integration checks

- [ ] 3.1 Update `apps/web/README.md` (routes), `docs/architecture.md` (locales, caching) and `docs/development.md`; add an ADR (next free number) that every page, Owner included, carries the locale in its path and how Owner paths are kept out of public caching; verify links resolve
- [ ] 3.2 Run `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, unit, integration and end-to-end tests; check `@feature Owner Interface Language (owner-interface-language)` on every touched code file; run `graphify update .`; verify all pass or report the failures
