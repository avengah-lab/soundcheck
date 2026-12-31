/** Pure audio calculators. All return a Result so the UI can show validation messages. */
export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export const SPEED_OF_SOUND_20C = 343; // m/s, approx. in dry air at 20 °C

const num = (x: unknown): number => (typeof x === 'number' ? x : typeof x === 'string' && x.trim() !== '' ? Number(x) : NaN);

export function speedOfSound(tempC: number): number {
  return 331.3 * Math.sqrt(1 + tempC / 273.15);
}

export const subdivisions = [
  { id: 'half', label: 'Half', beats: 2 },
  { id: 'quarter', label: 'Quarter', beats: 1 },
  { id: 'dotted-eighth', label: 'Dotted eighth', beats: 0.75 },
  { id: 'quarter-triplet', label: 'Quarter triplet', beats: 2 / 3 },
  { id: 'eighth', label: 'Eighth', beats: 0.5 },
  { id: 'eighth-triplet', label: 'Eighth triplet', beats: 1 / 3 },
  { id: 'sixteenth', label: 'Sixteenth', beats: 0.25 }
] as const;

export function tempoDelays(bpmIn: unknown): Result<{ id: string; label: string; ms: number; hz: number }[]> {
  const bpm = num(bpmIn);
  if (!Number.isFinite(bpm)) return { ok: false, error: 'Enter a tempo in BPM.' };
  if (bpm <= 0) return { ok: false, error: 'Tempo must be greater than 0 BPM.' };
  if (bpm > 400) return { ok: false, error: 'Tempo above 400 BPM is outside this tool\'s range.' };
  const quarter = 60000 / bpm;
  return { ok: true, value: subdivisions.map((s) => ({ id: s.id, label: s.label, ms: quarter * s.beats, hz: 1000 / (quarter * s.beats) })) };
}

export function distanceDelayMs(metresIn: unknown, speed = SPEED_OF_SOUND_20C): Result<number> {
  const m = num(metresIn);
  if (!Number.isFinite(m)) return { ok: false, error: 'Enter a distance in metres.' };
  if (m < 0) return { ok: false, error: 'Distance cannot be negative.' };
  if (!(speed > 0)) return { ok: false, error: 'Speed of sound must be positive.' };
  return { ok: true, value: (m / speed) * 1000 };
}

export function wavelengthM(hzIn: unknown, speed = SPEED_OF_SOUND_20C): Result<number> {
  const hz = num(hzIn);
  if (!Number.isFinite(hz)) return { ok: false, error: 'Enter a frequency in Hz.' };
  if (hz <= 0) return { ok: false, error: 'Frequency must be greater than 0 Hz.' };
  return { ok: true, value: speed / hz };
}

/** Amplitude (voltage/pressure) ratio: 10^(dB/20) */
export function amplitudeRatio(dbIn: unknown): Result<number> {
  const db = num(dbIn);
  if (!Number.isFinite(db)) return { ok: false, error: 'Enter a level change in dB.' };
  if (Math.abs(db) > 200) return { ok: false, error: 'Use a value between −200 and +200 dB.' };
  return { ok: true, value: Math.pow(10, db / 20) };
}

/** Power ratio: 10^(dB/10) */
export function powerRatio(dbIn: unknown): Result<number> {
  const db = num(dbIn);
  if (!Number.isFinite(db)) return { ok: false, error: 'Enter a level change in dB.' };
  if (Math.abs(db) > 200) return { ok: false, error: 'Use a value between −200 and +200 dB.' };
  return { ok: true, value: Math.pow(10, db / 10) };
}

export function ratioToDb(ratioIn: unknown, kind: 'amplitude' | 'power' = 'amplitude'): Result<number> {
  const r = num(ratioIn);
  if (!Number.isFinite(r)) return { ok: false, error: 'Enter a ratio.' };
  if (r <= 0) return { ok: false, error: 'Ratio must be greater than 0.' };
  return { ok: true, value: (kind === 'amplitude' ? 20 : 10) * Math.log10(r) };
}
