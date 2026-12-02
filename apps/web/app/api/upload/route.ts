// @feature City Note Capture (city-note-capture)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// POST /api/upload: one multipart request per City Note from the Owner's outbox.
import { enqueueGeocode, enqueueStage } from '@city-notes/core/queues';
import { acceptUpload } from '@city-notes/core/upload';
import { privateNoStore } from '@/lib/cache-headers';
import { city } from '@/lib/city';
import { database } from '@/lib/db';
import { ownerGuard } from '@/lib/owner';
import { analysisQueue, geocodeQueue } from '@/lib/queue';
import { storage } from '@/lib/storage';

export async function POST(request: Request) {
  const denied = await ownerGuard(request);
  if (denied) return denied;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: 'invalid-form' }, { status: 400, headers: privateNoStore() });
  }

  const file = form.get('photo');
  const fields: Record<string, string | undefined> = {};
  for (const k of ['id', 'capturedAt', 'lat', 'lon', 'accuracyM', 'locationSource', 'remark']) {
    const v = form.get(k);
    fields[k] = typeof v === 'string' ? v : undefined;
  }

  const result = await acceptUpload(
    { fields, photo: file instanceof File ? file : null },
    {
      db: database().db,
      storage: storage(),
      city,
      enqueueIngest: (id) => enqueueStage(analysisQueue(), id, 'ingest'),
      enqueueGeocode: (id, at) => enqueueGeocode(geocodeQueue(), id, at),
    },
  );

  if (!result.ok) {
    return Response.json(
      { error: result.error, issues: result.issues },
      { status: result.status, headers: privateNoStore() },
    );
  }
  const body = {
    id: result.id,
    status: result.status,
    outOfArea: result.outOfArea,
    created: result.created,
  };
  return Response.json(body, { status: result.created ? 201 : 200, headers: privateNoStore() });
}
