import { useRegisterSW } from 'virtual:pwa-register/react';

/** Service-worker lifecycle UI: "ready offline" once precached, and an explicit, user-triggered update. */
export function PwaStatus() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      // Check for updates hourly while open; updates never apply mid-use without a tap.
      if (reg) setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
    }
  });
  if (!offlineReady && !needRefresh) return null;
  return (
    <div className="toast" role="status" style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', bottom: 'calc(var(--nav-h) + 16px + env(safe-area-inset-bottom))' }}>
      <span>{needRefresh ? 'An update is ready. Your saved data is kept.' : 'Saved to your phone: SoundCheck now works even without signal.'}</span>
      {needRefresh && <button className="btn" onClick={() => updateServiceWorker(true)}>Update now</button>}
      <button className="btn secondary" onClick={() => { setOfflineReady(false); setNeedRefresh(false); }}>{needRefresh ? 'Later' : 'OK'}</button>
    </div>
  );
}
