'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Configuration (city-configuration)
// The interactive map of published City Notes (design.md D11): maptoolkit.org basemap (light or
// dark with the device), GeoJSON clustering, layers coloured by Origin, a preview card on tap,
// and the map area reported to the wall when "only this area" is on.
import 'maplibre-gl/dist/maplibre-gl.css';
import '@/lib/maplibre-worker';
import type { GeoJSONSource } from 'maplibre-gl';
import { useCallback, useEffect, useRef, useState } from 'react';
import Map, {
  Layer,
  NavigationControl,
  Popup,
  Source,
  type MapLayerMouseEvent,
  type MapRef,
} from 'react-map-gl/maplibre';
import type { BBox } from '@city-notes/core/browse/filters';
import type { MapFeed, PublicCityNote } from '@city-notes/core/browse/queries';
import { messages, pick, type Locale } from '@/lib/i18n';
import {
  START_VIEW,
  CLUSTER_LAYER,
  CLUSTER_MAX_ZOOM,
  CLUSTER_PROPERTIES,
  CLUSTER_RADIUS,
  clusterCountLayer,
  clusterLayer,
  POINT_LAYER,
  pointLayer,
  SOURCE_ID,
} from '@/lib/map-style';
import { MapLogo } from './map-logo';
import { categoryLabel } from './tile';
import { usePrefersDark } from './use-prefers-dark';
import s from './map.module.css';

export type CityMapProps = {
  locale: Locale;
  /** Filter query string (no bbox); the feed is refetched when it changes. */
  query: string;
  styles: { light: string; dark: string };
  initialBBox?: BBox;
  onlyThisArea: boolean;
  onAreaChange: (bbox: BBox) => void;
};

type Card = { id: string; lon: number; lat: number; note?: PublicCityNote | null };

const boundsOf = (map: MapRef): BBox => {
  const b = map.getBounds();
  return [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()];
};

