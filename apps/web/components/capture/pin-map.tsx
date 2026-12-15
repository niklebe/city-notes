'use client';
// @feature City Note Capture (city-note-capture)
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Configuration (city-configuration)
// @feature Place Search (place-search)
// Manual pin placement: tap or drag the marker. Loaded only when a pin is needed. Without a value
// there is no marker yet; a value that lands outside the view recentres the map. With `search`, a
// place search sits above the map: choosing a result sets the pin and flies there.
import 'maplibre-gl/dist/maplibre-gl.css';
import '@/lib/maplibre-worker';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { IconButton } from '@/components/ui/icon-button';
import Map, {
  Marker,
  NavigationControl,
  type MapLayerMouseEvent,
  type MapRef,
} from 'react-map-gl/maplibre';
import { MapLogo } from '@/components/public/map-logo';
import { PIN_START } from '@/lib/capture/coordinates';
import type { Locale } from '@/lib/i18n/locales';
import { PlaceSearch } from './place-search';
import styles from './capture.module.css';

export type PinMapProps = {
  value?: { lat: number; lon: number };
  onChange: (p: { lat: number; lon: number }) => void;
  styleUrl: string;
  /** The place search above the map; without it there is none. */
  search?: { url: string; lang?: string; locale: Locale };
  /** A shorter map with a full-screen button (the review item). */
  compact?: { fullScreen: string; exitFullScreen: string };
};

export default function PinMap({ value, onChange, styleUrl, search, compact }: PinMapProps) {
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [full]);
  const map = useRef<MapRef>(null);
  const lat = value?.lat;
  const lon = value?.lon;

  const showPoint = useCallback(() => {
    if (lat === undefined || lon === undefined || !map.current) return;
    if (!map.current.getBounds().contains([lon, lat])) map.current.jumpTo({ center: [lon, lat] });
  }, [lat, lon]);
  useEffect(showPoint, [showPoint]);

  const getView = useCallback(() => {
    const m = map.current;
    if (!m) return undefined;
    const c = m.getCenter();
    return { lat: c.lat, lon: c.lng, zoom: m.getZoom() };
  }, []);
  const choose = useCallback(
    (p: { lat: number; lon: number }) => {
      onChange(p);
      map.current?.flyTo({ center: [p.lon, p.lat], zoom: 17 });
    },
    [onChange],
  );

  const start = value ?? PIN_START;
  return (
    <>
      {search && (
        <PlaceSearch
          locale={search.locale}
          url={search.url}
          lang={search.lang}
          getView={getView}
          onChoose={choose}
        />
      )}
      <div className={`${styles.map} ${compact ? styles.compactMap : ''} ${full ? styles.fullMap : ''}`}>
        <Map
          ref={map}
          onLoad={showPoint}
          initialViewState={{ longitude: start.lon, latitude: start.lat, zoom: value ? 17 : 14 }}
          mapStyle={styleUrl}
          onClick={(e: MapLayerMouseEvent) => onChange({ lat: e.lngLat.lat, lon: e.lngLat.lng })}
          attributionControl={{ compact: false }}
        >
          <NavigationControl position="top-right" showCompass={false} />
          {value && (
            <Marker
              longitude={value.lon}
              latitude={value.lat}
              draggable
              color="#8a4b37"
              onDragEnd={(e) => onChange({ lat: e.lngLat.lat, lon: e.lngLat.lng })}
            />
          )}
        </Map>
        <MapLogo />
        {compact && (
          <div className={styles.fullButton}>
            <IconButton
              label={full ? compact.exitFullScreen : compact.fullScreen}
              icon={full ? Minimize2 : Maximize2}
              className={styles.raisedButton}
              aria-pressed={full}
              onClick={() => setFull(!full)}
            />
          </div>
        )}
      </div>
    </>
  );
}
