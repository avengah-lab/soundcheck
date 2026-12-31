import { describe, expect, it } from 'vitest';
import { amplitudeRatio, distanceDelayMs, powerRatio, ratioToDb, speedOfSound, tempoDelays, wavelengthM } from './calculators';

const ms = (bpm: number, id: string) => {
  const r = tempoDelays(bpm);
  if (!r.ok) throw new Error(r.error);
  return r.value.find((d) => d.id === id)!.ms;
};

describe('calculators — spec known values', () => {
  it('120 BPM: quarter 500 ms, eighth 250 ms, dotted eighth 375 ms', () => {
    expect(ms(120, 'quarter')).toBeCloseTo(500, 6);
    expect(ms(120, 'eighth')).toBeCloseTo(250, 6);
    expect(ms(120, 'dotted-eighth')).toBeCloseTo(375, 6);
    expect(ms(120, 'half')).toBeCloseTo(1000, 6);
    expect(ms(120, 'eighth-triplet')).toBeCloseTo(166.667, 2);
  });
  it('10 m distance ≈ 29.15 ms at 343 m/s', () => {
    const r = distanceDelayMs(10);
    expect(r.ok && r.value).toBeCloseTo(29.15, 2);
  });
  it('100 Hz wavelength = 3.43 m', () => {
    const r = wavelengthM(100);
    expect(r.ok && r.value).toBeCloseTo(3.43, 6);
  });
  it('6 dB amplitude ≈ 1.995, power ≈ 3.981', () => {
    const a = amplitudeRatio(6), p = powerRatio(6);
    expect(a.ok && a.value).toBeCloseTo(1.995, 3);
    expect(p.ok && p.value).toBeCloseTo(3.981, 3);
  });
  it('ratio → dB round-trips', () => {
    const r = ratioToDb(2);
    expect(r.ok && r.value).toBeCloseTo(6.0206, 3);
  });
  it('speed of sound ≈ 343 m/s at 20 °C', () => {
    expect(speedOfSound(20)).toBeCloseTo(343.2, 0);
  });
});

describe('calculators — validation', () => {
  it.each([0, -10, NaN, 'abc', '', 401])('tempo rejects %s', (v) => expect(tempoDelays(v).ok).toBe(false));
  it('accepts numeric strings', () => expect(tempoDelays('90').ok).toBe(true));
  it('distance rejects negative and non-numeric, accepts zero', () => {
    expect(distanceDelayMs(-1).ok).toBe(false);
    expect(distanceDelayMs('x').ok).toBe(false);
    expect(distanceDelayMs(0)).toEqual({ ok: true, value: 0 });
  });
  it('wavelength rejects zero/negative', () => {
    expect(wavelengthM(0).ok).toBe(false);
    expect(wavelengthM(-5).ok).toBe(false);
  });
  it('dB accepts negative values, rejects non-numeric', () => {
    const r = amplitudeRatio(-6);
    expect(r.ok && r.value).toBeCloseTo(0.501, 3);
    expect(amplitudeRatio('loud').ok).toBe(false);
    expect(ratioToDb(0).ok).toBe(false);
  });
});

describe('reggae / R&B tempo range (65–85 BPM) used on the dub delay card', () => {
  const ms = (bpm: number, id: string) => {
    const r = tempoDelays(bpm);
    if (!r.ok) throw new Error(r.error);
    return Math.round(r.value.find((d) => d.id === id)!.ms);
  };
  it.each([
    [65, 923, 692, 308],
    [75, 800, 600, 267],
    [85, 706, 529, 235]
  ])('%i BPM → quarter %i, dotted eighth %i, eighth triplet %i ms', (bpm, q, d8, t8) => {
    expect(ms(bpm, 'quarter')).toBe(q);
    expect(ms(bpm, 'dotted-eighth')).toBe(d8);
    expect(ms(bpm, 'eighth-triplet')).toBe(t8);
  });
});
