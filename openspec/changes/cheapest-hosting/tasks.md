# Tasks

## 1. Decisions on record

- [ ] 1.1 Write `docs/adr/0020-photos-and-backups-in-cloudflare-r2.md` (one paragraph: R2 in the EU jurisdiction, two buckets, bucket-scoped tokens, the `/img` route unchanged; rejected: Hetzner Object Storage at €6.49/month, self-hosted S3 on a volume, public R2 bucket; cost: Cloudflare account as a single point of failure, cross-network uploads) and add "Superseded by [ADR 0020]" to ADR 0007. Verify both files link to each other.
- [ ] 1.2 Write `docs/adr/0021-one-coolify-server-shared-with-other-projects.md` (own Coolify destination, no inbound web ports for any project, one tunnel, CX33 start; rejected: dedicated server, fully on Cloudflare; cost: other projects share the single point of failure and resources) and add "Amended by [ADR 0021]" to ADR 0001. Verify both files link to each other.
- [ ] 1.3 Add the vendored pages to the `CLAUDE.md` index: under Cloudflare the R2 pages (`r2-llms-index.md`, pricing, S3 API compatibility, aws-sdk-js-v3, data location, tokens), under Coolify the R2 storage page and the three destination pages. Change the Images line in Stack to R2 (ADR 0020). Verify every listed file exists in `docs/vendor/` with a source URL and fetch date at the top.

## 2. Configuration defaults

- [ ] 2.1 In `scripts/db/backup.sh` and `scripts/db/restore.sh`, default `S3_REGION` to `auto` and update the usage comments to an R2 example. `rehearse-restore.sh` needs no change because it passes its own values. Verify with `bash -n` on all three scripts, then `scripts/db/rehearse-restore.sh` against a running local compose stack (a second stack if another session's stack is up) still reports all tables matching.
- [ ] 2.2 Update the `.env.example` comments for `S3_ENDPOINT`, `S3_REGION` and `S3_FORCE_PATH_STYLE` to name R2 (`https://<account_id>.eu.r2.cloudflarestorage.com`, `auto`, `true`), keeping the local stand-in values. Update the storage comments in `packages/core/src/storage.ts` and `packages/core/src/testing/s3.ts` (ADR 0020, "stand-in for the bucket"), with `@feature` tags present. Verify `pnpm --filter @city-notes/core exec vitest run src/testing --maxWorkers=2` passes (the env-file and compose tests that hold `.env.example` together).

## 3. Server sizing

- [ ] 3.1 Measure memory: start a second stack of the production targets (`web`, `worker`, `queues`, with Postgres and Redis) as in `docs/development.md#a-second-stack`, push a few City Notes through Analysis with the sample script or the capture screen, and record `docker stats --no-stream` at idle and during a worker run. Also record the peak memory of `docker build --target web`. Remove the stack with `down -v`. Verify the numbers are written into a "Sizing" table in `docs/operations.md`, with the server choice that follows from them (CX33, or CX43 if city-notes plus the planned other projects need more than about 6 GB).

## 4. Runbook and docs

- [ ] 4.1 Rewrite `docs/operations.md` Deploy §1–§3: Hetzner (shared CX33 in any EU location, 4 GB swap file, Cloud Firewall with TCP 22 only and a note that no project on the server may open 80/443, no Object Storage); Coolify (a `city-notes` project and destination, all five resources on it, S3 storage pointing at R2 with the backup token as in `docs/vendor/coolify/docs-core-s3-storage-r2.md`, backup schedule unchanged); Cloudflare (new R2 step: both buckets with EU jurisdiction, app token on `city-notes-photos`, backup token on `city-notes-backups`, payment method note; tunnel shared by every project's hostname). Update §4 Verify with a check that a direct request with the site's Host header times out, and a check that another project's container cannot resolve or reach the city-notes Postgres. Verify the section reads end-to-end with no remaining `fsn1`/`your-objectstorage` references (`grep -n "fsn1\|objectstorage" docs/operations.md` is empty).
- [ ] 4.2 Update the secrets table (S3 rows: R2 endpoint, `auto`, `true`, two tokens and how to rotate them in the R2 dashboard) and the Disaster recovery section (restore commands with the R2 endpoint and backup token; the rebuild steps no longer create buckets). Verify the restore command in the runbook matches `scripts/db/restore.sh`'s variables.
- [ ] 4.3 Update `README.md` (services table, prerequisites, topology and deploy summary), `docs/architecture.md` (diagram and storage row) and `docs/development.md` (the `s3` stand-in row says it stands in for R2). Verify `grep -rn "Hetzner Object Storage\|your-objectstorage\|fsn1" README.md docs/architecture.md docs/development.md` returns only deliberate historical mentions.

## 5. R2 check

- [ ] 5.1 Add `packages/core/scripts/check-storage.ts` (with `@feature Platform Infrastructure (platform-infrastructure)`): using `createStorage` with the S3 settings from the environment, it writes an original and a variant for a random City Note id, reads them back with Head and Get, compares bytes, deletes them and prints the timings. Document it under paid and external scripts in `docs/development.md`. Verify it passes against the local Versity stand-in.
- [ ] 5.2 With the Owner: create the two R2 buckets and tokens as in the runbook, then run `check-storage.ts` with the app token, and `scripts/db/rehearse-restore.sh` with the backup token against the real R2 buckets (path style `true`; if it fails, retry with `false` and correct the runbook). Verify both succeed, record the result and the timings in the rehearsal table of `docs/operations.md`, and confirm in the R2 dashboard that the app token is refused on `city-notes-backups`.

## 6. Checks and wrap-up

- [ ] 6.1 Run `pnpm lint` and the unit tests with at most 2 workers (`pnpm test -- --maxWorkers=2`, or the per-package equivalent). Verify both pass.
- [ ] 6.2 Check the `@feature` tags on every code file touched (`storage.ts`, `testing/s3.ts`, `check-storage.ts`, the shell scripts) and run `graphify update .`. Verify `grep -n "@feature" <file>` shows the right features for each.
- [ ] 6.3 Confirm `GLOSSARY.md` needs no new term (none introduced) and that `openspec validate cheapest-hosting --strict` passes.

## Workflow follow-up

- Run `openspec-verify-change`, then archive the change (syncing the `platform-infrastructure` delta) and commit.
- The go-live change then orders the server and deploys by the revised runbook.
- Decide later whether to add a monthly rclone copy of both buckets to a Storage Box (design Open Questions).
