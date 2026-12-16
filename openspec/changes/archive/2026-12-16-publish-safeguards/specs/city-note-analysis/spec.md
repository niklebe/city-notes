# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
