# Design

## Context

See proposal.md for motivation. The worker has only a health port (`apps/worker/src/health.ts`), Redis has no public port, and the stack deploys from one root `Dockerfile` whose stages are Coolify build targets (the last stage, `worker`, is the default). Public traffic reaches Coolify's proxy through a Cloudflare Tunnel, which routes by domain (ADR 0001). The queue is `analysis` (`packages/core/src/queues.ts`), BullMQ 6.7.10.

Bull Board facts, from `docs/vendor/bull-board/` and the source of `@bull-board/cli` 9.14.0:
- The official image `ghcr.io/felixmosh/bull-board` is the CLI on `node:22-alpine`, listens on `0.0.0.0:3000`, runs as `node`, and its `HEALTHCHECK` accepts a 401.
- Basic auth covers every route. Setting only one of user and password is an error, but **setting neither starts an open dashboard** with just a warning.
- `--read-only` rejects every write to a queue or job with 405 and hides the buttons. The bulk pause-all and resume-all routes instead skip read-only queues and answer 200, changing nothing (seen in 9.14.0).
- It discovers queues under the `bull` prefix. For Redis it reads them with its bundled **BullMQ 5** (5.81.6 in 9.14.0), without writing their metadata; its BullMQ 6 copy serves only the PostgreSQL mode.

The BullMQ point was found by running the image: a queue seeded by BullMQ 6.7.10 showed correct counts, job data, attempts and failure reason, and writes were rejected.

## Goals / Non-Goals

**Goals:** see the production queue from a browser with the least new code; fail closed.

**Non-Goals:** managing jobs from the dashboard; alerting; historical metrics (`--history` writes to Redis); a per-City Note timeline in the Owner screens; single sign-on with the Owner cookie.

## Decisions

### D1. A separate service from the official image
A new `queues` stage in the root `Dockerfile`, `FROM ghcr.io/felixmosh/bull-board:9.14.0` pinned with its digest, adding only `docker/queues-entrypoint.sh`. It sits before the `worker` stage so the default target does not change. Coolify builds it from the same repository, so version and settings are in git.

Alternatives:
- Mounted in `web` under `/owner/queues` with the Owner cookie: no Next.js adapter exists, so it needs `@bull-board/hono` in a catch-all route, its UI files traced into the standalone output, and its own CSRF care. More code and more risk in the public app.
- Mounted in `worker`: would give the worker a public port, against the topology requirement.
- Coolify "Docker Image" resource with no wrapper: nothing in git, and it starts unauthenticated if the variables are forgotten.
- No public exposure, SSH tunnel only: safest, but not what was asked for.

### D2. Basic auth through an entrypoint that fails closed
The script requires `REDIS_URL`, `BULL_BOARD_USER` and `BULL_BOARD_PASSWORD` (at least 32 characters), exits 1 naming what is wrong, then `exec bull-board --read-only "$@"` with the Redis URL passed as `BULL_BOARD_REDIS_URL` so its password stays out of the process list. `REDIS_URL` matches the name `web` and `worker` use.

### D3. Read-only is fixed in the entrypoint
Passed as a flag, which outranks environment variables, so no setting in Coolify can turn writes on. The bulk routes answering 200 without effect is accepted; filtering them would put a proxy in front of a service meant to be a thin wrapper. Retrying from the board would bypass the City Note's Status (ADR 0003). Read-only also removes the CSRF exposure that automatically re-sent basic credentials would otherwise create.

### D4. Own hostname, no cache
`queues.<domain>` as a second public hostname on the existing tunnel, to Coolify's proxy, with a Cloudflare cache rule that bypasses the cache for that hostname. A one-level subdomain is covered by the zone's standard certificate. A path under the main domain would need path routing in front of `web`.

### D5. Local use
`compose.dev.yml` gets a `queues` service behind the compose profile `queues` (so a plain `up` is unchanged), building the same target, published on `127.0.0.1:3010`, with throwaway dev credentials.

### D6. ADR 0012
Records the second public service, basic auth instead of the Owner cookie, and read-only. ADR 0001 is not contradicted: still one server, still only the tunnel inbound.

## Risks / Trade-offs

- [Basic auth has no rate limit] → the 32-character minimum makes guessing infeasible; the runbook says to generate it with `openssl rand -base64 48`.
- [Dashboard access is a view into Redis: job data, errors, server stats] → read-only; job data holds only City Note ids and a run suffix.
- [A third-party image with network access to Redis, which also holds rate-limit and cap counters] → exact version and digest pin.
- [The image reads the queue with BullMQ 5 while the worker writes it with 6.7.10, which upstream does not promise to support] → keep the official image and verify that it reads a queue written by the worker's version, again on every upgrade of either (noted in the Dockerfile). A break would affect only the dashboard. Rejected: swapping the bundled copy for its v6 one, which patches a third-party image into a mode its CLI is not built for.
- [A second credential to manage] → listed in the secrets table with rotation steps.

## Migration Plan

Nothing is deployed yet, and the `web` and `worker` images currently fail to build (Next.js prerenders `/el/feedback` without runtime variables); a separate change fixes that. The go-live change follows the updated runbook. Rollback is deleting the Coolify app and tunnel hostname; no data or schema changes.
