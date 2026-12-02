// @feature City Note Capture (city-note-capture)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// PATCH /api/owner/notes/{id}/location  { lon, lat }: the Owner moves a City Note's pin.
import { z } from 'zod';
import { moveLocation } from '@city-notes/core/location';
import { enqueueGeocode } from '@city-notes/core/queues';
import { privateNoStore } from '@/lib/cache-headers';
import { city } from '@/lib/city';
import { database } from '@/lib/db';
import { ownerGuard } from '@/lib/owner';
import { geocodeQueue } from '@/lib/queue';

const body = z.object({ lon: z.number().min(-180).max(180), lat: z.number().min(-90).max(90) });

export async function PATCH(request: Request, ctx: RouteContext<'/api/owner/notes/[id]/location'>) {
  const denied = await ownerGuard(request);
  if (denied) return denied;
  const { id } = await ctx.params;
  if (!z.uuid().safeParse(id).success) {
    return Response.json({ error: 'invalid-id' }, { status: 400, headers: privateNoStore() });
  }
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: 'invalid-location' }, { status: 400, headers: privateNoStore() });
  }
  const { found } = await moveLocation(database().db, city, id, parsed.data, (noteId, at) =>
    enqueueGeocode(geocodeQueue(), noteId, at),
  );
  if (!found)
    return Response.json({ error: 'not-found' }, { status: 404, headers: privateNoStore() });
  return Response.json({ id, ...parsed.data }, { headers: privateNoStore() });
}
