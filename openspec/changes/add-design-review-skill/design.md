# Design

## Context

- `figcraft-cli` 0.20.0 is installed. Its MCP server works on design layers and images and has no HTML import. `design.audit` and `inspect.contrast` need layers; `inspect.compare` takes a screenshot and a frame. Headless mode needs an automation read root and write root.
- The e2e suite already has what a capture needs: a production server on port 3400 against the compose stack (`apps/web/playwright.config.ts`), an Owner sign-in in `e2e/global-setup.ts`, a City Note seeder in `e2e/public-seed.ts` (rows only, no photos) and synthetic JPEGs in `@city-notes/core/testing/photos`.
- Host-side tools read `.env.example` and follow the `DEV_*_PORT` variables, so they can be pointed at a second stack.
- The machine allows one heavy process at a time.

## Goals / Non-Goals

**Goals:** one command produces the evidence; findings are traceable to a screenshot or measurement; a run costs no money and leaves no stack behind.

**Non-Goals:** visual regression testing or CI gates; reviewing production or real data; a mirror of the whole UI kept in FigCraft; editing the user's MCP configuration; judging screen-reader or real-device behaviour (those stay on the checklist in `docs/operations.md`).

## Decisions

**The capture is a Playwright run of its own, not part of the suite.** `playwright.review.config.ts` spreads the e2e config (same server, port, global setup) and sets `testDir: './review'`, `testMatch: '*.capture.ts'`, one worker. It asserts nothing: faults are written to a report, so one bad screen does not stop the run. Because the budget script lists only the default config and Vitest, these files are not counted; they are not tests, and no assertion may be added to them. Rejected: a standalone Node script, which would repeat the server, sign-in and viewport handling.

**Own stack, services only.** `docker compose --env-file .env.example -p city-notes-review up -d postgres redis s3 s3-buckets` on its own ports, then `down -v`. No `web` or `worker` container: the server runs on the host as in e2e, so no job can reach a model or the geocoder, and nobody's data is touched. Rejected: reusing the running dev stack, which has unpredictable content.

**Seeded content designed to stress the layout.** About two dozen published City Notes with every Ridiculousness and several Categories, long Greek and English Captions, a few on one spot; City Notes in the review queue; Suggestions in each moderation state; and one capture of each public page with nothing seeded. Photos are written as the three WebP variants through `createStorage` and `variantKey`. They are synthetic by default; `REVIEW_PHOTOS=<dir>` uses the Owner's own photos, re-encoded so EXIF is dropped and never committed, because random shapes cannot be judged as a photo wall.

**Measure everything, look at little.** Every screen is measured at 320, 390, 768 and 1440 px, light and dark, in each Site Language of the City Entry (read from the configuration, never named in code). Claude reads a fixed set: every screen at 390 and 1440 px light in the default language, plus 320 px, dark and the other language for the wall and the note details. More are opened only to confirm a measurement.

**Measurements:** horizontal overflow, tap targets under 24 px, `@axe-core/playwright` (contrast, names, roles, labels), console errors, and more than one load of a page. The map is captured with the real basemap, so it needs the network.

**One report format.** `design-review/<date>/report.md` (git-ignored, with the screenshots and measurements). Each finding: id, screen, widths/theme/language, evidence file, source (`measured` or `seen`), severity (high: a main journey is blocked or text is unreadable; medium: hard to use or inconsistent; low: polish), related spec or ADR, and whether it reverses a decision.

**FigCraft only for chosen findings.** The Owner picks findings; Claude imports the screenshot, rebuilds that screen as layers with variables for the colours and the Utopia values at 320 and 1440 px, runs `design.audit` on the variant, and shows it beside the original. Without a connected server the skill says how to start it and stops that mode only. The approved mockup is exported as PNG into the follow-up change's folder. **verify** runs the capture again and uses `inspect.compare` against the approved frame.

**One skill in the repo.** `SKILL.md` holds the three modes and the guard rails; `reference/` holds the review checklist and the FigCraft steps, read only when needed. Rejected: three skills, which would repeat the setup; a global skill, since it depends on this repo's stack and specs.

## Risks / Trade-offs

- A rebuilt screen is an approximation → findings are confirmed on the screenshot of the real app, and the mockup is a proposal, not evidence.
- Visual judgement varies between runs → the checklist fixes what is looked at, and measured findings are repeatable.
- `figcraft-cli` changes between releases → the skill lists commands with `list_commands` before relying on one, and the docs are vendored with their fetch date.
- Screenshots of real photos are read by the model → the skill says so before using `REVIEW_PHOTOS`.
- The capture takes a few minutes and a build → `review` accepts a screen name to capture only that one.
