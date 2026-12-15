<!-- Source: https://developers.cloudflare.com/api/resources/cache/methods/purge/ (HTML; key facts extracted by hand) -->
<!-- Fetched: 2026-12-15 -->

# Cloudflare API: Purge Cached Content (notes)

- `POST https://api.cloudflare.com/client/v4/zones/{zone_id}/purge_cache`, header `Authorization: Bearer <token>`.
- Token permission required: **Cache Purge** (zone-scoped token).
- Body takes one kind of purge per request: `{"files": [...]}` (single-file URLs), `{"prefixes": ["www.example.com/foo/bar"]}` (no scheme), `{"tags": [...]}`, `{"hosts": [...]}`, or `{"purge_everything": true}`.
- Purges every data centre and cache tier, Cache Reserve included; the next request is a `MISS` and is fetched from the origin again. Purged content is never served again, even if the origin is down.
- Limits per account (see `cache-how-to-purge-cache-index.md`): prefix purge on Free is 5 requests/minute, bucket 25, at most 100 prefixes per request; single-file purge 800 URLs/second, 100 per request.
- URLs that differ only in query string are separate cache entries (default cache key). A path prefix purge is expected to cover all of them (the prefix page does not say so outright: verify with `cf-cache-status` on staging); single-file purge needs each exact URL.
