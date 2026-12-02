# platform-infrastructure Specification

## Purpose

Defines how Rediculous Athens is deployed, secured and kept alive on a single self-hosted server behind Cloudflare: services, migrations, backups, image storage and delivery, and the Owner's authentication.

## Requirements

### Requirement: Single-server service topology
The system SHALL run as five services on one Coolify-managed server: a public web app, a queue dashboard behind its own authentication, a background worker with no public port, a PostGIS-enabled Postgres database, and a Redis instance that persists to disk and never evicts keys. Only the web app and the queue dashboard SHALL be reachable from the internet.

#### Scenario: Only the web app is exposed
- **WHEN** a port scan targets the server's public address
- **THEN** no web port answers directly, only the web app and the queue dashboard are served over HTTPS through Cloudflare, and Postgres, Redis and the worker are unreachable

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

### Requirement: Queue dashboard
The system SHALL provide a web dashboard on its own hostname showing the Analysis queue: job counts by state and, for each job, its stage, data, attempts and failure reason.

#### Scenario: Owner inspects a failed job
- **WHEN** the Owner opens the dashboard with valid credentials after a stage job has failed
- **THEN** the job is listed as failed with its stage, City Note id, attempt count and error

#### Scenario: Dashboard outage does not affect the site
- **WHEN** the dashboard is stopped or fails to start
- **THEN** the web app keeps serving and Analysis keeps running

### Requirement: Queue dashboard authentication
Every dashboard request SHALL require HTTP basic authentication with a dedicated user name and password, separate from the Owner secret. Dashboard responses SHALL NOT be stored at Cloudflare's edge.

#### Scenario: Request without credentials
- **WHEN** a request without valid dashboard credentials asks for any dashboard page or queue data
- **THEN** it is answered with 401 and no queue data

#### Scenario: Owner cookie is not enough
- **WHEN** a request carries a valid Owner cookie but no dashboard credentials
- **THEN** it is answered with 401

### Requirement: Queue dashboard refuses to run unprotected
The dashboard SHALL NOT start when the user name or password is missing, or when the password is shorter than 32 characters.

#### Scenario: Credentials not configured
- **WHEN** the dashboard is started without a user name or password
- **THEN** it exits with an error naming the missing setting and serves nothing

#### Scenario: Weak password
- **WHEN** the dashboard is started with a password shorter than 32 characters
- **THEN** it exits with an error and serves nothing

### Requirement: Queue dashboard is read-only
The dashboard SHALL NOT change the queue: it SHALL offer no way to add, retry, promote, edit or remove jobs, or to pause, empty or delete a queue. A request to do any of these, even from an authenticated user, SHALL be refused or have no effect.

#### Scenario: Write attempt is rejected
- **WHEN** an authenticated user sends a request that would pause the queue or retry a job
- **THEN** the request is refused and the queue is unchanged

#### Scenario: Bulk pause changes nothing
- **WHEN** an authenticated user sends a request to pause or resume all queues
- **THEN** the queue is unchanged, even if the request is not answered with an error

### Requirement: One-command local stack
A developer with Docker and a local environment file SHALL be able to start every service of the system, including the local stand-ins for the database, Redis and object storage, with a single command.

#### Scenario: First start from a fresh clone
- **WHEN** a developer copies the example environment file unchanged and runs the start command
- **THEN** the web app and worker report healthy, the queue dashboard answers, and no other terminal or manual step is needed

#### Scenario: Data survives a restart
- **WHEN** the developer stops the stack and starts it again
- **THEN** City Notes, photos and queued jobs are still there

### Requirement: Local database is ready before the apps start
The local stack SHALL apply pending migrations, seed the District and Neighbourhood polygons and create the storage buckets before the web app or worker starts.

#### Scenario: Empty database
- **WHEN** the stack starts with no existing data
- **THEN** the schema, places and buckets exist before the web app and worker start

#### Scenario: Migration fails
- **WHEN** a migration fails during local start
- **THEN** the web app and worker do not start and the failure is shown in the stack output

### Requirement: Source changes reach the running stack
While the stack runs in watch mode, changes to application source SHALL take effect without the developer restarting it.

#### Scenario: Editing shared code
- **WHEN** a developer saves a change in the shared package
- **THEN** both the web app and the worker run the new code

#### Scenario: Changing dependencies
- **WHEN** the dependency lockfile changes
- **THEN** the affected services are rebuilt with the new dependencies

#### Scenario: Starting after editing while stopped
- **WHEN** source changed while the stack was down and the developer starts it
- **THEN** the services run the current code

### Requirement: Single local environment file
All configuration of the local stack SHALL come from one environment file at the repository root, and an example of it SHALL document every variable with a comment. No service SHALL need a second env file or variables exported into a shell.

#### Scenario: Changing the Owner secret
- **WHEN** the developer changes the Owner secret in the root file and runs the start command again
- **THEN** the web app accepts the new secret

#### Scenario: Invalid setting
- **WHEN** a required variable is missing or malformed
- **THEN** the service that needs it exits naming the variable

#### Scenario: Environment file missing
- **WHEN** the stack is started without the environment file
- **THEN** it refuses to start and says to create the file from the example

### Requirement: Local services receive only their own settings
Each service of the local stack SHALL receive only the variables it uses.

#### Scenario: Worker has no Owner credentials
- **WHEN** the worker's environment is inspected
- **THEN** it contains no Owner secret, session key or dashboard password

#### Scenario: Web app has no model keys
- **WHEN** the web app's environment is inspected
- **THEN** it contains no model API key

### Requirement: Local environment files stay out of images
Built images SHALL NOT receive environment files from the developer's machine, at any depth of the repository.

#### Scenario: Stray env file in an app directory
- **WHEN** an image is built while an env file exists inside an app directory
- **THEN** that file is in no stage of the build
