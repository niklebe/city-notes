# platform-infrastructure Specification

## Purpose

Defines how city-notes is deployed, secured and kept alive on a single self-hosted server behind Cloudflare: services, migrations, backups, image storage and delivery, and the Owner's authentication.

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
API keys, database credentials, the authentication signing secret, the internal worker-to-web secret and storage credentials SHALL be supplied as environment variables managed in Coolify. They SHALL never be committed to the repository and never reach the browser. The Owner's password SHALL NOT be part of the deployed web app's environment.

#### Scenario: No secret in the client bundle
- **WHEN** the built client JavaScript is searched for configured secret values
- **THEN** none are found

#### Scenario: Deployed web app does not hold the password
- **WHEN** the deployed web app's environment is inspected
- **THEN** it contains no Owner password

### Requirement: Owner authentication
The site SHALL have exactly one privileged identity, the Owner. The Owner signs in with an email address and password once per device and receives a signed, HTTP-only, secure cookie valid for about one year. Every Owner-only page and every mutation of a City Note SHALL require a valid Owner session. Nobody SHALL be able to create an account or reset the password through the web.

#### Scenario: Owner signs in
- **WHEN** the Owner enters the correct email address and password on the sign-in page
- **THEN** a signed HTTP-only cookie is set and Owner pages become available

#### Scenario: Wrong credentials
- **WHEN** a client submits an unknown email address or a wrong password
- **THEN** sign-in is refused with the same message in both cases and no session is created

#### Scenario: Viewer cannot mutate
- **WHEN** a request without a valid Owner session tries to upload, override, hide or retry a City Note
- **THEN** the request is rejected with an authorization error and nothing changes

#### Scenario: Nobody can register
- **WHEN** any client asks the web app to create an account or to start a password reset
- **THEN** the request is refused and no account or reset is created

#### Scenario: Forged cookie
- **WHEN** a request carries a session cookie the site did not issue, or an altered one
- **THEN** it is treated as a Viewer's request

### Requirement: Sign-in is rate-limited
Sign-in attempts SHALL be rate-limited per client IP, counting every attempt whether or not it succeeds. The limit SHALL survive a restart of the web app.

#### Scenario: Brute force is throttled
- **WHEN** a client makes more than 5 sign-in attempts within 15 minutes
- **THEN** further attempts from that client are refused until the window passes, even with the correct password

#### Scenario: Other clients are unaffected
- **WHEN** one client is being refused and the Owner signs in from another address
- **THEN** the Owner's sign-in succeeds

### Requirement: Owner sessions can be revoked
Changing the Owner's password SHALL end every existing Owner session at once.

#### Scenario: Rotation logs out old devices
- **WHEN** the Owner's password is changed
- **THEN** the next request from a device signed in earlier has no Owner access

### Requirement: Queue dashboard
The system SHALL provide a web dashboard on its own hostname showing the Analysis queue: job counts by state and, for each job, its stage, data, attempts and failure reason.

#### Scenario: Owner inspects a failed job
- **WHEN** the Owner opens the dashboard with valid credentials after a stage job has failed
- **THEN** the job is listed as failed with its stage, City Note id, attempt count and error

#### Scenario: Dashboard outage does not affect the site
- **WHEN** the dashboard is stopped or fails to start
- **THEN** the web app keeps serving and Analysis keeps running

### Requirement: Queue dashboard authentication
Every dashboard request SHALL require HTTP basic authentication with a dedicated user name and password, separate from the Owner's sign-in. Dashboard responses SHALL NOT be stored at Cloudflare's edge.

#### Scenario: Request without credentials
- **WHEN** a request without valid dashboard credentials asks for any dashboard page or queue data
- **THEN** it is answered with 401 and no queue data

#### Scenario: Owner cookie is not enough
- **WHEN** a request carries a valid Owner session cookie but no dashboard credentials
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
The local stack SHALL apply pending migrations, seed the place boundaries and the Site Languages of the configured city, and create the storage buckets before the web app or worker starts.

#### Scenario: Empty database
- **WHEN** the stack starts with no existing data
- **THEN** the schema, places, languages and buckets exist before the web app and worker start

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
- **WHEN** the developer changes the Owner password in the root file and runs the start command again
- **THEN** the web app accepts the new password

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
- **THEN** it contains no Owner password, authentication signing secret or dashboard password

#### Scenario: Web app has no model keys
- **WHEN** the web app's environment is inspected
- **THEN** it contains no model API key and no Owner password

### Requirement: Local environment files stay out of images
Built images SHALL NOT receive environment files from the developer's machine, at any depth of the repository.

#### Scenario: Stray env file in an app directory
- **WHEN** an image is built while an env file exists inside an app directory
- **THEN** that file is in no stage of the build

### Requirement: Authentication relies on maintained components
Password storage and checking, session issue and verification, session cookies, sign-in throttling and the checking of access secrets SHALL be done by maintained third-party components. The project's own code SHALL only configure them and act on their result.

#### Scenario: No home-grown credential handling
- **WHEN** the application source is searched for its own secret comparison, token signing or password hashing
- **THEN** none is found

### Requirement: Owner account is provisioned by an operator
An operator with access to the server SHALL be able to create the Owner account and to change its email address or password with one command. At most one account SHALL exist, and passwords shorter than 16 characters SHALL be refused.

#### Scenario: First setup
- **WHEN** the operator runs the command on a database without an account
- **THEN** the Owner can sign in with the given email address and password

#### Scenario: Run again
- **WHEN** the operator runs the command with a new email address or password
- **THEN** one account exists, only the new credentials work and earlier sessions have ended

#### Scenario: Weak password
- **WHEN** the operator gives a password shorter than 16 characters
- **THEN** the command fails and the existing account is unchanged

### Requirement: Local stack has an Owner account
The local stack SHALL create the Owner account from its environment file before the web app starts, and SHALL keep existing sessions when the configured credentials have not changed.

#### Scenario: First start
- **WHEN** a developer starts the stack from an unchanged copy of the example environment file
- **THEN** they can sign in with the email address and password written in it

#### Scenario: Restart
- **WHEN** the stack is restarted with unchanged credentials
- **THEN** a browser signed in before the restart is still signed in

### Requirement: Internal cache refresh is authenticated
The internal route through which the worker refreshes cached public data SHALL require a bearer secret shared only by the web app and the worker.

#### Scenario: Request without the secret
- **WHEN** a request without the correct secret calls the route
- **THEN** it is refused and no cached data is dropped

#### Scenario: Worker refreshes the cache
- **WHEN** the worker calls the route with the secret after a City Note settles
- **THEN** the cached public data for that City Note is refreshed
