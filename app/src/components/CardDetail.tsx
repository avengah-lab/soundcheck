import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { cardById, processorLabels, sourceById } from '../data';
import { findGuide, isAuthoritative } from '../data/consoles/guides';
import { consoleLabel, consoleShortLabel, UNKNOWN_CONSOLE_ID } from '../data/consoles/models';
import { taskById } from '../data/consoles/tasks';
import { sourceRefById } from '../data/consoles/sourceRefs';
import { describeBand } from '../lib/eq';
import { recordHistory, setNote, toggleFavorite, useUser } from '../lib/storage/userStore';
import { EqChart, TransferChart } from './EqChart';
import { StatusBadge, useToast } from './ui';

let lastTrigger: HTMLElement | null = null;

export function CardDetailModal() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const hasBackground = !!(location.state as { background?: unknown } | null)?.background;
  const card = cardById.get(id);
  const ref = useRef<HTMLDivElement>(null);

  const close = () => (hasBackground ? navigate(-1) : navigate('/', { replace: true }));

  useEffect(() => {
    if (document.activeElement instanceof HTMLElement && !ref.current?.contains(document.activeElement)) lastTrigger = document.activeElement;
    ref.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
      const t = lastTrigger;
      lastTrigger = null;
      if (t && document.contains(t)) setTimeout(() => t.focus({ preventScroll: true }), 0);
    };
  }, []);
  useEffect(() => {
    if (card) {
      recordHistory(card.id);
      document.title = `${card.title} · SoundCheck`;
    }
    if (ref.current) ref.current.scrollTop = 0;
  }, [card]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    }
    if (e.key === 'Tab' && ref.current) {
      const f = ref.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),textarea,input,select,summary,[tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && close()} onKeyDown={onKeyDown}>
      <div className="modal-card" ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="card-title">
        {card ? <CardBody cardId={card.id} onClose={close} /> : (
          <>
            <div className="modalhead"><h2 id="card-title">Card not found</h2><button className="close" aria-label="Close" onClick={close}>×</button></div>
            <p className="muted mt">This reference may have been renamed in an update. Try searching the library.</p>
          </>
        )}
      </div>
    </div>
  );
}

