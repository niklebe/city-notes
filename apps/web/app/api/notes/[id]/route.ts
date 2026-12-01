// @feature Map And List Browsing (browse-map-and-list)
// One published City Note as JSON, for the map's preview card.
import { publicShortLived } from '@/lib/cache-headers';
import { cachedPublicNote } from '@/lib/public-data';

export async function GET(_request: Request, ctx: RouteContext<'/api/notes/[id]'>) {
  const { id } = await ctx.params;
  const note = await cachedPublicNote(id);
  if (!note)
    return Response.json({ error: 'not-found' }, { status: 404, headers: publicShortLived() });
  return Response.json(note, { headers: publicShortLived() });
}
