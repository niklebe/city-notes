<!-- Source: https://visgl.github.io/react-map-gl/docs/api-reference/maplibre/marker -->
<!-- Fetched: 2026-12-02 (condensed) -->

# Marker (react-map-gl/maplibre)

React component wrapping maplibre-gl's `Marker`. Children are rendered at the location; with no
children a default marker is drawn.

```jsx
import {Map, Marker} from 'react-map-gl/maplibre';

<Map>
  <Marker longitude={-100} latitude={40} anchor="bottom">
    <img src="./pin.png" />
  </Marker>
</Map>
```

## Reactive properties
- `longitude`, `latitude`: number, required. The anchor location.
- `offset`: PointLike, default `null`. Pixels relative to the element's centre; negative is left/up.
- `style`: CSSProperties applied to the marker's container.
- `draggable`: boolean, default `false`.
- `popup`: Popup | null.
- `rotation`: number, default `0`, degrees clockwise relative to `rotationAlignment`.
- `rotationAlignment`, `pitchAlignment`: `'map' | 'viewport' | 'auto'`, default `'auto'`.

## Callbacks
- `onClick(evt: MapEvent)`; `onDragStart`, `onDrag`, `onDragEnd` when draggable.

## Other properties (read on mount only)
Any maplibre `MarkerOptions`, such as `anchor`, `color`, `scale`, `clickTolerance`.

A ref gives the native maplibre `Marker` instance.
