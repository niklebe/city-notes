// @feature City Note Capture (city-note-capture)
// @feature Map And List Browsing (browse-map-and-list)
import 'server-only';
import { createStorage, type Storage } from '@city-notes/core/storage';
import { serverEnv } from './env';

const g = globalThis as unknown as { __raStorage?: Storage };

export function storage(): Storage {
  g.__raStorage ??= createStorage(serverEnv());
  return g.__raStorage;
}
