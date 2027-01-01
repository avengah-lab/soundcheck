import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cardById, symptoms } from '../data';
import { symptomById } from '../data/symptoms';
import { CardLink, PageHead } from '../components/ui';
import { buildIndex, search } from '../lib/search';

const index = buildIndex();
const layerLabel = { source: 'Source', channel: 'Channel', bus: 'Bus / mix', output: 'Output', room: 'Room / system' } as const;

export function TroubleshootPage() {
  const { symptomId } = useParams();
  const [q, setQ] = useState('');
  const symptom = symptomId ? symptomById.get(symptomId) : undefined;

  const list = useMemo(() => {
    if (!q.trim()) return [...symptoms].sort((a, b) => Number(b.emergency) - Number(a.emergency));
    const hits = search(q, index, { kinds: ['symptom', 'card'] });
    const ids = new Set<string>();
    for (const h of hits) {
      if (h.doc.kind === 'symptom') ids.add(h.doc.id);
      else cardById.get(h.doc.id)?.symptomIds.forEach((s) => ids.add(s));
    }
    return [...ids].map((id) => symptomById.get(id)!).filter(Boolean);
  }, [q]);

  if (symptom) {
    return (
      <>
        <Link className="source-back" to="/troubleshoot">‹ All symptoms</Link>
        <PageHead title={symptom.name} desc={`Usually lives in: ${symptom.layer.map((l) => layerLabel[l]).join(' · ')}`} />
        {symptom.emergency && <div className="warning emergency" role="alert"><span className="emergency-badge">Do this first</span><br />{symptom.quickChecks[0]}</div>}
        <div className="cols mt">
          <div className="panel">
            <h2>Quick Checks</h2>
            <p>In priority order. Change one thing at a time.</p>
            {symptom.quickChecks.map((c, i) => <div className="step" key={i}><div className="stepnum" aria-hidden="true">{i + 1}</div><div>{c}</div></div>)}
            <h3 className="mt">Likely Causes</h3>
            <ul className="small">{symptom.likelyCauses.map((c, i) => <li key={i} style={{ margin: '4px 0' }}>{c}</li>)}</ul>
          </div>
          <div className="panel">
            <h2>Reversible Fixes</h2>
            {symptom.fixes.map((f, i) => (
              <div className="step" key={i}>
                <div className="stepnum" aria-hidden="true">{i + 1}</div>
                <div><strong>{f.change}</strong><div className="mini" style={{ marginTop: 4 }}>Verify: {f.verify}</div></div>
              </div>
            ))}
            <h3 className="mt">Next</h3>
            <p className="small" style={{ marginTop: 4 }}>{symptom.next}</p>
            {symptom.avoid.length > 0 && <div className="warning"><strong>Avoid</strong><ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>{symptom.avoid.map((a, i) => <li key={i}>{a}</li>)}</ul></div>}
            {symptom.cardIds.length > 0 && (
              <>
                <h3 className="mt">Reference Cards</h3>
                <div className="list mt">
                  {symptom.cardIds.map((id) => cardById.get(id)).filter(Boolean).map((c) => (
                    <CardLink key={c!.id} id={c!.id} className="item"><span className="grow">{c!.title}</span><span className="right">View ›</span></CardLink>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHead title="Troubleshooting" desc="Listen, isolate the cause, then make one controlled, reversible change." />
      <div className="panel mt">
        <h2>Describe the Symptom</h2>
        <div className="field">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. no sound, vocals buried, feedback" aria-label="Describe symptom" />
        </div>
        {list.length ? (
          <div className="list" aria-live="polite">
            {list.map((s) => (
              <Link key={s.id} to={`/troubleshoot/${s.id}`} className={`item ${s.emergency ? 'emergency' : ''}`}>
                <div className="grow">{s.emergency && <span className="emergency-badge">Urgent · </span>}<strong>{s.name}</strong><div className="mini">{s.layer.map((l) => layerLabel[l]).join(' · ')}</div></div>
                <span className="right" aria-hidden="true">›</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty">No local match. Try other words, search the <Link to={`/library?q=${encodeURIComponent(q)}`}>reference library</Link>, or check the console manual.</div>
        )}
      </div>
      <div className="warning">Start with signal flow, source and gain structure. Protect hearing and change one variable at a time.</div>
    </>
  );
}
