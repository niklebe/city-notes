# Tasks

## 1. Development guide

- [x] 1.1 Write `docs/development.md` setup: prerequisites (Node 22, pnpm 9.15, Docker), `compose.dev.yml` services and ports, env files for web (`apps/web/.env.local`) and worker (exported shell variables), which keys can stay as placeholders and which need real accounts, migrate and seed, run web and worker, sign in as Owner; verify by following it verbatim in a fresh clone with a separate compose project and new volumes until `/api/health`, the worker health check on 8081, the public wall and Owner sign-in all respond
- [x] 1.2 Add the checks section (lint, typecheck, format, unit, integration, e2e with their needs), generated files (`utopia.css`, icons, Drizzle migrations), the paid scripts (`run-sample.ts`, `record-fixtures.ts`), database scripts, troubleshooting, and the OpenSpec, graphify, `@feature` tag and git workflow; verify by running every free command as written and recording any that fail, in the doc or to the user, without changing code

## 2. Architecture

- [x] 2.1 Write `docs/architecture.md`: service and external-dependency diagram, package responsibilities, City Note path (capture, `ingest → triage → judge → settle`, review, publish, revalidation), browsing and image delivery, feedback board, caching, Owner authentication, with links to ADRs and specs; verify each claim against the code located with `graphify query`/`explain` and that the Mermaid blocks parse

## 3. Directory READMEs

- [x] 3.1 Write `packages/core/README.md`: role, source layout, export paths, who imports it, database schema and migration commands, build output (the bundled migrator), tests; verify against `package.json` and the code, and that `pnpm --filter @ra/core build` and `typecheck` run as written
- [x] 3.2 Write `apps/worker/README.md`: role, the Analysis stages and where their code lives in `packages/core`, health check, the variables it reads, dev, build and start commands, dependencies; verify against `src/` and `workerEnvSchema`, and that the documented dev command starts a healthy worker against the compose stack
- [x] 3.3 Write `apps/web/README.md`: role, route and directory layout, Owner and public areas, the variables it reads, scripts including token and icon generation and e2e, links to `AGENTS.md` and the ADRs for design and map; verify against `package.json`, `app/` and `webEnvSchema`, and that the documented build command runs

## 4. README and deployment

- [x] 4.1 Write `README.md`: summary and status, services table and diagram, external services, repo layout, quickstart, docs index, with the layout and index linking to the three directory READMEs; verify the quickstart commands match `docs/development.md` and every relative link resolves
- [ ] 4.2 Add the README deployment section: prerequisites, topology, ordered Hetzner, Coolify and Cloudflare steps, required variables per app (linking the secrets table), verification, backups and restore pointer, marked as not yet carried out; verify `docker build --target web` and `--target worker` succeed and both containers become healthy against the local compose stack, noting whether a directory README ends up in either image — **skipped by the Owner (2026-12-02); the README marks the images as not yet built and started**
- [ ] 4.3 Check the `NEXT_PUBLIC_*` build-time statement and every other deploy claim against the code and the built images, and correct `docs/operations.md` where wrong; verify by starting the built `web` image with a changed map style URL and Turnstile site key and observing which values the served pages use — **skipped by the Owner (2026-12-02); `apps/web/README.md` flags the `NEXT_PUBLIC_*` question as unverified, operations.md unchanged**
- [x] 4.4 Add the new documents to "Where knowledge lives" in `CLAUDE.md` and drop "(once written)" from the operations entry; verify the listed paths exist

## 5. Integration checks

- [x] 5.1 Check all relative links and anchors across `README.md`, `docs/*.md` and the three directory READMEs, and confirm no value from `.env` or `apps/web/.env.local` other than published defaults appears in the diff
- [x] 5.2 Run `pnpm lint`, `pnpm test` and `pnpm format:check`; verify they pass or report failures with output
- [x] 5.3 Confirm no code file was touched (so no `@feature` tags to change), no new glossary term or ADR is needed, remove temporary clones and containers, and run `graphify update .`
