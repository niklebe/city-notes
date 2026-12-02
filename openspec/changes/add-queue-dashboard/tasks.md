# Tasks

## 1. Dashboard image

- [x] 1.1 Add `docker/queues-entrypoint.sh` (design D2, D3) with a unit test in `apps/worker/src/queues-entrypoint.test.ts` that runs it with `sh` and a stub `bull-board` on `PATH`; verify the test covers missing `REDIS_URL`, missing user, missing password, a 31-character password, and that a valid environment execs with `--read-only` and no Redis URL in the arguments
- [x] 1.2 Add the `queues` stage to the root `Dockerfile` before `worker`, pinned to `ghcr.io/felixmosh/bull-board:9.14.0` with its index digest, and update the file's header comment; verify `docker build --target queues .` succeeds and `worker` is still the last, default stage (the `web` and `worker` builds fail on `main` already; fixing that is a separate change)
- [x] 1.3 Add the `queues` service to `compose.dev.yml` (design D5) and run it against the dev stack; verify with `curl` that `/` and `/api/queues` give 401 without credentials (also with only an Owner cookie), that the `analysis` queue is listed with them, that pausing the queue gives 405, that the container turns healthy, that it exits non-zero with no credentials, and that the counts, jobs, attempts and failure reason of a queue written by the worker's BullMQ version are shown correctly
- [x] 1.4 With the worker running, force one stage job to fail and verify the dashboard shows its stage, City Note id, attempts and error; verify web and worker keep working after the `queues` container is stopped

## 2. Documentation

- [x] 2.1 `docs/development.md` and `README.md`: how to start the dashboard locally and its place in the services list; verify the documented command runs as written
- [x] 2.2 `docs/operations.md`: Coolify `queues` app (Dockerfile build pack, target `queues`, port 3000, domain `https://queues.<domain>`, redirect to HTTPS off, image health check), tunnel hostname, cache bypass rule, `BULL_BOARD_USER` / `BULL_BOARD_PASSWORD` / `REDIS_URL` in the secrets table with rotation, and go-live verification (401 without credentials, `cf-cache-status` not HIT); also update the README deployment summary; verify every variable the entrypoint reads is listed
- [x] 2.3 `docs/architecture.md`: add the dashboard to the services and their connections; write `docs/adr/0012-read-only-queue-dashboard-behind-basic-auth.md` (design D6); verify links resolve. No new GLOSSARY.md term is expected

## 3. Integration checks

- [x] 3.1 Run `pnpm lint`, `pnpm typecheck` and `pnpm test` (scripts as named in the root `package.json`) and verify they pass
- [x] 3.2 Check the `@feature Platform Infrastructure (platform-infrastructure)` tag on every code file touched, run `graphify update .`, and verify `openspec validate add-queue-dashboard --strict` passes
