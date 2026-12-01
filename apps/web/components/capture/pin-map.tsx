'use client';
// @feature City Note Capture (city-note-capture)
// @feature Map And List Browsing (browse-map-and-list)
// Manual pin placement: tap or drag the marker. Loaded only when a pin is needed.
import 'maplibre-gl/dist/maplibre-gl.css';
import '@/lib/maplibre-worker';
import Map, { Marker, NavigationControl, type MapLayerMouseEvent } from 'react-map-gl/maplibre';
import { MapLogo } from '@/components/public/map-logo';
import styles from './capture.module.css';

export type PinMapProps = {
  value: { lat: number; lon: number };
  onChange: (p: { lat: number; lon: number }) => void;
  styleUrl: string;
};

export default function PinMap({ value, onChange, styleUrl }: PinMapProps) {
  return (
    <div className={styles.map}>
      <Map
        initialViewState={{ longitude: value.lon, latitude: value.lat, zoom: 17 }}
        mapStyle={styleUrl}
        onClick={(e: MapLayerMouseEvent) => onChange({ lat: e.lngLat.lat, lon: e.lngLat.lng })}
        attributionControl={{ compact: false }}
      >
        <NavigationControl position="top-right" showCompass={false} />
        <Marker
          longitude={value.lon}
          latitude={value.lat}
          draggable
          color="#c2410c"
          onDragEnd={(e) => onChange({ lat: e.lngLat.lat, lon: e.lngLat.lng })}
        />
      </Map>
      <MapLogo />
    </div>
  );
}
