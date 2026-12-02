// @feature Platform Infrastructure (platform-infrastructure)
// The web app's Better Auth instance. Built on first use: `next build` has no environment.
import 'server-only';
import { connection } from 'next/server';
import { createOwnerAuth, type OwnerAuth } from '@city-notes/core/auth/owner-auth';
import { privateNoStore } from './cache-headers';
import { database } from './db';
import { serverEnv } from './env';

let cached: OwnerAuth | undefined;

export function ownerAuth(): OwnerAuth {
  if (!cached) {
    const env = serverEnv();
    cached = createOwnerAuth({
      db: database().db,
      secret: env.BETTER_AUTH_SECRET,
      baseUrl: env.SITE_URL,
    });
  }
  return cached;
}

/** The handler of the mounted `/api/auth/*` routes. */
export async function handleAuth(request: Request): Promise<Response> {
  await connection(); // never prerendered: the build has no environment
  const res = await ownerAuth().handler(request);
  return new Response(res.body, { status: res.status, headers: privateNoStore(res.headers) });
}
