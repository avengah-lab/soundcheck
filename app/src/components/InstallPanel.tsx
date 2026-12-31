import { useState, useSyncExternalStore } from 'react';
import { canPromptInstall, detectPlatform, isIosNonSafari, promptInstall, subscribeInstall, type Platform } from '../lib/install';

/** Step-by-step "add to home screen" help, with a one-tap Install button where the browser supports it. */
export function InstallPanel({ onClose, compact = false }: { onClose?: () => void; compact?: boolean }) {
  const [os, setOs] = useState<Platform>(() => detectPlatform());
  const canPrompt = useSyncExternalStore(subscribeInstall, canPromptInstall, () => false);
  const [result, setResult] = useState<string>('');
  const install = async () => {
    const r = await promptInstall();
    setResult(r === 'accepted' ? 'Installing — look for the SoundCheck icon on your home screen.' : r === 'dismissed' ? 'No problem. You can install it any time from More → Install on your phone.' : '');
  };

  return (
    <section className={`install-panel ${compact ? 'compact' : ''}`} aria-labelledby="install-title">
      {onClose && <button type="button" className="install-close" aria-label="Hide install steps" onClick={onClose}>×</button>}
      <div className="install-head">
        <img src={`${import.meta.env.BASE_URL}icons/icon-192.png`} alt="" width={44} height={44} />
        <div>
          <h2 id="install-title">Add SoundCheck to your home screen</h2>
          <p className="muted small">It opens full screen like an app and works with no signal at the gig.</p>
        </div>
      </div>
      <div className="chips install-tabs" role="tablist" aria-label="Phone type">
        {(['iphone', 'android'] as const).map((p) => (
          <button key={p} type="button" role="tab" aria-selected={os === p} className={`chip ${os === p ? 'active' : ''}`} onClick={() => setOs(p)}>{p === 'iphone' ? 'iPhone' : 'Android'}</button>
        ))}
      </div>
      {os === 'iphone' ? (
        <ol className="install-steps">
          {isIosNonSafari() && <li><b>Open this page in Safari.</b> Other iPhone browsers may not offer Add to Home Screen.</li>}
          <li>Tap the <b>Share</b> button <span className="key" aria-hidden="true">⬆︎</span>. On newer iPhones, tap <span className="key" aria-hidden="true">•••</span> first, then <b>Share</b>.</li>
          <li>Scroll down and tap <b>Add to Home Screen</b>.</li>
          <li>Tap <b>Add</b>. The SoundCheck icon appears on your home screen.</li>
        </ol>
      ) : (
        <ol className="install-steps">
          {canPrompt && <li><button type="button" className="btn" onClick={install}>Install now</button> or follow these steps:</li>}
          <li>Tap the <b>⋮</b> menu at the top right of Chrome.</li>
          <li>Tap <b>Install app</b> (or <b>Add to Home screen</b>).</li>
          <li>Tap <b>Install</b>. The SoundCheck icon appears on your home screen.</li>
        </ol>
      )}
      {result && <p className="small" role="status">{result}</p>}
      <p className="muted small">Open it once with signal so everything downloads. After that it works without signal too.</p>
      {onClose && <button type="button" className="btn secondary" onClick={onClose}>Got it</button>}
    </section>
  );
}
