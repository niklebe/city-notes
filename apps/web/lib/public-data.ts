// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// Cached public reads (design.md D12). Every entry is tagged `city-notes` (and one City Note's
// own tag), so settle and Owner actions drop them through revalidateTag; the short lifetime is
// a backstop. All reads go through the public_city_note view (packages/core/src/browse).
import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import type { Filters, WallOrder } from '@city-notes/core/browse/filters';
import {
  countWall,
  getPublicCityNote,
  listPlaceOptions,
  listWall,
  mapFeed,
} from '@city-notes/core/browse/queries';
import { city } from './city';
import { database } from './db';

export const LIST_TAG = 'city-notes';
export const noteTag = (id: string) => `city-note-${id}`;

export async function cachedWallPage(f: Filters, order: WallOrder, page: number) {
  'use cache';
  cacheLife('minutes');
  cacheTag(LIST_TAG);
  return listWall(database().db, city.timeZone, f, order, page);
}

export async function cachedWallCount(f: Filters) {
  'use cache';
  cacheLife('minutes');
  cacheTag(LIST_TAG);
  return countWall(database().db, city.timeZone, f);
}

export async function cachedMapFeed(f: Filters) {
  'use cache';
  cacheLife('minutes');
  cacheTag(LIST_TAG);
  return mapFeed(database().db, city.timeZone, f);
}

export async function cachedPlaceOptions() {
  'use cache';
  cacheLife('minutes');
  cacheTag(LIST_TAG);
  return listPlaceOptions(database().db, city.defaultLanguage);
}

export async function cachedPublicNote(id: string) {
  'use cache';
  cacheLife('minutes');
  cacheTag(LIST_TAG, noteTag(id));
  return getPublicCityNote(database().db, id);
}
