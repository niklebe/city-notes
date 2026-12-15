'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Configuration (city-configuration)
// The interactive map of published City Notes (design.md D11): maptoolkit.org basemap (light or
// dark with the device), GeoJSON clustering, layers coloured by Origin, City Note details on tap,
// the map area reported to the wall when "only this area" is on, and a few capped Pinned Photos
// chosen when the map comes to rest (lib/pinned-photos.ts).
import 'maplibre-gl/dist/maplibre-gl.css';
import '@/lib/maplibre-worker';
import type { GeoJSONSource, MapGeoJSONFeature } from 'maplibre-gl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Map, {
  Layer,
  NavigationControl,
  Source,
  type MapLayerMouseEvent,
  type MapRef,
} from 'react-map-gl/maplibre';
import type { BBox } from '@city-notes/core/browse/filters';
import type { MapFeature, MapFeed } from '@city-notes/core/browse/queries';
import { messages, type Locale } from '@/lib/i18n';
import {
  START_VIEW,
  CLUSTER_LAYER,
  CLUSTER_MAX_ZOOM,
  CLUSTER_PROPERTIES,
  CLUSTER_RADIUS,
  clusterCountLayer,
  clusterDrawnRadius,
  clusterLayer,
  PINNED_STATE,
  POINT_LAYER,
  pointLayer,
  SELECTED_ID,
  selectedLayer,
  SOURCE_ID,
} from '@/lib/map-style';
import {
  GAP,
  MAX_PHOTOS,
  selectPinnedPhotos,
  type Candidate,
  type Obstacle,
  type Rect,
} from '@/lib/pinned-photos';
import { MapKey } from './map-key';
import { MapLogo } from './map-logo';
import { PinnedPhoto, type PinnedPhotoItem } from './pinned-photo';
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
  /** The City Note whose details are open beside the map: marked, and brought into view. */
  selected?: string;
  onSelect: (id: string) => void;
};

const boundsOf = (map: MapRef): BBox => {
  const b = map.getBounds();
  return [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()];
};

/** A feed feature with its place in the feed (the wall's default order) as `rank`. */
type Ranked = MapFeature & { properties: MapFeature['properties'] & { rank: number } };

/** Rendered features come once per tile they touch; keep one of each. */
const unique = (fs: MapGeoJSONFeature[], key: (f: MapGeoJSONFeature) => string) => {
  const seen = new Set<string>();
  return fs.filter((f) => !seen.has(key(f)) && seen.add(key(f)));
};

/** The map position of a point feature, as [longitude, latitude]. */
const lngLatOf = (f: MapGeoJSONFeature) =>
  (f.geometry as { coordinates: [number, number] }).coordinates;

/** Rectangles, in map pixels, that Pinned Photos must keep clear: controls, attribution, logo. */
function keepOutRects(el: HTMLElement): Rect[] {
  const base = el.getBoundingClientRect();
  return [...el.querySelectorAll<HTMLElement>('.maplibregl-ctrl, [data-keepout]')]
    .map((n) => n.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0)
    .map((r) => ({
      left: r.left - base.left - GAP,
      top: r.top - base.top - GAP,
      right: r.right - base.left + GAP,
      bottom: r.bottom - base.top + GAP,
    }));
}

/** An approximate dot radius in pixels, for counting the dots a photo would cover. */
const DOT_RADIUS = 8;

