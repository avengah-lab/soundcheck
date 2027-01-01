import { useTabSwipe } from '../lib/useTabSwipe';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { cardsForSource, filterLabel, processorLabels } from '../data';
import { sourceById } from '../data/sources';
import { CardTile } from '../components/CardTile';
import { CardLink, PageHead } from '../components/ui';
import { GAIN_TARGET, gainBySource, gainNeedLabel } from '../data/gainTargets';
import { referenceChannelsForSource } from '../data/referenceMixes';

export function SourcePage() {
  const { sourceId = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const source = sourceById.get(sourceId);
  const swipeFilters = source ? ['All', ...new Set(cardsForSource(source.id).map((c) => filterLabel(c.processorType)))] : [];
  const swipeActive = swipeFilters.includes(params.get('filter') ?? '') ? params.get('filter')! : 'All';
  useTabSwipe(swipeFilters, swipeActive, (f) => setParams(f === 'All' ? {} : { filter: f }, { replace: true }), '.source-tabs');
  if (!source) return <div className="empty">Unknown source. <Link to="/">All sources</Link></div>;

  const list = cardsForSource(source.id);
  const filters = ['All', ...new Set(list.map((c) => filterLabel(c.processorType)))];
  const active = filters.includes(params.get('filter') ?? '') ? params.get('filter')! : 'All';
  const shown = list.filter((c) => active === 'All' || filterLabel(c.processorType) === active);
  const gain = gainBySource[source.id];
  const refs = referenceChannelsForSource(source.id);
  const rare = source.rarelyNeeded.filter((r) => active === 'All' || filterLabel(r.processor) === active);

  return (
    <>
      <Link className="source-back" to="/">‹ All sources</Link>
      <div className="source-heading">
        <span className={`source-icon ${source.kind}`} aria-hidden="true">{source.icon}</span>
        <div style={{ minWidth: 0 }}>
          <PageHead title={source.name} />
          <p className="muted small">Quick reference · {list.length} {list.length === 1 ? 'guide' : 'guides'}</p>
        </div>
      </div>
      {gain && (
        <details className="gain-box">
          <summary><span className="gain-label">Input Gain</span><strong>{GAIN_TARGET.peak}</strong><span className="gain-need">{gainNeedLabel[gain.need]}</span></summary>
          <p className="small">{gain.note}</p>
          <p className="muted small">The meter target is the same for every channel; the preamp gain to reach it differs by mic, player and console, so no fixed gain number is given. {GAIN_TARGET.note} <CardLink id="gain-headroom">Gain staging guide</CardLink></p>
        </details>
      )}
      {refs.length > 0 && (
        <div className="ref-links">
          {refs.map(({ mix, channel }) => (
            <Link key={mix.id + channel.id} className="item" to={`/reference/${mix.id}?ch=${channel.id}`}>
              <span className="source-icon" aria-hidden="true">{channel.tape}</span>
              <span className="grow"><strong>{mix.shortTitle}: {channel.name}</strong><span className="muted small" style={{ display: 'block' }}>Desk settings from a reference mix</span></span>
              <span className="right">›</span>
            </Link>
          ))}
        </div>
      )}
      <div className="chips source-tabs" role="group" aria-label="Filter by processing">
        {filters.map((f) => (
          <button key={f} type="button" className={`chip ${f === active ? 'active' : ''}`} aria-pressed={f === active} onClick={() => setParams(f === 'All' ? {} : { filter: f }, { replace: true })}>{f}</button>
        ))}
      </div>
      <div className="graph-grid">
        {shown.map((c) => <CardTile key={c.id} card={c} />)}
        {rare.map((r) => (
          <article key={r.processor} className="graph-ref rare">
            <span className="graph-type">{processorLabels[r.processor]}</span>
            <strong style={{ display: 'block', marginTop: 4 }}>Rarely needed</strong>
            <p className="muted small" style={{ marginTop: 6 }}>{r.reason}</p>
          </article>
        ))}
      </div>
      {!shown.length && !rare.length && <div className="empty">No cards for this filter.</div>}
    </>
  );
}
