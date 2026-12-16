# city-note-analysis Specification

## Purpose

Turns each uploaded City Note photo into structured, filterable and funny metadata through layered automated judgement. It routes doubtful results to the Owner, never loses the generated originals, and keeps model cost bounded.

## Requirements

### Requirement: Layered Analysis pipeline
Each City Note SHALL pass through the Analysis layers in order. L0 runs deterministic checks. L1 asks a cheap model typed triage questions. L2 runs a detailed vision-model judgement. L3 checks agreement between the layers. Each layer's result SHALL be recorded separately, with the model, prompt version and Taxonomy version that produced it.

#### Scenario: Full pass
- **WHEN** a clear photo of a pothole is analysed
- **THEN** results from L0, L1, L2 and L3 are each recorded, and the City Note ends in status `published`

### Requirement: Status lifecycle
A City Note's Status SHALL be one of `uploaded`, `analysing`, `published`, `needs-review` or `failed`. The Status stored in the database is the only authority on where a City Note is. A City Note stuck in `uploaded` or `analysing` for more than 15 minutes SHALL be requeued automatically.

#### Scenario: Stuck City Note recovers
- **WHEN** the worker crashes mid-analysis and the queue loses the job
- **THEN** within 15 minutes plus one sweep interval the City Note is requeued and analysed

### Requirement: L0 deterministic checks
L0 SHALL compute, without any model call: the places containing the Location that the City Entry's boundaries give, whether the Location is outside the city, image quality flags (too dark, too blurry), and a near-duplicate flag. A City Note is a near-duplicate when an earlier City Note has a similar perceptual hash and lies within 30 m.

#### Scenario: Near-duplicate is flagged, not merged
- **WHEN** the Owner uploads a second photo of the same pothole 5 m from an existing City Note
- **THEN** the new City Note is marked as a possible duplicate of the earlier one and both remain separate

#### Scenario: Elsewhere in Attica is not flagged
- **WHEN** L0 runs in the `athens` deployment for a City Note located in Marathon
- **THEN** it has a Municipality and is not marked out-of-area

### Requirement: L1 triage
L1 SHALL answer typed questions about the photo: whether an infrastructure problem is visible, and which broad problem family it belongs to. Each answer SHALL be one of a fixed set of options and SHALL carry a confidence. L1 SHALL also answer whether faces or vehicle number plates are visible, so the Owner can act on them.

#### Scenario: No problem visible
- **WHEN** L1 answers with high confidence that no infrastructure problem is visible
- **THEN** L2 is skipped and the City Note goes to `needs-review` with Category `unclassifiable` and reason `no_problem_visible`

#### Scenario: Uncertain triage escalates
- **WHEN** L1's answer has low confidence
- **THEN** L2 still runs, and the low L1 confidence is recorded for L3

### Requirement: Attributes
L1 SHALL fill a closed, versioned set of Attributes. Each Attribute is a yes/no/unsure property such as "on the sidewalk", "blocks a wheelchair" or "vehicle involved". Attributes SHALL be stored per City Note and SHALL be available as public filters.

#### Scenario: Attributes become filters
- **WHEN** L1 answers "blocks a wheelchair: yes" for a City Note
- **THEN** that City Note appears when Viewers filter by "blocks a wheelchair"

### Requirement: L2 detailed judgement
L2 SHALL return a structured result: a short private observation, one Category, a Severity, a Ridiculousness, a Caption in each Site Language, a confidence, whether the Remark contradicts the photo, and whether any person's face is clearly recognisable or any vehicle number plate is legible. Output that fails schema validation SHALL be retried once and then routed to `needs-review`.

#### Scenario: Invalid output
- **WHEN** L2 returns output that fails validation twice
- **THEN** the City Note goes to `needs-review` with reason `invalid_output`, and the raw output is stored

#### Scenario: A language is missing
- **WHEN** L2 returns no Caption for one of the Site Languages
- **THEN** the output fails validation

#### Scenario: Faces and plates are answered
- **WHEN** L2 returns a result without the face or the number plate answer
- **THEN** the output fails validation

### Requirement: Closed, versioned Taxonomy
Every City Note SHALL have exactly one Category from the current Taxonomy, which always includes `other` and `unclassifiable`. Each Category belongs to exactly one Origin: Neglect, Misuse or Municipal-made. Every Analysis SHALL record the Taxonomy version it used.

#### Scenario: Origin is derived
- **WHEN** a City Note's Category is `bad-parking`
- **THEN** its Origin is Misuse, with no separate Origin field set by any layer

