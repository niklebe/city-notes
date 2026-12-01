// @feature Map And List Browsing (browse-map-and-list)
import { serveVariant } from '@/lib/image-route';
import { storage } from '@/lib/storage';

export async function GET(_request: Request, ctx: RouteContext<'/img/[id]/[file]'>) {
  const { id, file } = await ctx.params;
  return serveVariant(storage(), id, file);
}
