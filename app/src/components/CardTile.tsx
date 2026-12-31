import type { Card } from '../data/schema';
import { processorLabels } from '../data';
import { toggleFavorite, useUser } from '../lib/storage/userStore';
import { EqChart, TransferChart } from './EqChart';
import { CardLink, useToast } from './ui';

export function SaveStar({ card }: { card: Card }) {
  const saved = useUser((s) => s.favorites.includes(card.id));
  const toast = useToast();
  return (
    <button
      type="button"
      className="mix-star"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${card.title} from saved` : `Save ${card.title}`}
      onClick={() => toast(toggleFavorite(card.id) ? 'Saved to your reference library' : 'Removed from saved cards')}
    >
      {saved ? '★' : '☆'}
    </button>
  );
}

/** The approved "graph-ref" card: type label, title, star, compact chart, 3–5 setting tiles, View guide. */
export function CardTile({ card, showChart = true }: { card: Card; showChart?: boolean }) {
  return (
    <article className="graph-ref" aria-labelledby={`t-${card.id}`}>
      <div className="graph-ref-head">
        <CardLink id={card.id} className="graph-title">
          <span className="graph-type">{processorLabels[card.processorType]}</span>
          <strong id={`t-${card.id}`}>{card.title}</strong>
        </CardLink>
        <SaveStar card={card} />
      </div>
      {showChart && card.eqExample && (
        <CardLink id={card.id} className="graph-tap" ariaLabel={`Open EQ details for ${card.title}`}>
          <EqChart example={card.eqExample} title={card.title} />
        </CardLink>
      )}
      <div className="graph-settings">
        {card.summaryParameters.map((p, i) => (
          <div className="graph-setting" key={i} title={p.context}>
            <span>{p.label}</span>
            <strong>{p.value}</strong>
          </div>
        ))}
      </div>
      <div className="graph-foot">
        {card.eqExample ? <span className="illustrative-tag">Illustrative curve</span> : card.transfer ? <span className="illustrative-tag">Starting point</span> : <span />}
        <CardLink id={card.id} className="graph-more" ariaLabel={`View guide: ${card.title}`}>View guide</CardLink>
      </div>
    </article>
  );
}

export function CardGrid({ cards }: { cards: Card[] }) {
  if (!cards.length) return <div className="empty">No matching cards. Try another search or filter.</div>;
  return <div className="graph-grid">{cards.map((c) => <CardTile key={c.id} card={c} />)}</div>;
}

export { TransferChart };
