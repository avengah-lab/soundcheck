import { coachRequest, coachResponse, validateCitations, type CoachRequest } from './coachContract';
import type { CoachAnswer } from './local';
import { sourceRefById } from '../../data/consoles/sourceRefs';
import { consoleGuides } from '../../data/consoles/guides';

export type OnlineResult = { ok: true; answer: CoachAnswer } | { ok: false; reason: 'offline' | 'unavailable' | 'invalid' | 'error'; message: string };

const verifiedRefIds = new Set(consoleGuides.filter((g) => g.status === 'docs-verified' || g.status === 'hardware-tested').flatMap((g) => g.sourceRefs));

/**
 * Optional online coach. Sends only the question, console model id and task id — never artist/show data.
 * Endpoint is same-origin /api/coach (proxied in dev to the local coach server). No API keys in the browser.
 */
export async function askOnline(req: CoachRequest, opts: { timeoutMs?: number; fetchImpl?: typeof fetch } = {}): Promise<OnlineResult> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, reason: 'offline', message: 'You are offline. Showing offline guidance.' };
  const parsed = coachRequest.safeParse(req);
  if (!parsed.success) return { ok: false, reason: 'invalid', message: 'Question must be 2–500 characters.' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 20000);
  try {
    const res = await (opts.fetchImpl ?? fetch)(`${import.meta.env.BASE_URL}api/coach`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(parsed.data), signal: ctrl.signal
    });
    if (res.status === 404 || res.status === 502 || res.status === 503) return { ok: false, reason: 'unavailable', message: 'The online coach is not running or not configured. Showing offline guidance.' };
    if (!res.ok) return { ok: false, reason: 'error', message: `Coach error (${res.status}). Showing offline guidance.` };
    const body = coachResponse.safeParse(await res.json());
    if (!body.success) return { ok: false, reason: 'invalid', message: 'The coach returned an unexpected format, so it was discarded.' };
    const cites = validateCitations(body.data);
    if (!cites.valid) return { ok: false, reason: 'invalid', message: `The coach cited sources it was not given (${cites.invalid.join(', ')}); answer discarded.` };
    const a = body.data.answer;
    const verified = a.citations.length > 0 && a.citations.every((c) => verifiedRefIds.has(c) && sourceRefById.has(c));
    return {
      ok: true,
      answer: { source: body.data.provider === 'mock' ? 'mock' : 'online', title: a.title, doThis: a.doThis, listenFor: a.listenFor, next: a.next, verified, citations: a.citations.filter((c) => sourceRefById.has(c)), unknowns: a.unknowns, links: [] }
    };
  } catch (e) {
    return { ok: false, reason: (e as Error).name === 'AbortError' ? 'error' : 'unavailable', message: 'Could not reach the online coach. Showing offline guidance.' };
  } finally {
    clearTimeout(timer);
  }
}
