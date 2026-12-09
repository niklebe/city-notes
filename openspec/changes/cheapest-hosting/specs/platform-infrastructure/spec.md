# Spec Delta

## MODIFIED Requirements

### Requirement: Single-server service topology
The system SHALL run as five services (web app, authenticated queue dashboard, worker with no public port, PostGIS Postgres, and a disk-persistent, non-evicting Redis) on one server managed by a Coolify instance on a different server. Only the web app and the queue dashboard SHALL be reachable from the internet. Other projects MAY share the server but SHALL NOT reach this system's Postgres, Redis or worker.

#### Scenario: Only the web app is exposed
- **WHEN** a port scan targets the server's public address
- **THEN** no web port answers directly, only the web app and the queue dashboard are served over HTTPS through Cloudflare, and Postgres, Redis and the worker are unreachable

#### Scenario: Redis restart keeps queued jobs
- **WHEN** Redis restarts while jobs are waiting
- **THEN** the waiting jobs are still present after the restart

#### Scenario: Another project on the server cannot reach the database
- **WHEN** a container belonging to another project on the same server tries to connect to this system's Postgres or Redis by container name or internal address
- **THEN** the connection fails, because the two projects share no Docker network

#### Scenario: The app keeps running while Coolify is down
- **WHEN** the server that runs Coolify is stopped
- **THEN** the web app, the worker, Postgres and Redis keep serving and processing on the app server

### Requirement: Cloudflare in front of all public traffic
All public traffic SHALL pass through Cloudflare's proxy over HTTPS. The origin SHALL accept web traffic only from Cloudflare, and it SHALL see each Viewer's real client IP for rate limiting. No project on the server SHALL open an inbound web port, so that the shared proxy cannot be reached around Cloudflare. The Coolify dashboard SHALL NOT be reachable on a public port either; it SHALL be served through Cloudflare behind an access policy.

#### Scenario: Direct origin access is refused
- **WHEN** a request reaches the origin's address without passing through Cloudflare
- **THEN** the origin refuses it

#### Scenario: Rate limiting sees the real client
- **WHEN** two different Viewers send requests through Cloudflare
- **THEN** the app sees two distinct client IPs, not Cloudflare's addresses

#### Scenario: A forged Host header does not bypass Cloudflare
- **WHEN** a request sent straight to the server's address on port 80 or 443 carries this site's hostname in its Host header
- **THEN** it times out like any other direct request, whichever project's ports it targets

#### Scenario: The Coolify dashboard is not open to the internet
- **WHEN** a request targets the Coolify server's public address on the dashboard port, or the dashboard hostname without passing the access policy
- **THEN** it is refused

## ADDED Requirements

### Requirement: Production images are built by CI
Production images SHALL be built by CI from commits on the `staging` branch and published to a container registry under an immutable tag naming the commit. The server SHALL only pull published images and SHALL NOT build them. Moving `main` SHALL reuse the images already built from the same commit on `staging`, without rebuilding.

#### Scenario: A push to staging publishes images
- **WHEN** a commit is pushed to `staging` and its images build
- **THEN** the web image for each City Entry, the worker image and the queue dashboard image are published under that commit's tag and the `staging` tag

#### Scenario: Promotion reuses the tested images
- **WHEN** `main` is fast-forwarded to a commit already built on `staging`
- **THEN** the `main` tag points to that commit's existing images, and no image is rebuilt

#### Scenario: A commit never built on staging is not deployed
- **WHEN** `main` moves to a commit that has no published images
- **THEN** CI fails, no image is tagged `main`, and the running deployment is unchanged

#### Scenario: A failed build publishes nothing
- **WHEN** a pull request is opened, or an image fails to build on `staging`
- **THEN** no image or tag is published

#### Scenario: Rolling back to an earlier image
- **WHEN** the Owner points the deployed apps at an earlier commit's tag and redeploys
- **THEN** the apps run that earlier image without any build
