# Spec Delta

## MODIFIED Requirements

### Requirement: L0 deterministic checks
L0 SHALL compute, without any model call: the places containing the Location that the City Entry's boundaries give, whether the Location is outside the city, image quality flags (too dark, too blurry), and a near-duplicate flag. A City Note is a near-duplicate when an earlier City Note has a similar perceptual hash and lies within 30 m.

#### Scenario: Near-duplicate is flagged, not merged
- **WHEN** the Owner uploads a second photo of the same pothole 5 m from an existing City Note
- **THEN** the new City Note is marked as a possible duplicate of the earlier one and both remain separate

#### Scenario: Elsewhere in Attica is not flagged
- **WHEN** L0 runs in the `athens` deployment for a City Note located in Marathon
- **THEN** it has a Municipality and is not marked out-of-area

### Requirement: L2 detailed judgement
L2 SHALL return a structured result: a short private observation, one Category, a Severity, a Ridiculousness, a Caption and a Joke in each Site Language, a confidence, and whether the Remark contradicts the photo. Output that fails schema validation SHALL be retried once and then routed to `needs-review`.

#### Scenario: Invalid output
- **WHEN** L2 returns output that fails validation twice
- **THEN** the City Note goes to `needs-review` with reason `invalid_output`, and the raw output is stored

#### Scenario: A language is missing
- **WHEN** L2 returns no Joke for one of the Site Languages
- **THEN** the output fails validation

### Requirement: Caption and Joke
The Caption SHALL be one factual sentence of at most about 12 words. The Joke SHALL be one or two sentences of at most about 25 words, in the voice the City Entry sets. Each Site Language's Joke SHALL be written natively in that language, not translated, following that language's writing rules (for Greek: modern standard Greek, no Greeklish).

#### Scenario: Bilingual output
- **WHEN** L2 completes for a City Note in the `athens` deployment
- **THEN** it has a Greek and an English Caption, and a Greek and an English Joke
