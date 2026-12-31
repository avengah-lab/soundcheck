import type { ArtistProfile, ShowPlan } from './schema';

export const defaultChecklist = [
  { id: 'patch', title: 'Verify input patch and routing', detail: 'Sources, stagebox, outputs and channel assignments. Line-check every input.', minutes: 3 },
  { id: 'power', title: 'Power & phantom safety', detail: 'Phantom only where needed, switched with channels muted. Check stage power for backline/playback.', minutes: 1 },
  { id: 'gain', title: 'Set safe input gain', detail: 'Performance-level signals; leave headroom. Agree gain ownership if preamps are shared.', minutes: 3 },
  { id: 'monitors', title: 'Confirm monitor mixes', detail: 'Wedges, IEMs and click routing with each performer. Click never to FOH.', minutes: 3 },
  { id: 'playback', title: 'Confirm playback', detail: 'Tracks L/R, click/cues routing, levels and failover test.', minutes: 2 },
  { id: 'processing', title: 'Apply essential processing', detail: 'HPFs, corrective EQ, moderate dynamics. Starting points only.', minutes: 2 },
  { id: 'balance', title: 'Build FOH balance', detail: 'Clear vocals, rhythm and playback level.', minutes: 2 },
  { id: 'save', title: 'Verify scene, mutes and save', detail: 'FX, DCAs, mute groups, output levels. Save the show; check recall safes.', minutes: 1 }
];

const now = '2026-12-31T00:00:00.000Z';

export const sampleArtists: ArtistProfile[] = [
  {
    id: 'sample-art', name: 'A.R.T', sample: true,
    notes: 'Example profile — three R&B/reggae vocalists, often with backing tracks. Not a confirmed current rider; edit to match.',
    channels: [
      { name: 'Lead / vocal 1', source: 'Handheld dynamic', notes: '' },
      { name: 'Vocal 2', source: 'Handheld dynamic', notes: '' },
      { name: 'Vocal 3', source: 'Handheld dynamic', notes: '' },
      { name: 'Tracks L', source: 'Playback DI', notes: '' },
      { name: 'Tracks R', source: 'Playback DI', notes: '' }
    ],
    playback: 'Stereo tracks L/R; click to IEMs only (confirm per show).',
    monitoring: '3 front wedges; IEMs as required.',
    preferences: 'Individual vocal processing per singer; keep harmonies blended behind lead.',
    linkedCardIds: ['lead-vocal-eq', 'lead-vocal-comp', 'bgv-eq', 'tracks-vocal-space'],
    updatedAt: now
  },
  {
    id: 'sample-tp', name: 'Tomorrow People', sample: true,
    notes: 'Example profile — full live band with playback redundancy. Confirm the rider at each show.',
    channels: ['Kick', 'Snare', 'Bass DI', 'Guitar', 'Keys L', 'Keys R', 'Tracks L', 'Tracks R', 'Vocals'].map((name) => ({ name, source: '', notes: '' })),
    playback: 'Redundant playback rigs; test failover before doors.',
    monitoring: 'Confirm rider at each show.',
    preferences: '',
    linkedCardIds: ['kick-eq', 'bass-eq', 'tracks-routing'],
    updatedAt: now
  }
];

export function newShow(id: string, consoleModelId = 'unknown'): ShowPlan {
  return {
    id, name: '', venue: '', role: 'FOH', consoleModelId, artistId: 'sample-art', changeoverMinutes: 15, channelCount: 0,
    playbackSetup: '', checklistItems: defaultChecklist.map((c) => ({ ...c })), completedIds: [], patchNotes: '', monitorNotes: '',
    updatedAt: new Date().toISOString()
  };
}
