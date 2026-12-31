import { buildIndex, search } from '../search';
import { cardById, consoleTasks, symptoms } from '../../data';
import { findGuide, isAuthoritative } from '../../data/consoles/guides';
import { consoleById, UNKNOWN_CONSOLE_ID } from '../../data/consoles/models';
import { taskById } from '../../data/consoles/tasks';

export type CoachAnswer = {
  source: 'offline' | 'online' | 'mock';
  title: string;
  doThis: string[];
  listenFor: string[];
  next: string;
  verified: boolean;
  citations: string[]; // sourceRef ids
  unknowns: string[];
  links: { kind: 'card' | 'task' | 'symptom'; id: string; label: string }[];
};

const index = buildIndex();

/** Deterministic, always-available assistant. Never invents control paths: exact steps only come from verified guides. */
export function answerOffline(question: string, consoleModelId: string): CoachAnswer {
  const hits = search(question, index, { limit: 8 });
  const consoleModel = consoleById.get(consoleModelId);
  const consoleName = consoleModel && consoleModel.id !== UNKNOWN_CONSOLE_ID ? `${consoleModel.manufacturer} ${consoleModel.model}` : null;
  const symptomHit = hits.find((h) => h.doc.kind === 'symptom');
  const taskHit = hits.find((h) => h.doc.kind === 'task');
  const cardHit = hits.find((h) => h.doc.kind === 'card');
  const top = hits[0];

  if (!top) {
    return {
      source: 'offline', title: 'No local match', doThis: ['Try simpler words: a source ("kick"), a processor ("compressor") or a symptom ("feedback").'],
      listenFor: [], next: 'Browse the library or troubleshooting list.', verified: false, citations: [], unknowns: ['Nothing in the offline reference matched this question.'], links: []
    };
  }

  if (symptomHit && top.doc.kind === 'symptom') {
    const s = symptoms.find((x) => x.id === symptomHit.doc.id)!;
    return {
      source: 'offline', title: s.name, doThis: s.fixes.slice(0, 3).map((f) => f.change), listenFor: s.quickChecks.slice(0, 3), next: s.next,
      verified: false, citations: [], unknowns: [],
      links: [{ kind: 'symptom', id: s.id, label: `Troubleshoot: ${s.name}` }, ...s.cardIds.slice(0, 2).map((id) => ({ kind: 'card' as const, id, label: cardById.get(id)?.title ?? id }))]
    };
  }

  const taskId = taskHit?.doc.id ?? (cardHit ? cardById.get(cardHit.doc.id)?.consoleTaskId : undefined);
  const task = taskId ? taskById.get(taskId) : undefined;
  const guide = task ? findGuide(consoleModelId, task.id) : undefined;
  const card = cardHit ? cardById.get(cardHit.doc.id) : task?.cardId ? cardById.get(task.cardId) : undefined;
  const links: CoachAnswer['links'] = [];
  if (task) links.push({ kind: 'task', id: task.id, label: `Console task: ${task.name}` });
  if (card) links.push({ kind: 'card', id: card.id, label: card.title });

  if (task && guide && isAuthoritative(guide)) {
    return {
      source: 'offline', title: `${task.name} on ${consoleName}`, doThis: guide.steps.map((s) => s.action), listenFor: card?.listenFor.slice(0, 2) ?? guide.verify,
      next: guide.verify[0] ?? 'Compare before/after at similar level.', verified: true, citations: guide.sourceRefs, unknowns: guide.firmwareRange.startsWith('Not stated') ? ['Firmware applicability is not stated in the manual.'] : [], links
    };
  }
  const unknowns: string[] = [];
  if (task) unknowns.push(consoleName ? `No verified ${consoleName} walkthrough for "${task.name}" yet — general steps shown.` : 'No console selected — general steps shown.');
  return {
    source: 'offline',
    title: card ? card.title : task?.name ?? top.doc.title,
    doThis: task ? task.generalSteps : card?.startingSteps ?? [],
    listenFor: card?.listenFor.slice(0, 3) ?? [],
    next: card?.adjustmentBranches[0] ? `If ${card.adjustmentBranches[0].if.toLowerCase()}: ${card.adjustmentBranches[0].then}` : 'Open the full card for adjustment steps.',
    verified: false, citations: [], unknowns, links
  };
}

export const allTaskNames = consoleTasks.map((t) => t.name);
