// @feature Platform Infrastructure (platform-infrastructure)
// @feature Feedback Board (feedback-board)
// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature Owner Interface Language (owner-interface-language)
// Owner guards. Every Owner page, Server Action and route handler asks Better Auth for the
// session. Any session is the Owner's: only the operator command can create an account.
import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { ownerAuth } from './auth';
import { privateNoStore } from './cache-headers';
import { toLocale, type Locale } from './i18n/locales';

export class UnauthorizedError extends Error {
  override name = 'UnauthorizedError';
}

async function hasSession(requestHeaders: Headers): Promise<boolean> {
  return (await ownerAuth().api.getSession({ headers: requestHeaders })) !== null;
}

export async function isOwner(): Promise<boolean> {
  await connection(); // request-time only: the check reads the clock and the cookie
  return hasSession(await headers());
}

/** For Server Actions: throws when the caller is not the Owner. */
export async function requireOwner(): Promise<void> {
  if (!(await isOwner())) throw new UnauthorizedError('Owner sign-in required');
}

/** For Owner pages: sends anyone else to the sign-in page of the page's locale. */
export async function requireOwnerPage(lang: string): Promise<Locale> {
  const locale = toLocale(lang);
  if (!(await isOwner())) redirect(`/${locale}/owner/sign-in`);
  return locale;
}

/** For route handlers: a 401 Response when the request is not from the Owner, else null. */
export async function ownerGuard(request: Request): Promise<Response | null> {
  if (await hasSession(request.headers)) return null;
  return Response.json({ error: 'unauthorized' }, { status: 401, headers: privateNoStore() });
}
