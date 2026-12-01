// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Capture (city-note-capture)
// MapLibre 6 under a bundler must be told where its worker is before the first map renders
// (docs/vendor/maplibre/maplibre-gl-js-docs-installation.md, Turbopack tab). Next.js emits the
// worker as a hashed asset. Import this module (for its side effect) in every map component.
import { setWorkerUrl } from 'maplibre-gl';

if (typeof window !== 'undefined') {
  setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString());
}
