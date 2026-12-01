// @feature City Note Capture (city-note-capture)
// The on-device outbox (design.md D5). Every capture is written to IndexedDB before any network
// attempt; flush() uploads pending entries and is called on save, when the app becomes visible
// and when the network comes back. No dependence on Background Sync.
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

export type OutboxFields = {
  id: string;
  capturedAt: string;
  lat: number;
  lon: number;
  accuracyM?: number;
  locationSource: 'device' | 'manual-pin';
  remark?: string;
};

export type OutboxEntry = {
  id: string;
  fields: OutboxFields;
  photo: Blob;
  photoName: string;
  status: 'pending' | 'failed';
  attempts: number;
  lastError?: string;
  createdAt: number;
};

interface OutboxDB extends DBSchema {
  entries: { key: string; value: OutboxEntry; indexes: { byCreated: number } };
}

const DB_NAME = 'ra-outbox';

export async function openOutbox(): Promise<IDBPDatabase<OutboxDB>> {
  return openDB<OutboxDB>(DB_NAME, 1, {
    upgrade(db) {
      const store = db.createObjectStore('entries', { keyPath: 'id' });
      store.createIndex('byCreated', 'createdAt');
    },
  });
}

export async function addToOutbox(entry: Omit<OutboxEntry, 'status' | 'attempts' | 'createdAt'>) {
  const db = await openOutbox();
  await db.put('entries', { ...entry, status: 'pending', attempts: 0, createdAt: Date.now() });
}

export async function listOutbox(): Promise<OutboxEntry[]> {
  return (await openOutbox()).getAllFromIndex('entries', 'byCreated');
}

export async function discardEntry(id: string) {
  await (await openOutbox()).delete('entries', id);
}

export async function retryEntry(id: string) {
  const db = await openOutbox();
  const e = await db.get('entries', id);
  if (e) await db.put('entries', { ...e, status: 'pending', lastError: undefined });
}

export type UploadOutcome = 'done' | 'retry' | { failed: string };

/** POST one entry. 2xx: done. Network error, 5xx, 429: retry later. Other 4xx: failed. */
export async function uploadEntry(
  e: OutboxEntry,
  fetchImpl: typeof fetch = fetch,
): Promise<UploadOutcome> {
  const form = new FormData();
  for (const [k, v] of Object.entries(e.fields)) if (v !== undefined) form.set(k, String(v));
  form.set('photo', e.photo, e.photoName);
  let res: Response;
  try {
    res = await fetchImpl('/api/upload', {
      method: 'POST',
      body: form,
      credentials: 'same-origin',
    });
  } catch {
    return 'retry';
  }
  if (res.ok) return 'done';
  if (res.status >= 500 || res.status === 429) return 'retry';
  if (res.status === 401) return { failed: 'signed-out' };
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  return { failed: body.error ?? `http-${res.status}` };
}

let flushing: Promise<void> | null = null;

/** Upload every pending entry once, oldest first. Concurrent calls share one run. */
export function flushOutbox(fetchImpl: typeof fetch = fetch): Promise<void> {
  flushing ??= (async () => {
    try {
      const db = await openOutbox();
      const entries = await db.getAllFromIndex('entries', 'byCreated');
      for (const e of entries) {
        if (e.status !== 'pending') continue;
        // An unexpected error (corrupt entry, browser quirk) must not break the loop or reject
        // the flush: keep the entry pending and try again on the next trigger.
        const outcome: UploadOutcome = await uploadEntry(e, fetchImpl).catch(
          () => 'retry' as const,
        );
        if (outcome === 'done') await db.delete('entries', e.id);
        else if (outcome === 'retry') {
          await db.put('entries', { ...e, attempts: e.attempts + 1, lastError: 'network' });
          break; // still offline or server busy: try again on the next trigger
        } else
          await db.put('entries', {
            ...e,
            status: 'failed',
            attempts: e.attempts + 1,
            lastError: outcome.failed,
          });
      }
    } finally {
      flushing = null;
    }
  })();
  return flushing;
}

/** Retry triggers: app returns to the foreground, or the network comes back. */
export function installOutboxTriggers(
  onChange: () => void,
  fetchImpl: typeof fetch = fetch,
): () => void {
  const run = () => void flushOutbox(fetchImpl).then(onChange);
  const onVisible = () => document.visibilityState === 'visible' && run();
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('online', run);
  return () => {
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('online', run);
  };
}
