# Spec Delta

## MODIFIED Requirements

### Requirement: Originals are private, variants are public
An original photo SHALL be readable only by the system. Public image variants SHALL be readable through a public URL behind Cloudflare only while their City Note is public (published and not Hidden). The variants of any other City Note SHALL be served only to a signed-in Owner, marked private and never stored at the edge, and SHALL be refused to everyone else.

#### Scenario: Original is not publicly reachable
- **WHEN** a Viewer guesses the URL of an original photo
- **THEN** the request is denied

#### Scenario: Hidden City Note's photo
- **WHEN** a Viewer requests an image variant of a City Note that the Owner has hidden, using a URL they saved earlier
- **THEN** the request is refused, and the response is not served from Cloudflare's cache

#### Scenario: Owner reviews a held City Note
- **WHEN** the signed-in Owner opens the review item of a City Note in `needs-review`
- **THEN** its photo is shown, and the image response is marked private

## ADDED Requirements

### Requirement: Withdrawn photos leave the edge
When a City Note is hidden, has part of its photo blurred, or has its photo replaced, every image variant URL of that City Note cached at Cloudflare, under any photo version, SHALL be purged within one minute. A failed purge SHALL be retried and reported in the logs, and SHALL NOT undo or block the Owner's action.

#### Scenario: Old URL after a blur
- **WHEN** the Owner blurs a face on a published City Note and a Viewer then requests the variant URL with the previous photo version
- **THEN** the response is the blurred photo, not a cached copy of the unblurred one

#### Scenario: Purge not configured
- **WHEN** the purge credentials are not set, as in local development
- **THEN** the Owner's action still succeeds, and a warning says that edge copies were not purged
