# Spec Delta

## MODIFIED Requirements

### Requirement: L2 detailed judgement
L2 SHALL return a structured result: a short private observation, one Category, a Severity, a Ridiculousness, a Caption in each Site Language, a confidence, and whether the Remark contradicts the photo. Output that fails schema validation SHALL be retried once and then routed to `needs-review`.

#### Scenario: Invalid output
- **WHEN** L2 returns output that fails validation twice
- **THEN** the City Note goes to `needs-review` with reason `invalid_output`, and the raw output is stored

#### Scenario: A language is missing
- **WHEN** L2 returns no Caption for one of the Site Languages
- **THEN** the output fails validation

### Requirement: Owner Overrides
The Owner SHALL be able to override any generated field: Category, Severity, Ridiculousness, Captions and Attributes. The public view SHALL show the Override where present and the generated value otherwise, except that a Remark takes the place of a generated Caption. The generated value SHALL always be kept.

#### Scenario: Category overridden
- **WHEN** the Owner changes a City Note's Category from `other` to `bad-parking`
- **THEN** the public view shows `bad-parking` and the generated `other` remains stored

## ADDED Requirements

### Requirement: Caption
The Caption SHALL be one short sentence or phrase of at most about 15 words that describes or complements the photo, as a caption under a photo post does. It SHALL NOT be a joke or punchline and SHALL carry no hashtags or emoji. Each Site Language's Caption SHALL be written natively in that language, following that language's writing rules (for Greek: modern standard Greek, no Greeklish).

#### Scenario: Bilingual output
- **WHEN** L2 completes for a City Note in the `athens` deployment
- **THEN** it has a Greek and an English Caption and no other generated public text

### Requirement: Caption guardrails
Captions SHALL be about the infrastructure or the scene, never single out a person in the photo, an identifiable private business, a brand, a number plate or a named official. Captions SHALL NOT mock disability, homelessness or poverty.

#### Scenario: Person in frame
- **WHEN** a passer-by is visible next to a broken pavement
- **THEN** the Caption is about the pavement, not the person

## REMOVED Requirements

### Requirement: Caption and Joke
**Reason**: Jokes are dropped; City Notes are image-first.
**Migration**: Replaced by "Caption". Stored Jokes are deleted; the raw model output of earlier Judgements is kept.

### Requirement: Joke guardrails
**Reason**: There are no Jokes.
**Migration**: Replaced by "Caption guardrails".
