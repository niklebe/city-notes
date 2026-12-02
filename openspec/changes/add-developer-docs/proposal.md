# Proposal

## Why

The repository has no README. A developer arriving at it finds agent instructions (`CLAUDE.md`), a glossary, ADRs, specs and an operations runbook, but nothing that says what the project is, which services it runs, how to start it locally or how to deploy it. The foundation is now built, so these facts are stable enough to write down.

## What Changes

- Add `README.md` at the repo root: what Rediculous Athens is and its current status (foundation built, **not yet deployed**), the services and external dependencies with a diagram, the repo layout, a short local quickstart, deployment instructions, and an index of the other docs.
- Add `docs/development.md`: prerequisites, environment files, database migration and seeding, running web and worker, tests and checks (unit, integration, end-to-end), generated files, scripts that cost money, troubleshooting, and the development workflow.
- Add `docs/architecture.md`: how a City Note travels from capture through Analysis to the public wall and map, how the feedback board and caching work, what each package owns, with links to the ADRs and specs.
- Add a README to each service and package directory (`apps/web/README.md`, `apps/worker/README.md`, `packages/core/README.md`): what it does, its layout, its commands, its configuration and how it connects to the others.
- Correct statements in `docs/operations.md` that do not match the code or build, found while checking the new docs against it.
- Point to the new docs from `CLAUDE.md` ("Where knowledge lives").

No application behaviour, code, dependencies or build configuration changes.

## Capabilities

### New Capabilities

None. This is documentation only, so the change sets `skip_specs: true`.

### Modified Capabilities

None.

## Impact

- New files: `README.md`, `docs/development.md`, `docs/architecture.md`, `apps/web/README.md`, `apps/worker/README.md`, `packages/core/README.md`.
- Edited files: `docs/operations.md`, `CLAUDE.md`.
- No effect on code, APIs, dependencies or runtime behaviour. `.dockerignore` excludes `docs` but not the directory READMEs, so they enter the build context and the worker's may be copied into its image.
- Open questions: this change settles none and leaves the foundation design's three open (official neighbourhood dataset; Jev question wording and confidence thresholds; final Turnstile and rate-limit numbers). The live deploy, production smoke test and Cloudflare cache check stay with the later go-live change. The repository has no licence file; choosing one is left to the Owner and is not part of this change.
