import type { Card } from '../schema';

type CardInput = Omit<Card, 'editorialStatus' | 'updatedAt' | 'symptomIds' | 'applicableGenres' | 'relatedCardIds' | 'sourceRefs' | 'tags'> &
  Partial<Pick<Card, 'editorialStatus' | 'updatedAt' | 'symptomIds' | 'applicableGenres' | 'relatedCardIds' | 'sourceRefs' | 'tags'>>;

/** Fills editorial defaults. All seed content is original practical advice, status "draft" until a human reviews it. */
export function card(input: CardInput): Card {
  return {
    editorialStatus: 'draft',
    updatedAt: '2026-12-31',
    symptomIds: [],
    applicableGenres: [],
    relatedCardIds: [],
    sourceRefs: [],
    tags: [],
    ...input
  };
}

export const p = (label: string, value: string, context?: string) => (context ? { label, value, context } : { label, value });
export const br = (cond: string, then: string) => ({ if: cond, then });
