# Design: add-analysis-evaluation-set

## Context

The Analysis is wired in `apps/worker/src/main.ts`:
- **L1:** `createJevTriage`, with `createHaikuTriage` as fallback. L1 fills the Attributes.
- **L2:** `createSonnetJudge`. L2 picks the Category.
- **Skip rule:** a confident "no problem" from L1 skips L2 (`packages/core/src/pipeline/triage.ts`, inline, `config.l1High`).

Adapters take an injectable `fetchImpl`, and each result carries `costUsd` and its model id. Prompt versions come from `L1_PROMPT_VERSION`, `l1FallbackPromptVersion(city)`, `l2PromptVersion(city)` and `TAXONOMY_VERSION`.

Two paid scripts already exist in `packages/core/scripts/`:
- `record-fixtures.ts` calls the adapters directly, with no database, and reads the root `.env`;
- `run-sample.ts` goes through the full pipeline.

On the City Note row:
- the stored values are `currentTriageId` → `triage.attributes` and `currentJudgementId` → `judgement.category`;
- the Overrides are `overrideCategory` and `overrideAttributes`;
- the analysis photo is in the bucket at `analysisJpegKey(id)`.

Production is not live yet (`docs/operations.md`), so "existing City Notes" means whatever database the command is given. Today that is the local stack. Later it will be a backup restored with `scripts/db/restore.sh`.

The suite is at 95 of 100 tests (unit 39 of 44), so the Evaluation Set must live outside it. See proposal.md.

## Goals / Non-Goals

**Goals:**
- One command to export and one to run, both with a bounded and visible cost.
- Use the same images, prompts, models and skip rule as the worker, so the figures describe production behaviour.
- Reports are readable in a terminal and in a Markdown file, and can be compared between runs.

**Non-Goals:**
- Scoring Severity, Ridiculousness or Captions. Only Category and Attributes are asked for. The labels format leaves room for them later.
- Tuning thresholds or changing prompts. This change only measures.
- Running in CI, gating merges, or any UI in the web app.
- Using the Anthropic Batch API. Sets are small (tens to a few hundred photos), and caching matters more than the 50% discount.

## Decisions

### D1. Pure core in `packages/core/src/eval/`, thin scripts in `packages/core/scripts/`
- **Modules:**
  - `labels.ts`: the labels file schema (zod) and how a re-export merges into it;
  - `score.ts`: Category and Attribute metrics, confusions and the diff between runs;
  - `cache.ts`: the answer store;
  - `budget.ts`: the estimate and the spending limit;
  - `report.ts`: Markdown and JSON output.
- **Scripts:** `eval-export.ts` and `eval-run.ts` only parse flags, wire the adapters and storage, and print.
- **Root scripts:** `eval:export` and `eval:run`, each `pnpm --filter @city-notes/core exec tsx scripts/…`.
- **Why:** the pure parts are testable without models, and the scripts match the existing `record-fixtures.ts` pattern.
- **Rejected:** a worker job, because it would need a queue, a database and a UI for a task the Owner runs by hand. A Vitest suite with `describe.skipIf(!key)`, because it would count against the budget, and Vitest reports pass/fail where we need rates.

### D2. Run the adapters directly, not the pipeline
- `eval-run` builds the same adapters as `apps/worker/src/main.ts`, from the same `.env` keys (`L1_MODEL`, `L1_FALLBACK_MODEL`, `L2_MODEL`, `JEV_*`, `ANTHROPIC_API_KEY`, `L1_HIGH_CONFIDENCE`).
- Flags override them: `--l1 jev|haiku`, `--l1-model`, `--l2-model`.
- It calls `triage()` and `judge()` with `{ jpeg, remark }`, as the worker's judge stage does. The neighbourhood is not used.
- **Why:** nothing is written to a database (spec: Evaluation data stays local). There is no queue, no Redis daily cap and no settle stage. Only the two decisions being measured run.
- **Rejected:** `run-sample.ts`, because it creates City Notes in the local database.
- **Skip rule:** extract it from `triage.ts` into one exported pure function, `isConfidentNoProblem(triage, l1High)`. The pipeline and the run both call it, so they cannot drift apart. This is a refactor with no behaviour change, verified by the existing `pipeline.int.test.ts` file.

### D3. Folder layout, git-ignored
```
eval-sets/<city>/
  labels.yaml            # one entry per Evaluation Case (the Owner edits this)
  photos/<case-id>.jpg   # analysis JPEGs (exported) or originals (hand-added)
  answers/<sha>.json     # cached model answers (D5)
  runs/<timestamp>/report.md, results.json
```
- `/eval-sets/` is added to `.gitignore` next to `/design-review/`, with the same reason: it may hold the Owner's photos.
- `--dir` overrides the root.
- **Rejected:** committing the labels without the photos. The labels are useless without the photos, and keeping everything in one place is simpler to back up.

### D4. Labels file and export merge
Each entry in `labels.yaml` holds:
- `id`: the City Note id, or a slug for a hand-added photo;
- `source`: `city-note` or `hand`;
- `photo`: a path relative to the folder;
- `remark`: optional;
- `category`: the expected Category;
- `attributes`: expected values per Attribute, with missing ones meaning "not scored";
- `checked`: true or false;
- `stored`: the generated Category and Attributes at export time, used for the drift figures.

