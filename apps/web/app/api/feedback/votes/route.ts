// @feature Feedback Board (feedback-board)
// Upvote or remove an upvote (POST `{suggestionId, on}`), and list this browser's upvotes (GET).
// Tied to the anonymous voter id cookie; 60 votes per client IP per hour. Never cached.
import { revalidateTag } from 'next/cache';
import { setVote, votedBy } from '@city-notes/core/feedback';
import { privateNoStore } from '@/lib/cache-headers';
import { clientIp } from '@/lib/client-ip';
import { database } from '@/lib/db';
import { feedbackDeps, SUGGESTIONS_TAG, voterCookieHeader, voterId } from '@/lib/feedback';

export async function GET(request: Request) {
  const voter = voterId(request);
  const ids = voter.isNew ? [] : await votedBy(database().db, voter.id);
  return Response.json({ voted: ids }, { headers: privateNoStore() });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const voter = voterId(request);
  const res = await setVote(await feedbackDeps(), {
    suggestionId: typeof body?.suggestionId === 'string' ? body.suggestionId : '',
    voterId: voter.id,
    on: body?.on !== false,
    ip: clientIp(request.headers),
  });
  const headers = privateNoStore();
  if (voter.isNew) headers.append('Set-Cookie', voterCookieHeader(voter.id));
  if (!res.ok) {
    if (res.error === 'rate-limited')
      headers.set('Retry-After', String(Math.ceil(res.retryAfterMs / 1000)));
    return Response.json(
      { error: res.error },
      { status: res.error === 'rate-limited' ? 429 : 404, headers },
    );
  }
  // Counts on the cached board refresh on the next request (the edge copy within a minute).
  revalidateTag(SUGGESTIONS_TAG, 'max');
  return Response.json(res, { headers });
}
