// @feature Map And List Browsing (browse-map-and-list)
// Cached public reads (design.md D12). Every entry is tagged `city-notes` (and one City Note's
// own tag), so settle and Owner actions drop them through revalidateTag; the short lifetime is
// a backstop. All reads go through the public_city_note view (packages/core/src/browse).
import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import type { Filters, WallOrder } from '@ra/core/browse/filters';
import {
  countWall,
  getPublicCityNote,
  listNeighbourhoodOptions,
  listWall,
  mapFeed,
} from '@ra/core/browse/queries';
import { database } from './db';

export const LIST_TAG = 'city-notes';
export const noteTag = (id: string) => `city-note-${id}`;

export async function cachedWallPage(f: Filters, order: WallOrder, page: number) {
  'use cache';
  cacheLife('minutes');
  cacheTag(LIST_TAG);
  return listWall(database().db, f, order, page);
}

export async function cachedWallCount(f: Filters) {
  'use cache';
  cacheLife('minutes');
  cacheTag(LIST_TAG);
  return countWall(database().db, f);
}

export async function cachedMapFeed(f: Filters) {
  'use cache';
  cacheLife('minutes');
  cacheTag(LIST_TAG);
  return mapFeed(database().db, f);
}

export async function cachedNeighbourhoods() {
  'use cache';
  cacheLife('minutes');
  cacheTag(LIST_TAG);
  return listNeighbourhoodOptions(database().db);
}

export async function cachedPublicNote(id: string) {
  'use cache';
  cacheLife('minutes');
  cacheTag(LIST_TAG, noteTag(id));
  return getPublicCityNote(database().db, id);
}
