import { cards, sources } from '../data';
import type { ProcessorType } from '../data/schema';

export type CoverageCell = { status: 'card' | 'rare' | 'gap'; cards: string[]; reviewed: boolean };

const ALL: ProcessorType[] = ['eq', 'compression', 'gate', 'deesser', 'reverb', 'delay', 'dynamics', 'routing', 'gain', 'feedback', 'monitoring'];

export function buildCoverage(): Record<string, Record<ProcessorType, CoverageCell>> {
  const out: Record<string, Record<ProcessorType, CoverageCell>> = {};
  for (const s of sources) {
    out[s.id] = {} as Record<ProcessorType, CoverageCell>;
    for (const p of ALL) {
      const list = cards.filter((c) => c.sourceIds.includes(s.id) && c.processorType === p);
      const rare = s.rarelyNeeded.some((r) => r.processor === p);
      out[s.id][p] = { status: list.length ? 'card' : rare ? 'rare' : 'gap', cards: list.map((c) => c.id), reviewed: list.length > 0 && list.every((c) => c.editorialStatus === 'reviewed') };
    }
  }
  return out;
}
