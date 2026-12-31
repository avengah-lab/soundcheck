import type { Card, ConsoleTask, GlossaryTerm, Symptom } from '../data/schema';
import { cards, processorLabels, sourceById, symptoms, consoleTasks, glossary } from '../data';

/**
 * Deterministic offline keyword search with a synonym map.
 * Tokens are normalised (lower-case, light stemming), expanded through synonym groups, and matched
 * against weighted fields. Results rank by number of query terms matched, then by weighted score, then by title.
 */
const SYNONYM_GROUPS: string[][] = [
  ['vocal', 'vox', 'voice', 'singer', 'singing', 'lead'],
  ['mud', 'muddy', 'boomy', 'boom', 'woolly', 'murky', 'muffled', 'cloudy'],
  ['breath', 'breathing', 'breaths', 'inhale', 'gasp'],
  ['compressor', 'compression', 'comp', 'compress', 'dynamics', 'squash'],
  ['gate', 'gating', 'expander', 'expand'],
  ['prefader', 'pre-fader', 'pre', 'tap'],
  ['postfader', 'post-fader', 'post'],
  ['feedback', 'squeal', 'howl', 'ring', 'ringing', 'whistle', 'screech'],
  ['sibilance', 'sibilant', 'ess', 'esses', 'deesser', 'de-esser', 'deess', 'spitty'],
  ['kick', 'bd', 'kik'],
  ['bass', 'low', 'sub'],
  ['track', 'tracks', 'playback', 'backing', 'stems', 'ableton', 'laptop'],
  ['reverb', 'verb', 'plate', 'hall', 'wet'],
  ['delay', 'echo', 'slapback', 'slap'],
  ['iem', 'in-ear', 'inear', 'ears', 'iems'],
  ['monitor', 'wedge', 'foldback', 'aux'],
  ['harsh', 'brittle', 'piercing', 'shrill', 'edgy', 'fizzy'],
  ['quiet', 'low', 'weak', 'soft'],
  ['punch', 'thump', 'impact', 'attack'],
  ['clip', 'clipping', 'distortion', 'distorted', 'overload'],
  ['gain', 'trim', 'preamp', 'headroom'],
  ['patch', 'routing', 'route', 'signal'],
  ['eq', 'equaliser', 'equalizer', 'filter', 'hpf', 'cut'],
  ['buried', 'masked', 'masking', 'lost', 'hidden'],
  ['mc', 'speech', 'announcer', 'host', 'presenter', 'talk'],
  ['guitar', 'gtr'],
  ['keys', 'keyboard', 'synth', 'pad', 'pads', 'piano'],
  ['dca', 'vca'],
  ['phantom', '48v'],
  ['sidechain', 'key', 'ducking', 'duck'],
  ['mono', 'stereo', 'cancellation', 'phase', 'polarity']
];
const STOP = new Set(['a', 'an', 'the', 'is', 'my', 'no', 'not', 'too', 'and', 'or', 'of', 'on', 'in', 'to', 'for', 'with', 'it', 'its', 'lacks', 'lacking', 'how', 'do', 'i', 'what', 'sounds', 'sound', 'very']);

export function normalize(token: string): string {
  let t = token.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9-]/g, '');
  if (t.length > 5 && t.endsWith('ing')) t = t.slice(0, -3);
  else if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) t = t.slice(0, -1);
  return t;
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[\s/,.;:()!?"]+/)
    .map(normalize)
    .filter((t) => t.length > 0);
}

const synonymIndex = new Map<string, Set<string>>();
for (const group of SYNONYM_GROUPS) {
  const norm = group.map(normalize);
  for (const w of norm) {
    const set = synonymIndex.get(w) ?? new Set<string>();
    norm.forEach((x) => set.add(x));
    synonymIndex.set(w, set);
  }
}
export const expand = (t: string): Set<string> => synonymIndex.get(t) ?? new Set([t]);

