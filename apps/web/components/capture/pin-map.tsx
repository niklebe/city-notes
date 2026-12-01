'use client';
// @feature City Note Capture (city-note-capture)
// Manual pin placement: tap or drag the marker. Loaded only when a pin is needed.
import 'maplibre-gl/dist/maplibre-gl.css';
import Map, { Marker, NavigationControl, type MapLayerMouseEvent } from 'react-map-gl/maplibre';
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
        attributionControl={{ compact: true }}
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
    </div>
  );
}
