# Design

## Context

See proposal.md for motivation. Today:
- `packages/core/src/auth.ts` compares secrets and signs an HMAC cookie; `owner-signin.ts` throttles through our Redis rate limiter; `apps/web/lib/owner.ts` holds the guards used by Owner pages, Server Actions and two route handlers.
- `revalidate.ts` checks the worker's bearer secret with the same comparison.
- The queue dashboard uses Bull Board's built-in basic auth, which is not our code. Its entrypoint only refuses to start without credentials.
- Nothing is deployed, so there are no sessions or accounts to migrate.

This design assumes `run-dev-stack-with-compose` has been applied (`compose.yaml`, a `migrate` service, one root `.env`, a drift test).

Facts from `docs/vendor/better-auth/`, with the starred ones also run against `better-auth` 1.7.29 and a memory database on 2026-12-02:
- Next.js 16 is supported; checks belong in each page, action and route, not only in `proxy`.
- Rate limits apply to requests through the HTTP handler, **not** to server-side `auth.api` calls, and are off in development unless enabled.
- *With sign-up disabled, server-side sign-up is refused too.
- *Requesting and completing a password reset server-side with revocation on ends existing sessions.
- *A 15-minute, 5-request rule on `/sign-in/email` answers 429 from the sixth attempt.
- Client IPs come from `X-Forwarded-For` unless `ipAddressHeaders` says otherwise.

Auth.js (NextAuth) has been in maintenance mode since the Better Auth team took it over in September 2025, and its own docs point new projects to Better Auth (web search, 2026-12-02; third-party summaries).

## Goals / Non-Goals

**Goals:** no home-grown credential, token or session code; the smallest configuration that meets the spec; local start stays one command.

**Non-Goals:** more users or roles; social sign-in; passkeys or two-factor; password reset by email; a sign-out or session-list screen; changing Turnstile, feedback limits or the dashboard.

## Decisions

### D1. Better Auth, not basic auth
Basic auth looks simpler but does not fit this app:
- Next.js has no built-in basic auth, so checking it in the app is again our code.
- Doing it at the proxy by path does not protect Server Actions, which can be posted to any page's URL; the app would still have to verify.
- The Owner uses an installed phone PWA with a background upload outbox, where browser-managed basic credentials cannot be relied on to persist or to be re-prompted.
- No sign-in throttle and no revocation short of changing the password.

Alternatives among libraries: Auth.js v5 (maintenance mode, never left beta, and its password provider leaves hashing and throttling to us); Clerk or another hosted service (external dependency and account for one user); Cloudflare Access (no app code, but the app would have to verify its token itself, and local development would differ).

### D2. Email and password, one account
Needs no outside identity provider or mail service. Minimum length 16. Social sign-in would move the password and second factor to a provider but adds an allowlist and an external app registration; it can be added later without changing the sessions.

### D3. One auth factory in `packages/core`
`createOwnerAuth({ db, secret, baseUrl })` is used by `web` and by the operator command. Settings:
- Drizzle adapter; tables `user`, `session`, `account`, `verification`, `rate_limit`, generated with the Better Auth CLI into the schema and migrated with drizzle-kit (ADR 0002).
- `emailAndPassword`: enabled, `disableSignUp`, `minPasswordLength: 16`. No reset-mail sender on the served instance.
- `disabledPaths` for every account endpoint the app does not use (sign-up, password reset and change, email and user updates). It matches exact strings, so the two parameterised endpoints cannot be listed; D4 keeps them unreachable.
- Origin and CSRF checks switched on explicitly: the library skips the origin check under a test runner unless told otherwise.
- `session`: `expiresIn` one year, `disableSessionRefresh`, no cookie cache, so revocation is immediate.
- `rateLimit`: `enabled: true`, `storage: 'database'`, `/sign-in/email` at 5 per 900 s.
- `advanced`: `cookiePrefix: 'ra'`, `ipAddress.ipAddressHeaders: ['cf-connecting-ip']` (safe because the tunnel is the only way in, ADR 0001).
- `baseURL` is `SITE_URL`, which the library also uses to check request origins.

