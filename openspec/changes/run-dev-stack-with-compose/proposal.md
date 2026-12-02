# Proposal

## Why

Running the app locally takes a compose stack, a hand-run migrator and two terminals, and the environment is split between the root `.env`, a hand-made copy in `apps/web/.env.local` and values hard-coded in `compose.dev.yml`. The copies drift: an `OWNER_SECRET` edited in `.env` never reaches the web app, and sign-in fails with no hint why.

## What Changes

- One `compose.yaml` runs the whole local system with one command, `docker compose up --watch`: Postgres, Redis, the S3 stand-in and its buckets, the migrator with the place seed, `web`, `worker` and the queue dashboard. Source edits reach the running containers.
- **BREAKING (development):** `compose.dev.yml` is removed, and the queue dashboard no longer needs a compose profile.
- **BREAKING (development):** the root `.env` is the only env file. `apps/web/.env.local` and `set -a; . ./.env` go away. Service addresses in `.env` become the compose network names, so an existing `.env` must be recreated from `.env.example`.
- Compose passes each service only the variables it uses. `.env.example` is rewritten with a comment on every variable and works unchanged for a first start.
- The root `Dockerfile` stays (see Impact) and gains a `dev` target that the local stack builds.
- `.dockerignore` excludes env files at every depth. Today `apps/web/.env.local` is sent into local image builds.
- The `web` image builds without any runtime variable: the feedback page reads the Turnstile site key per request instead of while building.
- End-to-end tests and the paid sample script, which run on the host, read the same file and translate the service addresses to the published ports.
- README, the development, architecture and operations guides, the directory READMEs and a new ADR are updated.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `platform-infrastructure`: new requirements for the one-command local stack, its single environment file, per-service variables, and keeping local env files out of images. No production requirement changes.

## Impact

- **Root `Dockerfile`: necessary, kept.** It is the only definition of the production images: Coolify builds its `web`, `queues` and `worker` targets (ADR 0001, `docs/operations.md`), and the web and worker entrypoints run the migrator from it. Local development uses it only for `queues` today. A test build on 2026-12-02 succeeded only because the untracked `apps/web/.env.local` was in the build context: from a clean checkout, as on Coolify, `next build` fails prerendering `/el/feedback` without runtime variables. Excluding env files exposes this, so this change fixes it (design D8). The images have not been started.
- Files: `apps/web/app/[lang]/feedback/page.tsx`, `compose.yaml` (replaces `compose.dev.yml`), `Dockerfile`, `.dockerignore`, `.env.example`, root `package.json`, `apps/web/playwright.config.ts` and `e2e/global-setup.ts`, `packages/core/scripts/run-sample.ts`, a new env helper and test in `packages/core`.
- New dev dependency: `yaml`, for the test that keeps compose, `.env.example` and the env schemas in step.
- Node and pnpm are still needed on the host for lint, type checks, tests and generators; running the app needs only Docker.
- Production on Coolify is unchanged: per-app variables stay in Coolify.
- Builds on `add-queue-dashboard`, which is merged into `main` but not yet archived.
- Open questions: settles the two left open by `add-developer-docs` (do the images run, and are `NEXT_PUBLIC_*` values fixed at build time). Leaves the others open, including the go-live deploy.
