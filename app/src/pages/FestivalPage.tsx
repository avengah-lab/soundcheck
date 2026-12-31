import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { consoleLabel } from '../data/consoles/models';
import type { ShowPlan } from '../data/schema';
import { PageHead, useToast } from '../components/ui';
import { ConsolePicker } from './ConsolePage';
import { createShow, deleteShow, selectConsole, uid, upsertShow, useUser } from '../lib/storage/userStore';
import { downloadText, safeFilename } from '../lib/csv';

export function FestivalPage() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const shows = useUser((s) => s.shows);
  const show = shows.find((s) => s.id === showId);

  if (showId && !show) return <div className="empty">Show not found. <Link to="/festival">All shows</Link></div>;
  if (show) return <ShowEditor show={show} />;

  return (
    <>
      <PageHead title="Festival mode" desc="Prepare a fast, stable soundcheck for a short changeover." />
      <div className="btn-row"><button className="btn" onClick={() => navigate(`/festival/${createShow().id}`)}>New show plan</button></div>
      <div className="list mt">
        {shows.length ? [...shows].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((s) => (
          <Link key={s.id} to={`/festival/${s.id}`} className="item">
            <div className="grow"><strong>{s.name || 'Untitled show'}</strong><div className="mini">{[s.eventDate, s.venue, consoleLabel(s.consoleModelId), `${s.changeoverMinutes} min`, s.role].filter(Boolean).join(' · ')}</div></div>
            <span className="right">{s.completedIds.length}/{s.checklistItems.length} ›</span>
          </Link>
        )) : <div className="empty">No show plans yet. Create one before you arrive on site — it works offline.</div>}
      </div>
    </>
  );
}

