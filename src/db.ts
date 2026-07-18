import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { CatalogItem, Photo, Quote, Settings, Zone } from './types';
import { defaultCatalog } from './pricing';
import { DEFAULT_SETTINGS } from './types';

interface WalkQuoteDB extends DBSchema {
  quotes: { key: string; value: Quote; indexes: { createdAt: number } };
  zones: { key: string; value: Zone; indexes: { quoteId: string } };
  photos: { key: string; value: Photo; indexes: { zoneId: string } };
  catalog: { key: string; value: CatalogItem };
  settings: { key: string; value: Settings };
}

let dbPromise: Promise<IDBPDatabase<WalkQuoteDB>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<WalkQuoteDB>('walkquote', 1, {
      upgrade(db) {
        const quotes = db.createObjectStore('quotes', { keyPath: 'id' });
        quotes.createIndex('createdAt', 'createdAt');

        const zones = db.createObjectStore('zones', { keyPath: 'id' });
        zones.createIndex('quoteId', 'quoteId');

        const photos = db.createObjectStore('photos', { keyPath: 'id' });
        photos.createIndex('zoneId', 'zoneId');

        db.createObjectStore('catalog', { keyPath: 'id' });
        db.createObjectStore('settings', { keyPath: 'id' });
      },
    });
  }
  return dbPromise;
}

/** Seeds the catalog and settings stores on first run only - never overwrites user edits. */
export async function ensureSeeded(): Promise<void> {
  const db = await getDb();
  const existingCatalog = await db.count('catalog');
  if (existingCatalog === 0) {
    const tx = db.transaction('catalog', 'readwrite');
    await Promise.all(defaultCatalog.map((item) => tx.store.put(item)));
    await tx.done;
  }
  const existingSettings = await db.get('settings', 'settings');
  if (!existingSettings) {
    await db.put('settings', DEFAULT_SETTINGS);
  }
}

// ── Quotes ──────────────────────────────────────────────────────────────
export async function listQuotes(): Promise<Quote[]> {
  const db = await getDb();
  const all = await db.getAllFromIndex('quotes', 'createdAt');
  return all.reverse();
}
export async function getQuote(id: string): Promise<Quote | undefined> {
  return (await getDb()).get('quotes', id);
}
export async function saveQuote(quote: Quote): Promise<void> {
  await (await getDb()).put('quotes', quote);
}
export async function deleteQuote(id: string): Promise<void> {
  const db = await getDb();
  const zones = await db.getAllFromIndex('zones', 'quoteId', id);
  const tx = db.transaction(['quotes', 'zones', 'photos'], 'readwrite');
  await tx.objectStore('quotes').delete(id);
  for (const z of zones) {
    await tx.objectStore('zones').delete(z.id);
    const photos = await db.getAllFromIndex('photos', 'zoneId', z.id);
    for (const p of photos) await tx.objectStore('photos').delete(p.id);
  }
  await tx.done;
}

// ── Zones ───────────────────────────────────────────────────────────────
export async function listZonesForQuote(quoteId: string): Promise<Zone[]> {
  const all = await (await getDb()).getAllFromIndex('zones', 'quoteId', quoteId);
  return all.sort((a, b) => a.createdAt - b.createdAt);
}
export async function saveZone(zone: Zone): Promise<void> {
  await (await getDb()).put('zones', zone);
}
export async function deleteZone(id: string): Promise<void> {
  const db = await getDb();
  const photos = await db.getAllFromIndex('photos', 'zoneId', id);
  const tx = db.transaction(['zones', 'photos'], 'readwrite');
  await tx.objectStore('zones').delete(id);
  for (const p of photos) await tx.objectStore('photos').delete(p.id);
  await tx.done;
}

// ── Photos ──────────────────────────────────────────────────────────────
export async function savePhoto(photo: Photo): Promise<void> {
  await (await getDb()).put('photos', photo);
}
export async function listPhotosForZone(zoneId: string): Promise<Photo[]> {
  return (await getDb()).getAllFromIndex('photos', 'zoneId', zoneId);
}
export async function deletePhoto(id: string): Promise<void> {
  await (await getDb()).delete('photos', id);
}

// ── Catalog ─────────────────────────────────────────────────────────────
export async function listCatalog(): Promise<CatalogItem[]> {
  return (await getDb()).getAll('catalog');
}
export async function saveCatalogItem(item: CatalogItem): Promise<void> {
  await (await getDb()).put('catalog', item);
}
export async function deleteCatalogItem(id: string): Promise<void> {
  await (await getDb()).delete('catalog', id);
}

// ── Settings ────────────────────────────────────────────────────────────
export async function getSettings(): Promise<Settings> {
  const s = await (await getDb()).get('settings', 'settings');
  return s ?? DEFAULT_SETTINGS;
}
export async function saveSettings(settings: Settings): Promise<void> {
  await (await getDb()).put('settings', settings);
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
