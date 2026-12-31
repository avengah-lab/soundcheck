// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import { server } from './coach-server';
import { coachResponse, validateCitations } from '../src/lib/assistant/coachContract';

let base = '';
beforeAll(async () => {
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise<void>((r) => server.close(() => r())));

const post = (body: unknown) => fetch(`${base}/api/coach`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) });

describe('coach server (mock provider)', () => {
  it('answers with retrieved, valid citations for a verified model', async () => {
    const res = await post({ question: 'set up the compressor', consoleModelId: 'midas-m32' });
    expect(res.status).toBe(200);
    const body = coachResponse.parse(await res.json());
    expect(body.provider).toBe('mock');
    expect(body.answer.citations.length).toBeGreaterThan(0);
    expect(validateCitations(body).valid).toBe(true);
  });
  it('returns no citations and an unknown note for an unverified model', async () => {
    const body = coachResponse.parse(await (await post({ question: 'compressor', consoleModelId: 'yamaha-cl5' })).json());
    expect(body.answer.citations).toEqual([]);
    expect(body.answer.unknowns.length).toBeGreaterThan(0);
  });
  it('rejects invalid and oversized requests', async () => {
    expect((await post({ question: '' })).status).toBe(400);
    expect((await post('x'.repeat(10_000))).status).toBe(413);
  });
  it('404s other routes', async () => {
    expect((await fetch(`${base}/api/other`)).status).toBe(404);
  });
});
