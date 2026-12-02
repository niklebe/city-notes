// @feature Map And List Browsing (browse-map-and-list)
// Further pages of the photo wall for endless scroll: `?{filters}&page=N` (pages start at 0).
import { parseFilters, parseOrder } from '@city-notes/core/browse/filters';
import { publicShortLived } from '@/lib/cache-headers';
import { cachedWallPage } from '@/lib/public-data';

export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const filters = parseFilters(sp);
  const page = Number.parseInt(sp.get('page') ?? '0', 10);
  const data = await cachedWallPage(
    filters,
    parseOrder(sp, filters),
    Number.isFinite(page) ? page : 0,
  );
  return Response.json(data, { headers: publicShortLived() });
}
