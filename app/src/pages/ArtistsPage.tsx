import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { cardById, cards } from '../data';
import type { ArtistProfile } from '../data/schema';
import { CardLink, PageHead, useToast } from '../components/ui';
import { deleteArtist, duplicateArtist, uid, upsertArtist, useUser } from '../lib/storage/userStore';
import { downloadText, safeFilename, toCsv } from '../lib/csv';

export function artistCsv(a: ArtistProfile): string {
  return toCsv([['Channel', 'Name', 'Source', 'Notes'], ...a.channels.map((c, i) => [i + 1, c.name, c.source, c.notes])]);
}

export function ArtistsPage() {
  const { artistId } = useParams();
  const navigate = useNavigate();
  const artists = useUser((s) => s.artists);
  const active = artists.find((a) => a.id === artistId) ?? artists[0];

  const create = () => {
    const a = upsertArtist({ id: uid('artist'), name: 'New artist', sample: false, notes: '', channels: [], playback: '', monitoring: '', preferences: '', linkedCardIds: [], updatedAt: '' });
    navigate(`/artists/${a.id}`);
  };

  return (
    <>
      <PageHead title="Artist Profiles" desc="Channel lists, playback, monitoring needs and preferences." />
      <div className="cols mt">
        <div className="panel">
          <div className="headrow"><h2>My Artists</h2><button className="btn secondary" onClick={create}>New profile</button></div>
          <div className="list mt">
            {artists.map((a) => (
              <Link key={a.id} to={`/artists/${a.id}`} replace className={`item ${a.id === active?.id ? 'selected' : ''}`} aria-current={a.id === active?.id ? 'true' : undefined}>
                <div className="avatar" aria-hidden="true">{a.name.slice(0, 2).toUpperCase()}</div>
                <div className="grow"><strong>{a.name}</strong><div className="mini">{a.channels.length} inputs{a.sample ? ' · example profile' : ''}</div></div>
                <span className="right">›</span>
              </Link>
            ))}
            {!artists.length && <div className="empty">No profiles. Create one.</div>}
          </div>
        </div>
        {active && <ArtistEditor key={active.id + active.updatedAt} artist={active} />}
      </div>
    </>
  );
}

function ArtistEditor({ artist }: { artist: ArtistProfile }) {
  const [draft, setDraft] = useState<ArtistProfile>(artist);
  const [dirty, setDirty] = useState(false);
  const [linkPick, setLinkPick] = useState('');
  const toast = useToast();
  const navigate = useNavigate();
  useEffect(() => setDraft(artist), [artist]);
  const set = (patch: Partial<ArtistProfile>) => { setDraft((d) => ({ ...d, ...patch })); setDirty(true); };
  const setCh = (i: number, patch: Partial<ArtistProfile['channels'][number]>) => set({ channels: draft.channels.map((c, j) => (j === i ? { ...c, ...patch } : c)) });

  const save = () => {
    if (!draft.name.trim()) return toast('Artist name is required');
    upsertArtist({ ...draft, name: draft.name.trim(), channels: draft.channels.filter((c) => c.name.trim() || c.source.trim()) });
    setDirty(false);
    toast('Artist profile saved');
  };

  return (
    <div className="panel">
      <h2>{draft.name || 'Untitled'}</h2>
      {draft.sample && <p className="mini">Example profile — not a confirmed current rider. Edit freely; your changes are kept on this device.</p>}
      <div className="field"><label htmlFor="a-name">Artist name</label><input id="a-name" value={draft.name} onChange={(e) => set({ name: e.target.value })} /></div>
      <div className="field"><label htmlFor="a-notes">Production notes</label><textarea id="a-notes" rows={2} value={draft.notes} onChange={(e) => set({ notes: e.target.value })} /></div>
      <fieldset className="field" style={{ border: 0, padding: 0 }}>
        <legend className="label" style={{ marginBottom: 6 }}>Input list</legend>
        {draft.channels.map((c, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '2.2rem 1fr 1fr 44px', gap: 6, marginBottom: 6, alignItems: 'center' }}>
            <span className="tiny" aria-hidden="true">{i + 1}</span>
            <input aria-label={`Channel ${i + 1} name`} value={c.name} onChange={(e) => setCh(i, { name: e.target.value })} placeholder="Name" />
            <input aria-label={`Channel ${i + 1} source / mic`} value={c.source} onChange={(e) => setCh(i, { source: e.target.value })} placeholder="Mic / DI" />
            <button type="button" className="close" aria-label={`Remove channel ${i + 1}`} onClick={() => set({ channels: draft.channels.filter((_, j) => j !== i) })}>×</button>
          </div>
        ))}
        <button type="button" className="btn secondary" onClick={() => set({ channels: [...draft.channels, { name: '', source: '', notes: '' }] })}>+ Add input</button>
      </fieldset>
      <div className="field"><label htmlFor="a-pb">Playback (L/R, click, cues)</label><textarea id="a-pb" rows={2} value={draft.playback} onChange={(e) => set({ playback: e.target.value })} /></div>
      <div className="field"><label htmlFor="a-mon">Monitoring needs</label><textarea id="a-mon" rows={2} value={draft.monitoring} onChange={(e) => set({ monitoring: e.target.value })} /></div>
      <div className="field"><label htmlFor="a-pref">Preferences</label><textarea id="a-pref" rows={2} value={draft.preferences} onChange={(e) => set({ preferences: e.target.value })} /></div>
      <div className="field">
        <label htmlFor="a-link">Rough settings — linked cards</label>
        <div className="chips" style={{ margin: '4px 0' }}>
          {draft.linkedCardIds.map((id) => cardById.get(id)).filter(Boolean).map((c) => (
            <span key={c!.id} style={{ display: 'inline-flex', gap: 2 }}>
              <CardLink id={c!.id} className="chip">{c!.title}</CardLink>
              <button type="button" className="chip" aria-label={`Unlink ${c!.title}`} onClick={() => set({ linkedCardIds: draft.linkedCardIds.filter((x) => x !== c!.id) })}>×</button>
            </span>
          ))}
        </div>
        <select id="a-link" value={linkPick} onChange={(e) => { if (e.target.value) set({ linkedCardIds: [...new Set([...draft.linkedCardIds, e.target.value])] }); setLinkPick(''); }}>
          <option value="">Link a reference card…</option>
          {cards.filter((c) => !draft.linkedCardIds.includes(c.id)).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </div>
      <div className="btn-row">
        <button className="btn" onClick={save} disabled={!dirty}>{dirty ? 'Save profile' : 'Saved'}</button>
        <button className="btn secondary" onClick={() => downloadText(`${safeFilename(draft.name)}_input_list.csv`, artistCsv(draft), 'text/csv')}>Export input list CSV</button>
        <button className="btn secondary" onClick={() => { const c = duplicateArtist(artist.id); if (c) { navigate(`/artists/${c.id}`); toast('Profile duplicated'); } }}>Duplicate</button>
        <button className="btn secondary" onClick={() => downloadText(`${safeFilename(draft.name)}.json`, JSON.stringify({ app: 'soundcheck', schemaVersion: 2, exportedAt: new Date().toISOString(), artists: [artist] }, null, 2), 'application/json')}>Export JSON</button>
        <button className="btn danger" onClick={() => { if (confirm(`Delete the profile "${artist.name}"? This cannot be undone.`)) { deleteArtist(artist.id); navigate('/artists', { replace: true }); } }}>Delete</button>
      </div>
      <p className="mini mt">Show-file generation for specific consoles is not included; document your show-file workflow in the notes.</p>
    </div>
  );
}
