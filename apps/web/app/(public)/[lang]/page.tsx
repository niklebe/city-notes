// @feature Owner Dashboard (owner-dashboard)
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// Home: the photo wall and the map with shared filters from the URL. The data is read at request
// time (the URL carries the filters) from tagged caches; the page shell is static.
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { parseFilters, parseOrder } from '@city-notes/core/browse/filters';
import { BrowseView } from '@/components/public/browse-view';
import { serverEnv } from '@/lib/env';
import { isLocale, messages } from '@/lib/i18n';
import { cachedPlaceOptions, cachedWallCount, cachedWallPage } from '@/lib/public-data';

async function Browse({ params, searchParams }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const order = parseOrder(sp, filters);
  const [initial, count, places] = await Promise.all([
    cachedWallPage(filters, order, 0),
    cachedWallCount(filters),
    cachedPlaceOptions(),
  ]);
  const env = serverEnv();
  return (
    <BrowseView
      locale={lang}
      initialView={sp.view === 'map' ? 'map' : 'wall'}
      filters={filters}
      order={order}
      initial={initial}
      count={count}
      places={places}
      mapStyles={{ light: env.NEXT_PUBLIC_MAP_STYLE_LIGHT, dark: env.NEXT_PUBLIC_MAP_STYLE_DARK }}
    />
  );
}

export default async function Home(props: PageProps<'/[lang]'>) {
  const { lang } = await props.params;
  if (!isLocale(lang)) notFound();
  return (
    <main>
      <h1 className="visually-hidden">{messages(lang).wall.heading}</h1>
      <Suspense fallback={<p style={{ padding: 'var(--space-l) var(--grid-gutter)' }}>…</p>}>
        <Browse {...props} />
      </Suspense>
    </main>
  );
}
