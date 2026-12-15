## ADDED Requirements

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
