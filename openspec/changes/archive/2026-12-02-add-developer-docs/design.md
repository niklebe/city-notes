# Design

## Context

See proposal.md for motivation. Facts that shape the documents:

- Existing sources: `CLAUDE.md` (stack, workflow), `GLOSSARY.md`, `docs/adr/0001`–`0011`, `openspec/specs/` (five capabilities), `docs/operations.md` (deploy, secrets, restore, device tests, pipeline cost), `.env.example` and `packages/core/src/env.ts` (the validated variables).
- Local setup is not one command. `compose.dev.yml` starts Postgres, Redis and an S3 gateway. `pnpm dev` does not read the root `.env`: Next.js reads env files from `apps/web/`, and the worker (`tsx watch`) loads none, so its variables must be exported into the shell. Neither app migrates the database in development; the images do it in their entrypoints (`docker/*-entrypoint.sh`), and locally the bundled `packages/core/dist/migrate.js` has to be run (the e2e global setup and `run-sample.ts` migrate on their own, without or apart from this).
- The deploy procedure in `docs/operations.md` has never been carried out.
- `docs/operations.md` calls the `NEXT_PUBLIC_*` variables build-time values built into the client. The code reads them on the server through `serverEnv()` and passes them as props, and the `Dockerfile` declares no build arguments for them, so the statement looks wrong. It has to be confirmed against a build before it is corrected.

## Goals / Non-Goals

**Goals:**

- A developer new to the repo can go from clone to a running local stack using only `README.md` and `docs/development.md`.
- Every documented command has been run, or is explicitly marked as not yet carried out.
- Each fact has one home; other documents link to it.

**Non-Goals:**

- No new scripts, env loading or build changes to make setup shorter. If writing the guide shows that one is worth having, record it as a follow-up change.
- No carrying out of the live deploy.
- No API reference or generated documentation site, and no rewrite of ADRs, specs, the glossary or the vendored docs.
- No Owner-facing or Viewer-facing user guide.

## Decisions

**Plain Markdown in the repo: three project-wide documents, three directory READMEs and the existing runbook.** `README.md` is the entry point, `docs/development.md` the day-to-day guide, `docs/architecture.md` the explanation, `docs/operations.md` the runbook. `apps/web`, `apps/worker` and `packages/core` each get a README; `docker/` and `scripts/` are neither services nor packages and get none, and Postgres, Redis and S3 have no directory, so the root README covers them. Alternatives: one long README (hard to scan, mixes audiences); a docs site (a build and a dependency for a one-person project).

**A directory README holds only what is specific to that directory:** its role, layout, scripts, the configuration it reads and what it depends on. Cross-repo setup stays in `docs/development.md`, system-wide flow in `docs/architecture.md`, deployment in the root README and the runbook; the directory READMEs link to them. Alternative: self-contained READMEs that repeat setup and flow, rejected because three more copies would drift.

**Deployment is split by depth.** The README gives the deployment instructions a developer needs to understand and plan a deploy: prerequisites, what runs where, the ordered steps across Hetzner, Coolify and Cloudflare, and how to verify. Exact settings, the secrets table, backups and restore stay only in `docs/operations.md`, which the README links per step. Alternative: move the whole runbook into the README, rejected because it would bury the summary and break existing references to `docs/operations.md`. Copying it in full was rejected because the copies would drift.

**The README states status plainly.** It says the site is not live and the deploy steps are untested until the go-live change.

**Link to sources of truth instead of restating them.** Variables: `.env.example` and the secrets table. Behaviour: specs. Reasons: ADRs. Terms: glossary. Versions of models and libraries are named only where a reader needs them to act.

**Diagrams in Mermaid.** GitHub renders them and they diff as text. Alternative: committed images, which go stale unnoticed.

**GLOSSARY terms throughout**, and the product name spelled "Rediculous Athens", with a note that this is deliberate.

**No secrets or private data.** Only the published development defaults from `.env.example` appear; real `.env` values are never copied. Cost figures link to the runbook.

## Risks / Trade-offs

- [Docs drift from the code] → Keep facts in one place and link; point `CLAUDE.md` at the new files so agent work updates them.
- [Quickstart works only on this machine because of leftover state] → Verify it from a fresh clone with a separate compose project and new volumes, without touching the existing dev volumes.
- [Port clashes with the already running dev stack during verification] → Stop the existing containers (keeping volumes) for the check, then start them again.
- [Deploy instructions are unverified against real services] → Verify what can be checked locally (both image targets build and start against the compose stack) and label the rest.
