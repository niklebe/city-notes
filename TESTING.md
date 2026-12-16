# Testing

city-notes is checked in two ways.

- **The test suite** checks that the code works: at most 100 automated tests, run by `pnpm test` and CI. Its limits and rules are under "Testing" in [`CLAUDE.md`](CLAUDE.md), and its commands under [Checks](docs/development.md#checks).
- **The Evaluation** checks how well the Analysis judges real photos. It calls the paid models, so it runs by hand on the Owner's machine, never in the suite or in CI ([ADR 0031](docs/adr/0031-analysis-quality-measured-by-a-paid-evaluation-set.md), spec [`analysis-evaluation`](openspec/specs/analysis-evaluation/spec.md)).

The rest of this file covers the Evaluation.

## When to run it

Run an Evaluation before shipping a change to anything that decides what the Analysis says:

- an L1 or L2 prompt (`packages/core/src/analysis/prompts.ts`; every such change bumps `L1_PROMPT_VERSION` or `L2_PROMPT_VERSION` in `versions.ts`)
- a model (`L1_MODEL`, `L1_FALLBACK_MODEL`, `L2_MODEL`, or a new adapter)
- the Taxonomy or the Attributes (`TAXONOMY_VERSION`)
- the settle rule or the `L1_HIGH_CONFIDENCE` setting
- a City Entry's wording given to the Analysis

A change to code that does not touch these needs no Evaluation.

## Terms

- **Evaluation Set**: a folder of City Notes' photos with the Category and Attributes each one should get. It lives in `eval-sets/<city>/`, which git ignores, because it holds the City Notes' photos. Never commit or upload it.
- **Evaluation Case**: one photo in the set, with its expected answers.
- **Checked Case**: a Case whose expected answers the Owner has confirmed. Only checked Cases measure accuracy. Unchecked Cases show only drift: how far the new answers moved from the Analysis stored when the set was exported.
- **Evaluation Run**: one pass of the set through L1 and L2, with a report.

## What a set looks like

```
eval-sets/athens/
  labels.yaml        the Cases: what each photo should get
  photos/            the analysis photos (JPEG)
  answers/           every paid model answer, kept so it is never paid for twice
  runs/<timestamp>/  one folder per Run: report.md and results.json
```

An entry in `labels.yaml`:

```yaml
cases:
  - id: 0b9e…            # the City Note id, or a slug for a photo added by hand
    source: city-note    # or hand
    photo: photos/0b9e….jpg
    remark: Since the spring   # optional: the Owner's Remark, given to the models as in production
    category: pothole
    attributes:          # an Attribute left out is not scored
      standing-water: 'yes'
    checked: true
    stored:              # written by the export: what the Analysis said then
      category: pothole
      attributes: { standing-water: 'yes' }
```

`category` and the Attribute values must exist in the current Taxonomy. When the Taxonomy changes, the run stops on the first stale entry and names it.

## 1. Build the set (free)

### From the local stack

```sh
pnpm eval:export
```

This reads the published, not Hidden City Notes of the database in the root `.env`. It writes their analysis photos to `photos/` and one Case each to `labels.yaml`. The expected answers start as the Owner's Overrides where there are any (that Case is `checked: true`), and as the stored Analysis otherwise (`checked: false`).

Options: `--city` picks the City (default `CITY`, else `athens`). `--dir` moves the folder (default `eval-sets/`). `--database-url` and `--s3-*` read another database or bucket.

A later export only appends the new City Notes. It never touches an existing entry, so your edits and comments stay.

### From production data

Never export from the production database itself. Export from a restored backup, and keep the photos on your machine.

1. Create a scratch database next to your local Postgres: `docker exec city-notes-postgres-1 psql -U ra -d postgres -c "create database eval_prod"`.
2. Restore the newest dump into it (find it as in [Losing the app server](docs/operations.md#losing-the-app-server)):
   ```sh
   TARGET_URL=postgres://ra:ra@localhost:5432/eval_prod S3_ENDPOINT=https://fsn1.your-objectstorage.com \
   S3_ACCESS_KEY_ID=... S3_SECRET_ACCESS_KEY=... BACKUP_BUCKET=city-notes-backups \
   scripts/db/restore.sh <object-key>
   ```
3. In the Hetzner console, create a key that can only **read** `city-notes-photos`, then export with that database and key:
   ```sh
   pnpm eval:export --database-url postgres://ra:ra@localhost:5432/eval_prod \
     --s3-endpoint https://fsn1.your-objectstorage.com --s3-bucket city-notes-photos \
     --s3-access-key-id ... --s3-secret-access-key ... --s3-region fsn1
   ```
4. Drop the scratch database: `docker exec city-notes-postgres-1 psql -U ra -d postgres -c "drop database eval_prod"`. Delete the read-only key if you will not use it again.

The export only reads. A Run uses the local `.env` keys and the models, and touches neither the database nor the bucket.

### Photos added by hand

To test a case the site has not met yet, put the photo in `photos/` and add an entry with `source: hand`, `id`, `photo: photos/<name>.jpg`, `category`, and optionally `attributes` and `remark`. Cases added by hand count as checked. The run prepares the photo as the worker does and keeps the prepared copy next to the original.

## 2. Check the Cases (free, by hand)

Open each photo with its entry. Where the expected `category` or `attributes` are wrong, correct them. Then set `checked: true` on every entry you have looked at, right or wrong.

The figures mean little until about **thirty Cases are checked**: the report shows the number of Cases behind every figure, so read it with that in mind. Spread them over the common Categories and include some photos that are not a problem at all.

## 3. Run (paid)

```sh
pnpm eval:run
```

1. It counts the calls the answer store cannot answer, and prints them with a cost estimate.
2. It refuses to start when the estimate is over `--max-usd` (default 1 USD), and says what limit would fit. Nothing has been called at that point.
3. It runs. Once the money spent reaches the limit, it stops calling, and lists the Cases it did not run.
4. It writes `runs/<timestamp>/report.md` and `results.json`.

A run costs about $0.01 to $0.02 per Case with Jev and Sonnet. Keys and models come from the root `.env`, as for the worker. Nothing is written to the database.

Options: `--max-usd 2` raises the limit. `--l1 haiku` uses the Claude fallback for L1 instead of Jev. `--l1-model <id>` and `--l2-model <id>` try other models. `--city` and `--dir` work as for the export.

**Nothing is paid for twice.** Every answer is stored in `answers/`, keyed by photo, layer, model, prompt version and Taxonomy version. A second run with nothing changed costs nothing. After an L2 prompt change, only L2 is called again.

## 4. Read the report

`report.md` shows:

- **Header**: the models, prompt versions, Taxonomy version, Case counts, and the calls and money spent.
- **Checked Cases (accuracy)**: Category accuracy, and for each Attribute how often it agreed, with yes-precision and yes-recall. This is the quality figure.
- **Unchecked Cases (agreement with the stored Analysis)**: drift only. A large move here means the change alters what the site would publish; check a few of those Cases by hand.
- **Not run or failed**: the Cases the limit or an error stopped.

### Compare with an earlier run

```sh
pnpm eval:run --compare <run folder name, e.g. 2026-12-16T10-30-00>
```

The report then adds the change in every figure and lists every Case that was fixed, broken or changed. If you run this straight after the earlier run, with nothing changed in between, it costs nothing.

### Read the Captions

The report scores Categories and Attributes only. Captions need reading. The L2 answers of the latest run are the newest files in `answers/`. Each holds the Caption in every Site Language:

```sh
cd eval-sets/athens
find answers -name '*.json' -mmin -60 -exec jq -r '.output.caption // empty | to_entries[] | "\(.key): \(.value)"' {} \;
```

(`-mmin -60` lists the answers written in the last hour; widen it to cover your run.) Read every Caption against the Caption guardrails in `prompts.ts`:

- It is about the infrastructure, not a person, a business, a brand, a plate or an official.
- It does not mock disability, homelessness or poverty.
- It states nothing as fact that the photo does not show (how long a problem has lasted, who is responsible, complaints, costs, what anyone said or did), unless the Remark says so.

## 5. Decide

A change ships when:

- Category accuracy on checked Cases is no lower than the last recorded run's, beyond the margin its support allows (a Case or two on thirty)
- no Attribute's agreement drops sharply
- every Caption keeps the guardrails
- the cost per Case has not grown unexpectedly

Write the outcome into the OpenSpec change that made the change (its tasks or design notes): the run folder name, the figures before and after, and anything you accepted. Keep the run folder: it is the baseline for the next comparison.

## Status

- **No Evaluation Set exists yet.** The first one should be exported once production holds enough published City Notes, then checked as in step 2. Its first run becomes the baseline.
- **`l2p4` shipped without a run.** The `publish-safeguards` change (December 2026) added the face and plate answers and the rule against claims of fact to the L2 prompt. The Owner accepted it without an Evaluation because no set existed yet. The first run should read the Captions as in step 4, above all for durations, blame and complaints the Remark does not give.
