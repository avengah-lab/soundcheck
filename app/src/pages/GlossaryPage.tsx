import { useState } from 'react';
import { Link } from 'react-router-dom';
import { glossary } from '../data';
import { PageHead } from '../components/ui';
import { tokenize, expand } from '../lib/search';

export function GlossaryPage() {
  const [q, setQ] = useState('');
  const terms = tokenize(q);
  const rows = glossary.filter((t) => {
    if (!terms.length) return true;
    const hay = new Set(tokenize(`${t.concept} ${t.labels} ${t.meaning} ${t.aliases.join(' ')}`));
    return terms.every((q) => [...expand(q)].some((v) => [...hay].some((h) => h.startsWith(v))));
  });
  return (
    <>
      <PageHead title="Console terminology" desc="Translate common live-sound concepts across console families." />
      <div className="search" role="search">
        <span className="icon" aria-hidden="true">⌕</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. DCA, PFL, scene, trim" aria-label="Search terminology" />
      </div>
      <div className="panel">
        <div className="tablewrap">
          <table>
            <thead><tr><th scope="col">Function</th><th scope="col">Common labels</th><th scope="col">Meaning</th></tr></thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} id={t.id}><td><strong>{t.concept}</strong></td><td>{t.labels}</td><td className="muted">{t.meaning}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && <div className="empty mt">No matching term.</div>}
        <p>Labels are generic families. Features and names differ even within one brand; model-specific aliases are only shown in <Link to="/console">verified console guides</Link>.</p>
      </div>
    </>
  );
}
