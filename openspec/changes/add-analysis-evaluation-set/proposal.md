# Proposal: add-analysis-evaluation-set

## Why

Nothing measures how well the Analysis picks a City Note's Category and Attributes. The test suite runs on recorded model responses. It checks that answers are stored correctly, but not whether they are right. A change to a prompt, a model or the Taxonomy can quietly make the wall worse. The Owner asked for a suite that tests Categories and Attributes ("tags").

That suite cannot be Vitest tests. Real accuracy needs real model calls on real photos, and the test budget has 5 of 100 slots left. So this change adds a paid **Evaluation Set** that sits outside the test budget. It is built from the City Notes the Owner has already captured and corrected.

## What Changes

**Export an Evaluation Set from existing City Notes**
- A new operator command reads the City Notes of a database and its photos bucket. That is the local stack by default; production comes later, from a restored backup. Each published City Note that is not Hidden becomes one Evaluation Case. A City Note in `needs-review` is published once the Owner overrides its Category, so corrected ones are included.
- An Evaluation Case is the City Note's analysis JPEG plus its expected Category and Attributes. The expected values are the Owner's Overrides where they exist and the stored generated values otherwise.
- A Case is marked `checked` when the Owner has overridden its Category or an Attribute, which shows the Owner looked at it. The Owner can check other Cases, correct them or add hand-picked photos by editing the labels file.
- The export adds new City Notes and leaves existing Cases and the Owner's edits alone.

**Run the Evaluation Set against the real models**
- A second operator command runs every Case through L1 (Attributes) and L2 (Category). It uses the models and prompts the worker would use, or other models named on the command line.
- The run follows the worker's rule that a confident "no problem" from L1 yields `unclassifiable` without an L2 call.
- The command writes a report:
  - Category accuracy, Origin accuracy, per-Category precision and recall, and the most frequent confusions;
  - for each Attribute, agreement and the precision and recall of "yes", with "unsure" counted separately;
  - the cost and the model, prompt and Taxonomy versions used.
- Checked Cases give the accuracy figures. Unchecked Cases count only as agreement with the stored Analysis, which still flags drift.
- Optionally, the report compares the run with an earlier one and lists each Case that changed.

**Bounded cost**
- Every model answer is cached by photo, layer, model, prompt version and Taxonomy version. A repeat run with nothing changed makes no paid calls.
- Before any call, the command shows how many calls are needed and an estimated cost. It refuses to start when the estimate exceeds a spending limit (default 1 USD), and stops once that limit is spent.

**Data stays out of git**
- Photos, labels, cache and reports live in a git-ignored `eval-sets/<city>/` folder, like `design-review/`. Photos can show people and places.

**Not a test**
- The Evaluation Set asserts nothing and fails no build. It is not part of `pnpm test` or CI, and it does not count toward the 100-test budget.

**Open questions**
- Settled: how analysis quality is measured (a labelled Evaluation Set, an open point in `docs/archive/wayfinder/10-…`).
- Still open, now measurable: tuning `L1_HIGH_CONFIDENCE` and `L1_LOW_CONFIDENCE` and the Attribute yes/no thresholds. This change gives the data for that, but sets no thresholds.

## Capabilities

### New Capabilities
- `analysis-evaluation`: building an Evaluation Set from City Notes, running it against the Analysis models within a spending limit, and reporting Category and Attribute accuracy.

### Modified Capabilities
- None. The Analysis itself does not change. The Evaluation Set reuses its adapters, prompts and skip rule.

## Impact

- **Code:**
  - new pure modules in `packages/core/src/eval/` (labels file, scoring, answer cache, spending limit);
  - two scripts in `packages/core/scripts/` (`eval-export.ts`, `eval-run.ts`);
  - root `package.json` scripts `eval:export` and `eval:run`.
- **Reused:** the analysis adapters (`createJevTriage`, `createHaikuTriage`, `createSonnetJudge`), `costOf`, the prompt-version helpers, `analysisJpegKey` and `createStorage`, `processPhoto` for hand-added photos, and the L1 skip threshold.
- **Tests:** at most 2 new unit tests, both guarding against repeated or unbounded paid calls. The unit group goes from 39 to at most 41 of 44.
- **Docs:**
  - `docs/development.md` (paid scripts table, how to run);
  - `docs/operations.md` (evaluating against production data from a restored backup);
  - `GLOSSARY.md` (Evaluation Set, Evaluation Case, Evaluation Run);
  - a new ADR (quality measured by a paid Evaluation Set outside the test budget).
- **Config:** no new env variables. The commands read the existing `.env` keys and take host addresses as flags, like `scripts/db/restore.sh`. No change to `compose.yaml`, deployment or `DEPLOYMENT.md`.
- **Dependencies:** none new (`yaml` is already a devDependency of `packages/core`).
