import { useState } from 'react';
import { Link } from 'react-router-dom';
import { answerOffline, type CoachAnswer } from '../lib/assistant/local';
import { askOnline } from '../lib/assistant/online';
import { useUser } from '../lib/storage/userStore';
import { CardLink } from './ui';
import { Sources } from '../pages/ConsolePage';

export function CoachPanel({ consoleId, taskId }: { consoleId: string; taskId?: string }) {
  const [q, setQ] = useState('');
  const [answer, setAnswer] = useState<CoachAnswer | null>(null);
  const [onlineMsg, setOnlineMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const consent = useUser((s) => s.preferences.aiConsent);

  const askLocal = () => {
    setOnlineMsg(null);
    setAnswer(answerOffline(q, consoleId));
  };
  const askRemote = async () => {
    setBusy(true);
    const local = answerOffline(q, consoleId);
    const r = await askOnline({ question: q, consoleModelId: consoleId, taskId });
    setBusy(false);
    if (r.ok) {
      setOnlineMsg(null);
      setAnswer(r.answer);
    } else {
      setOnlineMsg(r.message);
      setAnswer(local);
    }
  };

  return (
    <section className="panel mt" aria-labelledby="coach-h">
      <h2 id="coach-h">Ask the Console Coach</h2>
      <p>Offline, rule-based lookup over this app’s reference. It only shows exact button paths from verified guides.</p>
      <form onSubmit={(e) => { e.preventDefault(); if (q.trim().length >= 2) askLocal(); }}>
        <div className="field">
          <label htmlFor="coach-q">Question</label>
          <input id="coach-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. how do I set the compressor? / vocals harsh" maxLength={500} />
        </div>
        <div className="btn-row" style={{ marginTop: 0 }}>
          <button className="btn" type="submit" disabled={q.trim().length < 2}>Answer offline</button>
          {consent ? (
            <button className="btn secondary" type="button" disabled={busy || q.trim().length < 2} onClick={askRemote}>{busy ? 'Asking…' : 'Ask online coach'}</button>
          ) : (
            <Link className="btn secondary" to="/settings#ai">Online coach: off</Link>
          )}
        </div>
      </form>
      {onlineMsg && <div className="warning" role="status">{onlineMsg}</div>}
      {answer && (
        <div className="mt" aria-live="polite">
          <div className="graph-type">{answer.source === 'offline' ? 'Offline answer' : answer.source === 'mock' ? 'Mock coach (test adapter)' : 'Online coach'} · {answer.verified ? 'cites a checked manual' : 'general guidance'}</div>
          <h3 style={{ marginTop: 4 }}>{answer.title}</h3>
          {answer.doThis.length > 0 && (<><p className="row-title mt">Do this</p><ol className="small" style={{ paddingLeft: 20 }}>{answer.doThis.map((s, i) => <li key={i} style={{ margin: '5px 0' }}>{s}</li>)}</ol></>)}
          {answer.listenFor.length > 0 && (<><p className="row-title mt">Listen or look for</p><ul className="small">{answer.listenFor.map((s, i) => <li key={i}>{s}</li>)}</ul></>)}
          <p className="row-title mt">Next</p><p className="small">{answer.next}</p>
          {answer.unknowns.map((u, i) => <p key={i} className="mini mt">⚠ {u}</p>)}
          <Sources ids={answer.citations} />
          {answer.links.length > 0 && (
            <div className="chips">
              {answer.links.map((l) => l.kind === 'card'
                ? <CardLink key={l.id} id={l.id} className="chip">{l.label}</CardLink>
                : <Link key={l.kind + l.id} className="chip" to={l.kind === 'task' ? `/console/${l.id}` : `/troubleshoot/${l.id}`}>{l.label}</Link>)}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
