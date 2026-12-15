'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature Public Visual Design (public-visual-design)
// The detail page's small map: one marker, coloured by Origin, light or dark with the device. A
// group, not an image: the map's own controls and attribution links are focusable inside it.
import 'maplibre-gl/dist/maplibre-gl.css';
import '@/lib/maplibre-worker';
import Map, { Marker } from 'react-map-gl/maplibre';
import type { Origin } from '@city-notes/core/taxonomy';
import { ORIGIN_COLORS } from '@/lib/map-style';
import { MapLogo } from './map-logo';
import { usePrefersDark } from './use-prefers-dark';
import s from './map.module.css';

type Props = {
  lon: number;
  lat: number;
  origin: Origin | null;
  styles: { light: string; dark: string };
  label: string;
};

export default function MiniMap({ lon, lat, origin, styles, label }: Props) {
  const dark = usePrefersDark();
  return (
    <div className={s.map} role="group" aria-label={label} data-testid="mini-map">
      <Map
        initialViewState={{ longitude: lon, latitude: lat, zoom: 16 }}
        mapStyle={dark ? styles.dark : styles.light}
        attributionControl={{ compact: false }}
        scrollZoom={false}
        dragRotate={false}
        touchPitch={false}
        cooperativeGestures
      >
        <Marker longitude={lon} latitude={lat} color={ORIGIN_COLORS[origin ?? 'none']} />
      </Map>
      <MapLogo />
    </div>
  );
}
