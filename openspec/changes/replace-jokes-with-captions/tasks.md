# Tasks

Start only after `polaroid-public-pages` is archived.

## 1. Analysis and data

- [x] 1.1 Remove the Joke from the L2 schema, prompt, fixtures, sample scripts and City Entry (`jokeVoice`), write the new Caption rules and bump `L2_PROMPT_VERSION`; verify the adapter, prompt, city and pipeline tests pass
- [x] 1.2 Add the migration (drop the Joke columns, add `caption_override` to the view, rebuild the trigger and search documents) and update the Drizzle schema, queries and Owner review code; verify the schema, browse, search and review integration tests pass, including an upgrade of a database with data

## 2. Caption and public views

- [x] 2.1 Add the one caption function and use it for alt text, details, metadata and the review queue; verify unit tests cover Override, Remark, generated and language fallback
- [x] 2.2 Make wall prints photo-only and rebuild details (header line as heading, caption as body text, no Remark block); update the e2e seed, `e2e/public.spec.ts`, `e2e/details.spec.ts`, `e2e/look.spec.ts` and `e2e/map.spec.ts` and verify they pass
- [x] 2.3 Remove the Joke fields and strings from the Owner review screen, add the Remark notes on review and capture, and fix the search placeholder in every language pack; verify `e2e/review.spec.ts` and `e2e/owner-language.spec.ts` pass

## 3. Checks and docs

- [x] 3.1 Screenshot the home page and a City Note, with and without a Remark, at 390 and 1440 px in both themes on a second stack and compare with the spec scenarios
- [x] 3.2 Ask the Owner whether to run the paid sample; if yes, run it and check the Captions in both languages against the spec, if no, record that it was skipped — skipped (the Owner's choice, 2026-12-10); the new Caption prompt has not run against the real models
- [x] 3.3 Add ADR 0025 with pointers from 0004 and 0005; update `GLOSSARY.md` (Caption, Remark, Override, Wall, Site Language; Joke retired), `README.md`, `CLAUDE.md`, `docs/architecture.md`, `docs/development.md` and the package READMEs; verify `grep -rniI joke` finds only history (migrations, ADRs, archives, vendor docs, the retired term)
- [x] 3.4 Run lint, typecheck, unit, integration and e2e tests (2 workers at most), check `@feature` tags on touched files and run `graphify update .`
