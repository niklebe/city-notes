'use client';
// @feature Map And List Browsing (browse-map-and-list)
// The photo wall with endless scroll: the first page is rendered on the server; further pages
// come from /api/notes as the sentinel nears the viewport (no full page reload). The parent keys
// this component by the query string, so new filters start a fresh wall.
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { WallPage, WallTile } from '@city-notes/core/browse/queries';
import { messages, type Locale } from '@/lib/i18n';
import ui from '@/components/ui/ui.module.css';
import print from './print.module.css';
import { Tile } from './tile';
import s from './wall.module.css';

type Props = { locale: Locale; initial: WallPage; query: string };

export function Wall({ locale, initial, query }: Props) {
  const t = messages(locale).wall;
  const [items, setItems] = useState<WallTile[]>(initial.items);
  const [page, setPage] = useState(initial.page);
  const [hasMore, setHasMore] = useState(initial.hasMore);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  const loadMore = useCallback(async () => {
    if (busy.current || !hasMore) return;
    busy.current = true;
    setLoading(true);
    setFailed(false);
    try {
      const params = new URLSearchParams(query);
      params.set('page', String(page + 1));
      const res = await fetch(`/api/notes?${params}`);
      if (!res.ok) throw new Error(String(res.status));
      const next = (await res.json()) as WallPage;
      setItems((prev) => {
        const seen = new Set(prev.map((x) => x.id));
        return [...prev, ...next.items.filter((x) => !seen.has(x.id))];
      });
      setPage(next.page);
      setHasMore(next.hasMore);
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [hasMore, page, query]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore || failed) return;
    const io = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && void loadMore(),
      { rootMargin: '600px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore, hasMore, failed]);

  if (items.length === 0) {
    const filtered = [...new URLSearchParams(query).keys()].some(
      (k) => k !== 'order' && k !== 'view' && k !== 'page',
    );
    return (
      <div className={`${print.print} ${print.text} ${s.empty}`}>
        <p>{filtered ? t.noMatch : t.empty}</p>
        {filtered && (
          <Link className={ui.button} href={`/${locale}`}>
            {t.clearFilters}
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className={s.wrap}>
      <ul className={s.grid} aria-label={t.heading} data-testid="wall">
        {items.map((tile, i) => (
          <Tile key={tile.id} tile={tile} locale={locale} eager={i < 4} />
        ))}
      </ul>
      <div ref={sentinel} className={s.sentinel} aria-live="polite">
        {loading && t.loading}
        {!hasMore && items.length > 0 && t.end}
        {hasMore && !loading && (
          <button type="button" className={ui.button} onClick={() => void loadMore()}>
            {t.loadMore}
          </button>
        )}
      </div>
    </div>
  );
}
