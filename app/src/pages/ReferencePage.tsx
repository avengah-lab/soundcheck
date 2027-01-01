import { useEffect } from 'react';
import { useTabSwipe } from '../lib/useTabSwipe';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { EqChart } from '../components/EqChart';
import { PageHead, useToast } from '../components/ui';
import { sourceById } from '../data/sources';
import { channelAsText, describeConsoleBand, referenceMixById, referenceMixes, type RefChannel, type RefMix } from '../data/referenceMixes';

const fmtRel = (d: number) => (d === 0 ? '0 dB' : `${d > 0 ? '+' : '−'}${Math.abs(+d.toFixed(1))} dB`);

function Fold({ title, items }: { title: string; items: string[] }) {
  return (
    <details className="disclosure">
      <summary>{title}</summary>
      <div><ul className="ref-list">{items.map((d) => <li key={d}>{d}</li>)}</ul></div>
    </details>
  );
}

function ChannelPanel({ mix, c, refFader }: { mix: RefMix; c: RefChannel; refFader: number }) {
  const toast = useToast();
  const bands = c.console ? [...(c.console.hpf ? [{ type: 'hpf' as const, freq: c.console.hpf.freq, slope: c.console.hpf.slope }] : []), ...c.console.bands] : [];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(channelAsText(mix, c));
      toast(`${c.name} settings copied`);
    } catch {
      toast('Copy not available here');
    }
  };
  return (
    <section id={`panel-${c.id}`} role="tabpanel" aria-labelledby={`tab-${c.id}`} className="ref-panel">
      <header className="ref-channel-head">
        <h2>{c.name}</h2>
        {c.fader !== undefined && <span className="ref-fader" title="Fader relative to the snare top">Fader {fmtRel(c.fader - refFader)}</span>}
      </header>

      {c.console ? (
        <>
          <EqChart example={{ kind: 'response', bands, caption: '' }} title={`${c.name} console EQ curve`} bandAxis />
          <p className="ref-eq-tag"><span className="ref-dyn-label">EQ</span></p>
          <table className="ref-table">
            <thead><tr><th scope="col">Band</th><th scope="col">Type</th><th scope="col">Freq</th><th scope="col">Gain</th><th scope="col">Q</th></tr></thead>
            <tbody>
              {c.console.hpf && <tr><th scope="row">HPF</th><td>{c.console.hpf.slope} dB/oct</td><td className="v">{describeConsoleBand({ type: 'hpf', freq: c.console.hpf.freq }).freq}</td><td></td><td></td></tr>}
              {c.console.bands.map((b, i) => {
                const d = describeConsoleBand(b);
                return (
                  <tr key={i}>
                    <th scope="row">{i + 1}</th>
                    <td>{d.type}</td>
                    <td className="v">{d.freq}</td>
                    <td className="v">{d.gain}</td>
                    <td className="v">{d.q || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {c.desk?.map((d, i) => (
            <p key={i} className="ref-dyn"><span className="ref-dyn-label">{d.label}</span>{d.text}{d.typical && <span className="ref-typical"> Typical reggae start, not from the session.</span>}</p>
          ))}
        </>
      ) : (
        c.desk?.length ? c.desk.map((d, i) => (
          <p key={i} className="ref-dyn"><span className="ref-dyn-label">{d.label}</span>{d.text}{d.typical && <span className="ref-typical"> Typical reggae start, not from the session.</span>}</p>
        )) : <p className="ref-dyn">No EQ here.</p>
      )}

      <div className="ref-actions">
        {(!!c.console || !!c.desk?.length) && <button type="button" className="btn secondary" onClick={copy}>Copy settings</button>}
      </div>

      <Fold title="Live Notes" items={c.live} />
      {!mix.deskOnly && <Fold title="In the Studio Session" items={[...c.studio, ...(c.dynamics ?? [])]} />}
      {c.sourceId && <p className="mt small"><Link to={`/source/${c.sourceId}`}>All {sourceById.get(c.sourceId)?.name.toLowerCase()} guides ›</Link></p>}
    </section>
  );
}

export function ReferencePage() {
  const { mixId } = useParams();
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const mix = mixId ? referenceMixById.get(mixId) : undefined;

  // old #channel links → ?ch=channel
  useEffect(() => {
    if (mix && hash && !params.get('ch')) navigate({ search: `?ch=${encodeURIComponent(hash.slice(1))}`, hash: '' }, { replace: true });
  }, [mix, hash, params, navigate]);

  const channelIds = mix?.channels.map((c) => c.id) ?? [];
  const activeId = mix ? (mix.channels.find((c) => c.id === params.get('ch')) ?? mix.channels[0]).id : '';
  useTabSwipe(channelIds, activeId, (id) => { setParams({ ch: id }, { replace: true }); window.scrollTo({ top: 0 }); }, '.ref-tabs');

  if (!mixId) {
    return (
      <div className="ref-scope">
        <PageHead title="Reference Mixes" desc="Settings from real sessions, converted for a live desk." />
        <div className="list mt">
          {referenceMixes.map((m) => (
            <Link key={m.id} to={`/reference/${m.id}`} className="item"><span className="grow"><strong>{m.title}</strong><span className="muted small" style={{ display: 'block' }}>{m.summary}</span></span><span className="right">›</span></Link>
          ))}
        </div>
      </div>
    );
  }
  if (!mix) return <div className="empty">Unknown reference mix. <Link to="/reference">All reference mixes</Link></div>;
  const refFader = mix.channels.find((c) => c.id === 'snare-top')?.fader ?? 0;
  const active = mix.channels.find((c) => c.id === params.get('ch')) ?? mix.channels[0];

  return (
    <div className="ref-scope">
      <Link className="source-back" to="/reference">‹ Reference mixes</Link>
      <PageHead title={mix.title} />
      <div className="chips source-tabs ref-tabs" role="tablist" aria-label="Channel">
        {mix.channels.map((c) => (
          <button
            key={c.id}
            id={`tab-${c.id}`}
            type="button"
            role="tab"
            aria-selected={c.id === active.id}
            aria-controls={`panel-${c.id}`}
            className={`chip ${c.id === active.id ? 'active' : ''}`}
            onClick={() => { setParams({ ch: c.id }, { replace: true }); window.scrollTo({ top: 0 }); }}
          >{c.name}</button>
        ))}
      </div>
      <ChannelPanel key={active.id} mix={mix} c={active} refFader={refFader} />
      {!mix.deskOnly && (
      <details className="disclosure ref-about">
        <summary>About This Session</summary>
        <div>
          <ul className="ref-list">{mix.session.map((s) => <li key={s}>{s}</li>)}</ul>
          <p className="muted small">Desk values are SoundCheck's translation for a console with an HPF, four bands, ±15 dB and Q 0.3–10. {mix.channels.some((c) => c.fader !== undefined) ? 'Fader levels are relative to the snare top. ' : ''}Set final values by ear.</p>
        </div>
      </details>
      )}
    </div>
  );
}