How the export works:
- **Selection:** `status = 'published' and hidden_at is null and current_judgement_id is not null`.
- **Expected values:** the Override wins over the generated value (`overrideAttributes` is merged over `triage.attributes`).
- **`checked`:** true when `overrideCategory` is set or `overrideAttributes` has any key.
- **Re-export:** adds only ids not yet in the file. Existing entries, and every edit the Owner made, are left untouched.

Validation:
- Every label is validated against `CATEGORY_IDS` and `ATTRIBUTE_IDS` of the current Taxonomy.
- An unknown id stops the run and names the entry. This catches labels made under an older Taxonomy version.

Where the export reads from:
- The database comes from `--database-url` and the bucket from `--s3-endpoint` and related flags, all host addresses.
- The defaults are the local stack's published ports, as in `scripts/db/rehearse-restore.sh`.
- The root `.env` uses compose network names, so it is not used for these.

Hand-added photos:
- The Owner drops the original into `photos/` and writes the entry.
- The run passes it through `processPhoto()` (the ingest path, `packages/core/src/pipeline/image.ts`) to get the same analysis JPEG the worker would make.
- The run caches the prepared JPEG next to the original.

### D5. Answer cache keyed by inputs
- The key is the sha256 of: photo bytes, layer (`l1`/`l2`), model id, prompt version, Taxonomy version and, for L2, the Remark.
- The value is the adapter's result, without `raw`, plus `costUsd`.
- The run checks the cache before every call, and writes each answer as soon as it arrives. An interrupted run therefore loses nothing it paid for.
- Errored calls are not cached. A transient failure is retried on the next run, and the report shows it as "not run".
- **Rejected:** keying by City Note id. A replaced photo (Change photo) must not reuse old answers.

### D6. Estimate and spending limit
- **Plan first:** before any call, the run counts the cache misses per layer.
- **Estimate:**
  - L2: a fixed per-call token estimate, priced with `costOf(model, …)`;
  - Haiku L1: priced the same way;
  - Jev: priced from its documented per-call credit price in `docs/vendor/jev/`.
- **Conservative estimate:** every L1 miss is assumed to also need L2, which overestimates when L1 skips.
- **Before starting:** the run prints the counts and the estimate, and refuses to start when the estimate exceeds `--max-usd` (default 1).
- **During the run:** spent cost is summed from each result's `costUsd`, and the run stops before the next call once spent ≥ limit.
- **Concurrency:** calls run 2 at a time (machine limits, and gentle on rate limits).
- **Not counted against `L2_DAILY_CAP`:** that cap is a worker safeguard in Redis, and the eval has its own limit.

### D7. Scoring
- **Category** (checked Cases only):
  - accuracy;
  - Origin accuracy, via `originOf`;
  - per-Category precision, recall and support;
  - the top 10 confusion pairs.
- **Attributes** (checked Cases only, only the Attributes the label gives):
  - agreement over yes/no;
  - precision and recall of "yes";
  - "unsure" answers counted separately and excluded from agreement.
- **Drift** (unchecked Cases): the same figures, computed against `stored`, under a separate heading.
- **Comparison:** `--compare <run>` reads that run's `results.json`, shows the change in each figure and lists each Case whose Category or Attribute answer changed, marked fixed, broken or changed.
- **Output:** `report.md` (human) and `results.json` (per-Case answers and figures), plus a short summary on stdout.

### D8. Tests (at most 2, unit, reason (3) "paid API calls repeated or unbounded")
1. `packages/core/src/eval/run.test.ts`: with fake adapters counting calls, a second run over the same Cases with unchanged versions makes zero calls. After bumping the L2 prompt version, it makes L2 calls only.
2. Same file: the run refuses to start when the estimate exceeds the limit, and stops calling once the spent cost reaches it.

Scoring, labels parsing and report formatting get no tests. A wrong figure is visible in the report, and none of them is a reason in CLAUDE.md "Testing".

### D9. ADR
A new ADR, 0030 ("Analysis quality is measured by a paid Evaluation Set outside the test suite"):
- **Rejected:** model-calling Vitest tests, CI runs, and committing photos.
- **Cost:** real money per changed prompt or model, labels that the Owner maintains by hand, and figures only as good as the checked Cases.

## Risks / Trade-offs

- **Few checked Cases make figures noisy.** → The report prints the support next to every figure, and drift on unchecked Cases is shown separately. The Owner can check Cases by editing `checked`.
- **Unchecked expected values come from the model under test.** That inflates agreement. → Unchecked Cases never feed accuracy (spec: Checked Cases give accuracy).
- **The cost estimate is wrong** (photo size, Jev pricing changes). → The hard stop uses actual `costUsd`, not the estimate. The worst overshoot is the calls in flight, 2 at a time.
- **The run's behaviour drifts from the worker's.** → It shares the adapters, prompt builders and the extracted skip rule. Only the neighbourhood input is left out, and the design says so.
- **Production data is not reachable from the Owner's machine.** → The export reads a restored backup (`scripts/db/restore.sh` into a local database) and the photos bucket with read-only keys. `docs/operations.md` gets the steps.
- **Labels go stale when the Taxonomy changes.** → The run stops on unknown ids (D4). The Taxonomy version is in every report and in the cache key.

## Migration Plan

Nothing is deployed. The two scripts, `.gitignore`, docs, ADR and glossary land on `staging`. Rolling back means deleting the scripts. No data or schema is touched.

## Open Questions

- The per-call token estimate for L2 and Haiku in D6 is filled in from the recorded fixtures' `usage` during implementation. It changes no behaviour, only the printed estimate.
