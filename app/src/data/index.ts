import { z } from 'zod';
import { card as cardSchema, audioSource, consoleModel, consoleTask, consoleGuide, consolePack, sourceRef, symptom, glossaryTerm, type Card, type ProcessorType } from './schema';
import { vocalCards } from './content/vocals';
import { drumCards } from './content/drums';
import { instrumentCards } from './content/instruments';
import { fxCards, monitorCards, utilityCards } from './content/fxUtility';
import { genreCards } from './content/genres';
import { sources, sourceById } from './sources';
import { consoleModels } from './consoles/models';
import { consoleTasks } from './consoles/tasks';
import { consoleGuides, consolePacks } from './consoles/guides';
import { sourceRefs } from './consoles/sourceRefs';
import { symptoms } from './symptoms';
import { glossary } from './glossary';

export const cards: Card[] = [...vocalCards, ...drumCards, ...instrumentCards, ...fxCards, ...monitorCards, ...utilityCards, ...genreCards];
export const cardById = new Map(cards.map((c) => [c.id, c]));

export const processorLabels: Record<ProcessorType, string> = {
  eq: 'EQ',
  compression: 'Compression',
  gate: 'Gate',
  deesser: 'De-esser',
  reverb: 'Reverb',
  delay: 'Delay',
  dynamics: 'Dynamics',
  routing: 'Routing',
  gain: 'Gain',
  feedback: 'Feedback',
  monitoring: 'Monitors'
};

/** "By processing" tabs (from the approved prototype), extended to every processor type. */
export const processingTabs: { id: string; label: string; types: ProcessorType[] }[] = [
  { id: 'eq', label: 'EQ', types: ['eq'] },
  { id: 'dynamics', label: 'Compression', types: ['compression', 'gate', 'deesser', 'dynamics'] },
  { id: 'fx', label: 'FX', types: ['reverb', 'delay'] },
  { id: 'monitors', label: 'Monitors', types: ['monitoring', 'feedback', 'routing', 'gain'] }
];

/** Filter chip label used in a source view. Groups related processor types like the prototype did. */
export function filterLabel(t: ProcessorType): string {
  if (t === 'reverb' || t === 'delay') return 'FX';
  if (t === 'deesser' || t === 'dynamics') return 'Dynamics';
  if (t === 'monitoring' || t === 'feedback') return 'Monitors';
  return processorLabels[t];
}

export function cardsForSource(sourceId: string): Card[] {
  return cards.filter((c) => c.sourceIds.includes(sourceId));
}

/** Validated at startup in development; tests and `npm run content:check` enforce it for builds. */
export const CONTENT_ISSUES: string[] = import.meta.env?.DEV ? validateContent() : [];

