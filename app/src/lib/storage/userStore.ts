import { useSyncExternalStore } from 'react';
import { getDb } from './db';
import { readLegacyLocalStorage } from './migrate';
import { RETIRED_SAMPLE_ARTIST_IDS, newShow } from '../../data/samples';
import { cardById } from '../../data';
import { consoleById } from '../../data/consoles/models';
import {
  USER_SCHEMA_VERSION, preferences as preferencesSchema, userExport, artistProfile, showPlan,
  type ArtistProfile, type Preferences, type ShowPlan, type UserExport
} from '../../data/schema';

export type HistoryEntry = { cardId: string; at: number };
export type UserState = {
  ready: boolean;
  persistent: boolean; // false if IndexedDB is unavailable (private browsing etc.)
  favorites: string[];
  notes: Record<string, string>;
  history: HistoryEntry[];
  preferences: Preferences;
  artists: ArtistProfile[];
  shows: ShowPlan[];
  cachedPackIds: string[];
  migratedFromLegacy: boolean;
};

const defaultPrefs = preferencesSchema.parse({});
let state: UserState = {
  ready: false, persistent: true, favorites: [], notes: {}, history: [], preferences: defaultPrefs,
  artists: [], shows: [], cachedPackIds: [], migratedFromLegacy: false
};
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const set = (patch: Partial<UserState>) => {
  state = { ...state, ...patch };
  emit();
};

export const getUserState = () => state;
export function useUser<T>(selector: (s: UserState) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => selector(state),
    () => selector(state)
  );
}

async function safely(fn: () => Promise<unknown>) {
  if (!state.persistent) return;
  try {
    await fn();
  } catch (e) {
    console.warn('[SoundCheck] storage write failed', e);
    set({ persistent: false });
  }
}
const putKv = (key: string, value: unknown) => safely(() => getDb().kv.put({ key, value }));

let initPromise: Promise<void> | null = null;
export function initUserStore(): Promise<void> {
  return (initPromise ??= (async () => {
    try {
      const db = getDb();
      await db.open();
      const kv = new Map((await db.kv.toArray()).map((r) => [r.key, r.value]));
      let artists = await db.artists.toArray();
      const shows = await db.shows.toArray();
      let favorites = (kv.get('favorites') as string[] | undefined) ?? [];
      let prefs = preferencesSchema.parse({ ...(kv.get('preferences') as object | undefined) });
      let migrated = false;

      if (!kv.has('initialized')) {
        // First run on this device: migrate any prototype localStorage data.
        const legacy = readLegacyLocalStorage();
        if (legacy) {
          favorites = [...new Set([...favorites, ...legacy.favorites])];
          if (legacy.consoleId) prefs = { ...prefs, selectedConsoleId: legacy.consoleId };
          migrated = legacy.favorites.length > 0 || legacy.artists.length > 0 || !!legacy.consoleId;
        }
        artists = [...(legacy?.artists ?? [])];
        await db.transaction('rw', db.kv, db.artists, async () => {
          await db.artists.bulkPut(artists);
          await db.kv.bulkPut([
            { key: 'initialized', value: new Date().toISOString() },
            { key: 'schemaVersion', value: USER_SCHEMA_VERSION },
            { key: 'favorites', value: favorites },
            { key: 'preferences', value: prefs }
          ]);
        });
      }
      // older versions seeded example profiles: remove them
      const retired = artists.filter((a) => a.sample && RETIRED_SAMPLE_ARTIST_IDS.includes(a.id)).map((a) => a.id);
      if (retired.length) {
        await db.artists.bulkDelete(retired);
        artists = artists.filter((a) => !retired.includes(a.id));
      }
      set({
        ready: true, persistent: true, favorites: favorites.filter((id) => cardById.has(id)),
        notes: (kv.get('notes') as Record<string, string>) ?? {}, history: (kv.get('history') as HistoryEntry[]) ?? [],
        preferences: prefs, artists, shows, cachedPackIds: (kv.get('cachedPackIds') as string[]) ?? [], migratedFromLegacy: migrated
      });
    } catch (e) {
      console.warn('[SoundCheck] IndexedDB unavailable, using memory only', e);
      set({ ready: true, persistent: false });
    }
  })());
}

/* ---------- mutations ---------- */
export function toggleFavorite(cardId: string): boolean {
  const on = !state.favorites.includes(cardId);
  const favorites = on ? [...state.favorites, cardId] : state.favorites.filter((x) => x !== cardId);
  set({ favorites });
  void putKv('favorites', favorites);
  return on;
}

export function setNote(cardId: string, text: string) {
  const notes = { ...state.notes };
  if (text.trim()) notes[cardId] = text;
  else delete notes[cardId];
  set({ notes });
  void putKv('notes', notes);
}

export function recordHistory(cardId: string) {
  const history = [{ cardId, at: Date.now() }, ...state.history.filter((h) => h.cardId !== cardId)].slice(0, 20);
  set({ history });
  void putKv('history', history);
}
export function clearHistory() {
  set({ history: [] });
  void putKv('history', []);
}

export function setPreferences(patch: Partial<Preferences>) {
  const preferences = { ...state.preferences, ...patch };
  set({ preferences });
  void putKv('preferences', preferences);
}

export function selectConsole(id: string) {
  if (!consoleById.has(id)) return;
  setPreferences({ selectedConsoleId: id });
}
export function toggleFavoriteConsole(id: string) {
  const f = state.preferences.favoriteConsoleIds;
  setPreferences({ favoriteConsoleIds: f.includes(id) ? f.filter((x) => x !== id) : [...f, id] });
}

export function togglePackPinned(id: string) {
  const cachedPackIds = state.cachedPackIds.includes(id) ? state.cachedPackIds.filter((x) => x !== id) : [...state.cachedPackIds, id];
  set({ cachedPackIds });
  void putKv('cachedPackIds', cachedPackIds);
}

