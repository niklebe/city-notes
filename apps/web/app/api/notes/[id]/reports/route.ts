// @feature City Note Reports (city-note-reports)
// @feature Platform Infrastructure (platform-infrastructure)
// Report a public City Note (ADR 0032): a reason and an optional text, behind a per-IP rate limit
// (3 per hour) and Turnstile. The first accepted Report hides the City Note, unless it was
// restored before or the day's cap is reached; cached public data is then dropped at once.
// Never cached.
import { revalidateTag } from 'next/cache';
import { submitReport } from '@city-notes/core/reports';
import { privateNoStore } from '@/lib/cache-headers';
import { purgeNoteImages } from '@/lib/cdn-purge';
import { city } from '@/lib/city';
import { clientIp } from '@/lib/client-ip';
import { feedbackDeps } from '@/lib/feedback';
import { LIST_TAG, noteTag } from '@/lib/public-data';

const STATUS = { invalid: 400, turnstile: 403, 'not-found': 404, 'rate-limited': 429 } as const;

export async function POST(request: Request, ctx: RouteContext<'/api/notes/[id]/reports'>) {
  const { id } = await ctx.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const str = (k: string) => (typeof body?.[k] === 'string' ? (body[k] as string) : undefined);
  const res = await submitReport(
    { ...(await feedbackDeps()), timeZone: city.timeZone },
    {
      noteId: id,
      reason: str('reason') ?? '',
      text: str('text'),
      token: str('token') ?? '',
      ip: clientIp(request.headers),
    },
  );
  if (res.ok) {
    if (res.hidden) {
      for (const tag of [LIST_TAG, noteTag(id)]) revalidateTag(tag, { expire: 0 });
      // Hidden now: the image route refuses it, so take its cached photos off the edge (ADR 0033).
      purgeNoteImages(id);
    }
    return Response.json({ hidden: res.hidden }, { status: 201, headers: privateNoStore() });
  }
  const headers = privateNoStore();
  if (res.error === 'rate-limited')
    headers.set('Retry-After', String(Math.ceil(res.retryAfterMs / 1000)));
  return Response.json({ error: res.error }, { status: STATUS[res.error], headers });
}
