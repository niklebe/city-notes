// @feature Map And List Browsing (browse-map-and-list)
// The Maptoolkit logo, mandatory on every map (docs/vendor/maptoolkit/llms-index.md). The official
// logo control does not support MapLibre 6 yet, so this is the documented overlay's logo part; the
// copyright line comes from the style's TileJSON via the non-compact AttributionControl.
import s from './map.module.css';

export function MapLogo() {
  return (
    // data-keepout: Pinned Photos never cover the logo.
    <a
      className={s.logo}
      href="https://www.maptoolkit.org/"
      target="_blank"
      rel="noopener"
      data-keepout
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- third-party logo, served by Maptoolkit */}
      <img src="https://www.maptoolkit.org/assets/maptoolkit-attribution.png" alt="Maptoolkit" />
    </a>
  );
}
