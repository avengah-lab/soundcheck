import { describe, expect, it } from 'vitest';
import { answerOffline } from './local';
import { askOnline } from './online';
import type { CoachResponse } from './coachContract';

const jsonResponse = (status: number, body: unknown) => (async () => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })) as unknown as typeof fetch;
const goodBody = (citations: string[], retrievedIds: string[], provider = 'mock'): CoachResponse => ({
  provider, retrievedIds,
  answer: { title: 'Compressor', doThis: ['Press SEL'], listenFor: [], next: 'Compare', citations, unknowns: [] }
});

describe('offline assistant', () => {
  it('gives verified M32 steps with citations', () => {
    const a = answerOffline('how do I set the compressor', 'midas-m32');
    expect(a.verified).toBe(true);
    expect(a.citations.length).toBeGreaterThan(0);
    expect(a.doThis.join(' ')).toMatch(/COMP/);
  });
  it('falls back to labelled general guidance for an unverified model', () => {
    const a = answerOffline('compressor', 'yamaha-cl5');
    expect(a.verified).toBe(false);
    expect(a.citations).toEqual([]);
    expect(a.unknowns.join(' ')).toMatch(/No verified/);
  });
  it('routes symptoms to troubleshooting', () => {
    const a = answerOffline('monitor feedback', 'unknown');
    expect(a.links.some((l) => l.kind === 'symptom')).toBe(true);
  });
  it('says so when nothing matches', () => {
    expect(answerOffline('zzzqqq', 'unknown').title).toBe('No local match');
  });
});

describe('online coach adapter', () => {
  const req = { question: 'how do I set the compressor', consoleModelId: 'midas-m32' };
  it('no server / not configured → explicit unavailable state', async () => {
    const r = await askOnline(req, { fetchImpl: jsonResponse(404, {}) });
    expect(r).toMatchObject({ ok: false, reason: 'unavailable' });
    const r2 = await askOnline(req, { fetchImpl: jsonResponse(503, {}) });
    expect(r2).toMatchObject({ ok: false, reason: 'unavailable' });
  });
  it('network error → local fallback message', async () => {
    const r = await askOnline(req, { fetchImpl: (async () => { throw new TypeError('Failed to fetch'); }) as unknown as typeof fetch });
    expect(r.ok).toBe(false);
  });
  it('rejects citations that were not retrieved', async () => {
    const r = await askOnline(req, { fetchImpl: jsonResponse(200, goodBody(['m32-um-dyn-tab', 'made-up-ref'], ['m32-um-dyn-tab'])) });
    expect(r).toMatchObject({ ok: false, reason: 'invalid' });
  });
  it('rejects malformed responses', async () => {
    const r = await askOnline(req, { fetchImpl: jsonResponse(200, { hello: 'world' }) });
    expect(r).toMatchObject({ ok: false, reason: 'invalid' });
  });
  it('uncited answers are never marked verified', async () => {
    const r = await askOnline(req, { fetchImpl: jsonResponse(200, goodBody([], ['task:compressor'], 'anthropic')) });
    expect(r.ok && r.answer.verified).toBe(false);
  });
  it('answers citing verified, retrieved manual refs are marked verified', async () => {
    const r = await askOnline(req, { fetchImpl: jsonResponse(200, goodBody(['m32-um-dyn-tab'], ['guide:m32-compressor', 'm32-um-dyn-tab'])) });
    expect(r.ok && r.answer.verified).toBe(true);
    expect(r.ok && r.answer.source).toBe('mock');
  });
  it('validates question length before sending', async () => {
    const r = await askOnline({ question: 'x', consoleModelId: 'midas-m32' }, { fetchImpl: jsonResponse(200, {}) });
    expect(r).toMatchObject({ ok: false, reason: 'invalid' });
  });
});