function ShowEditor({ show }: { show: ShowPlan }) {
  const navigate = useNavigate();
  const toast = useToast();
  const artists = useUser((s) => s.artists);
  const favs = useUser((s) => s.preferences.favoriteConsoleIds);
  const globalConsole = useUser((s) => s.preferences.selectedConsoleId);
  const [newItem, setNewItem] = useState('');
  const update = (patch: Partial<ShowPlan>) => upsertShow({ ...show, ...patch });
  const done = show.completedIds.filter((id) => show.checklistItems.some((c) => c.id === id)).length;
  const total = show.checklistItems.length;
  const planned = show.checklistItems.reduce((n, c) => n + c.minutes, 0);
  const remaining = show.checklistItems.filter((c) => !show.completedIds.includes(c.id)).reduce((n, c) => n + c.minutes, 0);
  const toggle = (id: string, on: boolean) => update({ completedIds: on ? [...new Set([...show.completedIds, id])] : show.completedIds.filter((x) => x !== id) });

  return (
    <>
      <Link className="source-back" to="/festival">‹ All shows</Link>
      <PageHead title={show.name || 'Soundcheck plan'} desc={[consoleLabel(show.consoleModelId), `${show.changeoverMinutes} min changeover`, show.role].join(' · ')} />
      <div className="cols mt">
        <div className="panel">
          <h2>Checklist</h2>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label="Checklist progress"><div style={{ width: `${total ? (done / total) * 100 : 0}%` }} /></div>
          <span className="tiny">{done} of {total} complete · about {remaining} min of checks left</span>
          {planned > show.changeoverMinutes && <div className="warning">Planned checks (~{planned} min) exceed the {show.changeoverMinutes}-minute changeover. Prioritise patch, safety, gain and monitors; do not skip safety checks.</div>}
          {show.checklistItems.map((c) => (
            <label className="step" key={c.id} style={{ cursor: 'pointer' }}>
              <input type="checkbox" checked={show.completedIds.includes(c.id)} onChange={(e) => toggle(c.id, e.target.checked)} />
              <div className="grow" style={{ flex: 1 }}><strong>{c.title}</strong> <span className="tiny">~{c.minutes} min</span><div className="mini">{c.detail}</div></div>
              <button type="button" className="textbtn" aria-label={`Remove ${c.title}`} onClick={(e) => { e.preventDefault(); update({ checklistItems: show.checklistItems.filter((x) => x.id !== c.id), completedIds: show.completedIds.filter((x) => x !== c.id) }); }}>✕</button>
            </label>
          ))}
          <form className="two" onSubmit={(e) => { e.preventDefault(); if (newItem.trim()) { update({ checklistItems: [...show.checklistItems, { id: uid('item'), title: newItem.trim(), detail: '', minutes: 1 }] }); setNewItem(''); } }}>
            <div className="field"><label htmlFor="new-item">Add a check</label><input id="new-item" value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="e.g. Confirm talkback to MD" /></div>
            <div className="field" style={{ justifyContent: 'flex-end' }}><button className="btn secondary" type="submit">Add</button></div>
          </form>
          <div className="btn-row">
            <button className="btn secondary" onClick={() => update({ completedIds: [] })}>Reset ticks</button>
            {show.consoleModelId !== globalConsole && <button className="btn secondary" onClick={() => { selectConsole(show.consoleModelId); toast(`Console set to ${consoleLabel(show.consoleModelId)}`); }}>Use this console now</button>}
          </div>
          <div className="warning">Time is a planning constraint, not a guarantee. Never rush safety checks or skip monitor and output verification.</div>
        </div>

        <div className="panel">
          <h2>Show details</h2>
          <p className="mini">Saved automatically on this device.</p>
          <div className="field"><label htmlFor="sh-name">Show name</label><input id="sh-name" value={show.name} onChange={(e) => update({ name: e.target.value })} placeholder="e.g. Summer Frequencies" /></div>
          <div className="two">
            <div className="field"><label htmlFor="sh-date">Date</label><input id="sh-date" type="date" value={show.eventDate ?? ''} onChange={(e) => update({ eventDate: e.target.value || undefined })} /></div>
            <div className="field"><label htmlFor="sh-venue">Venue / stage</label><input id="sh-venue" value={show.venue} onChange={(e) => update({ venue: e.target.value })} /></div>
          </div>
          <div className="field">
            <label htmlFor="sh-artist">Artist</label>
            <select id="sh-artist" value={show.artistId} onChange={(e) => update({ artistId: e.target.value })}>
              <option value="">—</option>
              {artists.map((a) => <option key={a.id} value={a.id}>{a.name}{a.sample ? ' (example)' : ''}</option>)}
            </select>
          </div>
          <ConsolePicker value={show.consoleModelId} onChange={(id) => update({ consoleModelId: id })} favorites={favs} label="Console at this show" />
          <div className="two">
            <div className="field"><label htmlFor="sh-role">Role</label>
              <select id="sh-role" value={show.role} onChange={(e) => update({ role: e.target.value as ShowPlan['role'] })}>{(['FOH', 'Monitors', 'FOH + monitors'] as const).map((r) => <option key={r}>{r}</option>)}</select>
            </div>
            <div className="field"><label htmlFor="sh-min">Changeover (minutes)</label><input id="sh-min" type="number" min={0} max={600} inputMode="numeric" value={show.changeoverMinutes} onChange={(e) => update({ changeoverMinutes: Math.max(0, Math.min(600, Number(e.target.value) || 0)) })} /></div>
          </div>
          <div className="field"><label htmlFor="sh-ch">Channels</label><input id="sh-ch" type="number" min={0} max={256} inputMode="numeric" value={show.channelCount} onChange={(e) => update({ channelCount: Math.max(0, Math.min(256, Number(e.target.value) || 0)) })} /></div>
          <div className="field"><label htmlFor="sh-pb">Playback setup</label><textarea id="sh-pb" rows={2} value={show.playbackSetup} onChange={(e) => update({ playbackSetup: e.target.value })} placeholder="e.g. Tracks L/R ch 17–18, click to IEMs only" /></div>
          <div className="field"><label htmlFor="sh-patch">Patch notes</label><textarea id="sh-patch" rows={3} value={show.patchNotes} onChange={(e) => update({ patchNotes: e.target.value })} /></div>
          <div className="field"><label htmlFor="sh-mon">Monitor notes</label><textarea id="sh-mon" rows={3} value={show.monitorNotes} onChange={(e) => update({ monitorNotes: e.target.value })} /></div>
          <div className="btn-row">
            <button className="btn secondary" onClick={() => downloadText(`${safeFilename(show.name || 'show')}.json`, JSON.stringify({ app: 'soundcheck', schemaVersion: 2, exportedAt: new Date().toISOString(), shows: [show] }, null, 2), 'application/json')}>Export JSON</button>
            <button className="btn danger" onClick={() => { if (confirm(`Delete "${show.name || 'this show'}"? This cannot be undone.`)) { deleteShow(show.id); navigate('/festival', { replace: true }); } }}>Delete show</button>
          </div>
        </div>
      </div>
    </>
  );
}
