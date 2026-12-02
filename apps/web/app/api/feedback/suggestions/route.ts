// @feature Feedback Board (feedback-board)
// Submit a Suggestion: Turnstile, rate limit (3 per client IP per hour), lengths. It is stored as
// `pending` and only becomes visible after Owner approval. Never cached.
import { submitSuggestion } from '@city-notes/core/feedback';
import { privateNoStore } from '@/lib/cache-headers';
import { clientIp } from '@/lib/client-ip';
import { feedbackDeps } from '@/lib/feedback';

const STATUS = { invalid: 400, turnstile: 403, 'rate-limited': 429 } as const;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const str = (k: string) => (typeof body?.[k] === 'string' ? (body[k] as string) : undefined);
  const res = await submitSuggestion(await feedbackDeps(), {
    title: str('title') ?? '',
    body: str('body'),
    displayName: str('displayName'),
    token: str('token') ?? '',
    ip: clientIp(request.headers),
  });
  if (res.ok)
    return Response.json({ status: res.status }, { status: 201, headers: privateNoStore() });
  const headers = privateNoStore();
  if (res.error === 'rate-limited')
    headers.set('Retry-After', String(Math.ceil(res.retryAfterMs / 1000)));
  return Response.json({ error: res.error }, { status: STATUS[res.error], headers });
}
