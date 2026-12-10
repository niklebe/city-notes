# Tasks

## 1. Budget check

- [x] 1.1 Add `scripts/check-test-budget.mjs` (caps: unit 44, integration 44, e2e 12; total 100) and `pnpm test:budget`; verify on the current suite that it fails, naming each group's count and cap, without starting containers or a server

## 2. Cleanup

- [x] 2.1 Cut the unit tests to the design's list and the four criteria; verify `pnpm test` passes and the unit group is within its cap
- [x] 2.2 Cut the integration tests the same way; verify `pnpm test:integration` passes with 2 workers at most and the group is within its cap
- [x] 2.3 Cut the e2e specs the same way; verify `pnpm test:e2e` passes with `--workers=2` at most against the stack and the group is within its cap
- [x] 2.4 Delete helpers, fixtures, snapshots, seeds and dev dependencies that only deleted tests used (keep what scripts such as `record-fixtures.ts` need); verify `pnpm lint`, `pnpm typecheck` and `pnpm test` pass
- [x] 2.5 Run `pnpm test:budget` as part of `pnpm test`; verify it passes, and that it fails when a group's cap is temporarily lowered

## 3. Rules and docs

- [x] 3.1 Add the "Testing" section to `CLAUDE.md` and update the `tasks` rules and apply guidance in `openspec/config.yaml`; verify `openspec instructions tasks --change calm-natural-look-and-fix-reload-loop --json` shows the new rule
- [x] 3.2 Update `docs/development.md`, `docs/architecture.md` and the package READMEs for the budget, when to run what, and removed test files; verify no link points to a deleted file
- [x] 3.3 Rewrite the verification steps in the `tasks.md` of `calm-natural-look-and-fix-reload-loop` so they follow the rules and name no deleted test; verify it passes `openspec validate`

## 4. Final checks

- [x] 4.1 Run lint, typecheck, format check and the whole suite once (one heavy process at a time), check `@feature` tags on touched files and run `graphify update .`