export default function CityMap(props: CityMapProps) {
  const { locale, query, styles, initialBBox, onlyThisArea, onAreaChange } = props;
  const t = messages(locale);
  const dark = usePrefersDark();
  const styleUrl = dark ? styles.dark : styles.light;
  const mapRef = useRef<MapRef>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [feed, setFeed] = useState<MapFeed | null>(null);
  const [error, setError] = useState(false);
  const [card, setCard] = useState<Card | null>(null);
  const [cursor, setCursor] = useState<string>('');

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`/api/map${query ? `?${query}` : ''}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: MapFeed) => {
        setFeed(d);
        setError(false);
      })
      .catch((e: unknown) => {
        if ((e as Error).name !== 'AbortError') setError(true);
      });
    return () => ctrl.abort();
  }, [query]);

  // Turning "only this area" on applies the current view straight away.
  useEffect(() => {
    if (onlyThisArea && mapRef.current) onAreaChange(boundsOf(mapRef.current));
    // Only when the toggle changes, not on every new callback identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlyThisArea]);

  const openCard = useCallback((id: string, lon: number, lat: number) => {
    setCard({ id, lon, lat });
    fetch(`/api/notes/${id}`)
      .then((r) => (r.ok ? (r.json() as Promise<PublicCityNote>) : null))
      .then((note) => setCard((c) => (c?.id === id ? { ...c, note } : c)))
      .catch(() => setCard((c) => (c?.id === id ? { ...c, note: null } : c)));
  }, []);

  const onClick = useCallback(
    async (e: MapLayerMouseEvent) => {
      const f = e.features?.[0];
      const map = mapRef.current;
      if (!f || !map || f.geometry.type !== 'Point') return;
      const [lon, lat] = f.geometry.coordinates as [number, number];
      if (f.layer.id === CLUSTER_LAYER) {
        const src = map.getSource(SOURCE_ID) as GeoJSONSource | undefined;
        const zoom = await src?.getClusterExpansionZoom(f.properties.cluster_id as number);
        map.easeTo({ center: [lon, lat], zoom: (zoom ?? map.getZoom() + 2) + 0.2 });
      } else {
        openCard(String(f.properties.id), lon, lat);
      }
    },
    [openCard],
  );

  /** Rendered counts on the container, for checks and end-to-end tests. */
  const onIdle = useCallback(() => {
    const map = mapRef.current;
    const el = wrapRef.current;
    if (!map || !el) return;
    const layers = [CLUSTER_LAYER, POINT_LAYER].filter((l) => map.getLayer(l));
    const rendered = layers.length ? map.queryRenderedFeatures({ layers }) : [];
    const clusters = rendered.filter((f) => f.layer.id === CLUSTER_LAYER);
    el.dataset.clusters = String(clusters.length);
    el.dataset.points = String(rendered.length - clusters.length);
    el.dataset.zoom = map.getZoom().toFixed(2);
    const biggest = [...clusters].sort(
      (a, b) => Number(b.properties.point_count) - Number(a.properties.point_count),
    )[0];
    if (biggest && biggest.geometry.type === 'Point') {
      const p = map.project(biggest.geometry.coordinates as [number, number]);
      el.dataset.biggestCluster = `${Math.round(p.x)},${Math.round(p.y)},${biggest.properties.point_count}`;
    } else delete el.dataset.biggestCluster;
    el.dataset.ready = 'true';
  }, []);

  return (
    <div
      ref={wrapRef}
      className={s.map}
      role="region"
      aria-label={t.map.label}
      data-testid="city-map"
      data-style={styleUrl}
    >
      <Map
        ref={mapRef}
        initialViewState={
          initialBBox ? { bounds: initialBBox, fitBoundsOptions: { padding: 0 } } : START_VIEW
        }
        mapStyle={styleUrl}
        attributionControl={{ compact: false }}
        interactiveLayerIds={[CLUSTER_LAYER, POINT_LAYER]}
        onClick={(e) => void onClick(e)}
        onMouseEnter={() => setCursor('pointer')}
        onMouseLeave={() => setCursor('')}
        cursor={cursor}
        onMoveEnd={() => onlyThisArea && mapRef.current && onAreaChange(boundsOf(mapRef.current))}
        onIdle={onIdle}
        onError={() => setError(true)}
        maxZoom={19}
        minZoom={10}
        dragRotate={false}
        touchPitch={false}
      >
        <NavigationControl position="top-right" showCompass={false} />
        {feed && (
          <Source
            id={SOURCE_ID}
            type="geojson"
            data={feed}
            cluster
            clusterRadius={CLUSTER_RADIUS}
            clusterMaxZoom={CLUSTER_MAX_ZOOM}
            clusterProperties={CLUSTER_PROPERTIES}
          >
            <Layer {...clusterLayer(dark)} />
            <Layer {...clusterCountLayer()} />
            <Layer {...pointLayer(dark)} />
          </Source>
        )}
        {card && (
          <Popup
            longitude={card.lon}
            latitude={card.lat}
            anchor="bottom"
            offset={14}
            maxWidth="min(18rem, 80vw)"
            closeButton={false}
            onClose={() => setCard(null)}
          >
            <PreviewCard card={card} locale={locale} onClose={() => setCard(null)} />
          </Popup>
        )}
      </Map>
      <MapLogo />
      {error && <p className={s.status}>{t.map.error}</p>}
      {!feed && !error && <p className={s.status}>{t.map.loading}</p>}
    </div>
  );
}

function PreviewCard({
  card,
  locale,
  onClose,
}: {
  card: Card;
  locale: Locale;
  onClose: () => void;
}) {
  const t = messages(locale);
  const n = card.note;
  const caption = n ? pick(locale, n.caption) : '';
  return (
    <div className={s.card} data-testid="map-card" data-note-id={card.id}>
      {/* eslint-disable-next-line @next/next/no-img-element -- immutable /img variant */}
      <img
        className={s.cardThumb}
        src={`/img/${card.id}/320.webp`}
        alt=""
        width={320}
        height={240}
      />
      <div className={s.cardBody}>
        {n && <span className={s.cardCategory}>{categoryLabel(locale, n.category)}</span>}
        <p className={s.cardCaption}>{n === undefined ? '…' : caption}</p>
        <div className={s.cardActions}>
          <a href={`/${locale}/notes/${card.id}`}>{t.note.open}</a>
          <button type="button" onClick={onClose} aria-label={t.map.close}>
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
