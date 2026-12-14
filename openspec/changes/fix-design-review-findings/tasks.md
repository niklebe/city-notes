## 1. Setup
- [ ] 1.1 Create the worktree (`git worktree add ../city-notes-fix-design-review-findings -b fix-design-review-findings staging`); copy the F4 mockup PNG and `.figcraft` into `openspec/changes/fix-design-review-findings/mockups/`.
- [ ] 1.2 Settle with the Owner: F14, F19, F22, F23 options and F10 (design.md, Choices to settle). Record the answers in design.md.

## 2. Owner screens
- [ ] 2.1 F1: moderation cards break long words and stay inside their column (`feedback.module.css`, moderation page); check at 320 and 390 px with the 40-character name.
- [ ] 2.2 F2: dashboard tile grid and labels (`dashboard.module.css`); check English and Greek at 320, 390, 768.
- [ ] 2.3 F22: one name for the feedback area in `en.ts` and `el.ts` (menu, heading, dashboard tile, section).
- [ ] 2.4 F4: the shared boxed back control on the review item.
- [ ] 2.5 F15, F16, F21: review item type, spacing, Attribute row, caption fields, no layer codes (`review.module.css`, review `[id]/page.tsx`, `labels.ts`, messages).
- [ ] 2.6 F17: "No photo" placeholder for a failing or missing queue thumbnail.
- [ ] 2.7 F18, F20: capture helper text, counter and the disabled-Save hint (`capture-screen.tsx`, `capture.module.css`, messages).

## 3. Public screens
- [ ] 3.1 F5: search placeholder shortened, hint kept as the accessible description (en, el).
- [ ] 3.2 F6: the empty wall states and "Clear filters" (`wall.tsx`, `browse-view.tsx`, messages).
- [ ] 3.3 F19: the chosen way to reach the Suggestion form on phones (`suggestion-form.tsx` and the feedback page).
- [ ] 3.4 F12: status under the title on every card (`suggestion-card.tsx`, `feedback.module.css`).
- [ ] 3.5 F7, F8: header at 320 px and the footer's own row for the sign-in link.
- [ ] 3.6 F9, F11: place list without separators; address spanning the facts row (`note.module.css`, `note-detail.tsx`).
- [ ] 3.7 F3: the mini-map's semantics (`note-mini-map.tsx`, `mini-map.tsx`).
- [ ] 3.8 F13: card padding token for text cards (not-found, offline, empty states, form).
- [ ] 3.9 F14: the offline page as chosen (`components/pwa/offline-notice.tsx`, messages).
- [ ] 3.10 F23: the map key as chosen (`city-map.tsx`, `map.module.css`, messages).

## 4. Data decision
- [ ] 4.1 F10: act on the Owner's answer. If "leave": record it in `cities/athens/README.md`. If "rewrite": open a separate change (data and re-import); do not do it here.

## 5. Verify and close
- [ ] 5.1 Tests: add none by default. Add one only where CLAUDE.md "Testing" calls for it (candidate: the moderation list does not overflow with a 40-character name, as a main-journey guard; at most 3 new in the change).
- [ ] 5.2 Run `pnpm lint`, `pnpm typecheck`, `pnpm run test --maxWorkers=2`, and the affected integration and e2e files only (`--workers=2`), one heavy process at a time.
- [ ] 5.3 Run `/design-review verify fix-design-review-findings` (capture the affected screens, rerun the measured checks, compare F4 with its mockup); expect zero overflow, zero `nested-interactive`, no small target on the review item.
- [ ] 5.4 Check the `@feature` tags on every touched file; update `docs/development.md` only if a command changed; `GLOSSARY.md` and `docs/adr/` only if a term or lasting decision appeared (none expected).
- [ ] 5.5 Run `graphify update .`; commit in the worktree, merge into `staging`, remove the worktree and branch.
