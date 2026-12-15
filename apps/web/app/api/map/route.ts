// @feature Map And List Browsing (browse-map-and-list)
// The compact, cached GeoJSON feed for the map (design.md D11): the active filters apply.
import { parseFilters } from '@city-notes/core/browse/filters';
import { publicShortLived } from '@/lib/cache-headers';
import { cachedMapFeed } from '@/lib/public-data';

export async function GET(request: Request) {
  const filters = parseFilters(new URL(request.url).searchParams);
  const feed = await cachedMapFeed(filters);
  return Response.json(feed, {
    headers: publicShortLived({ 'Content-Type': 'application/geo+json' }),
  });
}