/** Schema + referential integrity checks. Returns a list of human-readable problems (empty = OK). */
export function validateContent(): string[] {
  const issues: string[] = [];
  const check = <T>(name: string, schema: z.ZodType<T>, list: unknown[]) => {
    list.forEach((item, i) => {
      const r = schema.safeParse(item);
      if (!r.success) issues.push(`${name}[${i}] ${(item as { id?: string }).id ?? ''}: ${r.error.issues.map((x) => `${x.path.join('.')} ${x.message}`).join('; ')}`);
    });
  };
  check('card', cardSchema, cards);
  check('source', audioSource, sources);
  check('consoleModel', consoleModel, consoleModels);
  check('consoleTask', consoleTask, consoleTasks);
  check('consoleGuide', consoleGuide, consoleGuides);
  check('consolePack', consolePack, consolePacks);
  check('sourceRef', sourceRef, sourceRefs);
  check('symptom', symptom, symptoms);
  check('glossary', glossaryTerm, glossary);

  const dup = (name: string, ids: string[]) => {
    const seen = new Set<string>();
    ids.forEach((id) => {
      if (seen.has(id)) issues.push(`duplicate ${name} id: ${id}`);
      seen.add(id);
    });
  };
  dup('card', cards.map((c) => c.id));
  dup('source', sources.map((s) => s.id));
  dup('console', consoleModels.map((c) => c.id));
  dup('task', consoleTasks.map((t) => t.id));
  dup('guide', consoleGuides.map((g) => g.id));
  dup('symptom', symptoms.map((s) => s.id));

  const taskIds = new Set(consoleTasks.map((t) => t.id));
  const consoleIds = new Set(consoleModels.map((c) => c.id));
  const refIds = new Set(sourceRefs.map((r) => r.id));
  const symptomIds = new Set(symptoms.map((s) => s.id));
  const guideIds = new Set(consoleGuides.map((g) => g.id));
  const packIds = new Set(consolePacks.map((p) => p.id));

  for (const c of cards) {
    c.sourceIds.forEach((s) => !sourceById.has(s) && issues.push(`card ${c.id}: unknown source ${s}`));
    c.symptomIds.forEach((s) => !symptomIds.has(s) && issues.push(`card ${c.id}: unknown symptom ${s}`));
    c.relatedCardIds.forEach((r) => !cardById.has(r) && issues.push(`card ${c.id}: unknown related card ${r}`));
    c.sourceRefs.forEach((r) => !refIds.has(r) && issues.push(`card ${c.id}: unknown sourceRef ${r}`));
    if (c.consoleTaskId && !taskIds.has(c.consoleTaskId)) issues.push(`card ${c.id}: unknown console task ${c.consoleTaskId}`);
    if (c.processorType === 'eq' && !c.eqExample) issues.push(`card ${c.id}: EQ card without eqExample`);
    if (c.eqExample?.kind === 'response' && !c.eqExample.bands?.length) issues.push(`card ${c.id}: response chart needs bands`);
    if (c.eqExample?.kind === 'regions' && !c.eqExample.regions?.length) issues.push(`card ${c.id}: regions chart needs regions`);
    if (c.eqExample && !/illustrative/i.test(c.eqExample.caption)) issues.push(`card ${c.id}: EQ caption must say it is illustrative`);
    c.eqExample?.bands?.forEach((b) => {
      if ((b.type === 'peak' || b.type === 'lowShelf' || b.type === 'highShelf') && b.gain === undefined) issues.push(`card ${c.id}: ${b.type} band needs gain`);
      if ((b.type === 'hpf' || b.type === 'lpf') && !b.slope) issues.push(`card ${c.id}: pass filter needs slope`);
    });
    if (c.processorType === 'compression' && !c.summaryParameters.some((s) => /ratio/i.test(s.label))) issues.push(`card ${c.id}: compression card without ratio`);
  }
  for (const t of consoleTasks) if (t.cardId && !cardById.has(t.cardId)) issues.push(`task ${t.id}: unknown card ${t.cardId}`);
  for (const g of consoleGuides) {
    if (!taskIds.has(g.taskId)) issues.push(`guide ${g.id}: unknown task ${g.taskId}`);
    g.consoleModelIds.forEach((m) => !consoleIds.has(m) && issues.push(`guide ${g.id}: unknown console ${m}`));
    g.sourceRefs.forEach((r) => !refIds.has(r) && issues.push(`guide ${g.id}: unknown sourceRef ${r}`));
    if ((g.status === 'docs-verified' || g.status === 'hardware-tested') && g.sourceRefs.length === 0) issues.push(`guide ${g.id}: verified guide without sources`);
    if (g.status === 'hardware-tested' && !g.verifiedOnHardware) issues.push(`guide ${g.id}: hardware-tested but verifiedOnHardware=false`);
  }
  for (const p of consolePacks) {
    p.guideIds.forEach((g) => !guideIds.has(g) && issues.push(`pack ${p.id}: unknown guide ${g}`));
    p.consoleModelIds.forEach((m) => !consoleIds.has(m) && issues.push(`pack ${p.id}: unknown console ${m}`));
  }
  for (const m of consoleModels) m.availablePackIds.forEach((p) => !packIds.has(p) && issues.push(`console ${m.id}: unknown pack ${p}`));
  for (const s of symptoms) s.cardIds.forEach((c) => !cardById.has(c) && issues.push(`symptom ${s.id}: unknown card ${c}`));

  if (import.meta.env?.DEV && issues.length) console.warn('[SoundCheck] content issues', issues);
  return issues;
}

export { sources, sourceById, consoleModels, consoleTasks, consoleGuides, consolePacks, sourceRefs, symptoms, glossary };