export default function CityMap(props: CityMapProps) {
  const { locale, query, styles, initialBBox, onlyThisArea, onAreaChange } = props;
  const { selected, onSelect } = props;
  const t = messages(locale);
  const dark = usePrefersDark();
  const styleUrl = dark ? styles.dark : styles.light;
  const mapRef = useRef<MapRef>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [feed, setFeed] = useState<MapFeed | null>(null);
  const [error, setError] = useState(false);
  const [cursor, setCursor] = useState<string>('');
  const probeRef = useRef<HTMLDivElement>(null);
  // Pinned Photos: what is shown, which have loaded, and which failed (never retried this visit).
  const [photos, setPhotos] = useState<PinnedPhotoItem[]>([]);
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(new Set());
  const [moving, setMoving] = useState(false);
  const failed = useRef(new Set<string>());
  const photosKey = useRef('');
  const hiddenDots = useRef(new Set<string>());

  // The feed in the wall's default order, each feature carrying its place in it as `rank`.
  const ranked = useMemo(() => {
    if (!feed) return null;
    const features: Ranked[] = feed.features.map((f, rank) => ({
      ...f,
      properties: { ...f.properties, rank },
    }));
    const byId: Record<string, Ranked> = Object.fromEntries(
      features.map((f) => [f.properties.id, f]),
    );
    return { data: { ...feed, features }, features, byId };
  }, [feed]);
  // A new feed drops the photos whose City Note is gone (the next idle chooses afresh).
  const current = useMemo(
    () => (ranked ? photos.filter((p) => ranked.byId[p.placement.id]) : photos),
    [photos, ranked],
  );

  const mark = selected ? ranked?.byId[selected] : undefined;
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mark) return;
    const at = mark.geometry.coordinates;
    if (!map.getBounds().contains(at)) map.easeTo({ center: at });
  }, [mark]);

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
        onSelect(String(f.properties.id));
      }
    },
    [onSelect],
  );

  const openPhoto = useCallback((item: PinnedPhotoItem) => onSelect(item.placement.id), [onSelect]);
  const onPhotoLoad = useCallback(
    (id: string) => setLoaded((s) => (s.has(id) ? s : new Set(s).add(id))),
    [],
  );
  // A photo that cannot load leaves its dot alone and is not tried again this visit.
  const onPhotoError = useCallback((id: string) => {
    failed.current.add(id);
    setPhotos((ps) => ps.filter((p) => p.placement.id !== id));
  }, []);

  /**
   * Hides the dot of each loaded Pinned Photo (feature state) and shows the dots of those that
   * left. Writes only what differs, so the repaint it causes does not feed back into `onIdle`.
   */
  const syncDots = useCallback((shown: ReadonlySet<string>) => {
    const map = mapRef.current?.getMap();
    if (!map?.getSource(SOURCE_ID)) return;
    const want = new Set(shown);
    for (const id of hiddenDots.current)
      if (!want.has(id)) {
        map.setFeatureState({ source: SOURCE_ID, id }, { [PINNED_STATE]: false });
        hiddenDots.current.delete(id);
      }
    for (const id of want) {
      hiddenDots.current.add(id);
      if (!map.getFeatureState({ source: SOURCE_ID, id })[PINNED_STATE])
        map.setFeatureState({ source: SOURCE_ID, id }, { [PINNED_STATE]: true });
    }
  }, []);

  const shownIds = useMemo(
    () => new Set(current.map((p) => p.placement.id).filter((id) => loaded.has(id))),
    [current, loaded],
  );
  // What the idle handler reads: the latest feed, photos and hidden dots, without re-binding it.
  const latest = useRef({ ranked, current, shownIds });
  useEffect(() => {
    latest.current = { ranked, current, shownIds };
  });
  useEffect(() => syncDots(shownIds), [shownIds, syncDots]);

  /** Picks the Pinned Photos for what is in view now; state changes only if the choice does. */
  const choosePhotos = useCallback(
    (map: MapRef, el: HTMLElement, clusters: MapGeoJSONFeature[], points: MapGeoJSONFeature[]) => {
      const { ranked: feed, current: previous } = latest.current;
      const probe = probeRef.current?.getBoundingClientRect();
      let next: PinnedPhotoItem[] = [];
      if (feed && probe && probe.width > 0 && clusters.length + points.length > 0) {
        const at = (f: MapGeoJSONFeature) => map.project(lngLatOf(f));
        const obstacles: Obstacle[] = [
          ...clusters.map((f) => ({
            kind: 'cluster' as const,
            id: String(f.properties.cluster_id),
            ...at(f),
            r: clusterDrawnRadius(Number(f.properties.point_count)),
          })),
          ...points.map((f) => ({
            kind: 'dot' as const,
            id: String(f.properties.id),
            ...at(f),
            r: DOT_RADIUS,
          })),
        ];
        const clusterMode = points.length === 0;
        const candidates: Candidate[] = clusterMode
          ? [...clusters]
              .sort((a, b) => Number(b.properties.point_count) - Number(a.properties.point_count))
              .slice(0, MAX_PHOTOS)
              .flatMap((f) => {
                const best = feed.features[Number(f.properties.best)];
                if (!best || failed.current.has(best.properties.id)) return [];
                const count = Number(f.properties.point_count);
                return [
                  {
                    id: best.properties.id,
                    rank: -count,
                    ...at(f),
                    clusterId: String(f.properties.cluster_id),
                    radius: clusterDrawnRadius(count),
                  },
                ];
              })
          : points.flatMap((f) => {
              const note = feed.features[Number(f.properties.rank)];
              if (!note || failed.current.has(note.properties.id)) return [];
              return [{ id: note.properties.id, rank: note.properties.rank, ...at(f) }];
            });
        const placements = selectPinnedPhotos({
          mode: clusterMode ? 'clusters' : 'points',
          candidates,
          map: { width: el.clientWidth, height: el.clientHeight },
          card: { width: probe.width, height: probe.height },
          keepOut: keepOutRects(el),
          obstacles,
          previous: previous.map((p) => p.placement.id),
        });
        next = placements.flatMap((placement) => {
          const note = feed.byId[placement.id];
          if (!note) return [];
          // A lone marker's pushpin is at its Location; a cluster's photo is pinned above it.
          const lngLat = clusterMode
            ? ((l) => [l.lng, l.lat] as [number, number])(
                map.unproject([placement.pin.x, placement.pin.y]),
              )
            : note.geometry.coordinates;
          return [
            {
              placement,
              lngLat,
              category: note.properties.category,
              origin: note.properties.origin,
            },
          ];
        });
      }
      const key = next
        .map((p) => `${p.placement.id}|${p.placement.anchor}|${p.lngLat[0]}|${p.lngLat[1]}`)
        .join(',');
      if (key === photosKey.current) return;
      photosKey.current = key;
      setPhotos(next);
    },
    [],
  );

  /** Rendered counts on the container, for checks and end-to-end tests. */
  const onIdle = useCallback(() => {
    const map = mapRef.current;
    const el = wrapRef.current;
    if (!map || !el) return;
    const layers = [CLUSTER_LAYER, POINT_LAYER].filter((l) => map.getLayer(l));
    const rendered = layers.length ? map.queryRenderedFeatures({ layers }) : [];
    const clusters = unique(
      rendered.filter((f) => f.layer.id === CLUSTER_LAYER),
      (f) => String(f.properties.cluster_id),
    );
    const points = unique(
      rendered.filter((f) => f.layer.id === POINT_LAYER),
      (f) => String(f.properties.id),
    );
    el.dataset.clusters = String(clusters.length);
    el.dataset.points = String(points.length);
    el.dataset.zoom = map.getZoom().toFixed(2);
    const { lng, lat } = map.getCenter();
    el.dataset.center = `${lng.toFixed(4)},${lat.toFixed(4)}`;
    setMoving(false);
    choosePhotos(map, el, clusters, points);
    // After a theme change the new style has no feature state: put the hidden dots back.
    syncDots(latest.current.shownIds);
    const biggest = [...clusters].sort(
      (a, b) => Number(b.properties.point_count) - Number(a.properties.point_count),
    )[0];
    if (biggest && biggest.geometry.type === 'Point') {
      const p = map.project(biggest.geometry.coordinates as [number, number]);
      el.dataset.biggestCluster = `${Math.round(p.x)},${Math.round(p.y)},${biggest.properties.point_count}`;
    } else delete el.dataset.biggestCluster;
    el.dataset.ready = 'true';
  }, [choosePhotos, syncDots]);

  return (
    <div
      ref={wrapRef}
      className={s.map}
      role="region"
      aria-label={t.map.label}
      data-testid="city-map"
      data-style={styleUrl}
      data-photos={shownIds.size}
      data-selected={mark?.properties.id}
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
        onZoomStart={() => setMoving(true)}
        onError={() => setError(true)}
        maxZoom={19}
        minZoom={10}
        dragRotate={false}
        touchPitch={false}
      >
        <NavigationControl position="top-right" showCompass={false} />
        {ranked && (
          <Source
            id={SOURCE_ID}
            type="geojson"
            data={ranked.data}
            promoteId="id"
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
        {/* A source of its own: the mark shows also when the City Note is inside a cluster. */}
        {mark && (
          <Source id={SELECTED_ID} type="geojson" data={mark}>
            <Layer {...selectedLayer(mark.properties.origin)} />
          </Source>
        )}
        {current.map((item) => (
          <PinnedPhoto
            key={item.placement.id}
            item={item}
            locale={locale}
            loaded={loaded.has(item.placement.id)}
            hidden={moving}
            onOpen={openPhoto}
            onLoad={onPhotoLoad}
            onError={onPhotoError}
          />
        ))}
      </Map>
      <MapLogo />
      <MapKey locale={locale} />
      {/* Measured to learn the Pinned Photo size the CSS gives at this map width. */}
      <div ref={probeRef} className={`${s.photoSize} ${s.photoProbe}`} aria-hidden="true">
        <span className={s.photoFrame}>
          <span className={s.photoImg} />
        </span>
      </div>
      {error && (
        <p className={s.status} data-keepout>
          {t.map.error}
        </p>
      )}
      {!feed && !error && (
        <p className={s.status} data-keepout>
          {t.map.loading}
        </p>
      )}
    </div>
  );
}