### Requirement: Severity and Ridiculousness
Severity (`nuisance`, `hazard`, `dangerous`) SHALL rate honestly how bad the problem is for people on foot. Ridiculousness (`mild`, `notable`, `legendary`) SHALL rate how absurd it is. Both SHALL be set for every real Category and left empty for `unclassifiable`.

#### Scenario: Dangerous but dull
- **WHEN** an open manhole is analysed
- **THEN** it can be rated `dangerous` and `mild` independently

### Requirement: L3 agreement check
L3 SHALL publish the City Note automatically when L1's problem family matches the family of L2's Category and L2's confidence is not `low`. Otherwise it SHALL route the City Note to `needs-review` with the reason recorded. A Remark that contradicts the photo, or Category `unclassifiable`, SHALL also route to `needs-review`. A City Note on which L1 or L2 sees a recognisable face or a legible number plate SHALL route to `needs-review` with reason `faces_or_plates`, even when the layers agree.

#### Scenario: Layers disagree
- **WHEN** L1 says "trash" and L2 says `broken-pavement`
- **THEN** the City Note goes to `needs-review` with reason `layer_disagreement`

#### Scenario: Layers agree
- **WHEN** L1 says "road surface" with high confidence and L2 says `pothole` with high confidence
- **THEN** the City Note is published automatically

#### Scenario: A plate is legible
- **WHEN** the layers agree with high confidence, and L2 answers that a number plate is legible while L1 answers that none is
- **THEN** the City Note goes to `needs-review` with reason `faces_or_plates` and is not public

#### Scenario: Owner publishes after checking
- **WHEN** the Owner publishes a City Note held for `faces_or_plates` from the review item
- **THEN** it becomes public as it is

### Requirement: Provider-agnostic models with fallback
Each model-backed layer SHALL call its model through a provider-agnostic interface, so swapping a model is a configuration change. If L1's primary model fails or is unavailable, a fallback model SHALL answer the same questions. If L1 cannot run at all, L2 still runs and L3 records the agreement as `not_checked` and routes to `needs-review`.

#### Scenario: L1 provider outage
- **WHEN** the L1 primary model returns errors for all retries
- **THEN** the fallback model answers the L1 questions and the Analysis records which model was used

### Requirement: Retries and failure classes
Transient model errors SHALL be retried with exponential backoff, up to 5 attempts over about 30 minutes, after which the City Note becomes `failed`. Content refusals SHALL go to `needs-review`. A retry SHALL never repeat a model call whose result is already stored for the same City Note, prompt version and Taxonomy version.

#### Scenario: Rate limited
- **WHEN** the L2 provider returns a rate-limit error
- **THEN** the job is retried later with backoff and the City Note stays `analysing`

#### Scenario: Retries exhausted
- **WHEN** 5 attempts fail with transient errors
- **THEN** the City Note becomes `failed` and the Owner can retry it

### Requirement: Daily cost cap
The system SHALL enforce a configurable daily limit on L2 calls. When the limit is reached, further City Notes are delayed until the next day, not failed.

#### Scenario: Cap reached
- **WHEN** the day's L2 limit is reached and another City Note is uploaded
- **THEN** that City Note stays queued and is analysed after the limit resets

### Requirement: Append-only Analysis
Every Analysis run SHALL be stored as a new record and never overwritten. A City Note SHALL point to its current Analysis. Re-analysis SHALL create a new record and keep earlier ones.

#### Scenario: Re-analysis keeps history
- **WHEN** the Owner retries a City Note after a prompt change
- **THEN** a new Analysis record exists and the previous one is still stored

### Requirement: Owner Overrides
The Owner SHALL be able to override any generated field: Category, Severity, Ridiculousness, Captions and Attributes. The public view SHALL show the Override where present and the generated value otherwise, except that a Remark takes the place of a generated Caption. The generated value SHALL always be kept.

#### Scenario: Category overridden
- **WHEN** the Owner changes a City Note's Category from `other` to `bad-parking`
- **THEN** the public view shows `bad-parking` and the generated `other` remains stored

### Requirement: Owner review queue
The Owner SHALL have a phone-friendly review queue listing City Notes in `needs-review` or `failed`, plus a low-confidence filter, each shown with its reason. Overriding the Category of a `needs-review` City Note SHALL publish it.

#### Scenario: Triage on the go
- **WHEN** the Owner opens the review queue on the phone
- **THEN** each City Note shows its photo, reason and generated fields, with actions to override, hide, retry and publish

