'use client';
// @feature Owner Dashboard (owner-dashboard)
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// The home page's interactive part: search, filters, order, the photo wall and the map.
// Wide screens show wall and map side by side; phones switch between them. The URL holds every
// filter, so the view can be shared; the map reports its area when "only this area" is on.
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { Label, ToggleGroup } from 'radix-ui';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useTransition } from 'react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Select } from '@/components/ui/select';
import ui from '@/components/ui/ui.module.css';
import { noteIdIn, usePanelTarget, WIDE } from './detail-context';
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

export function BrowseView(props: BrowseViewProps) {
  const { locale, filters, order, initial, count, places, mapStyles, initialView = 'wall' } = props;
  const t = messages(locale);
  const router = useRouter();
  const selected = noteIdIn(usePathname());
  const { setTarget } = usePanelTarget();
  const [pending, startTransition] = useTransition();
  const wide = useMediaQuery(WIDE);
  const [view, setView] = useState<'wall' | 'map'>(initialView);
  const [mapWanted, setMapWanted] = useState(initialView === 'map');
  const [area, setArea] = useState(Boolean(filters.bbox));
  const showMap = wide || view === 'map';
  const mountMap = wide || mapWanted;

  // While details are open the address is the City Note's, so the home address is built here, and
  // a new selection or filter replaces that entry: one Back always returns to the wall.
  const go = useCallback(
    (f: Filters, o: WallOrder, replace = false) =>
      startTransition(() => {
        const url = `/${locale}${toQueryString(f, o)}`;
        if (replace || selected) router.replace(url, { scroll: false });
        else router.push(url, { scroll: false });
      }),
    [locale, router, selected],
  );

  const select = useCallback(
    (id: string) => {
      const url = `/${locale}/notes/${id}`;
      if (selected) router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    },
    [locale, router, selected],
  );

  // A map move while details are open would navigate home and close them: hold it until then.
  const heldArea = useRef<BBox>(undefined);
  const onAreaChange = useCallback(
    (bbox: BBox) => {
      if (selected) heldArea.current = bbox;
      else go({ ...filters, bbox }, order, true);
    },
    [filters, go, order, selected],
  );
  useEffect(() => {
    const bbox = heldArea.current;
    if (selected || !bbox) return;
    heldArea.current = undefined;
    go({ ...filters, bbox }, order, true);
    // Only on closing; `filters` and `order` are then those of the wall shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  // The panel replaces the wall's column, so the window's position is kept for the way back.
  const scrollY = useRef(0);
  const panel = wide && Boolean(selected);
  useLayoutEffect(() => {
    if (panel) {
      window.scrollTo(0, 0);
      return () => window.scrollTo(0, scrollY.current);
    }
    const save = () => (scrollY.current = window.scrollY);
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [panel]);

  const wallKey = serializeFilters(filters, order).toString();
  const mapQuery = serializeFilters(withoutBBox(filters)).toString();
  const orders = WALL_ORDERS.filter((o) => o !== 'relevance' || filters.q);

  return (
    <div className={s.browse} data-view={view}>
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
          <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" strokeLinecap="round" />
          </svg>
          <span id="wall-search-hint" className="visually-hidden">
            {t.filters.searchHint}
          </span>
          <Label.Root className="visually-hidden" htmlFor="wall-search">
            {t.filters.search}
          </Label.Root>
          <input
            id="wall-search"
            name="q"
            type="search"
            defaultValue={filters.q}
            key={filters.q ?? ''}
            placeholder={t.filters.searchPlaceholder}
            aria-describedby="wall-search-hint"
            maxLength={100}
            enterKeyHint="search"
          />
        </form>
        <FilterDialog locale={locale} filters={filters} order={order} places={places} />
        <Select
          className={s.sort}
          aria-label={t.wall.sort.label}
          value={order}
          onValueChange={(v) => go(filters, v as WallOrder)}
          options={orders.map((o) => ({ value: o, label: t.wall.sort[o] }))}
        />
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
          <ToggleGroup.Item value="wall" className={ui.button}>
            {t.wall.view.wall}
          </ToggleGroup.Item>
          <ToggleGroup.Item value="map" className={ui.button}>
            {t.wall.view.map}
          </ToggleGroup.Item>
        </ToggleGroup.Root>
        {showMap && (
          <div className={s.areaToggle}>
            <Checkbox
              checked={area}
              onCheckedChange={(checked) => {
                setArea(checked === true);
                if (checked !== true) {
                  // A filter change like any other: it closes open details.
                  heldArea.current = undefined;
                  go(withoutBBox(filters), order, true);
                }
              }}
            >
              {t.filters.onlyThisArea}
            </Checkbox>
          </div>
        )}
        <p className={s.count} aria-live="polite">
          {t.wall.resultCount(count)}
        </p>
      </div>

      <div className={s.wallColumn}>
        <section
          className={s.wallPane}
          aria-busy={pending}
          hidden={panel || (!wide && view !== 'wall')}
        >
          <Wall key={wallKey} locale={locale} initial={initial} query={wallKey} />
        </section>
        <div ref={setTarget} />
      </div>
      <section className={s.mapPane} hidden={!showMap} aria-label={t.map.label}>
        {mountMap && (
          <CityMap
            locale={locale}
            query={mapQuery}
            styles={mapStyles}
            initialBBox={filters.bbox}
            onlyThisArea={area}
            selected={panel ? selected : undefined}
            onSelect={select}
            onAreaChange={onAreaChange}
          />
        )}
      </section>
    </div>
  );
}
