import { Link } from 'react-router-dom';
import { cards, consoleGuides, consoleModels, consoleTasks, processorLabels, sources } from '../data';
import type { ProcessorType } from '../data/schema';
import { PageHead } from '../components/ui';
import { buildCoverage } from '../lib/coverage';

const cols: ProcessorType[] = ['eq', 'compression', 'gate', 'deesser', 'dynamics', 'reverb', 'delay', 'routing', 'gain', 'feedback', 'monitoring'];

export function CoveragePage() {
  const cov = buildCoverage();
  const guidesVerified = consoleGuides.filter((g) => g.status === 'docs-verified' || g.status === 'hardware-tested').length;
  return (
    <>
      <PageHead title="Coverage & Verification" desc="Editorial status of every source/processor combination and console guide." />
      <div className="panel mt">
        <h2>Reference Cards</h2>
        <p>{cards.length} cards · {cards.filter((c) => c.editorialStatus === 'reviewed').length} reviewed · {cards.filter((c) => c.editorialStatus === 'draft').length} draft (original practical advice awaiting human editorial review). “—” = gap, “R” = rarely needed (explained in the app).</p>
        <div className="tablewrap mt">
          <table>
            <thead><tr><th scope="col">Source</th>{cols.map((c) => <th key={c} scope="col">{processorLabels[c]}</th>)}</tr></thead>
            <tbody>
              {sources.map((s) => (
                <tr key={s.id}>
                  <th scope="row"><Link to={`/source/${s.id}`}>{s.name}</Link></th>
                  {cols.map((c) => {
                    const cell = cov[s.id][c];
                    return <td key={c} title={cell.cards.join(', ')}>{cell.status === 'card' ? `${cell.cards.length} ${cell.reviewed ? '✓' : 'draft'}` : cell.status === 'rare' ? 'R' : '—'}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="panel mt">
        <h2>Console Guides</h2>
        <p>{guidesVerified} of {consoleGuides.length} model guides checked against manufacturer documentation. None are hardware tested yet. {consoleModels.length - 1} console models selectable; models without guides show general guidance.</p>
        <div className="tablewrap mt">
          <table>
            <thead><tr><th scope="col">Task</th>{consoleModels.filter((m) => consoleGuides.some((g) => g.consoleModelIds.includes(m.id))).map((m) => <th key={m.id} scope="col">{m.model}</th>)}</tr></thead>
            <tbody>
              {consoleTasks.map((t) => (
                <tr key={t.id}>
                  <th scope="row">{t.name}</th>
                  {consoleModels.filter((m) => consoleGuides.some((g) => g.consoleModelIds.includes(m.id))).map((m) => {
                    const g = consoleGuides.find((g) => g.taskId === t.id && g.consoleModelIds.includes(m.id));
                    return <td key={m.id}>{g ? (g.status === 'docs-verified' ? '✓ docs' : g.status === 'hardware-tested' ? '✓ hw' : '⚠ draft') : '—'}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
