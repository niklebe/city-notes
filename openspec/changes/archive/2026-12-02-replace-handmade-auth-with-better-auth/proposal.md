# Proposal

## Why

All authentication in the app is our own code: a hand-written secret comparison, a hand-rolled HMAC session token and cookie, our own sign-in throttle, and our own bearer-token check on the internal revalidation route. Authentication should rest on a maintained, widely reviewed library instead, and nothing is deployed yet, so replacing it costs no live sessions.

## What Changes

- **BREAKING** The Owner signs in with an email address and password through Better Auth, replacing the shared Owner secret. Passwords, sessions, cookies, request-origin checks and sign-in throttling are the library's.
- **BREAKING** Sessions are stored in Postgres and can be revoked individually. Changing the Owner password ends every session; `OWNER_SECRET_VERSION` goes away.
- The one Owner account is created, and its password changed, by an operator command. Public sign-up and password reset over the web are not available.
- The sign-in throttle counts all attempts from a client (not only wrong ones): at most 5 in 15 minutes.
- The internal revalidation route (worker to web) checks its bearer secret with Hono's bearer-auth middleware instead of our comparison. `REVALIDATE_SECRET` and the worker do not change.
- Our token, comparison and sign-in code is deleted.
- Environment: `OWNER_SECRET`, `OWNER_SECRET_VERSION` and `SESSION_KEY` are removed; `BETTER_AUTH_SECRET` (web) is added. `OWNER_EMAIL` and `OWNER_PASSWORD` are read only by the operator command and the local stack, never by the deployed web app.
- The local compose stack creates the Owner account from the root env file, so starting it stays one command.

Basic auth was the other option asked about and is not used; design.md D1 gives the reasons.

Unchanged: the queue dashboard already relies on Bull Board's built-in basic auth. Turnstile and the hashed-IP limits on the feedback board are abuse protection, not authentication.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `platform-infrastructure`: Owner authentication, sign-in rate limiting, session revocation and secrets change; new requirements for relying on maintained authentication components, for provisioning the Owner account (also in the local stack) and for authenticating the internal revalidation route. The wording of the dashboard and local-environment requirements follows.

## Impact

- **Order:** apply after `run-dev-stack-with-compose` is archived. This change builds on its compose stack and modifies two requirements it adds.
- `packages/core`: new auth configuration and operator command; new tables and a migration; `auth.ts`, `owner-signin.ts` and the sign-in rate-limit rule are removed; `revalidate.ts`, `env.ts` and the bundle config change.
- `apps/web`: new `/api/auth/*` route; sign-in page, Owner guards, upload and location routes, revalidation route, Owner actions, e2e sign-in helper.
- New dependencies: `better-auth` and `hono`, pinned exactly. Docs vendored in `docs/vendor/better-auth/` and `docs/vendor/hono/`.
- Local stack: `compose.yaml`, `.env.example` and their drift test.
- Deployment: a new secret, a one-time operator command, a changed cookie name in the Cloudflare cache bypass rule.
- Docs: `docs/operations.md`, `docs/development.md`, `docs/architecture.md`, `README.md`, directory READMEs, `.env.example`, `GLOSSARY.md` if needed, a new ADR.
- Open questions: settles none from earlier designs and leaves them all open. Newly left open: whether the Owner later adds a passkey or a second factor.
