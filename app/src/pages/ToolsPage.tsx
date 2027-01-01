import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useTabSwipe } from '../lib/useTabSwipe';
import { PageHead } from '../components/ui';
import { amplitudeRatio, distanceDelayMs, powerRatio, SPEED_OF_SOUND_20C, speedOfSound, tempoDelays, wavelengthM } from '../lib/calculators';

const tools = [
  { id: 'delay', label: 'Tempo Delay' },
  { id: 'distance', label: 'Distance Delay' },
  { id: 'gain', label: 'dB Ratios' },
  { id: 'wavelength', label: 'Wavelength' },
  { id: 'reference', label: 'Level Reference' }
];

function NumberField({ id, label, value, onChange, unit, min, step }: { id: string; label: string; value: string; onChange: (v: string) => void; unit?: string; min?: number; step?: string }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}{unit ? ` (${unit})` : ''}</label>
      <input id={id} type="number" inputMode="decimal" value={value} min={min} step={step ?? 'any'} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
const fmtMs = (v: number) => (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1));
const Err = ({ msg }: { msg: string }) => <div className="warning" role="alert">{msg}</div>;

export function ToolsPage() {
  const { tool = 'delay' } = useParams();
  const navigate = useNavigate();
  useTabSwipe(tools.map((t) => t.id), tool, (id) => navigate(`/tools/${id}`, { replace: true }), '.tool-tabs');
  if (!tools.some((t) => t.id === tool)) return <Navigate to="/tools/delay" replace />;
  return (
    <>
      <PageHead title="Audio Tools" desc="Practical calculations for live engineering. Results are approximate references." />
      <div className="chips tool-tabs" role="group" aria-label="Choose a tool">
        {tools.map((t) => <Link key={t.id} to={`/tools/${t.id}`} replace className={`chip ${tool === t.id ? 'active' : ''}`} aria-current={tool === t.id ? 'true' : undefined}>{t.label}</Link>)}
      </div>
      <div className="panel" style={{ maxWidth: 680 }}>
        {tool === 'delay' && <TempoTool />}
        {tool === 'distance' && <DistanceTool />}
        {tool === 'gain' && <GainTool />}
        {tool === 'wavelength' && <WavelengthTool />}
        {tool === 'reference' && <ReferenceTool />}
      </div>
    </>
  );
}

function TempoTool() {
  const [bpm, setBpm] = useState('75');
  const [taps, setTaps] = useState<number[]>([]);
  const r = tempoDelays(bpm);
  const tap = () => {
    const now = performance.now();
    const recent = [...taps.filter((t) => now - t < 2500), now].slice(-6);
    setTaps(recent);
    if (recent.length >= 2) {
      const avg = (recent[recent.length - 1] - recent[0]) / (recent.length - 1);
      setBpm((60000 / avg).toFixed(1));
    }
  };
  return (
    <>
      <p>Quarter note = 60000 ÷ BPM ms. Use for delay times and release timing.</p>
      <NumberField id="bpm" label="Tempo" unit="BPM" value={bpm} onChange={setBpm} min={1} />
      <div className="chips" role="group" aria-label="Reggae and R&B tempos">
        {['65', '70', '75', '80', '85'].map((b) => <button key={b} type="button" className={`chip ${bpm === b ? 'active' : ''}`} aria-pressed={bpm === b} onClick={() => setBpm(b)}>{b}</button>)}
        <button className="chip" type="button" onClick={tap}>Tap tempo</button>
      </div>
      <p className="muted small">Most reggae and R&B here sits at 65–85 BPM. If tap tempo reads 130–170, the band is counting double time: halve it.</p>
      {r.ok ? (
        <div className="metricgrid" aria-live="polite">
          {r.value.map((d) => <div className="metric" key={d.id}><span>{d.label}</span><strong>{fmtMs(d.ms)} ms</strong></div>)}
        </div>
      ) : <Err msg={r.error} />}
    </>
  );
}

function DistanceTool() {
  const [m, setM] = useState('10');
  const [temp, setTemp] = useState('20');
  const t = Number(temp);
  const speed = temp.trim() !== '' && Number.isFinite(t) && t > -40 && t < 60 ? speedOfSound(t) : SPEED_OF_SOUND_20C;
  const r = distanceDelayMs(m, temp.trim() === '20' ? SPEED_OF_SOUND_20C : speed);
  return (
    <>
      <p>Time for sound to travel a distance. Default 343 m/s (≈20 °C). Use as a starting point; align delay speakers by measurement and listening.</p>
      <NumberField id="dist" label="Distance difference" unit="metres" value={m} onChange={setM} min={0} />
      <NumberField id="temp" label="Air temperature (optional)" unit="°C" value={temp} onChange={setTemp} />
      {r.ok ? <div aria-live="polite"><div className="resultbig">{r.value.toFixed(2)} ms</div><p className="mini">Speed used: {(temp.trim() === '20' ? SPEED_OF_SOUND_20C : speed).toFixed(1)} m/s</p></div> : <Err msg={r.error} />}
    </>
  );
}

function GainTool() {
  const [db, setDb] = useState('6');
  const a = amplitudeRatio(db), p = powerRatio(db);
  return (
    <>
      <p>Amplitude (voltage, pressure) ratio = 10^(dB/20). Power ratio = 10^(dB/10) — kept separate because they are different quantities.</p>
      <NumberField id="db" label="Level change" unit="dB" value={db} onChange={setDb} />
      {a.ok && p.ok ? (
        <div className="metricgrid" aria-live="polite">
          <div className="metric"><span>Amplitude ratio</span><strong>{a.value.toFixed(3)}×</strong></div>
          <div className="metric"><span>Power ratio</span><strong>{p.value.toFixed(3)}×</strong></div>
        </div>
      ) : <Err msg={a.ok ? (p as { error: string }).error : a.error} />}
    </>
  );
}

function WavelengthTool() {
  const [hz, setHz] = useState('100');
  const r = wavelengthM(hz);
  return (
    <>
      <p>Wavelength = speed of sound ÷ frequency (343 m/s at ≈20 °C).</p>
      <NumberField id="hz" label="Frequency" unit="Hz" value={hz} onChange={setHz} min={1} />
      {r.ok ? <div aria-live="polite"><div className="resultbig">{r.value >= 1 ? `${r.value.toFixed(3)} m` : `${(r.value * 100).toFixed(1)} cm`}</div><p className="mini">Quarter wavelength: {(r.value / 4).toFixed(3)} m</p></div> : <Err msg={r.error} />}
    </>
  );
}

function ReferenceTool() {
  return (
    <>
      <p>Educational reference — not a meter, and not definitive advice for your system.</p>
      <div className="tablewrap mt">
        <table>
          <thead><tr><th scope="col">Term</th><th scope="col">What it means</th></tr></thead>
          <tbody>
            <tr><td>dBFS</td><td>Digital level relative to full scale. 0 dBFS is the maximum before clipping.</td></tr>
            <tr><td>dBu</td><td>Analogue voltage level relative to 0.775 V. +4 dBu is a common professional nominal level.</td></tr>
            <tr><td>dBu ↔ dBFS</td><td>The relationship depends on each console’s converter alignment. Do not assume a fixed offset between consoles.</td></tr>
            <tr><td>Meter scales</td><td>Console meters differ (dBFS, dBu-referenced, VU-style). 0 on one meter is not 0 on another.</td></tr>
            <tr><td>+6 dB</td><td>≈2× amplitude, ≈4× power.</td></tr>
            <tr><td>RF / wireless</td><td>Frequency planning, power and legal channels are country- and venue-specific. Use the manufacturer’s coordination tools and local regulations.</td></tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
