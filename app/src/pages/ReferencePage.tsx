import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { EqChart } from '../components/EqChart';
import { PageHead, useToast } from '../components/ui';
import { sourceById } from '../data/sources';
import { channelAsText, describeConsoleBand, referenceMixById, referenceMixes, type RefChannel, type RefMix } from '../data/referenceMixes';

const fmtRel = (d: number) => (d === 0 ? '0 dB' : `${d > 0 ? '+' : '−'}${Math.abs(+d.toFixed(1))} dB`);

function ChannelBlock({ mix, c, refFader }: { mix: RefMix; c: RefChannel; refFader: number }) {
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
    <section id={c.id} className="ref-channel" aria-labelledby={`${c.id}-h`}>
      <header className="ref-channel-head">
        <span className="source-icon" aria-hidden="true">{c.tape}</span>
        <h2 id={`${c.id}-h`}>{c.name}</h2>
        {c.fader !== undefined && <span className="ref-fader" title="Fader relative to the snare top">Fader {fmtRel(c.fader - refFader)}</span>}
      </header>

      {c.console ? (
        <>
          <h3 className="ref-sub">On the desk</h3>
          <table className="ref-table">
            <thead><tr><th scope="col">Band</th><th scope="col">Type</th><th scope="col">Freq</th><th scope="col">Gain</th><th scope="col">Q</th></tr></thead>
            <tbody>
              {c.console.hpf && <tr><th scope="row">HPF</th><td>{c.console.hpf.slope} dB/oct</td><td className="v">{describeConsoleBand({ type: 'hpf', freq: c.console.hpf.freq }).freq}</td><td></td><td></td></tr>}
              {c.console.bands.map((b, i) => {
                const d = describeConsoleBand(b);
                return (
                  <tr key={i}>
                    <th scope="row">{i + 1}</th>
                    <td>{d.type}{b.note && <span className="ref-note">{b.note}</span>}</td>
                    <td className="v">{d.freq}</td>
                    <td className="v">{d.gain}</td>
                    <td className="v">{d.q || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <EqChart example={{ kind: 'response', bands, caption: '' }} title={`${c.name} console EQ curve`} />
        </>
      ) : (
        <p className="muted small">No EQ in the session.</p>
      )}

      {c.dynamics && (
        <>
          <h3 className="ref-sub">Dynamics</h3>
          <ul className="ref-list">{c.dynamics.map((d) => <li key={d}>{d}</li>)}</ul>
        </>
      )}
      <h3 className="ref-sub">Live notes</h3>
      <ul className="ref-list">{c.live.map((d) => <li key={d}>{d}</li>)}</ul>

      <details className="disclosure">
        <summary>In the studio session</summary>
        <div><ul className="ref-list">{c.studio.map((d) => <li key={d}>{d}</li>)}</ul></div>
      </details>

      <div className="ref-actions">
        {c.console && <button type="button" className="btn secondary" onClick={copy}>Copy settings</button>}
        {c.sourceId && <Link className="btn secondary" to={`/source/${c.sourceId}`}>All {sourceById.get(c.sourceId)?.name.toLowerCase()} guides</Link>}
      </div>
    </section>
  );
}

export function ReferencePage() {
  const { mixId } = useParams();
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
  }, [hash, mixId]);
  if (!mixId) {
    return (
      <>
        <PageHead title="Reference mixes" desc="Settings from real sessions, converted for a live desk." />
        <div className="list mt">
          {referenceMixes.map((m) => (
            <Link key={m.id} to={`/reference/${m.id}`} className="item"><span className="grow"><strong>{m.title}</strong><span className="muted small" style={{ display: 'block' }}>{m.summary}</span></span><span className="right">›</span></Link>
          ))}
        </div>
      </>
    );
  }
  const mix = referenceMixById.get(mixId);
  if (!mix) return <div className="empty">Unknown reference mix. <Link to="/reference">All reference mixes</Link></div>;
  const refFader = mix.channels.find((c) => c.id === 'snare-top')?.fader ?? 0;
  const balance = mix.channels.filter((c) => c.fader !== undefined).sort((a, b) => b.fader! - a.fader!);

  return (
    <>
      <Link className="source-back" to="/reference">‹ Reference mixes</Link>
      <PageHead title={mix.title} desc={mix.summary} />
      <nav className="chips source-tabs ref-jump" aria-label="Jump to channel">
        {mix.channels.map((c) => <a key={c.id} className="chip" href={`#${c.id}`}>{c.name}</a>)}
      </nav>

      <section className="detail-section">
        <h3>How it compares</h3>
        <p className="muted small">Typical live reggae starting points against this session.</p>
        <div className="ref-compare">
          {mix.compare.map((r) => (
            <div key={r.channel} className="ref-compare-row">
              <strong>{r.channel}</strong>
              <p className="small"><span className="muted">Typical: </span>{r.typical}</p>
              <p className="small"><span className="muted">This mix: </span>{r.here}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="detail-section">
        <h3>Fader balance</h3>
        <p className="muted small">{mix.balanceNote}</p>
        <table className="ref-table ref-balance">
          <tbody>{balance.map((c) => <tr key={c.id}><th scope="row"><a href={`#${c.id}`}>{c.name}</a></th><td className="v">{fmtRel(c.fader! - refFader)}</td></tr>)}</tbody>
        </table>
      </section>

      <section className="detail-section">
        <h3>The session</h3>
        <ul>{mix.session.map((s) => <li key={s}>{s}</li>)}</ul>
        <p className="muted small">Desk values are SoundCheck's translation for a console with an HPF, four bands, ±15 dB and Q 0.3–10. They are starting points; set the final values by ear.</p>
      </section>

      {mix.channels.map((c) => <ChannelBlock key={c.id} mix={mix} c={c} refFader={refFader} />)}
    </>
  );
}
