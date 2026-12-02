# Tasks

## 1. Environment file and image

- [x] 1.0 Make `next build` succeed without runtime variables (design D8: the feedback page's Suggestion form awaits `connection()`); verify `docker build --target build` succeeds with no env file in the context
- [x] 1.1 Add `**/.env` and `**/.env.*` to `.dockerignore`; verify that with a throwaway env file in `apps/web/`, `docker build --target build` produces a stage that does not contain it
- [x] 1.2 Rewrite `.env.example` (design D3): grouped, every variable commented (what it is, who reads it, which values must agree, quoting of `#` and `$`, shell override), compose network addresses, `POSTGRES_*`, `DEV_*_PORT`, `BULL_BOARD_*`, placeholder model keys; verify every key of `webEnvSchema` and `workerEnvSchema` except `NODE_ENV` is present and `pnpm test` passes
- [x] 1.3 Add the `dev` target to the `Dockerfile` before `web` and update its header (design D2); verify `docker build --target dev .` succeeds and a build without `--target` still produces the worker

## 2. Compose stack

- [x] 2.1 Write `compose.yaml` and remove `compose.dev.yml` (design D1, D3, D5), with per-service `environment:`, health checks for `web` and `worker`, and no `queues` profile; make root `pnpm dev` run `docker compose up --watch`; verify under a separate project (`docker compose -p`, own ports, an unchanged copy of `.env.example`) that one command from empty volumes reaches healthy `web` and `worker`, `/api/health` is 200, the dashboard answers 401 without and 200 with credentials, and an upload moves past `uploaded`
- [x] 2.2 Add the drift test between `compose.yaml`, `.env.example` and the env schemas (design D3) with `yaml` as a dev dependency; verify it passes, and fails when one variable is removed from the `web` service
- [x] 2.3 Add `develop.watch` and `pull_policy: build`; verify on the running stack that an edit in `packages/core` shows in both `web` and `worker`, a page edit hot-reloads, a lockfile change rebuilds, and an edit made while stopped is live after the next start
- [x] 2.4 Verify the remaining spec scenarios: data survives `down` and `up`; a changed `OWNER_SECRET` is accepted after restarting; a deliberately broken throwaway migration keeps `web` and `worker` from starting; a missing `.env` gives the copy-the-example message; `docker compose exec` shows no Owner or dashboard secrets in `worker` and no model keys in `web`; remove the throwaway project and its volumes

## 3. Host tools

- [x] 3.1 Add the env helper in `packages/core/src/testing/` with unit tests (design D4: the four hosts rewritten, port overrides, other hosts untouched, inline comments) and use it in `apps/web/playwright.config.ts`, `e2e/global-setup.ts` and `packages/core/scripts/run-sample.ts`; verify `pnpm test:e2e` passes against the running stack and `run-sample.ts` on an empty folder connects and migrates without calling a model
- [x] 3.2 Update the headers of `scripts/db/*.sh` where they refer to the old stack; verify `scripts/db/rehearse-restore.sh` with no arguments still passes against the new stack

## 4. Production images

- [x] 4.1 Build `web` and `worker` and start them against a throwaway stack with production-like variables; verify both containers turn healthy and note anything that has to be fixed for them to do so
- [x] 4.2 On the built `web` image, start with a changed map style URL and Turnstile site key and check which values the served pages use; correct the build-time statement in `docs/operations.md` and the unverified note in `apps/web/README.md` to match, and remove the images and containers

## 5. Documentation

- [ ] 5.1 Rewrite the setup parts of `docs/development.md` (one command, the single env file, migrations after `db:generate`, logs and per-service restart, a second stack, host-only checks, migrating an old checkout, troubleshooting) and the README quickstart, layout and deployment notes; verify every command as written from a fresh clone
- [ ] 5.2 Update `docs/architecture.md`, `docs/operations.md` (secrets table covers the new `.env.example`, local-only variables marked), the three directory READMEs including what the root `Dockerfile` is for, and the workflow note in `CLAUDE.md`; verify `grep -rn "compose.dev\|env.local\|set -a" --exclude-dir={node_modules,.next,graphify-out,archive,vendor} .` finds only intended migration notes and relative links resolve
- [ ] 5.3 Write `docs/adr/0013-compose-dev-stack-with-one-env-file.md` (design D2, D3, D6); verify links resolve. No new `GLOSSARY.md` term is expected

## 6. Integration checks

- [ ] 6.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test` and `pnpm test:integration` and verify they pass
- [ ] 6.2 Check the `@feature Platform Infrastructure (platform-infrastructure)` tag on every code file touched, run `graphify update .`, and verify `openspec validate run-dev-stack-with-compose --strict` passes

## Workflow follow-up

- With the Owner's say-so, migrate their checkout (design, Migration Plan): stop the old stack, recreate `.env` keeping their real keys, delete `apps/web/.env.local`.
- Archive `add-queue-dashboard` if still open, then verify and archive this change.
