# Tasks

## 1. Development guide

- [ ] 1.1 Write `docs/development.md` setup: prerequisites (Node 22, pnpm 9.15, Docker), `compose.dev.yml` services and ports, env files for web (`apps/web/.env.local`) and worker (exported shell variables), which keys can stay as placeholders and which need real accounts, migrate and seed, run web and worker, sign in as Owner; verify by following it verbatim in a fresh clone with a separate compose project and new volumes until `/api/health`, the worker health check on 8081, the public wall and Owner sign-in all respond
- [ ] 1.2 Add the checks section (lint, typecheck, format, unit, integration, e2e with their needs), generated files (`utopia.css`, icons, Drizzle migrations), the paid scripts (`run-sample.ts`, `record-fixtures.ts`), database scripts, troubleshooting, and the OpenSpec, graphify, `@feature` tag and git workflow; verify by running every free command as written and recording any that fail, in the doc or to the user, without changing code

## 2. Architecture

- [ ] 2.1 Write `docs/architecture.md`: service and external-dependency diagram, package responsibilities, City Note path (capture, `ingest → triage → judge → settle`, review, publish, revalidation), browsing and image delivery, feedback board, caching, Owner authentication, with links to ADRs and specs; verify each claim against the code located with `graphify query`/`explain` and that the Mermaid blocks parse

## 3. README and deployment

- [ ] 3.1 Write `README.md`: summary and status, services table and diagram, external services, repo layout, quickstart, docs index; verify the quickstart commands match `docs/development.md` and every relative link resolves
- [ ] 3.2 Add the README deployment section: prerequisites, topology, ordered Hetzner, Coolify and Cloudflare steps, required variables per app (linking the secrets table), verification, backups and restore pointer, marked as not yet carried out; verify `docker build --target web` and `--target worker` succeed and both containers become healthy against the local compose stack
- [ ] 3.3 Check the `NEXT_PUBLIC_*` build-time statement and every other deploy claim against the code and the built images, and correct `docs/operations.md` where wrong; verify by starting the built `web` image with a changed map style URL and Turnstile site key and observing which values the served pages use
- [ ] 3.4 Add the new documents to "Where knowledge lives" in `CLAUDE.md` and drop "(once written)" from the operations entry; verify the listed paths exist

## 4. Integration checks

- [ ] 4.1 Check all relative links and anchors across `README.md` and `docs/*.md`, and confirm no value from `.env` or `apps/web/.env.local` other than published defaults appears in the diff
- [ ] 4.2 Run `pnpm lint`, `pnpm test` and `pnpm format:check`; verify they pass or report failures with output
- [ ] 4.3 Confirm no code file was touched (so no `@feature` tags to change), no new glossary term or ADR is needed, remove temporary clones and containers, and run `graphify update .`
