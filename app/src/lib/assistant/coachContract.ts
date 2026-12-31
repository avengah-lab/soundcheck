import { z } from 'zod';

/** Shared request/response contract between the browser and the optional coach server. */
export const coachRequest = z.object({
  question: z.string().min(2).max(500),
  consoleModelId: z.string().max(60),
  taskId: z.string().max(60).optional()
});
export type CoachRequest = z.infer<typeof coachRequest>;

export const coachResponse = z.object({
  provider: z.string(),
  answer: z.object({
    title: z.string().max(120),
    doThis: z.array(z.string().max(400)).max(8),
    listenFor: z.array(z.string().max(300)).max(5),
    next: z.string().max(400),
    citations: z.array(z.string()).max(10),
    unknowns: z.array(z.string().max(300)).max(5)
  }),
  retrievedIds: z.array(z.string())
});
export type CoachResponse = z.infer<typeof coachResponse>;

/** A citation is only valid if the server actually retrieved that document for this request. */
export function validateCitations(r: CoachResponse): { valid: boolean; invalid: string[] } {
  const allowed = new Set(r.retrievedIds);
  const invalid = r.answer.citations.filter((c) => !allowed.has(c));
  return { valid: invalid.length === 0, invalid };
}
