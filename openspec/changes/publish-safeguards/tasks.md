# Tasks

Work in a worktree: `git worktree add ../city-notes-publish-safeguards -b publish-safeguards staging`. Run the app from a second stack (docs/development.md#a-second-stack). New feature tag: `// @feature Legal Notices (legal-notices)`. The Blur and settle work carry `City Note Analysis (city-note-analysis)`, and the image route and purge carry `Platform Infrastructure (platform-infrastructure)`. Use graphify (`graphify query`, `explain`) before reading source files, and run `graphify update .` after code changes.

## 1. Terms and decision

- [x] 1.1 Add **Blur** to `GLOSSARY.md`: the Owner's permanent pixelation of chosen areas of a City Note's photo, with no unblurred copy kept; _Avoid_: redact, mask, censor. Add the review reason `faces_or_plates` wherever the glossary lists review reasons. Verify with `grep -n "Blur\|faces_or_plates" GLOSSARY.md`.
- [x] 1.2 Write the ADR (design D9) under the next free number in `docs/adr/`. Check `ls docs/adr` and the state of `add-city-note-reports`'s ADR first, so the two do not collide. Verify that the file reads correctly and that the decision, rejected alternatives and cost are each one short paragraph.

## 2. Faces and plates hold a City Note (L2 and settle)

- [x] 2.1 Add nullable `faces_visible` and `plates_visible` to `judgement` in `packages/core/src/db/schema.ts`, and generate the migration with `drizzle-kit generate`. Verify that it applies to the second stack's database and that `\d judgement` shows both columns.
- [x] 2.2 Extend the L2 output schema and the Judgement result in `analysis/types.ts`, ask both questions in `prompts.ts` with L1's wording, store them in the judge stage, and move `L2_PROMPT_VERSION` to `l2p4` in `versions.ts`. Re-record or adjust the L2 fixtures under `analysis/__fixtures__` so they carry the new fields (no paid call if editing the JSON suffices). Verify with `pnpm --filter @city-notes/core typecheck` and the adapter unit test file alone (`--maxWorkers=2`).
- [x] 2.3 Add the `faces_or_plates` reason to `ReviewReason` and the check before the final publish in `decideSettle` (design D1). Add the two rows to the existing table in `settle.test.ts`. Show the reason's label on the Owner review list and item in `owner.en.ts` / `owner.el.ts`. Verify that `settle.test.ts` passes and `pnpm test:budget` still shows unit 41 (rows added, no new test).
- [x] 2.4 Update `docs/architecture.md` where it describes L3, so it mentions the face and plate hold. Verify by reading the section.

## 3. Captions make no claims of fact

- [x] 3.1 Add the claims-of-fact rule to the "Guardrails for captions" section in `prompts.ts` (design D3), shipped under the same `l2p4`. Verify by running the evaluation set once, within its budget (`docs/development.md`, paid scripts). Category accuracy must stay within the last recorded run's margin, and no Caption in the output may state a duration, responsibility or complaint that its Remark does not give. Record the run's result in the change's notes for verify.
  - **Outcome (2026-12-16):** not run. No Evaluation Set exists yet, so there is no baseline to compare with. The Owner accepted the rule without a run; the first Evaluation reads the Captions for claims of fact (`TESTING.md`, "Status").

## 4. Blur

- [x] 4.1 Fetch sharp's docs for `extract`, `resize` (kernels), `composite` and `jpeg` into `docs/vendor/sharp/`, with the source URL and fetch date, and add the index line to CLAUDE.md. Verify that the files exist and that the index line links to them.
- [x] 4.2 Create `packages/core/src/blur-photo.ts` (`blurPhoto(db, storage, id, rects)`): validate at most 20 fractional rectangles, grow each by 8% with a 24 px minimum, pixelate to at most 6 averaged blocks across the shorter side (enlarged with `nearest`), encode the new JPEG original, rebuild the variants and analysis JPEG with `processPhoto`, write them in the design D2 order, delete the old original if its extension differed, and bump `photo_version`. Return `not-found`, `invalid-rects` or `photo-unreadable` as results. Verify with `pnpm --filter @city-notes/core typecheck`.
- [x] 4.3 Write the one new unit test `packages/core/src/blur-photo.test.ts` (design D8): the blurred area has low variance in every variant and in the stored original, and the rest is unchanged within JPEG tolerance. Verify that it passes with `--maxWorkers=2` and that `pnpm test:budget` shows unit 42 of 44 (43 if `add-city-note-reports` has landed).
- [x] 4.4 Build `BlurEditor` (client component, drawing on the 1600 px variant, keyboard nudge and remove for a focused box, Save) and the `blur` server action in `review/[id]/actions.ts` (`requireOwner`, `blurPhoto`, revalidate tags, purge from group 5). Put both on the review item next to Change photo, with text in `owner.en.ts` / `owner.el.ts`, including the warning that a blur cannot be undone except with Change photo. Verify by observation in a second stack:
  - a plate blurred on a held City Note, then published, shows pixelated at 320/800/1600;
  - no row is added to `judgement` or `triage`;
  - the editor works by touch at 390 px and by keyboard.
- [x] 4.5 Describe the Blur path in `docs/architecture.md` (the path of a City Note), and update `apps/web/README.md` and `packages/core/README.md` where they list Owner actions or core modules. Verify by reading.

## 5. Image route and edge purge

- [x] 5.1 Add `CLOUDFLARE_ZONE_ID` and `CLOUDFLARE_PURGE_TOKEN` (both optional) to the env schema in `packages/core/src/env.ts`, the web service in `compose.yaml`, and `.env.example` with a comment. Verify that `docker compose config` shows them for web and that typecheck passes.
- [x] 5.2 Create `apps/web/lib/cdn-purge.ts` (`purgeNoteImages(id)`: prefix purge of `{SITE_URL host}/img/{id}/`, 3 retries with backoff, a warning log on failure, and a single "not configured" log when the variables are unset; design D4). Call it after `hide`, `blur` and `changePhoto` in `review/[id]/actions.ts`. Verify in a local stack that the actions succeed and log "not configured".
- [x] 5.3 Make `serveVariant` take an `isPublic(id)` lookup through `public_city_note`, and serve non-public City Notes only to a signed-in Owner with `private, no-store`, with the existing 404 for everyone else. Verify with `curl` against the second stack: a public variant gets 200 immutable; a hidden City Note's variant gets 404 without a session and 200 `private, no-store` with the Owner's cookie; the review item still shows held photos.
- [x] 5.4 Add a "Cloudflare cache purge token" step to `DEPLOYMENT.md` (a zone-scoped token with only Cache Purge; set both variables on the web app in Coolify), and add the variables to `docs/development.md` where env variables are listed. Verify by reading. There is no staging website, so this check is a first-time check in `DEPLOYMENT.md` after the first production deploy: check `cf-cache-status` on an old `?v=` URL after a Blur and after a Hide (design D4; fall back to the single-file purge if the prefix does not cover the query strings).

## 6. Operator details and the privacy-and-contact page

- [x] 6.1 Add the `legal` block to `cityEntrySchema` in `packages/core/src/city.ts` (design D5), and give the `athens` entry visibly placeholder values plus the real supervisory authority. Verify that start fails with a clear message when `legal.contactEmail` is removed, and passes with it.
- [x] 6.2 Write the `privacy` section of `messages/en.ts` and `messages/el.ts`, natively in each language, covering every item of the spec's "The page explains what is collected" and "The page explains safeguards and rights", with `#contact` and the other section ids. Check the processors listed against `.env.example`. Build `app/(public)/[lang]/privacy/page.tsx` with metadata and public cache headers. Verify by observation in both Site Languages at 320 and 1440 px, and that the response is edge-cacheable like the wall.
- [x] 6.3 Add the privacy link to the footer row with the sign-in link in `(public)/[lang]/layout.tsx` and its CSS module. Rebase onto any committed change to `layout.module.css` first, and do not touch uncommitted edits from other sessions. Verify by observation: Greek and English at 320 and 1440 px, both links on their own row starting at the left edge, wrapping without overflow.
- [x] 6.4 Add the "how to object to a Suggestion" line with the `#contact` link on the feedback board, in both message catalogues. Verify by observation in both Site Languages.

## 7. AI caption label

- [x] 7.1 Add `captionSource` to `apps/web/lib/caption.ts`, and show the label with its tooltip after a generated Caption in `note-detail.tsx`, with text in both catalogues (design D7). Verify by observation in a second stack: a City Note with only an L2 Caption shows the label, one with a Remark and one with a caption Override show none, and this holds on the full page, the panel and the modal.

## 8. Owner guidance

- [x] 8.1 Add to `docs/operations.md`:
  - a **capture checklist**: public ground only; no military or "photography prohibited" areas; no drones; no commercial use of photos of archaeological sites; people and plates are held for Blur;
  - a **pre-launch legal checklist**: fill in the City Entry's `legal` block; get a dedicated contact address; have a Greek media or data-protection lawyer read the privacy page, the landing copy and the Caption rules; confirm that versioning is off on the photo bucket and that any bucket backup has a retention limit; set the purge token; sweep the already-published City Notes with face or plate flags (Blur or Hide).

  Add a pointer to this checklist in `DEPLOYMENT.md` before the first promotion step. Verify by reading.
- [x] 8.2 If it fits beside the low-confidence filter without layout changes, add a "face or plate seen" filter to the Owner review list (design, Open Questions). Otherwise write the one-off SQL for the sweep in the operations checklist. Verify that the sweep lists the expected City Notes in the second stack.

## 9. Closing checks

- [x] 9.1 Run `pnpm lint`, `pnpm typecheck` and `pnpm run test --maxWorkers=2`, then `pnpm test:budget` (unit at most 44, total at most 100). Run the affected integration files alone with 2 workers: `browse.int.test.ts`, `owner.int.test.ts`, `owner-review.int.test.ts` and `pipeline.int.test.ts`. Run the e2e files covering the wall, details and review. Verify that all pass.
- [x] 9.2 Check the `@feature` tags on every file touched (`git diff --name-only staging`), adding `Legal Notices (legal-notices)`, `City Note Analysis (city-note-analysis)` or `Platform Infrastructure (platform-infrastructure)` where the file now serves that feature. Verify with `grep -rn "@feature Legal Notices" apps packages`.
- [x] 9.3 Confirm that `GLOSSARY.md`, the new ADR, `docs/architecture.md`, `docs/development.md`, `docs/operations.md`, `DEPLOYMENT.md` and the READMEs reflect the change. Run `graphify update .`. Verify by reading the diff of `docs/`.

## Workflow follow-up

- Merge the worktree branch into `staging` locally, remove the worktree, and delete the branch.
- After deploying to staging, do the `cf-cache-status` check from 5.4 before any `staging:main` promotion.
- Run `openspec-verify-change`, then archive and commit the synced specs.
- Before launch, the Owner works through the pre-launch legal checklist (8.1), including the lawyer review.
