import { useEffect, useId, useRef, useState } from 'react';
import type { EqExample } from '../data/schema';
import { describeBand, formatHz, logFrequencies, responseDb } from '../lib/eq';

function useWidth(fallback: number) {
  const ref = useRef<SVGSVGElement>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => e.contentRect.width > 0 && setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}
const FREQ_GRID = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
const FREQ_LABELS: [number, string][] = [[20, '20'], [100, '100'], [1000, '1k'], [10000, '10k'], [20000, '20k']];

/**
 * Accessible SVG EQ chart. Log frequency axis 20 Hz–20 kHz, dB axis with a 0 dB line.
 * kind "response": curve computed from exact bands (chart and printed bands always agree).
 * kind "regions": shaded illustrative regions, explicitly not a filter response.
 */
export function EqChart({ example, size = 'small', title }: { example: EqExample; size?: 'small' | 'big'; title: string }) {
  const id = useId();
  const [ref, W] = useWidth(320);
  const H = size === 'big' ? 170 : 114;
  const left = 30, right = 10, top = 10, bottom = H - 20;
  const range = 15; // ±dB
  const x = (f: number) => left + (Math.log(f / 20) / Math.log(1000)) * (W - left - right);
  const y = (db: number) => top + ((range - Math.max(-range, Math.min(range, db))) / (2 * range)) * (bottom - top);
  const dbTicks = [-12, -6, 0, 6, 12];

  let body: React.ReactNode = null;
  let desc = '';
  if (example.kind === 'response' && example.bands?.length) {
    const pts = logFrequencies(140).map((f) => `${x(f).toFixed(1)},${y(responseDb(example.bands!, f)).toFixed(1)}`);
    body = (
      <>
        <polyline className="curve" points={pts.join(' ')} />
        {example.bands.filter((b) => b.type !== 'hpf' && b.type !== 'lpf').map((b, i) => (
          <circle key={i} className="marker" cx={x(b.freq)} cy={y(responseDb(example.bands!, b.freq))} r={2.8} />
        ))}
      </>
    );
    desc = `Illustrative computed response of: ${example.bands.map(describeBand).join('; ')}.`;
  } else if (example.kind === 'regions' && example.regions?.length) {
    body = example.regions.map((r, i) => (
      <g key={i}>
        <rect className="region" x={x(r.fromHz)} y={top + 2} width={Math.max(2, x(r.toHz) - x(r.fromHz))} height={bottom - top - 4} rx={3} />
        <text x={(x(r.fromHz) + x(r.toHz)) / 2} y={top + 14} textAnchor="middle">{r.label}</text>
      </g>
    ));
    desc = `Illustrative frequency regions (not a filter response): ${example.regions.map((r) => `${r.label} ${formatHz(r.fromHz)}–${formatHz(r.toHz)}`).join('; ')}.`;
  }

  return (
    <svg ref={ref} className={`chart ${size}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${id}-t ${id}-d`}>
      <title id={`${id}-t`}>{title} — illustrative EQ chart</title>
      <desc id={`${id}-d`}>{desc} {example.caption}</desc>
      {FREQ_GRID.map((f) => <line key={f} className="grid" x1={x(f)} x2={x(f)} y1={top} y2={bottom} />)}
      {dbTicks.map((d) => <line key={d} className={d === 0 ? 'zero' : 'grid'} x1={left} x2={W - right} y1={y(d)} y2={y(d)} />)}
      {[-12, 0, 12].map((d) => <text key={d} x={left - 4} y={y(d) + 3} textAnchor="end">{d > 0 ? `+${d}` : d === 0 ? '0dB' : `−${-d}`}</text>)}
      {FREQ_LABELS.map(([f, l]) => <text key={f} x={x(f)} y={H - 6} textAnchor={f === 20 ? 'start' : f === 20000 ? 'end' : 'middle'}>{l}</text>)}
      <text x={W - right} y={bottom - 4} textAnchor="end" fontSize="8">Hz</text>
      {body}
    </svg>
  );
}

export function TransferChart({ ratio, kneeDb = 0, title }: { ratio: number; kneeDb?: number; title: string }) {
  const id = useId();
  const S = 150, pad = 26;
  const min = -60, max = 0, threshold = -24; // threshold is a placeholder for the drawing only
  const p = (db: number) => pad + ((db - min) / (max - min)) * (S - pad - 8);
  const yy = (db: number) => S - pad - ((db - min) / (max - min)) * (S - pad - 8) + 0;
  const out = (i: number) => {
    const over = i - threshold;
    if (kneeDb > 0 && Math.abs(over) <= kneeDb / 2) return i + ((1 / ratio - 1) * Math.pow(over + kneeDb / 2, 2)) / (2 * kneeDb);
    return over <= 0 ? i : threshold + over / ratio;
  };
  const pts = Array.from({ length: 61 }, (_, k) => min + k).map((i) => `${p(i).toFixed(1)},${yy(out(i)).toFixed(1)}`);
  return (
    <svg className="chart" style={{ maxWidth: 210, height: 'auto', aspectRatio: '1 / 1' }} viewBox={`0 0 ${S} ${S}`} role="img" aria-labelledby={`${id}-t ${id}-d`}>
      <title id={`${id}-t`}>{title} — illustrative compressor transfer curve</title>
      <desc id={`${id}-d`}>{`Input level in dB (horizontal) against output level in dB (vertical) for a ${ratio}:1 ratio${kneeDb ? ` with a ${kneeDb} dB soft knee` : ''}. Above the threshold, every ${ratio} dB of extra input gives 1 dB of extra output. The threshold position is a placeholder; real thresholds depend on signal level.`}</desc>
      {[-60, -40, -20, 0].map((d) => <line key={`v${d}`} className="grid" x1={p(d)} x2={p(d)} y1={yy(min)} y2={yy(max)} />)}
      {[-60, -40, -20, 0].map((d) => <line key={`h${d}`} className="grid" x1={p(min)} x2={p(max)} y1={yy(d)} y2={yy(d)} />)}
      {[-60, -40, -20, 0].map((d) => <text key={`lx${d}`} x={p(d)} y={yy(min) + 9} textAnchor="middle" style={{ fontSize: 7 }}>{d}</text>)}
      {[-40, -20, 0].map((d) => <text key={`ly${d}`} x={p(min) - 3} y={yy(d) + 2.5} textAnchor="end" style={{ fontSize: 7 }}>{d}</text>)}
      <line className="zero" strokeDasharray="3 3" x1={p(min)} y1={yy(min)} x2={p(max)} y2={yy(max)} />
      <polyline className="curve" points={pts.join(' ')} />
      <circle className="marker" cx={p(threshold)} cy={yy(threshold)} r={2.2} />
      <text x={p(threshold) + 4} y={yy(threshold) + 11} style={{ fontSize: 7 }}>threshold</text>
      <text x={(p(min) + p(max)) / 2} y={S - 3} textAnchor="middle" style={{ fontSize: 7.5 }}>Input (dB)</text>
      <text x={7} y={(yy(min) + yy(max)) / 2} textAnchor="middle" style={{ fontSize: 7.5 }} transform={`rotate(-90 7 ${(yy(min) + yy(max)) / 2})`}>Output (dB)</text>
    </svg>
  );
}
