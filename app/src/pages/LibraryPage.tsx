import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTabSwipe } from '../lib/useTabSwipe';
import { cards, cardById, processorLabels } from '../data';
import type { ProcessorType } from '../data/schema';
import { CardGrid } from '../components/CardTile';
import { PageHead } from '../components/ui';
import { buildIndex, search } from '../lib/search';
import { useUser } from '../lib/storage/userStore';

const filterTypes = Object.keys(processorLabels) as ProcessorType[];

export function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const type = (params.get('type') ?? 'all') as ProcessorType | 'all';
  const notes = useUser((s) => s.notes);
  const index = useMemo(() => buildIndex(notes), [notes]);
  const hits = useMemo(() => (q.trim() ? search(q, index) : []), [q, index]);

  const cardList = q.trim() ? hits.filter((h) => h.doc.kind === 'card').map((h) => cardById.get(h.doc.id)!) : cards;
  const filtered = cardList.filter((c) => type === 'all' || c.processorType === type);
  const other = hits.filter((h) => h.doc.kind !== 'card').slice(0, 6);
  const update = (next: { q?: string; type?: string }) => {
    const p: Record<string, string> = {};
    const nq = next.q ?? q, nt = next.type ?? type;
    if (nq) p.q = nq;
    if (nt && nt !== 'all') p.type = nt;
    setParams(p, { replace: true });
  };
  const usedTypes = filterTypes.filter((t) => cards.some((c) => c.processorType === t));
  useTabSwipe(['all', ...usedTypes], type, (t) => update({ type: t }), '.library-filters');

  return (
    <>
      <PageHead title="Cheat Sheets" desc="Original, practical reference cards. Settings are starting points, not prescriptions." />
      <div className="search" role="search">
        <span className="icon" aria-hidden="true">⌕</span>
        <input type="search" value={q} onChange={(e) => update({ q: e.target.value })} placeholder="Search sources, processing, symptoms, console tasks" aria-label="Search cards" autoComplete="off" enterKeyHint="search" />
      </div>
      <div className="chips library-filters" role="group" aria-label="Filter by processing type">
        {(['all', ...usedTypes] as const).map((t) => (
          <button key={t} type="button" className={`chip ${type === t ? 'active' : ''}`} aria-pressed={type === t} onClick={() => update({ type: t })}>{t === 'all' ? 'All' : processorLabels[t]}</button>
        ))}
      </div>
      {other.length > 0 && (
        <section aria-label="Other matches" className="list" style={{ marginBottom: 14 }}>
          {other.map((h) => {
            const to = h.doc.kind === 'symptom' ? `/troubleshoot/${h.doc.id}` : h.doc.kind === 'task' ? `/console/${h.doc.id}` : `/glossary#${h.doc.id}`;
            return (
              <Link key={h.doc.kind + h.doc.id} to={to} className="item">
                <div className="grow"><strong>{h.doc.title}</strong><div className="mini">{h.doc.subtitle}</div></div>
                <span className="right">Open ›</span>
              </Link>
            );
          })}
        </section>
      )}
      <div className="section-head" aria-live="polite"><h2>{filtered.length} {filtered.length === 1 ? 'reference' : 'references'}</h2></div>
      {q.trim() && !filtered.length && !other.length ? (
        <div className="empty">No local match for “{q}”. Try a source (“kick”), a processor (“compressor”) or a symptom (“feedback”). <Link to="/troubleshoot">Browse troubleshooting</Link></div>
      ) : (
        <CardGrid cards={filtered} />
      )}
    </>
  );
}
