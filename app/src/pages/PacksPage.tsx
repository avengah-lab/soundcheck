import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { consoleGuides, consolePacks } from '../data';
import { consoleLabel } from '../data/consoles/models';
import { sourceRefById } from '../data/consoles/sourceRefs';
import { PageHead, StatusBadge } from '../components/ui';
import { togglePackPinned, useUser } from '../lib/storage/userStore';

/** Approximate size of the pack's guide + citation data (it ships inside the app bundle). */
function packBytes(guideIds: string[]) {
  const guides = consoleGuides.filter((g) => guideIds.includes(g.id));
  const refs = [...new Set(guides.flatMap((g) => g.sourceRefs))].map((r) => sourceRefById.get(r));
  return new Blob([JSON.stringify({ guides, refs })]).size;
}

function useOfflineReady() {
  const [state, setState] = useState<'checking' | 'ready' | 'not-installed' | 'unsupported'>('checking');
  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('caches' in window)) return setState('unsupported');
    caches.keys().then(async (keys) => {
      const precache = keys.find((k) => k.includes('precache'));
      if (!precache) return setState('not-installed');
      const n = (await (await caches.open(precache)).keys()).length;
      setState(n > 0 ? 'ready' : 'not-installed');
    }).catch(() => setState('unsupported'));
  }, []);
  return state;
}

export function PacksPage() {
  const pinned = useUser((s) => s.cachedPackIds);
  const offline = useOfflineReady();
  return (
    <>
      <PageHead title="Offline console packs" desc="Model-specific guides and their citations. Preload before you arrive on site." />
      <div className={offline === 'ready' ? 'note-ok' : 'warning'} role="status">
        {offline === 'ready' && 'Offline ready: the app, all reference cards and every console pack below are stored on this device. They will load without a connection.'}
        {offline === 'checking' && 'Checking offline storage…'}
        {offline === 'not-installed' && 'Not yet stored for offline use. Open the app once over HTTPS (or localhost) with a connection and wait for the “Ready to work offline” message.'}
        {offline === 'unsupported' && 'This browser cannot store the app offline (service workers unavailable — e.g. plain HTTP on a LAN address). Use HTTPS to install.'}
      </div>
      <p className="mini mt">Packs are versioned with the app: an app update replaces packs atomically and never deletes your saved data. “Pin” marks packs you rely on, so you can see them first and include them in backups.</p>
      <div className="list mt">
        {[...consolePacks].sort((a, b) => Number(pinned.includes(b.id)) - Number(pinned.includes(a.id))).map((p) => {
          const guides = consoleGuides.filter((g) => p.guideIds.includes(g.id));
          const verified = guides.filter((g) => g.status === 'docs-verified' || g.status === 'hardware-tested').length;
          return (
            <div key={p.id} className="panel">
              <div className="headrow">
                <div>
                  <h2>{p.title}</h2>
                  <p className="mini">{p.consoleModelIds.map(consoleLabel).join(', ')} · v{p.version} · sources checked {p.sourceDate} · {(packBytes(p.guideIds) / 1024).toFixed(1)} KB</p>
                </div>
                <button className="btn secondary" aria-pressed={pinned.includes(p.id)} onClick={() => togglePackPinned(p.id)}>{pinned.includes(p.id) ? '★ Pinned' : '☆ Pin'}</button>
              </div>
              <p className="small mt">{verified} of {guides.length} guides checked against manufacturer documentation.</p>
              <div className="list mt">
                {guides.map((g) => (
                  <Link key={g.id} to={`/console/${g.taskId}`} className="item">
                    <span className="grow">{g.taskId.replace(/-/g, ' ')}</span>
                    <StatusBadge status={g.status} />
                  </Link>
                ))}
              </div>
              <p className="mini mt">Offline: {offline === 'ready' ? 'Stored on this device' : 'Not stored yet'}</p>
            </div>
          );
        })}
      </div>
      <p className="mini mt">Consoles without a pack still get honest general guidance on the Console page.</p>
    </>
  );
}
