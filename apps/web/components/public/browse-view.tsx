'use client';
// @feature Owner Dashboard (owner-dashboard)
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// The home page's interactive part: search, filters, order, the photo wall and the map.
// Wide screens show wall and map side by side; phones switch between them. The URL holds every
// filter, so the view can be shared; the map reports its area when "only this area" is on.
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { ToggleGroup } from 'radix-ui';
import { useCallback, useState, useTransition } from 'react';
import {
  serializeFilters,
  toQueryString,
  WALL_ORDERS,
  withoutBBox,
  type BBox,
  type Filters,
  type WallOrder,
} from '@city-notes/core/browse/filters';
import type { PlaceOptions, WallPage } from '@city-notes/core/browse/queries';
import { messages, type Locale } from '@/lib/i18n';
import { FilterDialog } from './filter-dialog';
import { useMediaQuery } from './use-prefers-dark';
import { Wall } from './wall';
import s from './browse.module.css';

const CityMap = dynamic(() => import('./city-map'), {
  ssr: false,
  loading: () => <div className={s.mapPlaceholder} />,
});

export type BrowseViewProps = {
  locale: Locale;
  filters: Filters;
  order: WallOrder;
  initial: WallPage;
  count: number;
  places: PlaceOptions;
  mapStyles: { light: string; dark: string };
  /** What a phone shows first (`?view=map`). */
  initialView?: 'wall' | 'map';
};

/** Same breakpoint as `.layout` in browse.module.css. */
const WIDE = '(min-width: 60rem)';

export function BrowseView(props: BrowseViewProps) {
  const { locale, filters, order, initial, count, places, mapStyles, initialView = 'wall' } = props;
  const t = messages(locale);
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const wide = useMediaQuery(WIDE);
  const [view, setView] = useState<'wall' | 'map'>(initialView);
  const [mapWanted, setMapWanted] = useState(initialView === 'map');
  const [area, setArea] = useState(Boolean(filters.bbox));
  const showMap = wide || view === 'map';
  const mountMap = wide || mapWanted;

  const go = useCallback(
    (f: Filters, o: WallOrder, replace = false) =>
      startTransition(() => {
        const url = `${pathname}${toQueryString(f, o)}`;
        if (replace) router.replace(url, { scroll: false });
        else router.push(url, { scroll: false });
      }),
    [pathname, router],
  );

  const onAreaChange = useCallback(
    (bbox: BBox) => go({ ...filters, bbox }, order, true),
    [filters, go, order],
  );

  const wallKey = serializeFilters(filters, order).toString();
  const mapQuery = serializeFilters(withoutBBox(filters)).toString();
  const orders = WALL_ORDERS.filter((o) => o !== 'relevance' || filters.q);

  return (
    <div className={s.browse}>
      <div className={s.toolbar}>
        <form
          className={s.search}
          role="search"
          action={`/${locale}`}
          method="get"
          onSubmit={(e) => {
            e.preventDefault();
            const q = String(new FormData(e.currentTarget).get('q') ?? '').trim();
            go(
              { ...filters, q: q || undefined },
              q ? 'relevance' : order === 'relevance' ? 'ridiculousness' : order,
            );
          }}
        >
          <label className="visually-hidden" htmlFor="wall-search">
            {t.filters.search}
          </label>
          <input
            id="wall-search"
            name="q"
            type="search"
            defaultValue={filters.q}
            key={filters.q ?? ''}
            placeholder={t.filters.searchPlaceholder}
            maxLength={100}
            enterKeyHint="search"
          />
        </form>
        <FilterDialog locale={locale} filters={filters} order={order} places={places} />
        <label className={s.sort}>
          <span className="visually-hidden">{t.wall.sort.label}</span>
          <select
            value={order}
            onChange={(e) => go(filters, e.target.value as WallOrder)}
            aria-label={t.wall.sort.label}
          >
            {orders.map((o) => (
              <option key={o} value={o}>
                {t.wall.sort[o]}
              </option>
            ))}
          </select>
        </label>
        <ToggleGroup.Root
          type="single"
          className={s.viewToggle}
          value={view}
          aria-label={t.wall.view.label}
          onValueChange={(v) => {
            if (v !== 'wall' && v !== 'map') return;
            setView(v);
            if (v === 'map') setMapWanted(true);
          }}
        >
          <ToggleGroup.Item value="wall" className={s.toggleItem}>
            {t.wall.view.wall}
          </ToggleGroup.Item>
          <ToggleGroup.Item value="map" className={s.toggleItem}>
            {t.wall.view.map}
          </ToggleGroup.Item>
        </ToggleGroup.Root>
        <p className={s.count} aria-live="polite">
          {t.wall.resultCount(count)}
        </p>
      </div>

      <div className={s.layout} data-view={view}>
        <section className={s.wallPane} aria-busy={pending} hidden={!wide && view !== 'wall'}>
          <Wall key={wallKey} locale={locale} initial={initial} query={wallKey} />
        </section>
        <section className={s.mapPane} hidden={!showMap} aria-label={t.map.label}>
          <label className={s.areaToggle}>
            <input
              type="checkbox"
              checked={area}
              onChange={(e) => {
                setArea(e.target.checked);
                if (!e.target.checked) go(withoutBBox(filters), order, true);
              }}
            />
            <span>{t.filters.onlyThisArea}</span>
          </label>
          {mountMap && (
            <CityMap
              locale={locale}
              query={mapQuery}
              styles={mapStyles}
              initialBBox={filters.bbox}
              onlyThisArea={area}
              onAreaChange={onAreaChange}
            />
          )}
        </section>
      </div>
    </div>
  );
}
