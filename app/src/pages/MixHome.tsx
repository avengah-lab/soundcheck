import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { cards, cardById, cardsForSource, processingTabs, sources } from '../data';
import { sourceGroups } from '../data/sources';
import { CardGrid } from '../components/CardTile';
import { CardLink, PageHead } from '../components/ui';
import { useUser } from '../lib/storage/userStore';
import { InstallPanel } from '../components/InstallPanel';
import { installSeen, isStandalone, markInstallSeen } from '../lib/install';

const quick = [
  { to: '/console', icon: '▣', title: 'Console Assistant', desc: 'Find controls on unfamiliar desks' },
  { to: '/troubleshoot', icon: '⌕', title: 'Troubleshooting', desc: 'Diagnose what you’re hearing' },
  { to: '/festival', icon: '◴', title: 'Festival Mode', desc: 'Prepare a fast, stable soundcheck' },
  { to: '/tools', icon: '≋', title: 'Audio Tools', desc: 'Tempo delay, distance, dB' }
];

export function MixHome() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const view = params.get('view') === 'processing' ? 'processing' : 'sources';
  const tabId = processingTabs.some((t) => t.id === params.get('tab')) ? params.get('tab')! : 'eq';
  const [q, setQ] = useState('');
  const [showInstall, setShowInstall] = useState(() => !isStandalone() && !installSeen());
  const history = useUser((s) => s.history);
  const recent = history.map((h) => cardById.get(h.cardId)).filter(Boolean).slice(0, 6);

  const setView = (v: string) => setParams(v === 'processing' ? { view: 'processing', tab: tabId } : {}, { replace: true });
  const tab = processingTabs.find((t) => t.id === tabId)!;
  const tabCards = cards.filter((c) => tab.types.includes(c.processorType));

  return (
    <>
      <PageHead title="Mix reference" desc="Find a source or processing setting.">
        <Link className="btn secondary desktop-only" to="/artists">My artists</Link>
      </PageHead>
      {showInstall && <InstallPanel compact onClose={() => { markInstallSeen(); setShowInstall(false); }} />}
      <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); navigate(`/library?q=${encodeURIComponent(q)}`); }}>
        <span className="icon" aria-hidden="true">⌕</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the sound library" placeholder="Search e.g. muddy vocal, kick, feedback" enterKeyHint="search" />
        <kbd>Enter</kbd>
      </form>
      {recent.length > 0 && (
        <div className="recent-row" aria-label="Recently viewed">
          {recent.map((c) => <CardLink key={c!.id} id={c!.id} className="chip">↺ {c!.title}</CardLink>)}
        </div>
      )}
      <Link className="ref-shortcut" to="/reference/mrd-drums">
        <span className="source-icon" aria-hidden="true">MRD</span>
        <span className="grow"><strong>MRD reggae drum settings</strong><span className="muted small" style={{ display: 'block' }}>Desk EQ for every drum channel</span></span>
        <span className="right" aria-hidden="true">›</span>
      </Link>
      <div className="view-switch mt" role="group" aria-label="Browse reference">
        <button type="button" aria-pressed={view === 'sources'} onClick={() => setView('sources')}>By source</button>
        <button type="button" aria-pressed={view === 'processing'} onClick={() => setView('processing')}>By processing</button>
      </div>

      {view === 'sources' ? (
        <>
          <div className="section-head"><h2>Choose a source</h2><Link className="textbtn" to="/library">All {cards.length} cards</Link></div>
          {sourceGroups.map((g) => (
            <section key={g.id} aria-label={g.label}>
              <div className="nav-label source-group-label" style={{ marginLeft: 0 }}>{g.label.toUpperCase()}</div>
              <div className="source-grid">
                {sources.filter((s) => s.group === g.id).map((s) => {
                  const n = cardsForSource(s.id).length;
                  return (
                    <Link key={s.id} className="source-tile" to={`/source/${s.id}`}>
                      <span className={`source-icon ${s.kind}`} aria-hidden="true">{s.icon}</span>
                      <div><strong>{s.name}</strong><span className="muted source-count">{n} {n === 1 ? 'reference' : 'references'}</span></div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </>
      ) : (
        <>
          <div className="section-head"><h2>Processing</h2><Link className="textbtn" to="/library">All {cards.length} cards</Link></div>
          <div className="mix-tabs" role="tablist" aria-label="Mix reference type">
            {processingTabs.map((t) => (
              <button key={t.id} role="tab" id={`tab-${t.id}`} aria-controls="proc-panel" aria-selected={t.id === tabId} className="mix-tab" onClick={() => setParams({ view: 'processing', tab: t.id }, { replace: true })}>{t.label}</button>
            ))}
          </div>
          <div id="proc-panel" role="tabpanel" aria-labelledby={`tab-${tabId}`}>
            <CardGrid cards={tabCards} />
          </div>
        </>
      )}

      <div className="section-head"><h2>Other tools</h2></div>
      <div className="channel-grid">
        {quick.map((m) => (
          <Link key={m.to} className="module" to={m.to}><span className="micon" aria-hidden="true">{m.icon}</span><h3>{m.title}</h3><span className="desc">{m.desc}</span></Link>
        ))}
      </div>
    </>
  );
}
