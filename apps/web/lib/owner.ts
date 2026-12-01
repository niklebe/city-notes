// @feature Platform Infrastructure (platform-infrastructure)
// @feature Feedback Board (feedback-board)
// Owner guards. Every Owner page, Server Action and route handler checks the signed cookie.
import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { OWNER_COOKIE, OWNER_SESSION_MAX_AGE_S, verifyOwnerSession } from '@ra/core/auth';
import { privateNoStore } from './cache-headers';
import { serverEnv } from './env';

export class UnauthorizedError extends Error {
  override name = 'UnauthorizedError';
}

export function isOwnerToken(token: string | undefined): boolean {
  const env = serverEnv();
  return verifyOwnerSession(token, env.SESSION_KEY, env.OWNER_SECRET_VERSION);
}

export async function isOwner(): Promise<boolean> {
  await connection(); // request-time only: the check reads the clock and the cookie
  return isOwnerToken((await cookies()).get(OWNER_COOKIE)?.value);
}

/** For Server Actions: throws when the caller is not the Owner. */
export async function requireOwner(): Promise<void> {
  if (!(await isOwner())) throw new UnauthorizedError('Owner sign-in required');
}

/** For Owner pages: sends anyone else to the sign-in page. */
export async function requireOwnerPage(): Promise<void> {
  if (!(await isOwner())) redirect('/owner/sign-in');
}

/** For route handlers: a 401 Response when the request is not from the Owner, else null. */
export function ownerGuard(request: Request): Response | null {
  const token = request.headers
    .get('cookie')
    ?.split(';')
    .map((c) => c.trim().split('='))
    .find(([k]) => k === OWNER_COOKIE)?.[1];
  if (isOwnerToken(token)) return null;
  return Response.json({ error: 'unauthorized' }, { status: 401, headers: privateNoStore() });
}

export async function setOwnerCookie(token: string): Promise<void> {
  (await cookies()).set(OWNER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: OWNER_SESSION_MAX_AGE_S,
  });
}
