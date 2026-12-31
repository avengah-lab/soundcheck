import { z } from 'zod';

/** Bump when the shape of bundled content changes. */
export const CONTENT_VERSION = '2026.12.31-1';

export const editorialStatus = z.enum(['draft', 'reviewed']);

export const processorType = z.enum([
  'eq',
  'compression',
  'gate',
  'deesser',
  'reverb',
  'delay',
  'dynamics',
  'routing',
  'gain',
  'feedback',
  'monitoring'
]);
export type ProcessorType = z.infer<typeof processorType>;

export const sourceRef = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  publisher: z.string().min(1),
  url: z.url(),
  documentRevision: z.string().min(1),
  section: z.string().min(1),
  page: z.string().optional(),
  checkedAt: z.iso.date(),
  notes: z.string().default('')
});
export type SourceRef = z.infer<typeof sourceRef>;

export const eqBand = z.object({
  type: z.enum(['hpf', 'lpf', 'peak', 'lowShelf', 'highShelf']),
  freq: z.number().min(20).max(20000),
  gain: z.number().min(-18).max(18).optional(),
  q: z.number().min(0.1).max(20).optional(),
  /** dB/octave for pass filters */
  slope: z.union([z.literal(6), z.literal(12), z.literal(18), z.literal(24)]).optional(),
  note: z.string().optional()
});
export type EqBand = z.infer<typeof eqBand>;

export const eqRegion = z.object({
  fromHz: z.number().min(20).max(20000),
  toHz: z.number().min(20).max(20000),
  label: z.string().min(1),
  /** what this region typically affects for this source */
  effect: z.enum(['weight', 'mud', 'body', 'boxy', 'presence', 'harsh', 'air', 'sibilance', 'attack', 'definition', 'other'])
});
export type EqRegion = z.infer<typeof eqRegion>;

export const eqExample = z.object({
  /** response = computed from exact bands; regions = illustrative map of where to look */
  kind: z.enum(['response', 'regions']),
  bands: z.array(eqBand).optional(),
  regions: z.array(eqRegion).optional(),
  caption: z.string().min(1)
});
export type EqExample = z.infer<typeof eqExample>;

export const summaryParameter = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  unit: z.string().optional(),
  context: z.string().optional()
});

export const adjustmentBranch = z.object({ if: z.string().min(1), then: z.string().min(1) });

export const card = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  shortDescription: z.string().min(1),
  sourceIds: z.array(z.string()).min(1),
  processorType,
  tags: z.array(z.string()),
  symptomIds: z.array(z.string()).default([]),
  summaryParameters: z.array(summaryParameter).min(1).max(5),
  eqExample: eqExample.optional(),
  /** Illustrative static transfer curve for compression cards. Threshold is a placeholder: real thresholds are signal-dependent. */
  transfer: z.object({ ratio: z.number().min(1).max(40), kneeDb: z.number().min(0).max(24).default(0) }).optional(),
  listenFor: z.array(z.string()).min(1),
  startingSteps: z.array(z.string()).min(2),
  adjustmentBranches: z.array(adjustmentBranch).min(1),
  safetyNotes: z.array(z.string()).min(1),
  applicableGenres: z.array(z.string()).default([]),
  /** Console task this card maps to for "On my console". */
  consoleTaskId: z.string().optional(),
  relatedCardIds: z.array(z.string()).default([]),
  sourceRefs: z.array(z.string()).default([]),
  editorialStatus,
  updatedAt: z.iso.date()
});
export type Card = z.infer<typeof card>;

export const audioSource = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  group: z.enum(['vocals', 'drums', 'instruments', 'utility']),
  /** Short channel label, written like console tape (e.g. LD VOX). */
  icon: z.string(),
  kind: z.enum(['vocal', 'drum', 'bass', 'keys', 'guitar', 'monitor']),
  aliases: z.array(z.string()),
  /** Processor types that are rarely needed for this source, with the reason shown in the UI. */
  rarelyNeeded: z.array(z.object({ processor: processorType, reason: z.string() })).default([])
});
export type AudioSource = z.infer<typeof audioSource>;

export const consoleModel = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  manufacturer: z.string(),
  model: z.string(),
  firmwareRange: z.string().optional(),
  interface: z.string(),
  aliases: z.array(z.string()).default([]),
  availablePackIds: z.array(z.string()).default([]),
  notes: z.string().optional()
});
export type ConsoleModel = z.infer<typeof consoleModel>;

export const guideStatus = z.enum(['docs-verified', 'hardware-tested', 'needs-verification', 'general-guidance']);
export type GuideStatus = z.infer<typeof guideStatus>;

