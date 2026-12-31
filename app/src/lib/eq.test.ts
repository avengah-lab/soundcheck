import { describe, expect, it } from 'vitest';
import { bandGainDb, compressorOut, describeBand, responseDb } from './eq';
import { cards } from '../data';

describe('EQ response math', () => {
  it('peak band reaches its gain at centre frequency', () => {
    expect(bandGainDb({ type: 'peak', freq: 1000, gain: -4, q: 1.4 }, 1000)).toBeCloseTo(-4, 6);
    expect(bandGainDb({ type: 'peak', freq: 3000, gain: 2, q: 1 }, 3000)).toBeCloseTo(2, 6);
  });
  it('peak band is ~0 dB far away', () => {
    expect(Math.abs(bandGainDb({ type: 'peak', freq: 1000, gain: 6, q: 2 }, 20))).toBeLessThan(0.05);
  });
  it('12 dB/oct Butterworth HPF is −3 dB at cutoff and ~−12 dB one octave below', () => {
    expect(bandGainDb({ type: 'hpf', freq: 100, slope: 12 }, 100)).toBeCloseTo(-3.01, 1);
    expect(bandGainDb({ type: 'hpf', freq: 100, slope: 12 }, 50)).toBeCloseTo(-12.3, 0);
    expect(Math.abs(bandGainDb({ type: 'hpf', freq: 100, slope: 12 }, 2000))).toBeLessThan(0.01);
  });
  it.each([6, 18, 24] as const)('%i dB/oct HPF is −3 dB at cutoff', (slope) => {
    expect(bandGainDb({ type: 'hpf', freq: 100, slope }, 100)).toBeCloseTo(-3.01, 1);
  });
  it('LPF mirrors HPF', () => {
    expect(bandGainDb({ type: 'lpf', freq: 10000, slope: 12 }, 10000)).toBeCloseTo(-3.01, 1);
  });
  it('shelves reach full gain at the extremes and 0 dB at the other end', () => {
    expect(bandGainDb({ type: 'highShelf', freq: 10000, gain: 2 }, 20000 * 4)).toBeCloseTo(2, 1);
    expect(bandGainDb({ type: 'highShelf', freq: 10000, gain: 2 }, 100)).toBeCloseTo(0, 2);
    expect(bandGainDb({ type: 'lowShelf', freq: 100, gain: -3 }, 5)).toBeCloseTo(-3, 1);
    expect(bandGainDb({ type: 'lowShelf', freq: 100, gain: -3 }, 10000)).toBeCloseTo(0, 2);
  });
  it('printed band description matches stored values', () => {
    expect(describeBand({ type: 'peak', freq: 3200, gain: 2, q: 1.2 })).toBe('Bell +2 dB at 3.2 kHz, Q 1.2');
    expect(describeBand({ type: 'hpf', freq: 100, slope: 12 })).toBe('High-pass 100 Hz, 12 dB/oct');
  });
  it('every seeded response chart is finite and within ±15 dB across the band', () => {
    for (const c of cards) {
      const bands = c.eqExample?.kind === 'response' ? c.eqExample.bands! : null;
      if (!bands) continue;
      for (const f of [20, 63, 250, 1000, 4000, 16000]) {
        const db = responseDb(bands, f);
        expect(Number.isFinite(db), `${c.id} @${f}`).toBe(true);
        if (f >= 250) expect(Math.abs(db), `${c.id} @${f}`).toBeLessThan(15);
      }
    }
  });
});

describe('compressor transfer curve', () => {
  it('passes below threshold and divides above it', () => {
    expect(compressorOut(-40, -20, 3)).toBe(-40);
    expect(compressorOut(-8, -20, 3)).toBeCloseTo(-16, 6);
  });
  it('soft knee is continuous at knee edges', () => {
    expect(compressorOut(-23, -20, 4, 6)).toBeCloseTo(-23, 6);
    expect(compressorOut(-17, -20, 4, 6)).toBeCloseTo(-20 + 3 / 4, 6);
  });
});