export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export function upsertArtist(a: ArtistProfile) {
  const artist = artistProfile.parse({ ...a, updatedAt: new Date().toISOString() });
  const artists = state.artists.some((x) => x.id === artist.id) ? state.artists.map((x) => (x.id === artist.id ? artist : x)) : [...state.artists, artist];
  set({ artists });
  void safely(() => getDb().artists.put(artist));
  return artist;
}
export function deleteArtist(id: string) {
  set({ artists: state.artists.filter((a) => a.id !== id) });
  void safely(() => getDb().artists.delete(id));
}
export function duplicateArtist(id: string) {
  const src = state.artists.find((a) => a.id === id);
  if (!src) return undefined;
  return upsertArtist({ ...structuredClone(src), id: uid('artist'), name: `${src.name} (copy)`, sample: false });
}

export function createShow(): ShowPlan {
  const show = newShow(uid('show'), state.preferences.selectedConsoleId);
  return upsertShow(show);
}
export function upsertShow(s: ShowPlan): ShowPlan {
  const show = showPlan.parse({ ...s, updatedAt: new Date().toISOString() });
  const shows = state.shows.some((x) => x.id === show.id) ? state.shows.map((x) => (x.id === show.id ? show : x)) : [...state.shows, show];
  set({ shows });
  void safely(() => getDb().shows.put(show));
  return show;
}
export function deleteShow(id: string) {
  set({ shows: state.shows.filter((s) => s.id !== id) });
  void safely(() => getDb().shows.delete(id));
}

/* ---------- export / import ---------- */
export function exportUserData(): UserExport {
  return {
    app: 'soundcheck', schemaVersion: USER_SCHEMA_VERSION, exportedAt: new Date().toISOString(),
    favorites: state.favorites, notes: state.notes, history: state.history, preferences: { ...state.preferences, aiConsent: false },
    artists: state.artists, shows: state.shows, cachedPackIds: state.cachedPackIds
  };
}

export type ImportPreview =
  | { ok: false; error: string }
  | { ok: true; data: UserExport; counts: { favorites: number; notes: number; artists: number; shows: number }; conflicts: { artists: string[]; shows: string[] }; unknownCards: number };

export function previewImport(text: string): ImportPreview {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'This file is not valid JSON.' };
  }
  const r = userExport.safeParse(raw);
  if (!r.success) return { ok: false, error: `Not a SoundCheck export: ${r.error.issues.slice(0, 3).map((i) => `${i.path.join('.') || 'file'} ${i.message}`).join('; ')}` };
  if (r.data.schemaVersion > USER_SCHEMA_VERSION) return { ok: false, error: `This export is from a newer version (schema ${r.data.schemaVersion}). Update the app first.` };
  const d = r.data;
  const unknownCards = d.favorites.filter((id) => !cardById.has(id)).length;
  return {
    ok: true, data: d,
    counts: { favorites: d.favorites.length, notes: Object.keys(d.notes).length, artists: d.artists.length, shows: d.shows.length },
    conflicts: {
      artists: d.artists.filter((a) => state.artists.some((x) => x.id === a.id)).map((a) => a.name),
      shows: d.shows.filter((s) => state.shows.some((x) => x.id === s.id)).map((s) => s.name || 'Untitled show')
    },
    unknownCards
  };
}

/** merge: keeps existing records on id conflict (imported copies are added with new ids). replace: overwrites everything. */
export async function applyImport(data: UserExport, mode: 'merge' | 'replace') {
  const favs = data.favorites.filter((id) => cardById.has(id));
  if (mode === 'replace') {
    const prefs = preferencesSchema.parse({ ...state.preferences, ...data.preferences, aiConsent: false });
    set({ favorites: favs, notes: data.notes, history: data.history, preferences: prefs, artists: data.artists, shows: data.shows, cachedPackIds: data.cachedPackIds });
    await safely(async () => {
      const db = getDb();
      await db.transaction('rw', db.kv, db.artists, db.shows, async () => {
        await db.artists.clear();
        await db.shows.clear();
        await db.artists.bulkPut(data.artists);
        await db.shows.bulkPut(data.shows);
        await db.kv.bulkPut([
          { key: 'favorites', value: favs }, { key: 'notes', value: data.notes }, { key: 'history', value: data.history },
          { key: 'preferences', value: prefs }, { key: 'cachedPackIds', value: data.cachedPackIds }
        ]);
      });
    });
    return;
  }
  const favorites = [...new Set([...state.favorites, ...favs])];
  const notes = { ...data.notes, ...state.notes };
  const artists = [...state.artists];
  for (const a of data.artists) artists.push(state.artists.some((x) => x.id === a.id) ? { ...a, id: uid('artist'), name: `${a.name} (imported)` } : a);
  const shows = [...state.shows];
  for (const s of data.shows) shows.push(state.shows.some((x) => x.id === s.id) ? { ...s, id: uid('show'), name: `${s.name || 'Show'} (imported)` } : s);
  set({ favorites, notes, artists, shows });
  await safely(async () => {
    const db = getDb();
    await db.transaction('rw', db.kv, db.artists, db.shows, async () => {
      await db.artists.bulkPut(artists);
      await db.shows.bulkPut(shows);
      await db.kv.bulkPut([{ key: 'favorites', value: favorites }, { key: 'notes', value: notes }]);
    });
  });
}

/** Test helper */
export function __resetUserStoreForTests() {
  initPromise = null;
  state = { ready: false, persistent: true, favorites: [], notes: {}, history: [], preferences: defaultPrefs, artists: [], shows: [], cachedPackIds: [], migratedFromLegacy: false };
}