export type SearchKind = 'card' | 'symptom' | 'task' | 'term';
export type SearchDoc = { kind: SearchKind; id: string; title: string; subtitle: string; fields: { tokens: Set<string>; weight: number }[] };

const field = (text: string | string[], weight: number) => ({ tokens: new Set(tokenize(Array.isArray(text) ? text.join(' ') : text)), weight });

function cardDoc(c: Card, note?: string): SearchDoc {
  const srcNames = c.sourceIds.map((s) => sourceById.get(s));
  const symptomText = c.symptomIds.flatMap((id) => {
    const s = symptoms.find((x) => x.id === id);
    return s ? [s.name, ...s.aliases] : [];
  });
  return {
    kind: 'card',
    id: c.id,
    title: c.title,
    subtitle: `${processorLabels[c.processorType]} · ${srcNames.map((s) => s?.name).join(', ')}`,
    fields: [
      field(c.title, 6),
      field([processorLabels[c.processorType], c.processorType], 4),
      field(srcNames.flatMap((s) => (s ? [s.name, ...s.aliases] : [])), 4),
      field(c.tags, 3),
      field(symptomText, 3),
      field(c.shortDescription, 2),
      field([...c.summaryParameters.map((p) => `${p.label} ${p.value}`), ...c.listenFor, ...c.startingSteps, ...c.adjustmentBranches.map((b) => `${b.if} ${b.then}`)], 1),
      ...(note ? [field(note, 2)] : [])
    ]
  };
}
const symptomDoc = (s: Symptom): SearchDoc => ({
  kind: 'symptom', id: s.id, title: s.name, subtitle: 'Troubleshooting',
  fields: [field(s.name, 6), field(s.aliases, 4), field([...s.quickChecks, ...s.likelyCauses], 1)]
});
const taskDoc = (t: ConsoleTask): SearchDoc => ({
  kind: 'task', id: t.id, title: t.name, subtitle: 'Console task',
  fields: [field(t.name, 5), field(t.aliases, 4), field(t.objective, 2)]
});
const termDoc = (t: GlossaryTerm): SearchDoc => ({
  kind: 'term', id: t.id, title: t.labels, subtitle: `Terminology · ${t.concept}`,
  fields: [field(t.labels, 5), field(t.aliases, 4), field(t.concept, 3), field(t.meaning, 1)]
});

export function buildIndex(notes: Record<string, string> = {}): SearchDoc[] {
  return [...cards.map((c) => cardDoc(c, notes[c.id])), ...symptoms.map(symptomDoc), ...consoleTasks.map(taskDoc), ...glossary.map(termDoc)];
}

export type SearchHit = { doc: SearchDoc; matched: number; score: number };

function matchToken(q: string, tokens: Set<string>): boolean {
  if (tokens.has(q)) return true;
  if (q.length >= 4) for (const t of tokens) if (t.startsWith(q)) return true;
  return false;
}

export function search(query: string, index: SearchDoc[], opts: { kinds?: SearchKind[]; limit?: number } = {}): SearchHit[] {
  const qTokens = tokenize(query).filter((t) => !STOP.has(t));
  if (!qTokens.length) return [];
  const hits: SearchHit[] = [];
  for (const doc of index) {
    if (opts.kinds && !opts.kinds.includes(doc.kind)) continue;
    let matched = 0;
    let score = 0;
    for (const q of qTokens) {
      let best = 0;
      for (const variant of expand(q)) {
        const exact = variant === q;
        for (const f of doc.fields) {
          if (matchToken(variant, f.tokens)) best = Math.max(best, f.weight * (exact ? 1 : 0.8));
        }
      }
      if (best > 0) {
        matched++;
        score += best;
      }
    }
    const needed = qTokens.length <= 2 ? qTokens.length : Math.ceil(qTokens.length * 0.6);
    if (matched >= needed) hits.push({ doc, matched, score });
  }
  hits.sort((a, b) => b.matched - a.matched || b.score - a.score || a.doc.title.localeCompare(b.doc.title));
  return hits.slice(0, opts.limit ?? 50);
}
