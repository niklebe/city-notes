# Spec Delta

## MODIFIED Requirements

### Requirement: Single-server service topology
The system SHALL run as five services on one Coolify-managed server: a public web app, a queue dashboard behind its own authentication, a background worker with no public port, a PostGIS-enabled Postgres database, and a Redis instance that persists to disk and never evicts keys. Only the web app and the queue dashboard SHALL be reachable from the internet.

#### Scenario: Only the web app is exposed
- **WHEN** a port scan targets the server's public address
- **THEN** no web port answers directly, only the web app and the queue dashboard are served over HTTPS through Cloudflare, and Postgres, Redis and the worker are unreachable

#### Scenario: Redis restart keeps queued jobs
- **WHEN** Redis restarts while jobs are waiting
- **THEN** the waiting jobs are still present after the restart

## ADDED Requirements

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
