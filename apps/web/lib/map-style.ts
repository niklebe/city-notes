// @feature Map And List Browsing (browse-map-and-list)
// @feature City Configuration (city-configuration)
// Map layers for City Notes (design.md D11): GeoJSON clustering, circle layers coloured by
// Category Origin, clusters coloured by their majority Origin. Layers, not DOM markers, so
// 2,000+ points stay smooth on phones; the only DOM markers are the few capped Pinned Photos
// (see pinned-photos.ts), which hide their dot through feature state.
// Keep ORIGIN_COLORS in step with --origin-* in globals.css.
import type {
  CircleLayerSpecification,
  ExpressionSpecification,
  SymbolLayerSpecification,
} from 'maplibre-gl';
import { city } from './city';

export const SOURCE_ID = 'city-notes';
export const CLUSTER_LAYER = 'city-note-clusters';
export const CLUSTER_COUNT_LAYER = 'city-note-cluster-count';
export const POINT_LAYER = 'city-note-points';
export const SELECTED_ID = 'city-note-selected';

/** The City Entry's opening view. */
export const START_VIEW = {
  longitude: city.map.center[0],
  latitude: city.map.center[1],
  zoom: city.map.zoom,
};

export const ORIGIN_COLORS = {
  neglect: '#c99449',
  misuse: '#8b7fc0',
  'municipal-made': '#c96f80',
  none: '#8b96a5',
} as const;

/** Dark, because white fails on the pale Origin colours. */
export const CLUSTER_TEXT_COLOR = '#1c1b1a';

export const CLUSTER_RADIUS = 48;
export const CLUSTER_MAX_ZOOM = 16;

/** Circle radius by cluster size: `[from this many City Notes, radius in px]`. */
const CLUSTER_RADII = {
  base: 15,
  steps: [
    [10, 19],
    [50, 25],
    [200, 32],
  ] as const,
} as const;
const CLUSTER_STROKE = 3;

/** The drawn size of a cluster circle with its outer stroke, so photos can keep clear of it. */
export function clusterDrawnRadius(count: number): number {
  let r: number = CLUSTER_RADII.base;
  for (const [from, radius] of CLUSTER_RADII.steps) if (count >= from) r = radius;
  return r + CLUSTER_STROKE;
}

const isOrigin = (o: string): ExpressionSpecification => [
  'case',
  ['==', ['get', 'origin'], o],
  1,
  0,
];

/**
 * Per-cluster counts by Origin, so a cluster can take its majority's colour, and `best`: the
 * lowest `rank` (index in the feed, the wall's default order) among its City Notes, so a Pinned
 * Photo above a cluster knows which City Note to show without asking for the cluster's leaves.
 */
export const CLUSTER_PROPERTIES = {
  neglect: ['+', isOrigin('neglect')],
  misuse: ['+', isOrigin('misuse')],
  municipal: ['+', isOrigin('municipal-made')],
  best: ['min', ['get', 'rank']],
} as const;

/** Feature state set on a point while a Pinned Photo stands in for its dot. */
export const PINNED_STATE = 'pinned';
const hiddenWhenPinned = (shown: number): ExpressionSpecification => [
  'case',
  ['boolean', ['feature-state', PINNED_STATE], false],
  0,
  shown,
];

const n = (k: string): ExpressionSpecification => ['get', k];

const majorityColor: ExpressionSpecification = [
  'case',
  [
    'all',
    ['>=', n('neglect'), n('misuse')],
    ['>=', n('neglect'), n('municipal')],
    ['>', n('neglect'), 0],
  ],
  ORIGIN_COLORS.neglect,
  ['all', ['>=', n('misuse'), n('municipal')], ['>', n('misuse'), 0]],
  ORIGIN_COLORS.misuse,
  ['>', n('municipal'), 0],
  ORIGIN_COLORS['municipal-made'],
  ORIGIN_COLORS.none,
];

export function clusterLayer(dark: boolean): CircleLayerSpecification {
  return {
    id: CLUSTER_LAYER,
    type: 'circle',
    source: SOURCE_ID,
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': majorityColor,
      'circle-opacity': 0.88,
      'circle-radius': [
        'step',
        ['get', 'point_count'],
        CLUSTER_RADII.base,
        ...CLUSTER_RADII.steps.flatMap(([from, radius]) => [from, radius]),
      ],
      'circle-stroke-width': CLUSTER_STROKE,
      'circle-stroke-color': dark ? 'rgba(20,20,19,0.75)' : 'rgba(255,255,255,0.85)',
    },
  };
}

export function clusterCountLayer(): SymbolLayerSpecification {
  return {
    id: CLUSTER_COUNT_LAYER,
    type: 'symbol',
    source: SOURCE_ID,
    filter: ['has', 'point_count'],
    layout: {
      'text-field': ['get', 'point_count_abbreviated'],
      'text-font': ['Noto Sans Regular'],
      'text-size': 13,
      'text-allow-overlap': true,
    },
    paint: { 'text-color': CLUSTER_TEXT_COLOR },
  };
}

export function pointLayer(dark: boolean): CircleLayerSpecification {
  return {
    id: POINT_LAYER,
    type: 'circle',
    source: SOURCE_ID,
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': [
        'match',
        ['get', 'origin'],
        'neglect',
        ORIGIN_COLORS.neglect,
        'misuse',
        ORIGIN_COLORS.misuse,
        'municipal-made',
        ORIGIN_COLORS['municipal-made'],
        ORIGIN_COLORS.none,
      ],
      // Legendary City Notes stand out on the map as on the wall.
      'circle-radius': [
        'interpolate',
        ['linear'],
        ['zoom'],
        12,
        ['match', ['get', 'ridiculousness'], 'legendary', 7, 'notable', 5.5, 4.5],
        17,
        ['match', ['get', 'ridiculousness'], 'legendary', 13, 'notable', 10, 8],
      ],
      'circle-stroke-width': 2,
      'circle-stroke-color': dark ? '#141413' : '#ffffff',
      // A Pinned Photo hides its dot (still rendered, so it stays queryable and clickable).
      'circle-opacity': hiddenWhenPinned(1),
      'circle-stroke-opacity': hiddenWhenPinned(1),
    },
  };
}

/** A ring in the Origin colour around the City Note whose details are open. */
export function selectedLayer(origin: string): CircleLayerSpecification {
  const color = ORIGIN_COLORS[origin as keyof typeof ORIGIN_COLORS] ?? ORIGIN_COLORS.none;
  return {
    id: SELECTED_ID,
    type: 'circle',
    source: SELECTED_ID,
    paint: {
      'circle-radius': 18,
      'circle-color': color,
      'circle-opacity': 0.2,
      'circle-stroke-width': 4,
      'circle-stroke-color': color,
    },
  };
}
