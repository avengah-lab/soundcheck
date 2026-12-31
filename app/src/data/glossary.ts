import type { GlossaryTerm } from './schema';

export const glossary: GlossaryTerm[] = [
  { id: 'dca', concept: 'Group level control', labels: 'DCA / VCA', meaning: 'Controls the level of several channels without summing their audio. Monitor sends are only affected if they are post-fader.', aliases: ['dca', 'vca'] },
  { id: 'aux', concept: 'Monitor mix', labels: 'AUX / MIX / Mix Bus / FlexMix', meaning: 'A bus that sums input sends to a monitor (wedge/IEM) or other output. Some consoles let a mix bus act as aux, subgroup or matrix.', aliases: ['aux', 'mix', 'flexmix', 'mixbus'] },
  { id: 'solo', concept: 'Listen to a channel', labels: 'PFL / AFL / Solo / PAFL / Cue', meaning: 'Listen on headphones at a chosen tap point without changing the audience mix. Verify solo-in-place is off.', aliases: ['pfl', 'afl', 'pafl', 'cue', 'solo'] },
  { id: 'scene', concept: 'Saved configuration', labels: 'Scene / Snapshot / Show / Cue', meaning: 'Stores console parameters. Scope, recall safes and filters vary — a recall can change gain and patch.', aliases: ['scene', 'snapshot', 'show'] },
  { id: 'safe', concept: 'Protect from recall', labels: 'Recall Safe / Isolate / Safes', meaning: 'Excludes channels or parameters from scene recall.', aliases: ['recall safe', 'isolate', 'safes'] },
  { id: 'patch', concept: 'Input routing', labels: 'Patch / Soft Patch / Input Source', meaning: 'Maps a physical or network source to a logical channel.', aliases: ['patch', 'soft patch'] },
  { id: 'key', concept: 'External compressor trigger', labels: 'External Key / Sidechain / Key In', meaning: 'Another signal controls when a compressor or gate acts (e.g. vocal ducks tracks).', aliases: ['sidechain', 'key'] },
  { id: 'fx', concept: 'Effects', labels: 'FX Rack / Effects Engine / Virtual Rack', meaning: 'Effect processors fed by sends or inserts; slots are often limited.', aliases: ['fx rack', 'effects'] },
  { id: 'matrix', concept: 'Output submix', labels: 'Matrix', meaning: 'Combines buses (and sometimes inputs) for fills, delays, broadcast or recording feeds.', aliases: ['matrix', 'mtx'] },
  { id: 'gain-trim', concept: 'Gain vs trim', labels: 'Gain / HA Gain / Trim / Digital Gain', meaning: 'Gain is the analogue preamp amplification; trim is usually a digital level offset after conversion. On shared stage racks, one console may own gain while others use trim.', aliases: ['trim', 'ha', 'head amp', 'digital gain'] },
  { id: 'gain-comp', concept: 'Shared-gain tracking', labels: 'Gain Compensation / Gain Tracking', meaning: 'Keeps the level at one console steady when another changes the shared preamp gain. Availability and naming vary.', aliases: ['gain compensation', 'gain tracking'] },
  { id: 'tap', concept: 'Where a send is taken', labels: 'Tap point / Pre / Post / Pre-EQ / Post-EQ', meaning: 'The point in the channel path a send is taken from. Pre-fader is not always pre-EQ.', aliases: ['tap', 'pre fader', 'post fader'] },
  { id: 'insert', concept: 'Insert processing', labels: 'Insert / Insert Point', meaning: 'Puts a processor in series in a channel or bus path, rather than on a send.', aliases: ['insert'] },
  { id: 'sof', concept: 'Sends on faders', labels: 'Sends on Fader / Mix on Faders / Flip', meaning: 'Faders temporarily control send levels to the selected mix.', aliases: ['sends on fader', 'flip', 'sof'] },
  { id: 'subgroup', concept: 'Audio subgroup', labels: 'Group / Subgroup / Bus', meaning: 'Sums channels into one path you can process and fade — unlike a DCA.', aliases: ['subgroup', 'group bus'] }
];