The web instance is created on first use, since the build has no environment.

Redis as secondary storage was rejected: Postgres is the system of record, and one store is simpler to revoke.

### D4. Web integration
- Route files for `/api/auth/sign-in/email`, `/api/auth/get-session` and `/api/auth/sign-out` only, each handing the request to the library. A catch-all `[...all]` was rejected: it would also serve the parameterised endpoints and anything an upgrade adds.
- The sign-in form calls the library's client (`signIn.email`), not a Server Action, so the throttle and origin check apply.
- `lib/owner.ts` keeps its function names; each asks `auth.api.getSession`. Any session is the Owner, because only the operator command can create an account. `ownerGuard` becomes async.
- `/api/auth/:path*` joins the private cache rules.

### D5. Operator command
`packages/core/src/auth/owner-cli.ts`, bundled by tsup next to the migrator and copied into the `web` image. It reads `OWNER_EMAIL` and `OWNER_PASSWORD`, builds a second instance of the factory that is never mounted over HTTP, with sign-up allowed and a reset sender that only captures the token, and uses public server calls:
- no account: sign up;
- same email: request and complete a password reset (sessions revoked);
- other email: sign up, then delete the old account (sessions cascade), so a failed sign-up leaves the old one in place.

It validates the password length before deleting anything. With `--if-changed` (local stack) it first tries the credentials, removes the session that creates, and does nothing when they work.

Alternative: the CLI's `create-admin`. It needs the admin plugin, which adds public admin endpoints and roles for a one-user site, does not change passwords, and is not in the runtime image.

### D6. Internal route: Hono's bearer-auth middleware
The revalidation route becomes a small Hono app (`bearerAuth({ token })`) exported as the Next.js `POST` handler. `REVALIDATE_SECRET` and the worker's client stay. Pinned to 4.13.23; versions before 4.11.10 had a timing flaw in this middleware.

Alternative: Better Auth's API-key plugin, one library for everything. The key can only be issued by the server and shown once, so every fresh setup would need a manual copy into the worker's environment, breaking the one-command local start, plus a table and a plugin.

### D7. Local stack and tests
The `migrate` service runs the owner command with `--if-changed` after migrations. `.env.example` gets `BETTER_AUTH_SECRET`, `OWNER_EMAIL` and a 16+ character `OWNER_PASSWORD`; `web` receives only the first. Playwright's global setup provisions the Owner, clears the rate-limit table, signs in once over HTTP and saves the browser state that tests reuse. No test-only plugin goes into the app.

### D8. ADR
A new ADR (next free number; 0013 is claimed by `run-dev-stack-with-compose`) records D1, D2 and D6. No existing ADR is contradicted.

## Risks / Trade-offs

- [Better Auth has had several serious advisories, many in plugins and OAuth] → no plugins, no OAuth, unused endpoints disabled, exact pin, and the runbook says to check advisories and upgrade.
- [Our glue could still be wrong: a page or action without a guard] → the guards keep their names and call sites; tests cover every Owner route and action without a session.
- [A wrong `SITE_URL` makes every sign-in fail the origin check] → fails closed; in the runbook and troubleshooting.
- [Successful attempts count toward the limit] → sign-in happens once a year per device; the runbook shows how to clear the table.
- [A locked-out Owner has no web recovery] → the operator command.
- [The command takes the password from the environment] → the runbook reads it with `read -s` so it stays out of shell history.

## Migration Plan

1. Apply after `run-dev-stack-with-compose`. Developers add the three new variables to `.env`, remove the three old ones, and restart.
2. At go-live (separate change): set `BETTER_AUTH_SECRET` and `SITE_URL` on `web`, deploy, run the owner command in the web container, set the Cloudflare cache bypass to the new cookie name.

Rollback is reverting the commits; the new tables can stay unused.

## Open Questions

- Whether to add a passkey or two-factor sign-in later. It would be an additional plugin and table.
