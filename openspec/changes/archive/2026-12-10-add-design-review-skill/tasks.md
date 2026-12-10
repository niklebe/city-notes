# Tasks

## 1. Docs and dependency

- [x] 1.1 Fetch FigCraft's MCP and CLI docs into `docs/vendor/figcraft/` and axe-core's Playwright docs into `docs/vendor/axe-core/`, with source URL and fetch date, and index both in `CLAUDE.md`; verify the files exist and the index links resolve.
- [x] 1.2 Add `@axe-core/playwright` to `apps/web` dev dependencies; verify `pnpm install` and `pnpm typecheck` pass.

## 2. Capture

- [x] 2.1 Add `apps/web/playwright.review.config.ts`, the `review:capture` script and `design-review/` in `.gitignore`; verify `pnpm test:budget` reports the same counts as before.
- [x] 2.2 Add the review seed in `apps/web/review/` (stress content, photo variants, `REVIEW_PHOTOS`, clean-up); verify on a `city-notes-review` stack that the wall, review queue and feedback board show it with photos, and that a photo served from `/img/` has no EXIF.
- [x] 2.3 Add the capture of every public and Owner screen, including the opened details, the filter sheet and the empty states, with the measurements; verify the screenshots and `measurements.json` appear in `design-review/<date>/`, and that a deliberately narrowed element is reported as overflow (then revert it).
- [x] 2.4 Add `@feature` tags to the new files, and document the command, `REVIEW_PHOTOS` and the review stack in `docs/development.md`; verify the documented commands run as written and leave no containers or volumes after `down -v`.

## 3. Skill

- [x] 3.1 Write `.claude/skills/design-review/SKILL.md` (modes `review`, `mockup`, `verify`; preflight; stack up and down; one heavy process at a time; no product code edits; hand-off to `openspec-propose`); verify it appears in a new session's skill list.
- [x] 3.2 Write `reference/checklist.md` (what to look for, the screenshot set, report format, severity, spec and ADR check) and `reference/figcraft.md` (connecting, import, rebuild with variables, audit, export, compare); verify every command named in them appears in `figcraft-cli commands` or the MCP tool list.

## 4. End to end

- [x] 4.1 Run `/design-review` on the current app and verify it writes a report whose findings each point to an existing evidence file; show the Owner the report.
- [x] 4.2 With FigCraft connected, run `mockup` on one finding and `verify` against an unchanged screen; verify a mockup PNG is exported and `inspect.compare` returns a result, and fix any step of the skill that did not work as written.
- [x] 4.3 Run `pnpm lint`, `pnpm typecheck`, `pnpm run test --maxWorkers=2`, check the `@feature` tags on touched files and run `graphify update .`; no e2e or integration file is affected.
