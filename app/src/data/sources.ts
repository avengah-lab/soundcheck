import type { AudioSource } from './schema';

/** Source catalog. Order = display order on the Mix home screen. */
export const sources: AudioSource[] = [
  // Vocals
  { id: 'lead-vocal', name: 'Lead vocals', group: 'vocals', icon: 'LD VOX', kind: 'vocal', aliases: ['vocal', 'vox', 'singer', 'lead', 'voice', 'mic'], rarelyNeeded: [{ processor: 'gate', reason: 'Gating a lead vocal can chop soft phrases and breaths that carry the performance. Prefer careful mic technique, a gentle expander, or muting between songs.' }] },
  { id: 'backing-vocal', name: 'Backing vocals', group: 'vocals', icon: 'BV 1–3', kind: 'vocal', aliases: ['bgv', 'bvs', 'harmony', 'harmonies', 'backing', 'choir', 'trio'], rarelyNeeded: [] },
  { id: 'speech', name: 'Speech / MC', group: 'vocals', icon: 'MC', kind: 'vocal', aliases: ['mc', 'host', 'announcement', 'talk', 'spoken', 'presenter', 'speech'], rarelyNeeded: [{ processor: 'reverb', reason: 'Speech intelligibility usually suffers with added reverb; keep the MC dry unless it is a deliberate effect.' }, { processor: 'delay', reason: 'Echo on announcements usually reduces intelligibility.' }] },
  { id: 'choir', name: 'Choir', group: 'vocals', icon: 'CHOIR', kind: 'vocal', aliases: ['ensemble', 'gospel', 'area mic', 'chorus'], rarelyNeeded: [{ processor: 'gate', reason: 'Area microphones pick up many voices at varying levels; a gate will open and close unpredictably.' }] },
  // Drums
  { id: 'kick', name: 'Kick drum', group: 'drums', icon: 'KICK', kind: 'drum', aliases: ['bass drum', 'bd', 'kik', 'kick in', 'kick out'], rarelyNeeded: [] },
  { id: 'snare', name: 'Snare', group: 'drums', icon: 'SNR', kind: 'drum', aliases: ['sn', 'snare top', 'snare bottom', 'rimshot'], rarelyNeeded: [] },
  { id: 'toms', name: 'Toms', group: 'drums', icon: 'TOMS', kind: 'drum', aliases: ['tom', 'rack tom', 'floor tom', 'hi tom', 'low tom'], rarelyNeeded: [] },
  { id: 'hihat', name: 'Hi-hat', group: 'drums', icon: 'HAT', kind: 'drum', aliases: ['hat', 'hh', 'hats', 'hi hat'], rarelyNeeded: [{ processor: 'compression', reason: 'Compressing a hi-hat mic mostly raises bleed from the snare. Placement and HPF do more.' }, { processor: 'gate', reason: 'Gating hi-hat cuts off quiet, open and pedal parts; rarely worth the risk live.' }] },
  { id: 'overheads', name: 'Overheads', group: 'drums', icon: 'OH L/R', kind: 'drum', aliases: ['oh', 'cymbals', 'overhead', 'room mic', 'ride'], rarelyNeeded: [{ processor: 'gate', reason: 'Overheads capture cymbal decay; gating them sounds unnatural.' }] },
  { id: 'drum-bus', name: 'Drum bus', group: 'drums', icon: 'DRUM BUS', kind: 'drum', aliases: ['drum group', 'drum subgroup', 'kit', 'drums', 'parallel'], rarelyNeeded: [] },
  { id: 'percussion', name: 'Percussion', group: 'drums', icon: 'PERC', kind: 'drum', aliases: ['congas', 'bongos', 'shaker', 'cajon', 'timbales', 'perc', 'tambourine'], rarelyNeeded: [{ processor: 'gate', reason: 'Hand percussion has quiet ghost strokes that gates remove.' }] },
  // Instruments
  { id: 'bass', name: 'Bass guitar', group: 'instruments', icon: 'BASS DI', kind: 'bass', aliases: ['bass', 'bass di', 'bass amp', 'electric bass', 'low end', 'sub'], rarelyNeeded: [{ processor: 'reverb', reason: 'Reverb on bass usually muddies the low end.' }] },
  { id: 'electric-guitar', name: 'Electric guitar', group: 'instruments', icon: 'GTR', kind: 'guitar', aliases: ['guitar', 'gtr', 'amp', 'cab', 'electric'], rarelyNeeded: [{ processor: 'compression', reason: 'A distorted guitar amp is already heavily compressed; channel compression adds little and raises noise.' }] },
  { id: 'acoustic-guitar', name: 'Acoustic guitar', group: 'instruments', icon: 'AC GTR', kind: 'guitar', aliases: ['acoustic', 'ac gtr', 'piezo', 'nylon', 'gtr di'], rarelyNeeded: [] },
  { id: 'piano', name: 'Piano', group: 'instruments', icon: 'PNO', kind: 'keys', aliases: ['grand', 'upright', 'stage piano', 'digital piano'], rarelyNeeded: [] },
  { id: 'keys', name: 'Synth / keys', group: 'instruments', icon: 'KEYS', kind: 'keys', aliases: ['keyboard', 'keys', 'synth', 'pads', 'organ', 'rhodes', 'nord'], rarelyNeeded: [{ processor: 'compression', reason: 'Most synth patches are already level-controlled; use the player\'s volume and patch levels first.' }] },
  { id: 'horns', name: 'Horns', group: 'instruments', icon: 'HORNS', kind: 'keys', aliases: ['sax', 'saxophone', 'trumpet', 'trombone', 'brass', 'horn section'], rarelyNeeded: [] },
  { id: 'strings', name: 'Strings', group: 'instruments', icon: 'STR', kind: 'guitar', aliases: ['violin', 'viola', 'cello', 'fiddle', 'double bass', 'upright bass'], rarelyNeeded: [{ processor: 'gate', reason: 'Bowed strings have long, quiet sustains that a gate truncates.' }] },
  { id: 'tracks', name: 'Tracks / playback', group: 'instruments', icon: 'TRX L/R', kind: 'keys', aliases: ['backing tracks', 'playback', 'ableton', 'laptop', 'stems', 'click', 'mtx', 'tracks'], rarelyNeeded: [{ processor: 'gate', reason: 'Gating playback can cut fades and quiet sections.' }] },
  // Utility
  { id: 'monitors', name: 'Monitors & IEMs', group: 'utility', icon: 'MON', kind: 'monitor', aliases: ['wedge', 'wedges', 'iem', 'in ear', 'in-ears', 'foldback', 'monitor mix', 'aux'], rarelyNeeded: [] },
  { id: 'gain', name: 'Gain & headroom', group: 'utility', icon: 'GAIN', kind: 'bass', aliases: ['gain', 'trim', 'preamp', 'clipping', 'headroom', 'phantom', '48v'], rarelyNeeded: [] },
  { id: 'routing', name: 'Routing & patch', group: 'utility', icon: 'PATCH', kind: 'keys', aliases: ['patch', 'routing', 'signal flow', 'bus', 'dca', 'output', 'stagebox'], rarelyNeeded: [] }
];

export const sourceGroups: { id: AudioSource['group']; label: string }[] = [
  { id: 'vocals', label: 'Vocals' },
  { id: 'drums', label: 'Drums' },
  { id: 'instruments', label: 'Instruments & playback' },
  { id: 'utility', label: 'Utility' }
];

export const sourceById = new Map(sources.map((s) => [s.id, s]));
