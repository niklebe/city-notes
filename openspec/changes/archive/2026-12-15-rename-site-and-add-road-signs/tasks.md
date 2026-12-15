# Tasks

## 1. Name

- [x] 1.1 Make `siteName` per language in `packages/core/src/city.ts` and the test cities, set "ΠαρΟδία" / "ParoAdy" and `shortName` "ParoAdy" in `cities.config.ts`; verify `pnpm typecheck` points at every reader and then passes
- [x] 1.2 Update the readers (site copy, manifest, offline layout and notice, sign-in page, worker log, Analysis prompt) and verify titles and header read the right name on `/en`, `/el`, offline and sign-in pages, and `/manifest.webmanifest` says "ParoAdy"
- [x] 1.3 Rename the expectation in `apps/web/e2e/pwa.spec.ts`, and replace "Ridiculous Athens" in README, CLAUDE.md, GLOSSARY.md and docs (not `docs/archive/`, ADR text or the Ridiculousness term); verify with `grep -rn "Ridiculous Athens"`

## 2. Signs

- [x] 2.1 Add the sign tokens to `globals.css` and `components/ui/sign.module.css`; write `docs/adr/0027-*.md`; verify contrast of both plates
- [x] 2.2 Header: name plate and direction signs, current and unavailable states; verify at 320, 390, 768 and 1440 px, both languages and themes, at most two rows, 44 px targets, the name not uppercased
- [x] 2.3 Details: place name plates replace the "·" list; verify on page, panel and modal at 320 and 1440 px that each plate links to its filtered wall
- [x] 2.4 Headings: sign class on each `h1` listed in design.md; verify long Greek headings wrap at 320 px and arrows are not announced

## 3. Checks

- [x] 3.1 Check the `@feature` tags on touched files; run `pnpm lint`, `pnpm typecheck`, `pnpm run test --maxWorkers=2`, then the PWA, browse and feedback e2e files with 2 workers at most; all pass
- [x] 3.2 Run a `design-review` on the header, details and heading screens and fix what it finds in the signs (report `design-review/2026-12-15/report.md`: F1 quieter place plates with an invisible 44 px target, F2 borderless heading signs, F3 language switch beside the name on phones, F4 inverted current sign, F5 Greek municipality names keep "ΔΗΜΟΣ")
