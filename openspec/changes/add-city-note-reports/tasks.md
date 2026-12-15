# Tasks

Work in a worktree: `git worktree add ../city-notes-add-city-note-reports -b add-city-note-reports staging`, and run the app from a second stack (docs/development.md#a-second-stack) with Turnstile's testing keys. New feature tag: `// @feature City Note Reports (city-note-reports)`.

## 1. Terms and decision

- [ ] 1.1 Add **Report** to `GLOSSARY.md` (a Viewer's reason for taking a City Note off the site: reason, optional text; `open`, `dismissed` or `upheld`; _Avoid_: flag, complaint, takedown). Remove "report" from City Note's Avoid list, and say in the Viewer entry that Viewers can also report. Verify with `grep -n "Report" GLOSSARY.md`.
- [ ] 1.2 Write `docs/adr/0031-viewers-can-hide-a-city-note-with-one-report.md` (design D8), and add a line to ADR 0009 pointing to it. Verify that both files read correctly.

## 2. Data model

- [ ] 2.1 In `packages/core/src/db/schema.ts`, add the `report_reason` and `report_status` enums, the `city_note_report` table with its checks and indexes, and `city_note.reports_cleared_at` (design D1). Generate the migration with `drizzle-kit generate`. Verify it applies to the second stack's database, and that `\d city_note_report` shows the table.

## 3. Core: submit and decide

- [ ] 3.1 Add `RULES.reportSubmit` (3 per hour) to `ratelimit.ts`. Create `packages/core/src/reports.ts` with the input schema, `REPORT_TEXT_MAX`, `REPORT_DAILY_HIDE_CAP`, the pure `shouldHide`, and `submitReport` in the order of design D2 (advisory lock, row lock, public check, insert, hide). Reuse `createTurnstileVerifier`, `hashIp` and `clean` from `feedback.ts`, exporting `clean` if needed. Verify with `pnpm --filter @city-notes/core typecheck`.
- [ ] 3.2 Write the one unit test `packages/core/src/reports.test.ts` for `shouldHide` (design D7). Verify that it passes with `--maxWorkers=2` and that `pnpm test:budget` shows unit 40 of 44.
- [ ] 3.3 Add `listOpenReports`, `restoreReported` and `upholdReports` to `reports.ts`, and make `setHidden(…, false)` in `owner-review.ts` restore a City Note that has open Reports (design D6). Verify by running them against the second stack's database from a scratch script or the Owner page in 5.x.
- [ ] 3.4 Add the `reportedNotes` and `reportedHidden` counts to `owner-dashboard.ts`. Verify that the existing dashboard integration test still passes (only that file, 2 workers).

## 4. Viewer: the Report dialog

- [ ] 4.1 Add `apps/web/app/api/city-notes/[id]/reports/route.ts` (design D4): status map, `Retry-After`, `privateNoStore()`, and `revalidateTag` for `city-notes` and `city-note-{id}` when hidden. Verify with `curl` against the second stack, using the always-pass and always-fail Turnstile keys: 201 `{hidden:true}`, then the City Note gone from `/en` and its URL, plus 403, 404 for a Hidden id, and 429 on the fourth Report.
- [ ] 4.2 Move the Turnstile loading and rendering into `components/ui/use-turnstile.ts`, and switch `suggestion-form.tsx` to it. Verify that a Suggestion can still be sent on `/en/feedback` with the testing key.
- [ ] 4.3 Build `components/public/report-dialog.tsx` (Radix Dialog, a reason fieldset, a text field with a counter and a conditional "required", Turnstile mounted on open, both confirmations, `router.refresh()` after a hiding Report). Place it at the end of `note-detail.tsx`. Add the `report` text to `messages/en.ts` and `messages/el.ts`. Verify by observation in a second stack: on the full page, the wide-screen panel and the 390 px modal, in both Site Languages, focus returns to the Report button on close, `other` without text is refused, and the details page loads no Turnstile script until the dialog opens.

## 5. Owner: Reports page and links

- [ ] 5.1 Add `app/(owner)/[lang]/owner/reports/page.tsx` and `actions.ts` (Restore, Keep hidden; `requireOwner`, then `refreshPublic`), with text in `owner.en.ts` and `owner.el.ts`. Report text is plain text with `overflow-wrap: anywhere`. Verify by observation: grouped Reports, a `<script>` text shown literally, a 40-character word at 320 px without sideways scroll, Restore bringing the City Note back and a new Report then not hiding it, and Keep hidden leaving it off the Wall. Verify that `owner.int.test.ts` picks up the new page and still passes.
- [ ] 5.2 Add the Report tags and the link to the review item (`review/[id]/page.tsx`), the Reports entry to the Owner menu (Owner layout), and the Reports statistic and badge link to the dashboard. Verify by observation in both Site Languages that the badge counts match the database and that Greek labels do not break inside a word at 390 px.

## 6. Docs

- [ ] 6.1 Update `docs/architecture.md` (a second Viewer write path: Report → hide → revalidate) and the `apps/web/README.md` / `packages/core/README.md` layout sections for the new route, page and module. Verify that the documented paths exist. `DEPLOYMENT.md` and `.env.example` need no change (no new variables, design D3); confirm this by grepping for any new `process.env` reads.

## 7. Closing checks

- [ ] 7.1 Run `pnpm lint`, `pnpm typecheck` and `pnpm run test --maxWorkers=2`, then the affected integration files only (`owner.int.test.ts`, the dashboard and browse integration files). No e2e file covers the details or Owner pages changed here beyond the main journeys; run the e2e file for the details page if it touches `note-detail.tsx`'s markup. All pass, and `pnpm test:budget` reports at most 100.
- [ ] 7.2 Check that every touched file carries `@feature City Note Reports (city-note-reports)` and keeps its existing tags (`grep -rn "@feature City Note Reports" apps packages`). Check that `use-turnstile.ts` lists both Feedback Board and City Note Reports.
- [ ] 7.3 Run `graphify update .`, and confirm that GLOSSARY.md and ADR 0031 (tasks 1.1–1.2) match what was built.

## Workflow follow-up

- Merge the worktree branch into `staging`, then remove the worktree and the branch.
- Run `openspec-verify-change`, then archive and commit the synced specs.
