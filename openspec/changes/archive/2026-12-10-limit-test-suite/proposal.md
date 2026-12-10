# Proposal

## Why

The suite has about 440 test declarations (more once `it.each` tables expand) over roughly 8,900 lines, and every change adds more: tasks ask for a test per step, so the count only grows. Running and maintaining them is slow on this machine and most of them guard details that do not matter.

## What Changes

- **Delete most existing tests**, keeping only high-level journeys and crucial rules: from about 440 to at most 100.
- **Hard budget** per group, counted as executed tests so `it.each` rows count too: unit 44, integration 44, e2e 12, and 100 in total. A script fails `pnpm test` when a group is over.
- **Rules for new tests**: none by default; a test must protect against data loss, exposure of private data or an auth bypass, uncontrolled paid API spend, or a broken main journey; at most 3 new tests per change; at a full group, a new test replaces one.
- **Rules for running tests**: only the affected files while working; the full suite only before promotion to `main`.
- Write the rules where agents read them (`CLAUDE.md`, `openspec/config.yaml`) and for people (`docs/development.md`).
- Rewrite the test tasks of the open change (`calm-natural-look-and-fix-reload-loop`; the two changes first named here are archived) to follow the rules.

Rejected: keeping the old tests in an optional "extended" group. Nobody would run it, and it would still break and need fixing on every change. Git history holds the deleted tests.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. No app behaviour changes (`skip_specs: true`).

## Impact

- Test files in `apps/web`, `apps/worker` and `packages/core`, plus helpers and fixtures that only deleted tests used.
- `package.json` scripts, one new script in `scripts/`, `CLAUDE.md`, `openspec/config.yaml`, `docs/development.md`, `docs/architecture.md`, package READMEs.
- Less safety net: regressions in layout, wording, translations and input edge cases will be found by eye, not by tests.
- Settles: how much to test. Leaves open: CI runs no tests today (it only builds images), so promotion still relies on a local run.
