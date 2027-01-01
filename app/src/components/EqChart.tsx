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
const shortHz = (f: number) => (f >= 1000 ? `${+(f / 1000).toFixed(1)}k` : `${Math.round(f)}`);

/** band frequencies as axis labels, staggered onto a second row when they would overlap */
function bandAxisLabels(freqs: number[], x: (f: number) => number) {
  const sorted = [...new Set(freqs)].sort((a, b) => a - b);
  const lastEnd = [-Infinity, -Infinity];
  return sorted.map((f) => {
    const text = shortHz(f);
    const w = text.length * 5.6 + 6;
    const cx = x(f);
    const row = cx - w / 2 >= lastEnd[0] ? 0 : cx - w / 2 >= lastEnd[1] ? 1 : 0;
    lastEnd[row] = cx + w / 2;
    return { f, text, cx, row };
  });
}

/** centre each range label over its range, moving it down a row when it would overlap a neighbour */
function regionLabelRows(regions: { fromHz: number; toHz: number; label: string }[], x: (f: number) => number, W: number) {
  const placed = regions.map((r) => {
    const w = r.label.length * 5.4 + 8;
    return { w, cx: Math.min(W - 2 - w / 2, Math.max(2 + w / 2, (x(r.fromHz) + x(r.toHz)) / 2)), row: 0 };
  });
  const ends: number[] = [];
  [...placed].sort((a, b) => a.cx - b.cx).forEach((p) => {
    let row = ends.findIndex((e) => p.cx - p.w / 2 >= e);
    if (row < 0) row = ends.length;
    ends[row] = p.cx + p.w / 2;
    p.row = row;
  });
  return placed;
}

export function EqChart({ example, size = 'small', title, bandAxis = true }: { example: EqExample; size?: 'small' | 'big'; title: string; bandAxis?: boolean }) {
  const id = useId();
  const [ref, W] = useWidth(320);
  const axisFreqs = example.kind === 'response'
    ? (example.bands ?? []).map((b) => b.freq)
    : (example.regions ?? []).flatMap((r) => [r.fromHz, r.toHz]);
  const showBandAxis = bandAxis && axisFreqs.length > 0;
  const baseH = size === 'big' ? 170 : 114;
  const left = 30, right = 10;
  const xFor = (f: number) => left + (Math.log(f / 20) / Math.log(1000)) * (W - left - right);
  // range labels sit in their own rows above the plot so neighbours never overlap
  const regionLabels = example.kind === 'regions' ? regionLabelRows(example.regions ?? [], xFor, W) : [];
  const labelRows = regionLabels.length ? Math.max(...regionLabels.map((l) => l.row)) + 1 : 0;
  const top = 10 + labelRows * 12;
  const bottom = baseH - 20 + labelRows * 12;
  const axis = showBandAxis ? bandAxisLabels(axisFreqs, xFor) : [];
  const rows = axis.some((a) => a.row === 1) ? 2 : 1;
  const H = showBandAxis ? bottom + 14 + rows * 12 : baseH + labelRows * 12;
  const tall = showBandAxis || labelRows > 0;
  const range = 15; // ±dB
  const x = xFor;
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
        <text className="region-label" x={regionLabels[i].cx} y={10 + regionLabels[i].row * 12} textAnchor="middle">{r.label}</text>
      </g>
    ));
    desc = `Illustrative frequency regions (not a filter response): ${example.regions.map((r) => `${r.label} ${formatHz(r.fromHz)}–${formatHz(r.toHz)}`).join('; ')}.`;
  }

  return (
    <svg ref={ref} className={`chart ${size}`} style={tall ? { height: H } : undefined} viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${id}-t ${id}-d`}>
      <title id={`${id}-t`}>{title} — illustrative EQ chart</title>
      <desc id={`${id}-d`}>{desc} {example.caption}</desc>
      {FREQ_GRID.map((f) => <line key={f} className="grid" x1={x(f)} x2={x(f)} y1={top} y2={bottom} />)}
      {dbTicks.map((d) => <line key={d} className={d === 0 ? 'zero' : 'grid'} x1={left} x2={W - right} y1={y(d)} y2={y(d)} />)}
      {[-12, 0, 12].map((d) => <text key={d} x={left - 4} y={y(d) + 3} textAnchor="end">{d > 0 ? `+${d}` : d === 0 ? '0dB' : `−${-d}`}</text>)}
      {showBandAxis
        ? axis.map((a) => (
            <g key={a.f} className="band-tick">
              <line x1={a.cx} x2={a.cx} y1={bottom} y2={bottom + 5 + a.row * 12} />
              <text x={Math.min(W - 2 - a.text.length * 2.8, Math.max(2 + a.text.length * 2.8, a.cx))} y={bottom + 15 + a.row * 12} textAnchor="middle">{a.text}</text>
            </g>
          ))
        : FREQ_LABELS.map(([f, l]) => <text key={f} x={x(f)} y={H - 6} textAnchor={f === 20 ? 'start' : f === 20000 ? 'end' : 'middle'}>{l}</text>)}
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
