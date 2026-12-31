import { cardById } from '../../data';
import type { ArtistProfile } from '../../data/schema';

/** Prototype card ids → stable production ids. */
export const LEGACY_CARD_IDS: Record<string, string> = {
  'vocal-eq': 'lead-vocal-eq', 'vocal-comp': 'lead-vocal-comp', gain: 'gain-headroom', kick: 'kick-eq', bass: 'bass-eq',
  iem: 'iem-mix', feedback: 'wedge-ringout', snare: 'snare-eq', keys: 'keys-eq', guitar: 'guitar-eq', acoustic: 'acoustic-eq',
  bgv: 'bgv-eq', deess: 'lead-vocal-deess', delay: 'vocal-delay-tempo', reverb: 'vocal-reverb', gate: 'kick-gate',
  tracks: 'tracks-routing', virtual: 'virtual-soundcheck', routing: 'patch-signal-flow', prepost: 'prepost-sends',
  choir: 'choir-coverage', pa: 'pa-tonal-balance', sidechain: 'tracks-ducking', mono: 'stereo-mono',
  'bgv-comp': 'bgv-comp', 'bass-comp': 'bass-comp', 'kick-comp': 'kick-comp', 'snare-comp': 'snare-comp',
  'reverb-plate': 'vocal-plate', 'delay-slap': 'vocal-slapback'
};

/** Prototype "brand|model" → console id */
const LEGACY_CONSOLES: Record<string, string> = {
  'PreSonus|StudioLive 32R': 'presonus-sl32r', 'PreSonus|StudioLive 16R': 'presonus-sl16r', 'PreSonus|StudioLive Series III': 'presonus-sl3-console',
  'Midas|M32': 'midas-m32', 'Midas|M32R': 'midas-m32r', 'Midas|HD96': 'midas-hd96', 'Behringer|X32': 'behringer-x32', 'Behringer|WING': 'behringer-wing',
  'Behringer|WING Compact': 'behringer-wing-compact', 'Yamaha|CL5': 'yamaha-cl5', 'Yamaha|CL3': 'yamaha-cl3', 'Yamaha|QL5': 'yamaha-ql5',
  'Yamaha|DM7': 'yamaha-dm7', 'Yamaha|DM3': 'yamaha-dm3', 'Yamaha|RIVAGE PM': 'yamaha-rivage', 'Allen & Heath|dLive': 'ah-dlive',
  'Allen & Heath|Avantis': 'ah-avantis', 'Allen & Heath|SQ': 'ah-sq', 'Allen & Heath|QU': 'ah-qu', 'Allen & Heath|CQ': 'ah-cq',
  'DiGiCo|SD5': 'digico-sd5', 'DiGiCo|SD7': 'digico-sd7', 'DiGiCo|SD9': 'digico-sd9', 'DiGiCo|SD12': 'digico-sd12', 'DiGiCo|Quantum 338': 'digico-q338',
  'Soundcraft|Si Impact': 'soundcraft-si-impact', 'Soundcraft|Vi Series': 'soundcraft-vi'
};

export type LegacyData = { favorites: string[]; artists: ArtistProfile[]; consoleId?: string };

const readLs = (storage: Storage, k: string): unknown => {
  try {
    const raw = storage.getItem('sc_' + k);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
};

/** Reads prototype localStorage data (if present). Never throws; never deletes the old keys. */
export function readLegacyLocalStorage(storage: Storage | undefined = globalThis.localStorage): LegacyData | null {
  if (!storage) return null;
  const saved = readLs(storage, 'saved');
  const artists = readLs(storage, 'artists');
  const brand = readLs(storage, 'brand');
  const model = readLs(storage, 'model');
  if (saved === undefined && artists === undefined && model === undefined) return null;
  const favorites = Array.isArray(saved)
    ? [...new Set(saved.filter((x): x is string => typeof x === 'string').map((id) => LEGACY_CARD_IDS[id] ?? id).filter((id) => cardById.has(id)))]
    : [];
  const now = new Date().toISOString();
  const migratedArtists: ArtistProfile[] = Array.isArray(artists)
    ? artists
        .filter((a): a is { name: string; notes?: string; channels?: unknown[]; monitors?: string } => !!a && typeof a === 'object' && typeof (a as { name?: unknown }).name === 'string')
        .map((a, i) => ({
          id: `legacy-${i}-${a.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          name: a.name,
          sample: false,
          notes: typeof a.notes === 'string' ? a.notes : '',
          channels: (Array.isArray(a.channels) ? a.channels : []).filter((c): c is string => typeof c === 'string').map((name) => ({ name, source: '', notes: '' })),
          playback: '',
          monitoring: typeof a.monitors === 'string' ? a.monitors : '',
          preferences: '',
          linkedCardIds: [],
          updatedAt: now
        }))
    : [];
  const consoleId = typeof brand === 'string' && typeof model === 'string' ? LEGACY_CONSOLES[`${brand}|${model}`] : undefined;
  return { favorites, artists: migratedArtists, consoleId };
}