function CardBody({ cardId, onClose }: { cardId: string; onClose: () => void }) {
  const card = cardById.get(cardId)!;
  const saved = useUser((s) => s.favorites.includes(card.id));
  const note = useUser((s) => s.notes[card.id] ?? '');
  const consoleId = useUser((s) => s.preferences.selectedConsoleId);
  const toast = useToast();
  const location = useLocation();
  const [draft, setDraft] = useState(note);
  useEffect(() => setDraft(note), [note]);

  const task = card.consoleTaskId ? taskById.get(card.consoleTaskId) : undefined;
  const guide = task ? findGuide(consoleId, task.id) : undefined;
  const authoritative = isAuthoritative(guide);
  const sourcesText = card.sourceIds.map((s) => sourceById.get(s)?.name).filter(Boolean).join(' · ');

  return (
    <>
      <div className="modalhead">
        <div>
          <div className="graph-type">{processorLabels[card.processorType]} · {sourcesText}</div>
          <h2 id="card-title" style={{ fontSize: '1.6875rem', marginTop: 5 }}>{card.title}</h2>
          <p className="muted small">{card.shortDescription}</p>
        </div>
        <button className="close" aria-label="Close card" onClick={onClose}>×</button>
      </div>

      <section className="detail-section" aria-labelledby="sec-start">
        <h3 id="sec-start">Starting points</h3>
        <div className="metricgrid">
          {card.summaryParameters.map((p, i) => (
            <div className="metric" key={i}><span>{p.label}</span><strong>{p.value}</strong>{p.context && <span style={{ display: 'block', marginTop: 3 }}>{p.context}</span>}</div>
          ))}
        </div>
        {card.eqExample && (
          <>
            <EqChart example={card.eqExample} size="big" title={card.title} />
            <p className="chart-caption">{card.eqExample.caption}</p>
            {card.eqExample.kind === 'response' && card.eqExample.bands && (
              <details className="disclosure">
                <summary>Bands in this example curve</summary>
                <table className="band-table" aria-label="Bands drawn in the example curve">
                  <tbody>{card.eqExample.bands.map((b, i) => <tr key={i}><td>{describeBand(b)}{b.note ? ` — ${b.note}` : ''}</td></tr>)}</tbody>
                </table>
              </details>
            )}
          </>
        )}
        {card.transfer && (
          <div className="mt">
            <TransferChart ratio={card.transfer.ratio} kneeDb={card.transfer.kneeDb} title={card.title} />
            <p className="chart-caption">Illustrative {card.transfer.ratio}:1 curve. Threshold is signal-dependent — set it by watching gain reduction, not by copying a number.</p>
          </div>
        )}
        <p className="tiny mt">Every setting is a starting point, not a universal preset.</p>
      </section>

      <section className="detail-section" aria-labelledby="sec-listen">
        <h3 id="sec-listen">Listen for</h3>
        <ul>{card.listenFor.map((l, i) => <li key={i}>{l}</li>)}</ul>
      </section>

      <section className="detail-section" aria-labelledby="sec-how">
        <h3 id="sec-how">How to adjust</h3>
        {card.startingSteps.map((s, i) => (
          <div className="step" key={i}><div className="stepnum" aria-hidden="true">{i + 1}</div><div><span className="sr-only">Step {i + 1}: </span>{s}</div></div>
        ))}
      </section>

      <section className="detail-section" aria-labelledby="sec-wrong">
        <h3 id="sec-wrong">If it sounds wrong</h3>
        {card.adjustmentBranches.map((b, i) => (
          <div className="branch" key={i}><strong>{b.if}</strong><span className="muted">{b.then}</span></div>
        ))}
        <div className="warning"><strong>Watch out</strong><br />{card.safetyNotes.join(' ')}</div>
      </section>

      {task && (
        <details className="disclosure" open={consoleId !== UNKNOWN_CONSOLE_ID}>
          <summary>On my {consoleShortLabel(consoleId)}</summary>
          <div>
            {consoleId === UNKNOWN_CONSOLE_ID ? (
              <p className="muted small">Select your console to see a model-specific walkthrough when one is available.</p>
            ) : (
              <>
                <p className="small" style={{ marginBottom: 8 }}><strong>{consoleLabel(consoleId)}</strong> — {task.name}</p>
                <StatusBadge status={guide?.status ?? 'general-guidance'} />
                {authoritative ? (
                  <ol className="small" style={{ paddingLeft: 20 }}>{guide!.steps.map((s, i) => <li key={i} style={{ margin: '6px 0' }}>{s.action}</li>)}</ol>
                ) : (
                  <p className="muted small mt">No checked {consoleShortLabel(consoleId)} walkthrough for this task yet. The console page shows general steps{guide ? ' and an unverified draft' : ''}.</p>
                )}
              </>
            )}
            <Link className="btn secondary mt" to={`/console/${task.id}`}>Open console walkthrough</Link>
          </div>
        </details>
      )}

      <details className="disclosure">
        <summary>Sources & notes</summary>
        <div className="small">
          <p className="muted">Editorial status: <strong>{card.editorialStatus === 'draft' ? 'Draft — original practical advice, not yet peer reviewed' : 'Reviewed'}</strong> · Updated {card.updatedAt}</p>
          {card.applicableGenres.length > 0 && <p className="muted mt">Genres considered: {card.applicableGenres.join(', ')}. Genre notes are optional starting points.</p>}
          {card.sourceRefs.length > 0 && card.sourceRefs.map((r) => { const s = sourceRefById.get(r); return s ? <p key={r} className="cite"><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> — {s.section}{s.page ? `, p. ${s.page}` : ''}</p> : null; })}
          <p className="muted mt">This app is a reference only. It does not connect to or control any mixer.</p>
          <div className="field">
            <label htmlFor="card-note">My notes (stored on this device)</label>
            <textarea id="card-note" rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => draft !== note && (setNote(card.id, draft), toast('Note saved'))} placeholder="e.g. Singer X likes more 3k in wedges" />
          </div>
        </div>
      </details>

      {card.relatedCardIds.length > 0 && (
        <section className="detail-section" aria-labelledby="sec-related">
          <h3 id="sec-related">Related</h3>
          <div className="chips" style={{ margin: '8px 0' }}>
            {card.relatedCardIds.map((r) => cardById.get(r)).filter(Boolean).map((r) => (
              <Link key={r!.id} className="chip" to={`/card/${r!.id}`} replace state={location.state}>{r!.title}</Link>
            ))}
          </div>
        </section>
      )}

      <div className="btn-row">
        <button className="btn secondary" aria-pressed={saved} onClick={() => toast(toggleFavorite(card.id) ? 'Saved to your reference library' : 'Removed from saved cards')}>
          {saved ? '★ Saved — remove' : '☆ Save reference'}
        </button>
        <button className="btn secondary" onClick={onClose}>Close</button>
      </div>
    </>
  );
}
