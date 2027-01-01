import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CONTENT_VERSION } from '../data/schema';
import { cards } from '../data';
import { PageHead, useToast } from '../components/ui';
import { applyImport, exportUserData, previewImport, setPreferences, useUser, type ImportPreview } from '../lib/storage/userStore';
import { downloadText } from '../lib/csv';

export function SettingsPage() {
  const prefs = useUser((s) => s.preferences);
  const persistent = useUser((s) => s.persistent);
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) return setPreview({ ok: false, error: 'File is larger than 5 MB.' });
    setPreview(previewImport(await f.text()));
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <>
      <PageHead title="Settings & Data" desc="Display, backups and the optional online coach." />
      <div className="cols mt">
        <div className="panel">
          <h2>Display</h2>
          <div className="field">
            <span className="label" id="theme-l">Theme</span>
            <div className="view-switch" role="group" aria-labelledby="theme-l">
              <button type="button" aria-pressed={prefs.theme === 'dark'} onClick={() => setPreferences({ theme: 'dark' })}>Dark</button>
              <button type="button" aria-pressed={prefs.theme === 'daylight'} onClick={() => setPreferences({ theme: 'daylight' })}>Daylight</button>
            </div>
          </div>
          <label className="step" style={{ cursor: 'pointer', alignItems: 'center' }}>
            <input type="checkbox" checked={prefs.largeText} onChange={(e) => setPreferences({ largeText: e.target.checked })} />
            <div><strong>Large Text</strong><div className="mini">Bigger text and values for low light and arm’s length.</div></div>
          </label>

          <details className="disclosure mt" id="ai">
            <summary>Online Console Coach (Optional)</summary>
          <p>Off by default. When on, the Console page can send <strong>only your question, the selected console model and task</strong> to a coach server you run (never artist or show details). The server may call a paid AI provider if you configure one — that is your choice and cost. It does not work offline; offline answers are always available.</p>
          <label className="step" style={{ cursor: 'pointer', alignItems: 'center' }}>
            <input type="checkbox" checked={prefs.aiConsent} onChange={(e) => setPreferences({ aiConsent: e.target.checked })} />
            <div><strong>Allow Online Coach Requests</strong><div className="mini">Requires the coach server (see README). Without it you will see a “not running” message.</div></div>
          </label>
          </details>
        </div>

        <div className="panel">
          <h2>Backup & Restore</h2>
          <p>Favourites, notes, recent cards, preferences, artist profiles and show plans are stored only on this device{persistent ? '' : ' (currently NOT persisting — storage unavailable)'}. Export a backup before clearing browser data or changing phones.</p>
          <div className="btn-row">
            <button className="btn" onClick={() => { downloadText(`soundcheck-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(exportUserData(), null, 2), 'application/json'); toast('Backup exported'); }}>Export backup (JSON)</button>
            <button className="btn secondary" onClick={() => fileRef.current?.click()}>Import…</button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => onFile(e.target.files?.[0])} aria-label="Choose backup file" />
          </div>
          {preview && !preview.ok && <div className="warning" role="alert">{preview.error}</div>}
          {preview?.ok && (
            <div className="banner mt" role="region" aria-label="Import preview" style={{ display: 'block' }}>
              <p><strong>Ready to import:</strong> {preview.counts.favorites} favourites, {preview.counts.notes} notes, {preview.counts.artists} artist profiles, {preview.counts.shows} shows.</p>
              {(preview.conflicts.artists.length > 0 || preview.conflicts.shows.length > 0) && (
                <p className="mini mt">Already on this device: {[...preview.conflicts.artists, ...preview.conflicts.shows].join(', ')}. “Merge” keeps your existing copies and adds imported ones alongside.</p>
              )}
              {preview.unknownCards > 0 && <p className="mini mt">{preview.unknownCards} saved card(s) no longer exist and will be skipped.</p>}
              <div className="btn-row">
                <button className="btn" onClick={async () => { await applyImport(preview.data, 'merge'); setPreview(null); toast('Imported (merged)'); }}>Merge</button>
                <button className="btn danger" onClick={async () => { if (confirm('Replace ALL data on this device with the imported file? Current favourites, notes, profiles and shows will be overwritten.')) { await applyImport(preview.data, 'replace'); setPreview(null); toast('Data replaced from backup'); } }}>Replace all</button>
                <button className="btn secondary" onClick={() => setPreview(null)}>Cancel</button>
              </div>
            </div>
          )}

          <h2 className="mt">About This Build</h2>
          <p>Content version {CONTENT_VERSION} · {cards.length} reference cards · <Link to="/coverage">Coverage & verification status</Link></p>
          <p>SoundCheck is a personal reference. It does not connect to, automate or control any mixer. Every setting is a starting point. Console steps are shown as exact only when checked against manufacturer documentation.</p>
        </div>
      </div>
    </>
  );
}
