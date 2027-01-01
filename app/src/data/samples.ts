import type { ShowPlan } from './schema';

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

/** IDs of the example profiles older versions seeded; removed on load. */
export const RETIRED_SAMPLE_ARTIST_IDS = ['sample-art', 'sample-tp'];

export function newShow(id: string, consoleModelId = 'unknown'): ShowPlan {
  return {
    id, name: '', venue: '', role: 'FOH', consoleModelId, artistId: '', changeoverMinutes: 15, channelCount: 0,
    playbackSetup: '', checklistItems: defaultChecklist.map((c) => ({ ...c })), completedIds: [], patchNotes: '', monitorNotes: '',
    updatedAt: new Date().toISOString()
  };
}
