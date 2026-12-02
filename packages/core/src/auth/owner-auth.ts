// @feature Platform Infrastructure (platform-infrastructure)
// The Owner's authentication, delegated to Better Auth (ADR 0014). This file only configures it:
// one factory shared by the web app, which serves it over HTTP, and the operator command, which
// builds a second instance that is never served and may create the account.
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { betterAuth } from 'better-auth';
import type { Db } from '../db';
import * as authSchema from '../db/auth-schema';

export const OWNER_PASSWORD_MIN_LENGTH = 16;
export const OWNER_SESSION_MAX_AGE_S = 365 * 24 * 60 * 60;
export const SIGN_IN_LIMIT = { window: 15 * 60, max: 5 };

/** Account endpoints the app has no use for. The web app also mounts only the ones it needs. */
export const DISABLED_AUTH_PATHS = [
  '/account-info',
  '/change-email',
  '/change-password',
  '/delete-user',
  '/delete-user/callback',
  '/error',
  '/get-access-token',
  '/link-social',
  '/list-accounts',
  '/list-sessions',
  '/ok',
  '/refresh-token',
  '/request-password-reset',
  '/reset-password',
  '/revoke-other-sessions',
  '/revoke-session',
  '/revoke-sessions',
  '/send-verification-email',
  '/sign-in/social',
  '/sign-up/email',
  '/unlink-account',
  '/update-session',
  '/update-user',
  '/verify-email',
  '/verify-password',
];

export type OwnerAuthOptions = {
  db: Db;
  /** Signs the session cookie. */
  secret: string;
  /** The site's public origin: requests from any other origin are refused. */
  baseUrl: string;
  /** Only for the operator command: allows sign-up and hands over password-reset tokens. */
  provisioning?: { onResetToken: (token: string) => void };
};

export function createOwnerAuth({ db, secret, baseUrl, provisioning }: OwnerAuthOptions) {
  return betterAuth({
    secret,
    baseURL: baseUrl,
    database: drizzleAdapter(db, { provider: 'pg', schema: authSchema }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: !provisioning,
      autoSignIn: false,
      minPasswordLength: OWNER_PASSWORD_MIN_LENGTH,
      revokeSessionsOnPasswordReset: true,
      ...(provisioning && {
        sendResetPassword: async ({ token }: { token: string }) => provisioning.onResetToken(token),
      }),
    },
    disabledPaths: provisioning ? [] : DISABLED_AUTH_PATHS,
    // One sign-in per device and year. No cookie cache, so revocation is immediate.
    session: { expiresIn: OWNER_SESSION_MAX_AGE_S, disableSessionRefresh: true },
    // Applies to requests through the HTTP handler, not to server-side `auth.api` calls.
    rateLimit: {
      enabled: true,
      storage: 'database',
      customRules: { '/sign-in/email': SIGN_IN_LIMIT },
    },
    advanced: {
      cookiePrefix: 'cn',
      // Said outright: the library would otherwise skip the origin check under a test runner.
      disableOriginCheck: false,
      disableCSRFCheck: false,
      // Trusted because the Cloudflare Tunnel is the only way into the origin (ADR 0001).
      ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] },
    },
    telemetry: { enabled: false },
  });
}

export type OwnerAuth = ReturnType<typeof createOwnerAuth>;
