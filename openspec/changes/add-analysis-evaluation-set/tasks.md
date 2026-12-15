# Tasks

## 1. Shared skip rule

- [ ] 1.1 Extract the inline confident-no-problem check in `packages/core/src/pipeline/triage.ts` into an exported pure `isConfidentNoProblem(triage, l1High)`, called by `triage()` with no behaviour change (design D2). Verify by running `packages/core/src/pipeline/pipeline.int.test.ts` alone, with `--maxWorkers=2`.

## 2. Evaluation core (`packages/core/src/eval/`)

- [ ] 2.1 Add `labels.ts`. It holds the zod schema of `labels.yaml` (id, source, photo, remark, category, attributes, checked, stored), validated against `CATEGORY_IDS` and `ATTRIBUTE_IDS`, and the merge that adds new Cases without touching existing ones (D4). Verify with a `tsx` one-off in the scratchpad: an unknown Category stops with the entry's id, and merging into a file with an edited Case keeps the edit.
- [ ] 2.2 Add `cache.ts`. It holds the answer store keyed by sha256 of photo bytes, layer, model, prompt version, Taxonomy version and the Remark (L2). Each answer is written as soon as it arrives, and errors are never stored (D5). Verify by reading the files written by the one-off in 2.1.
- [ ] 2.3 Add `budget.ts`. It counts cache misses per layer, estimates cost with `costOf` for Anthropic models and with the Jev per-call price from `docs/vendor/jev/`, and tracks spent `costUsd` against the limit (D6). Take the per-call token estimates from the recorded fixtures' `usage` in `src/analysis/__fixtures__/`.
- [ ] 2.4 Add `run.ts`. It plans each Case (cache lookups), checks the estimate against the limit, then runs L1 → `isConfidentNoProblem` → L2 at concurrency 2. It stops before the next call once the limit is spent and records Cases it did not run. Adapters are passed in.
- [ ] 2.5 Add `score.ts` and `report.ts`. They compute Category and Origin accuracy, per-Category precision, recall and support, the top 10 confusions, and per-Attribute agreement and "yes" precision and recall with "unsure" counted apart. Checked Cases are scored separately from the drift on unchecked ones, and `--compare` gives the diff marked fixed, broken or changed. They write `report.md` and `results.json` (D7). Verify by running the report on a hand-made `results.json` in the scratchpad and reading the Markdown.
- [ ] 2.6 Add `packages/core/src/eval/run.test.ts` with 2 unit tests, both reason (3), with fake adapters that count calls (D8). Test (a): a second run with unchanged versions makes zero calls, and after an L2 prompt-version bump it makes L2 calls only. Test (b): an estimate over the limit makes no calls, and a run stops calling once spent reaches the limit. Run that file alone, then `pnpm test:budget` (unit 41 of 44, total 97 of 100).

## 3. Operator commands

- [ ] 3.1 Add `packages/core/scripts/eval-export.ts`, run as `pnpm eval:export`.
  - Flags: `--city`, `--dir`, `--database-url`, `--s3-endpoint`, `--s3-bucket`, `--s3-access-key-id`, `--s3-secret-access-key`, `--s3-region`.
  - Defaults: the local stack's published ports.
  - Behaviour: it selects published, not-Hidden City Notes with a current Judgement, downloads `analysisJpegKey(id)` into `photos/`, and merges entries into `labels.yaml` with Overrides as expected values and `checked` from Overrides.

  Verify against the running local stack, after starting a [second stack](docs/development.md#a-second-stack) if another session owns the main one, and remove it with `down -v` afterwards:
  - the City Notes from `run-sample.ts` appear as Cases;
  - a Category Override shows as `checked: true`;
  - a second export adds nothing.
- [ ] 3.2 Add `packages/core/scripts/eval-run.ts`, run as `pnpm eval:run`.
  - Flags: `--city`, `--dir`, `--max-usd` (default 1), `--l1 jev|haiku`, `--l1-model`, `--l2-model`, `--compare <run>`.
  - Setup: it reads model keys and `L1_HIGH_CONFIDENCE` from the root `.env` as `record-fixtures.ts` does, and prepares hand-added photos with `processPhoto()`.
  - Output: it prints the plan and estimate, and writes `runs/<timestamp>/`.

  Verify with a small real run (3 to 5 Cases, `--max-usd 0.20`):
  - the report shows figures and cost;
  - an immediate second run prints 0 calls and $0;
  - `--max-usd 0.001` refuses to start.
- [ ] 3.3 Add `eval:export` and `eval:run` to the root `package.json` and `/eval-sets/` to `.gitignore`, with a comment that it may hold the Owner's photos. After 3.2, verify that `git status` shows nothing under `eval-sets/`, and that the local database's Triage and Judgement row counts are unchanged.

## 4. Docs and decisions

- [ ] 4.1 Add `eval:export` and `eval:run` to the paid scripts table in `docs/development.md`. Cover what they cost, the spending limit, the folder, checking Cases by editing `labels.yaml`, adding photos by hand, and `--compare`. Verify by following the text once as written.
- [ ] 4.2 Add an "Evaluating the Analysis on production data" section to `docs/operations.md`: restore the newest backup into a local scratch database with `scripts/db/restore.sh`, run `eval:export` with that database and read-only photo-bucket keys, then drop the scratch database.
- [ ] 4.3 Add **Evaluation Set**, **Evaluation Case** and **Evaluation Run** to `GLOSSARY.md` under Analysis, each with an _Avoid_ line (for example benchmark, test set, golden set, eval run). Add the new section to `docs/architecture.md` only if it covers operator tooling; otherwise leave it alone.
- [ ] 4.4 Write `docs/adr/0030-analysis-quality-measured-by-a-paid-evaluation-set.md` (D9): one paragraph with the decision, the rejected alternatives and the cost.
- [ ] 4.5 Mention the two commands in `packages/core/README.md` (scripts section).

## 5. Closing checks

- [ ] 5.1 Run `pnpm lint`, `pnpm typecheck` and `pnpm run test --maxWorkers=2`, plus `packages/core/src/pipeline/pipeline.int.test.ts`, which covers the skip-rule refactor. Confirm `pnpm test:budget` reports total ≤ 97 of 100.
- [ ] 5.2 Check that every new or edited code file carries `// @feature Analysis Evaluation (analysis-evaluation)`, and that `triage.ts` keeps its City Note Analysis tag. Check with `grep -rn "@feature Analysis Evaluation" packages/core`.
- [ ] 5.3 Run `graphify update .`. Confirm `DEPLOYMENT.md` needs no change, since no service, image or deploy variable changed.

## Workflow follow-up

- Run `openspec-verify-change`, then archive the change (creates `openspec/specs/analysis-evaluation/`) and commit the archive.
- Build the first real Evaluation Set: export, check 30 or more Cases by hand, run once as the baseline for later prompt or model changes.
