import { describe, expect, it } from 'vitest';
import { cards, cardById, cardsForSource, consoleGuides, sources, validateContent } from '.';
import { findGuide, isAuthoritative } from './consoles/guides';
import { sourceRefById } from './consoles/sourceRefs';
import { LEGACY_CARD_IDS } from '../lib/storage/migrate';
import { buildCoverage } from '../lib/coverage';

describe('content integrity', () => {
  it('passes schema and referential validation', () => {
    expect(validateContent()).toEqual([]);
  });
  it('has the full source catalog from the spec', () => {
    const required = ['lead-vocal', 'backing-vocal', 'speech', 'choir', 'kick', 'snare', 'toms', 'hihat', 'overheads', 'percussion', 'bass', 'electric-guitar', 'acoustic-guitar', 'piano', 'keys', 'horns', 'strings', 'tracks', 'drum-bus', 'monitors', 'gain', 'routing'];
    expect(sources.map((s) => s.id).sort()).toEqual([...required].sort());
    for (const id of required) expect(cardsForSource(id).length, id).toBeGreaterThan(0);
  });
  it('every prototype card id maps to a production card (favorites migrate)', () => {
    for (const [, id] of Object.entries(LEGACY_CARD_IDS)) expect(cardById.has(id), id).toBe(true);
    expect(Object.keys(LEGACY_CARD_IDS)).toHaveLength(30); // prototype had exactly 30 cards
  });
  it('Lead vocals → Compression card shows readable 3:1 ratio, attack, release and GR', () => {
    const c = cardsForSource('lead-vocal').find((x) => x.processorType === 'compression')!;
    expect(c.id).toBe('lead-vocal-comp');
    const labels = c.summaryParameters.map((p) => p.label);
    expect(labels).toEqual(expect.arrayContaining(['Ratio', 'Attack', 'Release', 'Peak GR']));
    expect(c.summaryParameters.find((p) => p.label === 'Ratio')!.value).toBe('3:1');
    expect(c.transfer?.ratio).toBe(3);
  });
  it('no card states a fixed compressor threshold value', () => {
    for (const c of cards) for (const p of c.summaryParameters) expect(/threshold/i.test(p.label), c.id).toBe(false);
  });
  it('every card has 1–5 summary parameters (essential values without scrolling)', () => {
    for (const c of cards) expect(c.summaryParameters.length).toBeLessThanOrEqual(5);
  });
  it('coverage table marks rarely-needed combos and gaps', () => {
    const cov = buildCoverage();
    expect(cov['hihat'].compression.status).toBe('rare');
    expect(cov['lead-vocal'].compression.status).toBe('card');
  });
});

describe('console guides honesty', () => {
  it('verified guides only cite source refs that were actually read', () => {
    for (const g of consoleGuides.filter((g) => g.status === 'docs-verified')) {
      for (const r of g.sourceRefs) expect(sourceRefById.get(r)!.notes, `${g.id}/${r}`).toMatch(/Read from the official PDF/);
    }
  });
  it('no guide claims hardware testing yet', () => {
    expect(consoleGuides.some((g) => g.verifiedOnHardware || g.status === 'hardware-tested')).toBe(false);
  });
  it('M32 compressor is docs-verified; CL5 is an unverified draft; unknown has none', () => {
    expect(findGuide('midas-m32', 'compressor')?.status).toBe('docs-verified');
    expect(isAuthoritative(findGuide('midas-m32', 'compressor'))).toBe(true);
    expect(findGuide('yamaha-cl5', 'compressor')?.status).toBe('needs-verification');
    expect(isAuthoritative(findGuide('yamaha-cl5', 'compressor'))).toBe(false);
    expect(findGuide('unknown', 'compressor')).toBeUndefined();
  });
  it('steps are not inferred across models (M32 guide does not apply to X32 or M32R)', () => {
    expect(findGuide('behringer-x32', 'compressor')).toBeUndefined();
    expect(findGuide('midas-m32r', 'compressor')).toBeUndefined();
  });
});

describe('genre focus', () => {
  it('only reggae and R&B genres are tagged', async () => {
    const { cards } = await import('./index');
    const genres = new Set(cards.flatMap((c) => c.applicableGenres));
    expect([...genres].sort()).toEqual(['R&B / soul', 'Reggae']);
  });
  it('genre cards cite the references they draw numbers from', async () => {
    const { cardById } = await import('./index');
    for (const id of ['reggae-kick-bass', 'reggae-skank-bubble', 'reggae-dub-delay', 'rnb-vocal-space']) {
      expect(cardById.get(id)?.sourceRefs.length).toBeGreaterThan(0);
    }
  });
  it('every non-utility source has gain guidance', async () => {
    const { sources } = await import('./index');
    const { gainBySource } = await import('./gainTargets');
    const missing = sources.filter((s) => !['monitors', 'gain', 'routing'].includes(s.id) && !gainBySource[s.id]).map((s) => s.id);
    expect(missing).toEqual([]);
  });
});
