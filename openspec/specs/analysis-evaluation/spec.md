# analysis-evaluation Specification

## Purpose

Measures how well the Analysis picks the Category and the Attributes of a City Note. It runs a labelled Evaluation Set of real photos through the real models within a spending limit, so a change to a prompt, a model or the Taxonomy can be judged before it ships.

## Requirements

### Requirement: Evaluation Set from City Notes
An operator command SHALL export an Evaluation Set for one City from a given database and photos bucket. Each published City Note that is not Hidden SHALL become one Evaluation Case, holding its analysis photo, its Remark and its expected Category and Attributes.

#### Scenario: Published City Notes are exported
- **WHEN** the Owner exports from a database with three published City Notes, one Hidden City Note and one in `needs-review`
- **THEN** the Evaluation Set holds three Evaluation Cases, each with the analysis photo the worker used

#### Scenario: Re-export keeps the Owner's edits
- **WHEN** the Owner has corrected an Evaluation Case in the labels file and exports again
- **THEN** the corrected Case is unchanged and only City Notes not yet in the Set are added

### Requirement: Expected values from Overrides
An Evaluation Case's expected Category and Attributes SHALL be the City Note's Overrides where they exist and its stored generated values otherwise. A Case SHALL be marked checked when the Owner has overridden its Category or any Attribute, and unchecked otherwise.

#### Scenario: Category Override is the expected value
- **WHEN** a City Note's generated Category is `other` and the Owner overrode it to `bad-parking`
- **THEN** its Evaluation Case expects `bad-parking` and is checked

#### Scenario: Untouched City Note is unchecked
- **WHEN** a published City Note has no Overrides
- **THEN** its Evaluation Case expects the generated Category and Attributes and is unchecked

### Requirement: Hand-added Evaluation Cases
The Owner SHALL be able to add an Evaluation Case from any photo by placing it in the Evaluation Set and giving its expected Category and Attributes in the labels file. Such a Case SHALL be prepared the same way the worker prepares an analysis photo, and SHALL count as checked.

#### Scenario: A photo added by hand
- **WHEN** the Owner adds a photo and its labels entry with Category `pothole`
- **THEN** the next Evaluation Run analyses it and scores it against `pothole`

### Requirement: Evaluation Run uses the Analysis models
An operator command SHALL run every Evaluation Case through L1 for the Attributes and L2 for the Category, with the models and prompts the worker is configured with unless other models are named for the run. A confident "no problem" from L1 SHALL yield `unclassifiable` without an L2 call, as in the worker.

#### Scenario: Confident no-problem skips L2
- **WHEN** L1 answers "no problem visible" at or above the worker's high-confidence threshold for a Case
- **THEN** the Case's result is `unclassifiable` and no L2 call is made for it

#### Scenario: Another L2 model is compared
- **WHEN** the Owner starts a run naming a different L2 model
- **THEN** every Category result comes from that model and the report names it

### Requirement: Category and Attribute report
Each Evaluation Run SHALL write a report with Category accuracy, Origin accuracy, per-Category precision and recall, the most frequent confusions, and for each Attribute its agreement and the precision and recall of "yes", with "unsure" answers counted separately. It SHALL name the models, prompt versions and Taxonomy version used, and the cost.

#### Scenario: A confusion is listed
- **WHEN** two checked Cases expecting `bad-parking` come back as `blocked-sidewalk`
- **THEN** the report lists `bad-parking → blocked-sidewalk` with count 2

#### Scenario: Unsure is not counted as wrong
- **WHEN** L1 answers "unsure" for an Attribute a Case expects as "yes"
- **THEN** the report counts it under "unsure" for that Attribute, not as a wrong "no"

### Requirement: Checked Cases give accuracy
Accuracy, precision and recall SHALL be computed from checked Evaluation Cases only. Unchecked Cases SHALL be reported separately, as agreement with the stored Analysis.

#### Scenario: Unchecked Cases do not raise accuracy
- **WHEN** a run has 10 checked and 40 unchecked Cases
- **THEN** the accuracy figures are over the 10 checked Cases, and the 40 appear only as agreement with the stored Analysis

### Requirement: Comparison with an earlier run
When the Owner names an earlier Evaluation Run, the report SHALL show the change in each figure and list every Case whose Category or any Attribute answer changed between the two runs.

#### Scenario: A prompt change fixes a Case
- **WHEN** a Case was `other` in the earlier run and is `pothole` (its expected Category) in this one
- **THEN** the comparison lists that Case as fixed

### Requirement: Paid calls are never repeated
Every model answer of an Evaluation Run SHALL be kept and reused for the same photo, layer, model, prompt version and Taxonomy version. A run with nothing changed SHALL make no model calls.

#### Scenario: Second run with nothing changed
- **WHEN** the Owner runs the Evaluation Set twice with the same models, prompts and Taxonomy
- **THEN** the second run makes no model calls, costs nothing and gives the same report

#### Scenario: A prompt version changes
- **WHEN** the L2 prompt version changes between two runs
- **THEN** only L2 is called again for each Case, and the stored L1 answers are reused

### Requirement: Spending limit
Before calling any model, an Evaluation Run SHALL show the number of calls it needs and their estimated cost. It SHALL refuse to start when the estimate exceeds the spending limit (1 USD unless the Owner gives another), and SHALL stop calling models once the cost spent reaches the limit, reporting the Cases it did not run.

#### Scenario: Estimate over the limit
- **WHEN** a run needs calls estimated at 3 USD and the limit is 1 USD
- **THEN** no model is called and the command says how to raise the limit

#### Scenario: Limit reached mid-run
- **WHEN** the cost spent reaches the limit before every Case has run
- **THEN** no further model is called, the answers so far are kept, and the report lists the Cases not run

### Requirement: Evaluation data stays local
An Evaluation Set's photos, labels, stored answers and reports SHALL be kept only in a git-ignored folder on the Owner's machine. They SHALL NOT be committed, uploaded or served by the web app. Evaluation Runs SHALL write nothing to the City Notes' database or bucket.

#### Scenario: Nothing to commit
- **WHEN** the Owner exports and runs an Evaluation Set
- **THEN** `git status` shows no new or changed files, and no City Note, Triage or Judgement is added or changed

### Requirement: Outside the test suite
The Evaluation Set SHALL assert nothing and SHALL NOT run as part of `pnpm test`, the integration or e2e suites or CI. It SHALL NOT count toward the test budget.

#### Scenario: The test suite runs
- **WHEN** `pnpm test` or CI runs
- **THEN** no Evaluation Run starts and no model is called
