# platform-infrastructure Specification

## Purpose

Defines how Rediculous Athens is deployed, secured and kept alive on a single self-hosted server behind Cloudflare: services, migrations, backups, image storage and delivery, and the Owner's authentication.

## Requirements

### Requirement: Single-server service topology
The system SHALL run as four services on one Coolify-managed server: a public web app, a background worker with no public port, a PostGIS-enabled Postgres database, and a Redis instance that persists to disk and never evicts keys. Only the web app SHALL be reachable from the internet.

#### Scenario: Only the web app is exposed
- **WHEN** a port scan targets the server's public address
- **THEN** only HTTPS (through Cloudflare) answers, and Postgres, Redis and the worker are unreachable

#### Scenario: Redis restart keeps queued jobs
- **WHEN** Redis restarts while jobs are waiting
- **THEN** the waiting jobs are still present after the restart

### Requirement: Cloudflare in front of all public traffic
All public traffic SHALL pass through Cloudflare's proxy over HTTPS. The origin SHALL accept web traffic only from Cloudflare, and it SHALL see each Viewer's real client IP for rate limiting.

#### Scenario: Direct origin access is refused
- **WHEN** a request reaches the origin's address without passing through Cloudflare
- **THEN** the origin refuses it

#### Scenario: Rate limiting sees the real client
- **WHEN** two different Viewers send requests through Cloudflare
- **THEN** the app sees two distinct client IPs, not Cloudflare's addresses

### Requirement: Cache policy
Public pages and the map data endpoint SHALL be cacheable at Cloudflare's edge for a short time and SHALL be refreshed when City Notes change. Image variants SHALL be served with long-lived immutable cache headers. Owner-only pages and any response that sets a cookie SHALL never be cached at the edge.

#### Scenario: Image variant is cached forever
- **WHEN** a Viewer requests a City Note image variant
- **THEN** the response carries an immutable cache header and a later request is served from Cloudflare's cache

#### Scenario: Owner pages bypass the cache
- **WHEN** the Owner loads the review queue
- **THEN** the response is marked private and is not stored at the edge

### Requirement: Object storage for photos
Original photos and their variants SHALL be stored in an S3-compatible bucket (Hetzner Object Storage), never on the server's disk. Object keys SHALL be derived from the City Note id and never from user-supplied names.

#### Scenario: Server disk loss keeps photos
- **WHEN** the server is rebuilt from scratch
- **THEN** every photo and variant is still available from the bucket

### Requirement: Originals are private, variants are public
An original photo SHALL be readable only by the system. Public image variants SHALL be readable through a public URL behind Cloudflare.

#### Scenario: Original is not publicly reachable
- **WHEN** a Viewer guesses the URL of an original photo
- **THEN** the request is denied

### Requirement: Database migrations before release
Schema migrations SHALL run to completion before a new web or worker version starts serving. A failed migration SHALL stop the deploy and leave the previous version running. Two migration runs SHALL NOT execute at the same time.

#### Scenario: Failed migration aborts the deploy
- **WHEN** a migration fails during a deploy
- **THEN** the new version does not start and the previous version keeps serving

#### Scenario: Concurrent starts do not double-migrate
- **WHEN** two containers start at the same time
- **THEN** only one runs migrations and the other waits for it to finish

### Requirement: Backups
Postgres SHALL be backed up at least daily to object storage, in a bucket separate from the photos, and the backups SHALL be retained for at least 14 days. A restore SHALL be documented and tested at least once before launch.

#### Scenario: Daily backup exists
- **WHEN** a day has passed since the last backup
- **THEN** a new Postgres backup is present in the backup bucket

### Requirement: Health checks
The web app and the worker SHALL each expose a health check that Coolify uses to decide readiness and restarts. The worker's health check SHALL fail when it cannot reach Redis or Postgres.

#### Scenario: Worker loses Redis
- **WHEN** the worker cannot reach Redis
- **THEN** its health check fails and Coolify restarts it

### Requirement: Secrets via environment
API keys, database credentials, the Owner secret and storage credentials SHALL be supplied as environment variables managed in Coolify. They SHALL never be committed to the repository and never reach the browser.

#### Scenario: No secret in the client bundle
- **WHEN** the built client JavaScript is searched for configured secret values
- **THEN** none are found

### Requirement: Owner authentication
The site SHALL have exactly one privileged identity, the Owner. The Owner signs in with a shared secret once per device and receives a signed, HTTP-only, secure cookie valid for about one year. Every Owner-only page and every mutation of a City Note SHALL require that cookie.

#### Scenario: Owner signs in
- **WHEN** the Owner enters the correct secret on the sign-in page
- **THEN** a signed HTTP-only cookie is set and Owner pages become available

#### Scenario: Viewer cannot mutate
- **WHEN** a request without a valid Owner cookie tries to upload, override, hide or retry a City Note
- **THEN** the request is rejected with an authorization error and nothing changes

### Requirement: Sign-in is rate-limited
Sign-in attempts SHALL be rate-limited per client IP.

#### Scenario: Brute force is throttled
- **WHEN** a client submits more than 5 wrong secrets within 15 minutes
- **THEN** further attempts from that client are refused until the window passes

### Requirement: Owner sessions can be revoked
Rotating the Owner secret SHALL invalidate every existing Owner cookie.

#### Scenario: Rotation logs out old devices
- **WHEN** the Owner secret is rotated
- **THEN** cookies issued before the rotation no longer grant Owner access