### Requirement: Hide without deleting
The Owner SHALL be able to Hide any City Note, removing it from all public views without deleting it, and later unhide it. Hidden is independent of Status.

#### Scenario: Hide and restore
- **WHEN** the Owner hides a published City Note and later unhides it
- **THEN** it disappears from public views and then reappears unchanged

### Requirement: Retry
The Owner SHALL be able to retry Analysis for a City Note in any Status. Retrying creates a new Analysis.

#### Scenario: Retry a failed City Note
- **WHEN** the Owner taps Retry on a `failed` City Note
- **THEN** it returns to `analysing` and is processed again

### Requirement: Public views refresh on publish
When a City Note is published, hidden, unhidden or overridden, public pages and map data SHALL reflect the change within one minute.

#### Scenario: New City Note appears
- **WHEN** a City Note is published
- **THEN** it appears on the photo wall and the map within one minute

### Requirement: Caption
The Caption SHALL be one short sentence or phrase of at most about 15 words that describes or complements the photo, as a caption under a photo post does. It SHALL NOT be a joke or punchline and SHALL carry no hashtags or emoji. Each Site Language's Caption SHALL be written natively in that language, following that language's writing rules (for Greek: modern standard Greek, no Greeklish).

#### Scenario: Bilingual output
- **WHEN** L2 completes for a City Note in the `athens` deployment
- **THEN** it has a Greek and an English Caption and no other generated public text

### Requirement: Caption guardrails
Captions SHALL be about the infrastructure or the scene, never single out a person in the photo, an identifiable private business, a brand, a number plate or a named official. Captions SHALL NOT mock disability, homelessness or poverty. Captions SHALL NOT state as fact anything the photo does not show, such as how long a problem has lasted, who is responsible, complaints made, costs, or what anyone said or did, unless the Owner's Remark states it.

#### Scenario: Person in frame
- **WHEN** a passer-by is visible next to a broken pavement
- **THEN** the Caption is about the pavement, not the person

#### Scenario: No invented history
- **WHEN** L2 captions a pothole and the City Note has no Remark
- **THEN** the Caption does not say how long the pothole has been there or who failed to fix it

#### Scenario: The Remark supplies the fact
- **WHEN** the Remark says the pothole has been there since the spring
- **THEN** the Caption may say so

### Requirement: Change photo
From the review item, the Owner SHALL be able to replace a City Note's photo with another one. The new photo SHALL pass the same checks as a captured photo. On saving:
- the new photo replaces the old one in every image variant, and the old variants are deleted;
- the City Note keeps its Location, Captured at, Remark and Overrides;
- a new Analysis starts from L0, like Retry.

The earlier Analyses SHALL be kept (append-only). The new Analysis SHALL count toward the daily cost cap. The City Note SHALL leave the public views while it is analysed and return when it is published again.

#### Scenario: Replace and reanalyse
- **WHEN** the Owner selects Change photo on a published City Note, picks a new photo and saves
- **THEN** the old photo's variants are deleted, the City Note returns to `analysing`, and a new Analysis of the new photo is appended

#### Scenario: Cap reached
- **WHEN** the day's L2 limit is reached and the Owner changes a photo
- **THEN** the City Note stays queued and is analysed after the limit resets

#### Scenario: Invalid file
- **WHEN** the Owner picks a file that fails the capture checks
- **THEN** nothing changes and the review item says why

### Requirement: Blur part of a photo
From the review item, the Owner SHALL be able to mark one or more rectangles on a City Note's photo and blur them. Saving SHALL make the marked areas unrecognisable in the stored original, in every image variant and in the photo the Analysis sees, and SHALL keep no unblurred copy. Public pages SHALL show the blurred photo within the existing refresh bound. Blurring SHALL NOT start a new Analysis and SHALL NOT change the Status, Location, Remark, Overrides or Analyses.

#### Scenario: Blur a plate before publishing
- **WHEN** the Owner blurs the number plate on a City Note held for `faces_or_plates` and then publishes it
- **THEN** the public photo at every width shows the plate area pixelated, and no model call was made

#### Scenario: Blur a published City Note
- **WHEN** the Owner blurs a face on a published City Note
- **THEN** within the refresh bound the wall, the map and the details show the blurred photo, and the old image URLs are no longer used

#### Scenario: Undo a wrong blur
- **WHEN** the Owner blurs the wrong area
- **THEN** the blur cannot be undone in place, and the Owner uses Change photo to replace the photo
