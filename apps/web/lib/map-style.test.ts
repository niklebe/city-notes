// @feature Map And List Browsing (browse-map-and-list)
import { describe, expect, it } from 'vitest';
import {
  CLUSTER_PROPERTIES,
  PINNED_STATE,
  clusterDrawnRadius,
  clusterLayer,
  pointLayer,
} from './map-style';

describe('Pinned Photo support in the map style', () => {
  it('aggregates the best rank of a cluster, so its representative needs no async lookup', () => {
    expect(CLUSTER_PROPERTIES.best).toEqual(['min', ['get', 'rank']]);
    // The Origin counts that colour clusters are still there.
    expect(Object.keys(CLUSTER_PROPERTIES)).toEqual(
      expect.arrayContaining(['neglect', 'misuse', 'municipal']),
    );
  });

  it('knows how big each cluster circle is drawn, in step with the layer', () => {
    const radius = (clusterLayer(false).paint as Record<string, unknown>)['circle-radius'];
    expect(radius).toEqual(['step', ['get', 'point_count'], 15, 10, 19, 50, 25, 200, 32]);
    // Radius plus the 3px outer stroke.
    expect([2, 10, 49, 50, 199, 200, 5000].map(clusterDrawnRadius)).toEqual([
      18, 22, 22, 28, 28, 35, 35,
    ]);
  });

  it.each([false, true])('hides a dot through feature state, not a filter (dark: %s)', (dark) => {
    const layer = pointLayer(dark);
    const paint = layer.paint as Record<string, unknown>;
    const hidden = ['case', ['boolean', ['feature-state', PINNED_STATE], false], 0, 1];
    expect(paint['circle-opacity']).toEqual(hidden);
    expect(paint['circle-stroke-opacity']).toEqual(hidden);
    // Hidden dots stay in the layer, so they are still rendered, queryable and counted.
    expect(layer.filter).toEqual(['!', ['has', 'point_count']]);
  });
});
