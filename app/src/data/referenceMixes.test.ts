import { describe, expect, it } from 'vitest';
import { channelAsText, referenceChannelsForSource, referenceMixes } from './referenceMixes';
import { sourceById } from './sources';

describe('reference mixes', () => {
  it('console settings fit a typical live desk', () => {
    for (const m of referenceMixes) {
      for (const c of m.channels) {
        if (c.sourceId) expect(sourceById.has(c.sourceId), `${c.id} source`).toBe(true);
        if (!c.console) continue;
        expect(c.console.bands.length, `${c.id} bands`).toBeLessThanOrEqual(4);
        if (c.console.hpf) expect(c.console.hpf.freq).toBeGreaterThanOrEqual(20);
        for (const b of c.console.bands) {
          expect(b.freq).toBeGreaterThanOrEqual(20);
          expect(b.freq).toBeLessThanOrEqual(20000);
          expect(Math.abs(b.gain ?? 0), `${c.id} gain`).toBeLessThanOrEqual(15);
          if (b.q !== undefined) { expect(b.q).toBeGreaterThanOrEqual(0.3); expect(b.q).toBeLessThanOrEqual(10); }
        }
      }
    }
  });
  it('unique channel ids and live notes on every channel', () => {
    for (const m of referenceMixes) {
      const ids = m.channels.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
      m.channels.forEach((c) => { expect(c.live.length).toBeGreaterThan(0); expect(c.studio.length).toBeGreaterThan(0); });
    }
  });
  it('copy text lists HPF and bands', () => {
    const m = referenceMixes[0];
    const kick = m.channels.find((c) => c.id === 'kick')!;
    const t = channelAsText(m, kick);
    expect(t).toContain('HPF 30 Hz, 24 dB/oct');
    expect(t).toContain('Band 4: Bell 3.2 kHz +3 dB Q 1.2');
    expect(t).toContain('Comp: Ratio 4:1');
    expect(t).toContain('Gate: Range 10–20 dB');
  });
  it('every drum channel has desk compression', () => {
    for (const c of referenceMixes[0].channels) expect(c.desk?.some((d) => d.label === 'Comp'), c.id).toBe(true);
  });
  it('has cross-stick desk settings and no mid tom', () => {
    const m = referenceMixes[0];
    expect(m.channels.find((c) => c.id === 'cross-stick')?.console?.hpf?.freq).toBe(200);
    expect(m.channels.some((c) => c.id === 'tom-mid')).toBe(false);
  });
  it('links drum sources to their reference channels', () => {
    expect(referenceChannelsForSource('snare').map((r) => r.channel.id)).toEqual(['snare-top', 'snare-bottom', 'cross-stick']);
    expect(referenceChannelsForSource('lead-vocal').map((r) => r.channel.id)).toEqual(['ana']);
    expect(referenceChannelsForSource('choir')).toEqual([]);
  });
});
