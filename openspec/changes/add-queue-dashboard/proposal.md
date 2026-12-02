# Proposal

## Why

Once deployed, the Owner has no way to see what the Analysis queue is doing: which stage jobs are waiting, delayed, active or failed, and why. Redis has no public port, so a local dashboard cannot reach it.

## What Changes

- The deployed stack gains a fifth service: a web dashboard for the BullMQ queue, on its own hostname behind Cloudflare.
- The dashboard has its own basic auth (a user name and a long password set in Coolify), not the Owner cookie. This is the easier of the two options: the official Bull Board image has basic auth built in, while reusing the Owner cookie would mean mounting the dashboard inside the web app through an adapter it has no first-class support for.
- The dashboard is read-only: no retry, remove, pause or clean. Retrying a City Note stays in the Owner's review screens, since Postgres status is the truth.
- It refuses to start without credentials (the stock image would start unauthenticated).
- It can also be run locally from the dev compose stack.
- The "only the web app is reachable from the internet" requirement changes to "only the web app and the queue dashboard".

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `platform-infrastructure`: the service topology gains the queue dashboard as a second public service; new requirements for what the dashboard shows, its authentication and its read-only behaviour.

## Impact

- Root `Dockerfile` (new `queues` target), a new entrypoint script under `docker/`, `compose.dev.yml`.
- New external dependency: the `ghcr.io/felixmosh/bull-board` image (docs vendored in `docs/vendor/bull-board/`). No change to `web`, `worker` or `core` code and no new npm dependency.
- Deployment: one more Coolify app, one more tunnel hostname (`queues.<domain>`), a Cloudflare cache bypass rule, two new secrets.
- Docs: `docs/operations.md`, `docs/development.md`, `docs/architecture.md`, `README.md`, new ADR 0012.
- Open questions: settles none from earlier designs and leaves them all open. The live deploy still belongs to the later go-live change; this change adds its dashboard steps to the runbook.
