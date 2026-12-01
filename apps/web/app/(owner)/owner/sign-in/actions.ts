'use server';
// @feature Platform Infrastructure (platform-infrastructure)
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { attemptOwnerSignIn } from '@ra/core/owner-signin';
import { createRateLimiter } from '@ra/core/ratelimit';
import { clientIp } from '@/lib/client-ip';
import { serverEnv } from '@/lib/env';
import { setOwnerCookie } from '@/lib/owner';
import { readyRedis } from '@/lib/redis';

export type SignInState = { error?: 'wrong-secret' | 'throttled'; retryMinutes?: number };

export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const env = serverEnv();
  const result = await attemptOwnerSignIn(
    { secret: String(form.get('secret') ?? ''), clientIp: clientIp(await headers()) },
    {
      limiter: createRateLimiter(await readyRedis()),
      ownerSecret: env.OWNER_SECRET,
      ownerSecretVersion: env.OWNER_SECRET_VERSION,
      sessionKey: env.SESSION_KEY,
    },
  );
  if (!result.ok) {
    return result.reason === 'throttled'
      ? { error: 'throttled', retryMinutes: Math.ceil(result.retryAfterMs / 60_000) }
      : { error: 'wrong-secret' };
  }
  await setOwnerCookie(result.token);
  redirect('/owner/capture');
}
