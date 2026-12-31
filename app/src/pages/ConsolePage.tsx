import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { cardById, consoleModels, consoleTasks } from '../data';
import { findGuide, isAuthoritative } from '../data/consoles/guides';
import { consoleById, consoleLabel, UNKNOWN_CONSOLE_ID } from '../data/consoles/models';
import { sourceRefById } from '../data/consoles/sourceRefs';
import { taskById } from '../data/consoles/tasks';
import type { ConsoleGuide } from '../data/schema';
import { CardLink, PageHead, StatusBadge } from '../components/ui';
import { selectConsole, toggleFavoriteConsole, useUser } from '../lib/storage/userStore';
import { CoachPanel } from '../components/CoachPanel';

export function ConsolePage() {
  const { taskId = 'compressor' } = useParams();
  const navigate = useNavigate();
  const consoleId = useUser((s) => s.preferences.selectedConsoleId);
  const favs = useUser((s) => s.preferences.favoriteConsoleIds);
  const task = taskById.get(taskId) ?? taskById.get('compressor')!;
  const model = consoleById.get(consoleId)!;
  const guide = findGuide(consoleId, task.id);
  const authoritative = isAuthoritative(guide);
  const card = task.cardId ? cardById.get(task.cardId) : undefined;
  const supportedTasks = new Set(consoleTasks.filter((t) => isAuthoritative(findGuide(consoleId, t.id))).map((t) => t.id));

  return (
    <>
      <PageHead title="Console assistant" desc="Choose the desk you are working on, then select a task." />
      <div className="cols mt">
        <div className="panel">
          <h2>Console selection</h2>
          <ConsolePicker value={consoleId} onChange={selectConsole} favorites={favs} />
          {consoleId !== UNKNOWN_CONSOLE_ID && (
            <div className="btn-row" style={{ marginTop: 0 }}>
              <button className="btn secondary" aria-pressed={favs.includes(consoleId)} onClick={() => toggleFavoriteConsole(consoleId)}>{favs.includes(consoleId) ? '★ Favourite desk' : '☆ Add to favourites'}</button>
            </div>
          )}
          <p className="mini mt">Interface: {model.interface}{model.firmwareRange ? ` · Firmware: ${model.firmwareRange}` : ''}{model.notes ? ` · ${model.notes}` : ''}</p>
          <h3 className="mt">What do you need to do?</h3>
          <div className="list mt" role="list">
            {consoleTasks.map((t) => (
              <button key={t.id} role="listitem" className={`item ${t.id === task.id ? 'selected' : ''}`} aria-current={t.id === task.id ? 'true' : undefined} onClick={() => navigate(`/console/${t.id}`, { replace: true })}>
                <span className="grow">{t.name}</span>
                <span className="right">{supportedTasks.has(t.id) ? '✓ verified' : ''} {t.id === task.id ? '●' : '›'}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="panel" aria-live="polite">
          <div className="graph-type">{consoleLabel(consoleId)}</div>
          <h2 style={{ marginTop: 7 }}>{task.name}</h2>
          <p>{task.objective}</p>
          <div style={{ marginTop: 10 }}><StatusBadge status={authoritative ? guide!.status : 'general-guidance'} /></div>
          {task.caution && <div className="warning">{task.caution}</div>}
          {authoritative ? <GuideSteps guide={guide!} /> : (
            <>
              <h3 className="mt">General procedure</h3>
              {task.generalSteps.map((s, i) => <div className="step" key={i}><div className="stepnum" aria-hidden="true">{i + 1}</div><div>{s}</div></div>)}
              <p className="mini mt">
                {consoleId === UNKNOWN_CONSOLE_ID
                  ? 'Select your console above. Exact button paths are only shown when checked against manufacturer documentation.'
                  : `A model-specific walkthrough for ${consoleLabel(consoleId)} has not been verified for this task. Use this general procedure with the console's manual — exact button paths are not invented here.`}
              </p>
              {guide?.status === 'needs-verification' && (
                <details className="disclosure">
                  <summary>Unverified draft steps for {model.model}</summary>
                  <div>
                    <div className="warning" style={{ marginTop: 0 }}>Not yet checked against the manual. Control names may be wrong for your model or firmware.</div>
                    <ol className="small" style={{ paddingLeft: 20 }}>{guide.steps.map((s, i) => <li key={i} style={{ margin: '6px 0' }}>{s.action}</li>)}</ol>
                    <Sources ids={guide.sourceRefs} />
                  </div>
                </details>
              )}
            </>
          )}
          {card && (
            <>
              <h3 className="mt">Starting values</h3>
              <div className="metricgrid">{card.summaryParameters.slice(0, 4).map((p, i) => <div className="metric" key={i}><span>{p.label}</span><strong>{p.value}</strong></div>)}</div>
              <CardLink id={card.id} className="btn secondary">Open full reference card</CardLink>
            </>
          )}
        </div>
      </div>
      <CoachPanel consoleId={consoleId} taskId={task.id} />
    </>
  );
}

function GuideSteps({ guide }: { guide: ConsoleGuide }) {
  return (
    <>
      <p className="mini mt">Firmware: {guide.firmwareRange} · Interface: {guide.interface} · {guide.verifiedOnHardware ? 'Hardware tested' : 'Not hardware tested'} · Reviewed {guide.lastReviewed}</p>
      {guide.prerequisites.length > 0 && (<><h3 className="mt">Before you start</h3><ul className="small">{guide.prerequisites.map((p, i) => <li key={i}>{p}</li>)}</ul></>)}
      <h3 className="mt">Steps</h3>
      {guide.steps.map((s, i) => (
        <div className="step" key={i}>
          <div className="stepnum" aria-hidden="true">{i + 1}</div>
          <div>
            <span className="sr-only">Step {i + 1}: </span>{s.action}
            {s.expected && <div className="mini" style={{ marginTop: 4 }}>You should see: {s.expected}</div>}
            {s.caution && <div className="mini" style={{ marginTop: 4, color: 'var(--warning-text)' }}>⚠ {s.caution}</div>}
          </div>
        </div>
      ))}
      {guide.verify.length > 0 && (<><h3 className="mt">Verify</h3><ul className="small">{guide.verify.map((p, i) => <li key={i}>{p}</li>)}</ul></>)}
      {guide.revert.length > 0 && (<><h3 className="mt">Undo</h3><ul className="small">{guide.revert.map((p, i) => <li key={i}>{p}</li>)}</ul></>)}
      {guide.editorNote && <p className="mini mt">Note: {guide.editorNote}</p>}
      <Sources ids={guide.sourceRefs} />
      <p className="mini mt">Instruction only — SoundCheck does not change anything on your console.</p>
    </>
  );
}

export function Sources({ ids }: { ids: string[] }) {
  if (!ids.length) return null;
  return (
    <div className="mt">
      <h3>Sources</h3>
      {ids.map((id) => {
        const s = sourceRefById.get(id);
        if (!s) return null;
        return (
          <p key={id} className="cite">
            <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> ({s.publisher}) — {s.section}{s.page ? `, p. ${s.page}` : ''}. <span className="tiny">Checked {s.checkedAt}. {s.notes}</span>
          </p>
        );
      })}
    </div>
  );
}

export function ConsolePicker({ value, onChange, favorites, label = 'Console' }: { value: string; onChange: (id: string) => void; favorites: string[]; label?: string }) {
  const [filter, setFilter] = useState('');
  const groups = useMemo(() => {
    const f = filter.trim().toLowerCase();
    const list = consoleModels.filter((m) => !f || `${m.manufacturer} ${m.model} ${m.aliases.join(' ')}`.toLowerCase().includes(f) || m.id === value);
    const byMfr = new Map<string, typeof list>();
    list.forEach((m) => byMfr.set(m.manufacturer, [...(byMfr.get(m.manufacturer) ?? []), m]));
    return byMfr;
  }, [filter, value]);
  const favModels = favorites.map((id) => consoleById.get(id)).filter((m) => !!m);
  return (
    <>
      {favModels.length > 0 && (
        <div className="chips" role="group" aria-label="Favourite consoles" style={{ margin: '10px 0 0' }}>
          {favModels.map((m) => <button key={m.id} type="button" className={`chip ${m.id === value ? 'active' : ''}`} aria-pressed={m.id === value} onClick={() => onChange(m.id)}>{m.model}</button>)}
        </div>
      )}
      <div className="two">
        <div className="field">
          <label htmlFor="console-filter">Find a model</label>
          <input id="console-filter" type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="e.g. CL5, M32, dLive" />
        </div>
        <div className="field">
          <label htmlFor="console-select">{label}</label>
          <select id="console-select" value={value} onChange={(e) => onChange(e.target.value)}>
            {[...groups].map(([mfr, list]) => (
              <optgroup key={mfr} label={mfr}>
                {list.map((m) => <option key={m.id} value={m.id}>{m.id === UNKNOWN_CONSOLE_ID ? m.model : `${m.manufacturer} ${m.model}`}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
      </div>
    </>
  );
}
