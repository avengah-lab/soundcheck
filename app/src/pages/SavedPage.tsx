import { Link } from 'react-router-dom';
import { cardById } from '../data';
import { CardGrid } from '../components/CardTile';
import { CardLink, PageHead } from '../components/ui';
import { clearHistory, useUser } from '../lib/storage/userStore';

export function SavedPage() {
  const favorites = useUser((s) => s.favorites);
  const notes = useUser((s) => s.notes);
  const history = useUser((s) => s.history);
  const migrated = useUser((s) => s.migratedFromLegacy);
  const saved = favorites.map((id) => cardById.get(id)).filter((c) => c !== undefined);
  const noted = Object.keys(notes).flatMap((id) => { const c = cardById.get(id); return c && !favorites.includes(c.id) ? [c] : []; });

  return (
    <>
      <PageHead title="Saved Cards" desc="Your pinned references, stored on this device." />
      {migrated && <div className="banner mt">Favorites from the earlier prototype were imported.</div>}
      <div className="mt">{saved.length ? <CardGrid cards={saved} /> : <div className="empty">Save any card using the ☆ star. Saved cards stay available offline.</div>}</div>
      {noted.length > 0 && (
        <>
          <div className="section-head"><h2>Cards with Notes</h2></div>
          <CardGrid cards={noted} />
        </>
      )}
      {history.length > 0 && (
        <>
          <div className="section-head"><h2>Recently Viewed</h2><button className="textbtn" onClick={clearHistory}>Clear</button></div>
          <div className="list">
            {history.slice(0, 10).map((h) => {
              const c = cardById.get(h.cardId);
              return c ? <CardLink key={h.cardId} id={c.id} className="item"><span className="grow">{c.title}</span><span className="right">›</span></CardLink> : null;
            })}
          </div>
        </>
      )}
      <p className="tiny mt">Back up favorites, notes and profiles from <Link to="/settings">Settings & data</Link>.</p>
    </>
  );
}
