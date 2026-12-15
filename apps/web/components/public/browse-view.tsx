'use client';
// @feature Owner Dashboard (owner-dashboard)
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature Site Navigation (site-navigation)
// The home page's interactive part: the count, search, filters, order, the photo wall and the map.
// Wide screens show wall and map side by side; phones switch between them with the header's Wall
// and Map icons, through `?view=map`. The URL holds every filter, so the view can be shared. The
// wall never filters by the map's area (the map always shows the whole filtered set).
import { ArrowUpDown, Search, X } from 'lucide-react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { DropdownMenu } from 'radix-ui';
import { useCallback, useLayoutEffect, useRef, useState, useTransition } from 'react';
import {
  serializeFilters,
  toQueryString,
  WALL_ORDERS,
  type Filters,
  type WallOrder,
} from '@city-notes/core/browse/filters';
import type { PlaceOptions, WallPage } from '@city-notes/core/browse/queries';
import { messages, type Locale } from '@/lib/i18n';
import { IconButton } from '@/components/ui/icon-button';
import { noteIdIn, usePanelTarget, WIDE } from './detail-context';
import { FilterDialog } from './filter-dialog';
import { useMediaQuery } from './use-prefers-dark';
import { Wall } from './wall';
import menu from '@/components/nav/site-menu.module.css';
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
};

export function BrowseView(props: BrowseViewProps) {
  const { locale, filters, order, initial, count, places, mapStyles } = props;
  const t = messages(locale);
  const router = useRouter();
  const selected = noteIdIn(usePathname());
  const { setTarget } = usePanelTarget();
  const [pending, startTransition] = useTransition();
  const wide = useMediaQuery(WIDE);
  // The header's Wall and Map icons set `?view=map`; the address is the one source of the view.
  const view: 'wall' | 'map' = useSearchParams().get('view') === 'map' ? 'map' : 'wall';
  const [mapWanted, setMapWanted] = useState(view === 'map');
  if (view === 'map' && !mapWanted) setMapWanted(true);
  const [searching, setSearching] = useState(Boolean(filters.q));
  const searchButton = useRef<HTMLButtonElement>(null);
  const showMap = wide || view === 'map';
  const mountMap = wide || mapWanted;

  // While details are open the address is the City Note's, so the home address is built here, and
  // a new selection or filter replaces that entry: one Back always returns to the wall.
  const go = useCallback(
    (f: Filters, o: WallOrder, replace = false) =>
      startTransition(() => {
        const url = `/${locale}${toQueryString(f, o, view)}`;
        if (replace || selected) router.replace(url, { scroll: false });
        else router.push(url, { scroll: false });
      }),
    [locale, router, selected, view],
  );

  const select = useCallback(
    (id: string) => {
      const url = `/${locale}/notes/${id}`;
      if (selected) router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    },
    [locale, router, selected],
  );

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
  const mapQuery = serializeFilters(filters).toString();
  const orders = WALL_ORDERS.filter((o) => o !== 'relevance' || filters.q);

  return (
    <div className={s.browse} data-view={view} data-panel={panel ? '' : undefined}>
      <div className={s.toolbar}>
        {searching ? (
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
            onKeyDown={(e) => {
              if (e.key !== 'Escape') return;
              setSearching(false);
              // The button is back on the next render.
              requestAnimationFrame(() => searchButton.current?.focus());
            }}
          >
            <Search size={20} aria-hidden strokeWidth={1.75} />
            <span id="wall-search-hint" className="visually-hidden">
              {t.filters.searchHint}
            </span>
            <input
              id="wall-search"
              name="q"
              type="search"
              autoFocus
              aria-label={t.filters.search}
              defaultValue={filters.q}
              key={filters.q ?? ''}
              placeholder={t.filters.searchPlaceholder}
              aria-describedby="wall-search-hint"
              maxLength={100}
              enterKeyHint="search"
            />
          </form>
        ) : (
          <p className={s.count} aria-live="polite">
            {t.wall.resultCount(count)}
          </p>
        )}
        <div className={s.actions}>
          {searching ? (
            <IconButton
              label={t.wall.searchClose}
              icon={X}
              onClick={() => {
                setSearching(false);
                requestAnimationFrame(() => searchButton.current?.focus());
              }}
            />
          ) : (
            <IconButton
              ref={searchButton}
              label={t.filters.search}
              icon={Search}
              aria-expanded={false}
              onClick={() => setSearching(true)}
            />
          )}
          <FilterDialog
            locale={locale}
            filters={filters}
            order={order}
            places={places}
            view={view}
          />
          <DropdownMenu.Root modal={false}>
            <DropdownMenu.Trigger asChild>
              <IconButton label={t.wall.sort.label} icon={ArrowUpDown} />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                className={menu.menu}
                align="end"
                sideOffset={4}
                collisionPadding={8}
              >
                <DropdownMenu.RadioGroup
                  value={order}
                  onValueChange={(v) => go(filters, v as WallOrder)}
                >
                  {orders.map((o) => (
                    <DropdownMenu.RadioItem key={o} value={o} className={menu.entry}>
                      <span className={menu.radioMark} aria-hidden />
                      {t.wall.sort[o]}
                    </DropdownMenu.RadioItem>
                  ))}
                </DropdownMenu.RadioGroup>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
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
            selected={panel ? selected : undefined}
            onSelect={select}
          />
        )}
      </section>
    </div>
  );
}
