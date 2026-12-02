# Tasks

Start only once `run-dev-stack-with-compose` is archived.

## 1. Auth foundation in core

- [x] 1.1 Add `better-auth` 1.7.29 (or the newest 1.7 patch after reading its advisories) pinned exactly to `packages/core` and `apps/web`; verify `pnpm install` has no new peer warnings and `pnpm typecheck` passes
- [x] 1.2 Add `createOwnerAuth` (design D3) and the generated tables to the Drizzle schema with a new migration; verify integration tests against Postgres show: sign-in with right and wrong credentials, same refusal for unknown email, sign-up and password-reset requests refused over HTTP, every disabled path 404, an altered cookie gives no session, the sixth attempt in 15 minutes is refused (also with the right password and after creating a new instance) while another `cf-connecting-ip` still signs in, and cookie attributes (HttpOnly, one year, Secure for an `https` base URL)
- [x] 1.3 Add the owner command (design D5) with a tsup entry; verify integration tests cover first setup, new password (old sessions end), new email (one account remains), a 15-character password (account unchanged) and `--if-changed` (session kept, no extra session left), and that the built file runs with plain `node`

## 2. Web app

- [x] 2.1 Add the three `/api/auth/*` route files, the lazily created instance and the `/api/auth/:path*` private cache rule; replace the guards in `lib/owner.ts` and update their callers (design D4); verify `pnpm build` succeeds without auth variables and a test asserts every Owner page, Server Action and route handler refuses a request without a session
- [x] 2.2 Rebuild the sign-in form with email and password fields on the library client, keeping the wrong-credentials and throttled messages, Utopia scales and `autocomplete` values; verify in the browser on a phone-sized viewport that sign-in lands on capture and both messages appear
- [x] 2.3 Rewrite the e2e sign-in helper and global setup (design D7); verify `pnpm test:e2e` passes, including an outbox upload while signed out reporting "signed-out"

## 3. Internal route

- [x] 3.1 Add `hono` 4.13.23 pinned exactly and serve the revalidation route through `bearerAuth` (design D6), keeping tag validation in `revalidate.ts`; verify tests cover no header, wrong secret, wrong scheme, right secret with bad tags (400) and success (204, `private, no-store`)

## 4. Remove the old code and configure

- [x] 4.1 Delete `auth.ts`, `owner-signin.ts`, their tests and the `ownerSignIn` rate-limit rule; change `env.ts` (add `BETTER_AUTH_SECRET`, drop `OWNER_SECRET`, `OWNER_SECRET_VERSION`, `SESSION_KEY`); verify `grep -rnE "createHmac|timingSafeEqual|secretMatches|OWNER_SECRET|SESSION_KEY|ra_owner" apps packages .env.example compose.yaml Dockerfile` finds nothing and `pnpm test` passes
- [x] 4.2 Update `compose.yaml` (owner command in `migrate`), `.env.example`, the drift test and the `Dockerfile` (copy the command into `web`) (design D7); verify under a throwaway compose project that an unchanged example file gives a working sign-in, a restart keeps the session, a changed `OWNER_PASSWORD` is accepted after restart, `web` has no `OWNER_PASSWORD`, and a settled City Note refreshes the public page

## 5. Documentation

- [x] 5.1 `docs/operations.md`: secrets table, owner command in the web container (password via `read -s`), password change and lock-out recovery, clearing the throttle, Cloudflare cache bypass on the `ra.session_token` cookie (with its `__Secure-` prefix), `SITE_URL` now required for sign-in, checking Better Auth and Hono advisories on upgrade, go-live checks; verify the commands run as written against a built `web` image
- [x] 5.2 `docs/development.md`, `docs/architecture.md` (Owner authentication section), `README.md` and the directory READMEs; verify local steps work as written and relative links resolve
- [x] 5.3 Write the ADR (design D8) and check `GLOSSARY.md` (no new term expected; the Owner entry stays); verify links resolve

## 6. Integration checks

- [x] 6.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test`, `pnpm test:integration` and `pnpm test:e2e` and verify they pass
- [x] 6.2 Search the built client JavaScript for the configured secret values and verify none is found; run the `security-review` skill on the diff and resolve its findings
- [x] 6.3 Check the `@feature` tags on every code file touched, run `graphify update .`, and verify `openspec validate replace-handmade-auth-with-better-auth --strict` passes

## Workflow follow-up

- With the Owner's say-so, update their untracked `.env` (new variables in, old ones out) without overwriting real keys.
- Verify and archive this change.
