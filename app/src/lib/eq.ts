import type { EqBand } from '../data/schema';

/**
 * Magnitude response of ideal analog-prototype filters (RBJ "Audio EQ Cookbook" analog forms).
 * Used to draw example curves so the chart matches the printed band settings exactly.
 * Real consoles implement filters differently (digital, proprietary Q definitions), so curves are illustrative.
 */
type C = { re: number; im: number };
const c = (re: number, im = 0): C => ({ re, im });
const add = (a: C, b: C): C => c(a.re + b.re, a.im + b.im);
const mul = (a: C, b: C): C => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const abs = (a: C) => Math.hypot(a.re, a.im);
/** evaluate polynomial coefficients [a2, a1, a0] at s */
const poly2 = (s: C, a2: number, a1: number, a0: number) => add(add(mul(c(a2), mul(s, s)), mul(c(a1), s)), c(a0));

function secondOrder(w: number, kind: 'hp' | 'lp', q: number): number {
  const s = c(0, w);
  const den = poly2(s, 1, 1 / q, 1);
  const num = kind === 'hp' ? mul(s, s) : c(1);
  return abs(num) / abs(den);
}
function firstOrder(w: number, kind: 'hp' | 'lp'): number {
  return kind === 'hp' ? w / Math.hypot(1, w) : 1 / Math.hypot(1, w);
}

/** Butterworth section Qs per order */
const BUTTERWORTH: Record<number, number[]> = { 2: [Math.SQRT1_2], 3: [1], 4: [0.5412, 1.3066] };

export function bandGainDb(band: EqBand, f: number): number {
  const w = f / band.freq;
  switch (band.type) {
    case 'hpf':
    case 'lpf': {
      const kind = band.type === 'hpf' ? 'hp' : 'lp';
      const order = (band.slope ?? 12) / 6;
      let mag = 1;
      if (order % 2 === 1) mag *= firstOrder(w, kind);
      for (const q of BUTTERWORTH[order] ?? []) mag *= secondOrder(w, kind, q);
      if (order === 1) mag = firstOrder(w, kind);
      return 20 * Math.log10(Math.max(mag, 1e-9));
    }
    case 'peak': {
      const A = Math.pow(10, (band.gain ?? 0) / 40);
      const q = band.q ?? 1;
      const s = c(0, w);
      return 20 * Math.log10(abs(poly2(s, 1, A / q, 1)) / abs(poly2(s, 1, 1 / (A * q), 1)));
    }
    case 'lowShelf':
    case 'highShelf': {
      const A = Math.pow(10, (band.gain ?? 0) / 40);
      const q = band.q ?? Math.SQRT1_2;
      const s = c(0, w);
      const k = Math.sqrt(A) / q;
      const h = band.type === 'lowShelf'
        ? abs(poly2(s, 1, k, A)) / abs(poly2(s, A, k, 1)) * A
        : abs(poly2(s, A, k, 1)) / abs(poly2(s, 1, k, A)) * A;
      return 20 * Math.log10(h);
    }
  }
}

export function responseDb(bands: EqBand[], f: number): number {
  return bands.reduce((sum, b) => sum + bandGainDb(b, f), 0);
}

/** Log-spaced frequency points from 20 Hz to 20 kHz */
export function logFrequencies(n = 160): number[] {
  return Array.from({ length: n }, (_, i) => 20 * Math.pow(1000, i / (n - 1)));
}

export function formatHz(f: number): string {
  if (f >= 1000) {
    const k = f / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1).replace(/\.0$/, '')} kHz`;
  }
  return `${Math.round(f)} Hz`;
}

export function describeBand(b: EqBand): string {
  switch (b.type) {
    case 'hpf':
      return `High-pass ${formatHz(b.freq)}, ${b.slope} dB/oct`;
    case 'lpf':
      return `Low-pass ${formatHz(b.freq)}, ${b.slope} dB/oct`;
    case 'peak':
      return `Bell ${fmtGain(b.gain)} at ${formatHz(b.freq)}, Q ${b.q ?? 1}`;
    case 'lowShelf':
      return `Low shelf ${fmtGain(b.gain)} below ${formatHz(b.freq)}`;
    case 'highShelf':
      return `High shelf ${fmtGain(b.gain)} above ${formatHz(b.freq)}`;
  }
}
const fmtGain = (g = 0) => `${g > 0 ? '+' : g < 0 ? '−' : ''}${Math.abs(g)} dB`;

/** Static compressor curve (dB in → dB out) with soft knee, for illustration. */
export function compressorOut(inDb: number, thresholdDb: number, ratio: number, kneeDb = 0): number {
  const over = inDb - thresholdDb;
  if (kneeDb > 0 && Math.abs(over) <= kneeDb / 2) {
    return inDb + ((1 / ratio - 1) * Math.pow(over + kneeDb / 2, 2)) / (2 * kneeDb);
  }
  return over <= 0 ? inDb : thresholdDb + over / ratio;
}
