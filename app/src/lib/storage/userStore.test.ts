import { beforeEach, describe, expect, it } from 'vitest';
import { resetDbForTests } from './db';
import {
  __resetUserStoreForTests, applyImport, exportUserData, getUserState, initUserStore, previewImport, setNote,
  toggleFavorite, upsertArtist, createShow
} from './userStore';
import { readLegacyLocalStorage } from './migrate';

let n = 0;
async function fresh() {
  resetDbForTests(`test-${++n}`);
  __resetUserStoreForTests();
  await initUserStore();
}
async function reload() {
  // Same DB name, new in-memory state: simulates closing and reopening the app.
  resetDbForTests(`test-${n}`);
  __resetUserStoreForTests();
  await initUserStore();
}
const settle = () => new Promise((r) => setTimeout(r, 20));

beforeEach(() => localStorage.clear());

describe('user store (IndexedDB)', () => {
  it('starts with no artist profiles on first run', async () => {
    await fresh();
    const s = getUserState();
    expect(s.persistent).toBe(true);
    expect(s.artists).toEqual([]);
  });
  it('removes example profiles seeded by older versions, keeps real ones', async () => {
    await fresh();
    const base = { notes: '', channels: [], playback: '', monitoring: '', preferences: '', linkedCardIds: [], updatedAt: new Date().toISOString() };
    upsertArtist({ ...base, id: 'sample-art', name: 'A.R.T', sample: true });
    upsertArtist({ ...base, id: 'artist-art', name: 'A.R.T', sample: false });
    await settle();
    await reload();
    expect(getUserState().artists.map((a) => a.id)).toEqual(['artist-art']);
  });
  it('favorites and notes persist across reloads', async () => {
    await fresh();
    expect(toggleFavorite('lead-vocal-comp')).toBe(true);
    setNote('kick-eq', 'Beta 91 inside');
    await settle();
    await reload();
    expect(getUserState().favorites).toEqual(['lead-vocal-comp']);
    expect(getUserState().notes['kick-eq']).toBe('Beta 91 inside');
    expect(toggleFavorite('lead-vocal-comp')).toBe(false);
  });
  it('profile and show edits persist', async () => {
    await fresh();
    const a = { id: 'artist-y', name: 'A.R.T', sample: false, notes: '', channels: [], playback: '', monitoring: '', preferences: '', linkedCardIds: [], updatedAt: new Date().toISOString() };
    upsertArtist(a);
    upsertArtist({ ...a, name: 'A.R.T (edited)' });
    const show = createShow();
    await settle();
    await reload();
    expect(getUserState().artists.find((x) => x.id === a.id)?.name).toBe('A.R.T (edited)');
    expect(getUserState().shows.map((s) => s.id)).toContain(show.id);
  });
  it('migrates prototype localStorage favorites, artists and console on first run', async () => {
    localStorage.setItem('sc_saved', JSON.stringify(['vocal-eq', 'kick', 'bogus']));
    localStorage.setItem('sc_brand', JSON.stringify('Midas'));
    localStorage.setItem('sc_model', JSON.stringify('M32'));
    localStorage.setItem('sc_artists', JSON.stringify([{ name: 'My Band', notes: 'n', channels: ['Kick', 'Vox'], monitors: '2 wedges' }]));
    await fresh();
    const s = getUserState();
    expect(s.favorites).toEqual(['lead-vocal-eq', 'kick-eq']);
    expect(s.preferences.selectedConsoleId).toBe('midas-m32');
    expect(s.artists.some((a) => a.name === 'My Band' && a.channels.length === 2)).toBe(true);
    expect(s.migratedFromLegacy).toBe(true);
    expect(localStorage.getItem('sc_saved')).not.toBeNull(); // old data is never deleted
  });
  it('legacy reader tolerates garbage', () => {
    localStorage.setItem('sc_saved', '{not json');
    expect(readLegacyLocalStorage()?.favorites ?? []).toEqual([]);
  });
});

describe('export / import', () => {
  it('rejects non-JSON and foreign files', async () => {
    await fresh();
    expect(previewImport('nope').ok).toBe(false);
    expect(previewImport(JSON.stringify({ app: 'other' })).ok).toBe(false);
    expect(previewImport(JSON.stringify({ app: 'soundcheck', schemaVersion: 99, exportedAt: 'x' })).ok).toBe(false);
  });
  it('round-trips and merge is non-destructive', async () => {
    await fresh();
    upsertArtist({ id: 'artist-x', name: 'Band X', sample: false, notes: '', channels: [], playback: '', monitoring: '', preferences: '', linkedCardIds: [], updatedAt: new Date().toISOString() });
    toggleFavorite('bass-eq');
    const exported = JSON.stringify(exportUserData());
    expect(JSON.parse(exported).preferences.aiConsent).toBe(false);
    // change local data, then merge the old export back
    upsertArtist({ ...getUserState().artists[0], name: 'Changed locally' });
    toggleFavorite('kick-eq');
    const p = previewImport(exported);
    if (!p.ok) throw new Error(p.error);
    expect(p.conflicts.artists.length).toBe(1);
    await applyImport(p.data, 'merge');
    const s = getUserState();
    expect(s.artists.find((a) => a.id === 'artist-x')?.name).toBe('Changed locally'); // existing kept
    expect(s.artists.some((a) => a.name === 'Band X (imported)')).toBe(true);
    expect(s.favorites.sort()).toEqual(['bass-eq', 'kick-eq']);
  });
  it('replace overwrites everything after explicit choice', async () => {
    await fresh();
    toggleFavorite('kick-eq');
    const p = previewImport(JSON.stringify({ app: 'soundcheck', schemaVersion: 2, exportedAt: 'now', favorites: ['snare-eq', 'gone-card'] }));
    if (!p.ok) throw new Error(p.error);
    expect(p.unknownCards).toBe(1);
    await applyImport(p.data, 'replace');
    expect(getUserState().favorites).toEqual(['snare-eq']);
    expect(getUserState().artists).toEqual([]);
  });
});