export const consoleTask = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  objective: z.string(),
  cardId: z.string().optional(),
  aliases: z.array(z.string()).default([]),
  /** Generic, model-agnostic procedure shown when no model guide exists. */
  generalSteps: z.array(z.string()).min(2),
  caution: z.string().optional()
});
export type ConsoleTask = z.infer<typeof consoleTask>;

export const guideStep = z.object({ action: z.string().min(1), expected: z.string().optional(), caution: z.string().optional() });

export const consoleGuide = z.object({
  id: z.string(),
  consoleModelIds: z.array(z.string()).min(1),
  taskId: z.string(),
  firmwareRange: z.string(),
  interface: z.string(),
  prerequisites: z.array(z.string()),
  steps: z.array(guideStep).min(1),
  verify: z.array(z.string()),
  revert: z.array(z.string()),
  sourceRefs: z.array(z.string()),
  status: guideStatus,
  verifiedOnHardware: z.boolean().default(false),
  lastReviewed: z.iso.date(),
  editorNote: z.string().optional()
});
export type ConsoleGuide = z.infer<typeof consoleGuide>;

export const consolePack = z.object({
  id: z.string(),
  title: z.string(),
  consoleModelIds: z.array(z.string()),
  version: z.string(),
  sourceDate: z.iso.date(),
  guideIds: z.array(z.string())
});
export type ConsolePack = z.infer<typeof consolePack>;

export const symptom = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  aliases: z.array(z.string()),
  emergency: z.boolean().default(false),
  /** Where the problem usually lives. */
  layer: z.array(z.enum(['source', 'channel', 'bus', 'output', 'room'])),
  quickChecks: z.array(z.string()).min(1),
  likelyCauses: z.array(z.string()).min(1),
  /** One reversible change at a time, each with how to verify. */
  fixes: z.array(z.object({ change: z.string(), verify: z.string() })).min(1),
  next: z.string(),
  cardIds: z.array(z.string()).default([]),
  avoid: z.array(z.string()).default([])
});
export type Symptom = z.infer<typeof symptom>;

export const glossaryTerm = z.object({
  id: z.string(),
  concept: z.string(),
  labels: z.string(),
  meaning: z.string(),
  aliases: z.array(z.string()).default([])
});
export type GlossaryTerm = z.infer<typeof glossaryTerm>;

/* ---------- User data (stored locally, separate from release content) ---------- */

export const USER_SCHEMA_VERSION = 2;

export const artistProfile = z.object({
  id: z.string(),
  name: z.string().min(1),
  sample: z.boolean().default(false),
  notes: z.string().default(''),
  channels: z.array(z.object({ name: z.string(), source: z.string().default(''), notes: z.string().default('') })).default([]),
  playback: z.string().default(''),
  monitoring: z.string().default(''),
  preferences: z.string().default(''),
  linkedCardIds: z.array(z.string()).default([]),
  updatedAt: z.string()
});
export type ArtistProfile = z.infer<typeof artistProfile>;

export const checklistItem = z.object({ id: z.string(), title: z.string(), detail: z.string().default(''), minutes: z.number().min(0).default(1) });

export const showPlan = z.object({
  id: z.string(),
  name: z.string().default(''),
  eventDate: z.string().optional(),
  venue: z.string().default(''),
  role: z.enum(['FOH', 'Monitors', 'FOH + monitors']).default('FOH'),
  consoleModelId: z.string().default('unknown'),
  artistId: z.string().default(''),
  changeoverMinutes: z.number().min(0).max(600).default(15),
  channelCount: z.number().min(0).max(256).default(0),
  playbackSetup: z.string().default(''),
  checklistItems: z.array(checklistItem),
  completedIds: z.array(z.string()).default([]),
  patchNotes: z.string().default(''),
  monitorNotes: z.string().default(''),
  updatedAt: z.string()
});
export type ShowPlan = z.infer<typeof showPlan>;

export const preferences = z.object({
  theme: z.enum(['dark', 'daylight']).default('dark'),
  largeText: z.boolean().default(false),
  selectedConsoleId: z.string().default('unknown'),
  favoriteConsoleIds: z.array(z.string()).default([]),
  aiConsent: z.boolean().default(false)
});
export type Preferences = z.infer<typeof preferences>;

export const userExport = z.object({
  app: z.literal('soundcheck'),
  schemaVersion: z.number().int().min(1),
  exportedAt: z.string(),
  favorites: z.array(z.string()).default([]),
  notes: z.record(z.string(), z.string()).default({}),
  history: z.array(z.object({ cardId: z.string(), at: z.number() })).default([]),
  preferences: preferences.partial().default({}),
  artists: z.array(artistProfile).default([]),
  shows: z.array(showPlan).default([]),
  cachedPackIds: z.array(z.string()).default([])
});
export type UserExport = z.infer<typeof userExport>;
