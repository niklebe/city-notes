// @feature Map And List Browsing (browse-map-and-list)
// @feature Platform Infrastructure (platform-infrastructure)
import { isPublicNote } from '@city-notes/core/browse/queries';
import { database } from '@/lib/db';
import { serveVariant } from '@/lib/image-route';
import { isOwner } from '@/lib/owner';
import { storage } from '@/lib/storage';

export async function GET(_request: Request, ctx: RouteContext<'/img/[id]/[file]'>) {
  const { id, file } = await ctx.params;
  return serveVariant(storage(), id, file, {
    isPublic: (noteId) => isPublicNote(database().db, noteId),
    isOwner,
  });
}
