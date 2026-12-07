# Spec Delta

## MODIFIED Requirements

### Requirement: Single-server service topology
The system SHALL run as five services on one Coolify-managed server: a public web app, a queue dashboard behind its own authentication, a background worker with no public port, a PostGIS-enabled Postgres database, and a Redis instance that persists to disk and never evicts keys. Only the web app and the queue dashboard SHALL be reachable from the internet. The server MAY also host other projects; their containers SHALL NOT be able to reach this system's Postgres, Redis or worker.

#### Scenario: Only the web app is exposed
- **WHEN** a port scan targets the server's public address
- **THEN** no web port answers directly, only the web app and the queue dashboard are served over HTTPS through Cloudflare, and Postgres, Redis and the worker are unreachable

#### Scenario: Redis restart keeps queued jobs
- **WHEN** Redis restarts while jobs are waiting
- **THEN** the waiting jobs are still present after the restart

#### Scenario: Another project on the server cannot reach the database
- **WHEN** a container belonging to another project on the same server tries to connect to this system's Postgres or Redis by container name or internal address
- **THEN** the connection fails, because the two projects share no Docker network

### Requirement: Cloudflare in front of all public traffic
All public traffic SHALL pass through Cloudflare's proxy over HTTPS. The origin SHALL accept web traffic only from Cloudflare, and it SHALL see each Viewer's real client IP for rate limiting. No project on the server SHALL open an inbound web port, so that the shared proxy cannot be reached around Cloudflare.

#### Scenario: Direct origin access is refused
- **WHEN** a request reaches the origin's address without passing through Cloudflare
- **THEN** the origin refuses it

#### Scenario: Rate limiting sees the real client
- **WHEN** two different Viewers send requests through Cloudflare
- **THEN** the app sees two distinct client IPs, not Cloudflare's addresses

#### Scenario: A forged Host header does not bypass Cloudflare
- **WHEN** a request sent straight to the server's address on port 80 or 443 carries this site's hostname in its Host header
- **THEN** it times out like any other direct request, whichever project's ports it targets

### Requirement: Object storage for photos
Original photos and their variants SHALL be stored in an S3-compatible bucket (Cloudflare R2, in the EU jurisdiction), never on the server's disk or on a volume attached to it. Object keys SHALL be derived from the City Note id and never from user-supplied names. Switching to another S3-compatible provider SHALL need only configuration changes and a copy of the objects, no code change.

#### Scenario: Server disk loss keeps photos
- **WHEN** the server is rebuilt from scratch
- **THEN** every photo and variant is still available from the bucket

#### Scenario: Photos are stored in the EU
- **WHEN** the Owner checks where the photo and backup buckets are stored
- **THEN** both are restricted to the EU jurisdiction

#### Scenario: Provider is a configuration choice
- **WHEN** the storage endpoint, region, path-style setting and credentials point to a different S3-compatible provider holding the same objects
- **THEN** capture, Analysis and image delivery work unchanged after a redeploy
