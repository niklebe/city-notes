// @feature Platform Infrastructure (platform-infrastructure)
// The one Owner account, created and changed only by an operator (ADR 0014). It builds an auth
// instance that is never served, so sign-up and password reset can be used from here, and goes
// through Better Auth's public server calls for everything that touches a password.
import { randomBytes } from 'node:crypto';
import { APIError } from 'better-auth/api';
import { eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import type { Db } from '../db';
import { session, user } from '../db/auth-schema';
import { createOwnerAuth, OWNER_PASSWORD_MIN_LENGTH } from './owner-auth';

const input = z.object({
  email: z.email('OWNER_EMAIL must be an email address').toLowerCase(),
  password: z
    .string()
    .min(
      OWNER_PASSWORD_MIN_LENGTH,
      `OWNER_PASSWORD must be at least ${OWNER_PASSWORD_MIN_LENGTH} characters`,
    )
    .max(128, 'OWNER_PASSWORD must be at most 128 characters'),
});

export class OwnerAccountError extends Error {
  override name = 'OwnerAccountError';
}

export type OwnerAccountResult = 'created' | 'password-changed' | 'replaced' | 'unchanged';

/**
 * Make the given credentials the Owner's. Changing them ends every session. With `ifChanged`,
 * credentials that already work are left alone, so sessions survive.
 */
export async function setOwnerAccount(
  db: Db,
  credentials: { email: string; password: string },
  opts: { ifChanged?: boolean } = {},
): Promise<OwnerAccountResult> {
  // Everything is validated before anything changes.
  const parsed = input.safeParse(credentials);
  if (!parsed.success)
    throw new OwnerAccountError(parsed.error.issues.map((i) => i.message).join('; '));
  const { email, password } = parsed.data;

  let resetToken: string | undefined;
  const auth = createOwnerAuth({
    db,
    // Nothing signed here outlives this call: the web app has its own secret.
    secret: randomBytes(32).toString('base64'),
    baseUrl: 'http://localhost',
    provisioning: { onResetToken: (token) => (resetToken = token) },
  });

  const accounts = await db.select({ id: user.id, email: user.email }).from(user);
  const current = accounts.find((a) => a.email === email);

  if (!current) {
    // The new account first, so a failure leaves the old one in place.
    await auth.api.signUpEmail({ body: { email, password, name: 'Owner' } });
    await db.delete(user).where(ne(user.email, email));
    return accounts.length === 0 ? 'created' : 'replaced';
  }

  await db.delete(user).where(ne(user.id, current.id));
  if (opts.ifChanged) {
    try {
      const signedIn = await auth.api.signInEmail({ body: { email, password } });
      await db.delete(session).where(eq(session.token, signedIn.token));
      return 'unchanged';
    } catch (err) {
      if (!(err instanceof APIError)) throw err;
    }
  }
  await auth.api.requestPasswordReset({ body: { email } });
  if (!resetToken) throw new OwnerAccountError('no password-reset token was issued');
  await auth.api.resetPassword({ body: { token: resetToken, newPassword: password } });
  return 'password-changed';
}
