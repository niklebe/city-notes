# Tasks

## 1. Reload loop

- [x] 1.1 In a second stack, run the reproduction from design.md and see the loop; set `turbopackFileSystemCacheForDev: false` with its comment; run it again three times and see one load each; note it in `docs/development.md` troubleshooting

## 2. Palette

- [x] 2.1 Apply the new colour tokens, `theme-colors.ts` and Origin colours; verify every text colour and cluster count reaches 4.5:1 against its ground in both themes, control backgrounds included, with a throwaway script, and the four Origins are distinct on a screenshot of wall and map

## 3. Controls

- [x] 3.1 Add `components/ui/` (button, field, select, checkbox styles and Radix wrappers); verify keyboard use and form submission in the browser
- [x] 3.2 Move the public pages to them: wall toolbar, filter sheet with the place checklists, details controls, feedback board, offline and not-found; verify `e2e/public.spec.ts` and `e2e/feedback.spec.ts` pass and, in the browser, the filter URL is unchanged
- [x] 3.3 Move the header, Owner row and Owner pages to them: sign-in, dashboard, capture, review, moderation; disable submit until hydrated where Radix fields are used; verify the sign-in, capture, outbox and review specs pass and, in the browser, a select and a checkbox are saved

## 4. Wall

- [x] 4.1 Change the grid, print frame, gaps and image `sizes`; verify in the browser three across and no sideways scroll at 320 and 390 px, and at least three at 1440 px

## 5. Checks and docs

- [x] 5.1 Replace stray literal sizes in CSS modules with Utopia tokens; verify by searching the modules for `px` and `rem`
- [x] 5.2 Add ADR 0026, mark ADR 0024's superseded points, update `apps/web/README.md`
- [x] 5.3 Screenshot home, filter sheet, feedback and review at 320, 390 and 1440 px in both themes, with the first photo still in the top quarter on 390×844
- [x] 5.4 Run lint, typecheck, the unit tests and the affected e2e files (2 workers at most), one at a time, and verify all pass
- [x] 5.5 Check `@feature` tags on touched files and run `graphify update .`
