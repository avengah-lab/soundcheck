import { card, p, br } from './helpers';

export const drumCards = [
  card({
    id: 'kick-eq',
    title: 'Kick Drum Punch',
    shortDescription: 'Find weight and attack without clouding the bass guitar.',
    sourceIds: ['kick'],
    processorType: 'eq',
    tags: ['kick', 'punch', 'thump', 'click', 'boxy', 'low end', 'no punch'],
    symptomIds: ['kick-no-punch', 'kick-bass-conflict'],
    summaryParameters: [p('Weight', '50–80 Hz', 'Where it thumps'), p('Boxiness', '250–450 Hz', 'Cut if cardboard'), p('Attack', '2–5 kHz', 'Beater click')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 35, slope: 12 },
        { type: 'peak', freq: 65, gain: 3, q: 1.4 },
        { type: 'peak', freq: 350, gain: -4, q: 1.4 },
        { type: 'peak', freq: 3500, gain: 2.5, q: 1.5 }
      ],
      caption: 'Illustrative example only. Kick tuning, mic and port position change every number here.'
    },
    listenFor: ['Cardboard "boxy" tone in the low mids.', 'Weight that disappears when the bass plays.', 'Beater attack that is missing in a dense mix.'],
    startingSteps: [
      'Check mic placement and polarity against the overheads and bass.',
      'Listen for natural weight; reduce boxiness only if necessary.',
      'Add attack only if the genre and arrangement need it.',
      'Compare with the bass playing and check the sub balance.'
    ],
    adjustmentBranches: [
      br('Kick and bass blur together', 'Decide which owns the lowest octave; small complementary cuts on each work better than boosts on both.'),
      br('Kick lacks punch even with EQ', 'Check mic position and kick compression attack before more EQ.'),
      br('Reggae / dub: kick should be round and deep', 'Use less click, keep weight around 50–70 Hz, let the bass own the sub.')
    ],
    safetyNotes: ['Boosting sub-bass cannot repair a poor source or acoustic cancellation, and wastes amplifier headroom.'],
    applicableGenres: ['Reggae', 'R&B / soul'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['kick-comp', 'bass-eq', 'kick-gate']
  }),
  card({
    id: 'kick-comp',
    title: 'Kick Compression',
    shortDescription: 'Add consistency while protecting the impact of the transient.',
    sourceIds: ['kick'],
    processorType: 'compression',
    tags: ['kick', 'compressor', 'punch', 'dynamics'],
    symptomIds: ['kick-no-punch'],
    summaryParameters: [p('Ratio', '3:1–4:1'), p('Attack', '15–30 ms', 'Let the hit through'), p('Release', '60–120 ms', 'Recover before next hit'), p('Peak GR', '2–5 dB')],
    transfer: { ratio: 4, kneeDb: 3 },
    listenFor: ['Hits varying in level.', 'Loss of beater attack when attack is too fast.'],
    startingSteps: ['Listen to the unprocessed kick and confirm gain.', 'Use moderate compression with enough attack time to retain impact.', 'Lower threshold until louder hits are controlled.', 'Tune release by ear at the song tempo.'],
    adjustmentBranches: [br('Kick sounds flat or smaller', 'Lengthen attack or reduce GR.'), br('Compressor still recovering on next hit', 'Shorten release.')],
    safetyNotes: ['Fast attack or heavy reduction removes the impact you are trying to create.'],
    consoleTaskId: 'compressor',
    relatedCardIds: ['kick-eq']
  }),
  card({
    id: 'kick-gate',
    title: 'Kick Gate / Expander',
    shortDescription: 'Tighten the kick by reducing bleed between hits.',
    sourceIds: ['kick'],
    processorType: 'gate',
    tags: ['gate', 'expander', 'bleed', 'kick', 'tight'],
    summaryParameters: [p('Range', '10–20 dB', 'Not fully closed'), p('Attack', 'Fast', '0.1–1 ms'), p('Hold', '20–60 ms'), p('Release', '80–200 ms')],
    listenFor: ['Toms and bass bleed in the kick mic.', 'Missed soft hits or clicks when gate opens late.'],
    startingSteps: ['Listen with the gate bypassed.', 'Set threshold using actual quiet and loud hits.', 'Use limited range so it reduces, not removes, bleed.', 'Adjust hold/release to keep the natural decay.'],
    adjustmentBranches: [br('Soft hits are missing', 'Lower threshold or reduce range.'), br('Gate chatters', 'Increase hold, or use a key filter around the kick fundamental if available.')],
    safetyNotes: ['Test with fills and the quietest song before trusting a gate.'],
    consoleTaskId: 'gate'
  }),
  card({
    id: 'snare-eq',
    title: 'Snare Body & Crack',
    shortDescription: 'Balance the fundamental, snap and bleed.',
    sourceIds: ['snare'],
    processorType: 'eq',
    tags: ['snare', 'crack', 'body', 'ring', 'boxy'],
    summaryParameters: [p('HPF', '70–100 Hz', 'Reduce kick bleed'), p('Body', '150–250 Hz'), p('Ring', '400–900 Hz', 'Narrow cut if needed'), p('Crack', '2–5 kHz')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 85, slope: 12 },
        { type: 'peak', freq: 200, gain: 2, q: 1.2 },
        { type: 'peak', freq: 600, gain: -3, q: 3 },
        { type: 'peak', freq: 3500, gain: 2, q: 1.2 }
      ],
      caption: 'Illustrative example only. Snare tuning dominates; EQ follows the drum.'
    },
    listenFor: ['Ringy overtone that sustains after each hit.', 'Thin snare lacking body.', 'Hi-hat bleed getting harsher with high boosts.'],
    startingSteps: ['Check mic angle and hi-hat bleed.', 'Listen for body, boxiness and stick attack.', 'Make small EQ moves; narrow-cut only a clearly ringing tone.', 'Check the snare with overheads and whole kit.'],
    adjustmentBranches: [br('Snare is harsh', 'Reduce high boost; hi-hat bleed may be the real problem.'), br('Snare thin', 'Lower HPF, add body in 150–250 Hz.')],
    safetyNotes: ['Top-end boosts on the snare mic also boost hi-hat bleed.'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['snare-comp', 'snare-gate', 'drum-reverb', 'reggae-snare']
  }),
  card({
    id: 'snare-comp',
    title: 'Snare Compression',
    shortDescription: 'Control the loudest hits without sacrificing crack and ghost notes.',
    sourceIds: ['snare'],
    processorType: 'compression',
    tags: ['snare', 'compressor', 'crack', 'ghost notes'],
    summaryParameters: [p('Ratio', '3:1'), p('Attack', '15–30 ms'), p('Release', '80–140 ms'), p('Peak GR', '2–5 dB')],
    transfer: { ratio: 3, kneeDb: 3 },
    listenFor: ['Rimshots far louder than backbeats.', 'Ghost notes disappearing or getting louder with bleed.'],
    startingSteps: ['Listen to quiet and loud hits before enabling dynamics.', 'Start with moderate settings and lower threshold toward the loudest hits.', 'Adjust attack for stick definition, release for recovery.', 'Check fills and ghost notes in context.'],
    adjustmentBranches: [br('Hi-hat bleed rises', 'Reduce GR and makeup.'), br('Crack disappears', 'Lengthen attack.')],
    safetyNotes: ['Avoid chasing consistently high gain reduction on an expressive drummer.'],
    consoleTaskId: 'compressor'
  }),
  card({
    id: 'snare-gate',
    title: 'Snare Gate (Use with Care)',
    shortDescription: 'Reduce bleed only if ghost notes are not part of the groove.',
    sourceIds: ['snare'],
    processorType: 'gate',
    tags: ['snare', 'gate', 'ghost notes', 'bleed'],
    summaryParameters: [p('Range', '6–12 dB', 'Gentle'), p('Attack', 'Fast'), p('Hold', '30–80 ms'), p('Release', '100–200 ms')],
    listenFor: ['Ghost notes being cut out.', 'Hi-hat opening the gate.'],
    startingSteps: ['Listen to the drummer\'s quietest playing first.', 'If ghost notes matter (common in R&B/reggae), use a small range or skip the gate.', 'Set threshold with real playing, not single test hits.'],
    adjustmentBranches: [br('Hi-hat triggers the gate', 'Use the key filter (if available) tuned to the snare body.'), br('Ghost notes vanish', 'Bypass the gate.')],
    safetyNotes: ['An aggressive gate may cut ghost notes and soft rolls.'],
    applicableGenres: [],
    consoleTaskId: 'gate'
  }),
  card({
    id: 'toms-eq',
    title: 'Tom Fullness',
    shortDescription: 'Round toms with attack, minus boxy ring.',
    sourceIds: ['toms'],
    processorType: 'eq',
    tags: ['toms', 'rack tom', 'floor tom', 'boxy', 'ring'],
    summaryParameters: [p('HPF', '60–100 Hz', 'Floor tom lower'), p('Box', '300–600 Hz', 'Cut'), p('Attack', '3–5 kHz')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 70, slope: 12 },
        { type: 'peak', freq: 450, gain: -4, q: 1.4 },
        { type: 'peak', freq: 4000, gain: 2, q: 1.2 }
      ],
      caption: 'Illustrative example for a rack tom. Floor toms sit lower.'
    },
    listenFor: ['Boxy, cardboard sound.', 'Long ring that muddies the kit.'],
    startingSteps: ['Set HPF below each tom\'s fundamental.', 'Cut boxiness broadly.', 'Add attack only if toms disappear in fills.'],
    adjustmentBranches: [br('Toms ring between fills', 'Use a gate/expander or ask for tuning/damping.')],
    safetyNotes: ['Open tom mics add cymbal bleed; consider expanders.'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['toms-gate']
  }),
  card({
    id: 'toms-gate',
    title: 'Tom Gate / Expander',
    shortDescription: 'Keep tom mics from adding cymbal wash and ring.',
    sourceIds: ['toms'],
    processorType: 'gate',
    tags: ['toms', 'gate', 'expander', 'bleed'],
    summaryParameters: [p('Range', '10–20 dB'), p('Attack', 'Fast'), p('Hold', '50–100 ms'), p('Release', '200–400 ms', 'Let the tone decay')],
    listenFor: ['Cymbals in tom mics.', 'Tom decay cut off unnaturally.'],
    startingSteps: ['Set threshold with real fills.', 'Use longer release than kick or snare.', 'Check soft tom hits trigger the gate.'],
    adjustmentBranches: [br('Snare opens tom gate', 'Raise threshold slightly or use key filter.')],
    safetyNotes: ['Test with the softest song in the set.'],
    consoleTaskId: 'gate'
  }),
  card({
    id: 'hihat-eq',
    title: 'Hi-Hat Control',
    shortDescription: 'Clean hi-hat definition without harshness.',
    sourceIds: ['hihat'],
    processorType: 'eq',
    tags: ['hi-hat', 'hats', 'harsh', 'bleed'],
    symptomIds: ['harsh-vocal'],
    summaryParameters: [p('HPF', '200–400 Hz', 'Removes snare/kick bleed'), p('Clang', '1–3 kHz', 'Cut if harsh'), p('Level', 'Often low', 'Overheads may be enough')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 300, slope: 18 },
        { type: 'peak', freq: 2000, gain: -2, q: 1.2 }
      ],
      caption: 'Illustrative example only.'
    },
    listenFor: ['Harsh, clangy hat.', 'Snare bleed in the hat mic.'],
    startingSteps: ['Use a high HPF.', 'Bring it up only until hat definition appears in the mix.', 'Cut harshness rather than boost.'],
    adjustmentBranches: [br('Hat too loud in small rooms', 'Mute or pull down the hat mic; acoustic level may be enough.')],
    safetyNotes: ['Hi-hats are loud acoustically; in small rooms they may need no reinforcement.'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['reggae-hats-overheads']
  }),
  card({
    id: 'overheads-eq',
    title: 'Overheads & Cymbals',
    shortDescription: 'Cymbal shimmer without harshness or low-end clutter.',
    sourceIds: ['overheads'],
    processorType: 'eq',
    tags: ['overheads', 'cymbals', 'harsh', 'ride', 'crash'],
    summaryParameters: [p('HPF', '150–400 Hz', 'Depends on role'), p('Harsh', '2–5 kHz', 'Cut if piercing'), p('Air', '8–12 kHz', 'Usually leave')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 250, slope: 12 },
        { type: 'peak', freq: 3500, gain: -2, q: 1.0 }
      ],
      caption: 'Illustrative example where overheads carry cymbals only. Use a lower HPF if they are your main kit image.'
    },
    listenFor: ['Piercing cymbal crashes.', 'Kick and toms adding low-mid clutter via overheads.'],
    startingSteps: ['Decide: are overheads cymbals-only, or the main kit picture?', 'Set HPF accordingly.', 'Cut harshness, then balance level against the close mics.'],
    adjustmentBranches: [br('Kit sounds smaller when overheads HPF is high', 'Lower HPF; check phase/polarity with kick and snare.')],
    safetyNotes: ['In small rooms cymbals are already loud; overheads may only need a touch.'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['reggae-hats-overheads']
  }),
  card({
    id: 'drum-bus-comp',
    title: 'Drum Bus Glue',
    shortDescription: 'Gentle bus compression to make the kit feel like one instrument.',
    sourceIds: ['drum-bus'],
    processorType: 'compression',
    tags: ['drum bus', 'glue', 'group', 'parallel', 'subgroup'],
    summaryParameters: [p('Ratio', '2:1–4:1'), p('Attack', '20–30 ms'), p('Release', '100–250 ms', 'Or auto'), p('Peak GR', '1–3 dB')],
    transfer: { ratio: 2, kneeDb: 6 },
    listenFor: ['Kit pieces feeling disconnected.', 'Cymbals pumping when GR is too high.'],
    startingSteps: ['Route drum channels to a group/subgroup (check your console supports processing on it).', 'Start gentle: 2:1, slow-ish attack.', 'Aim for 1–3 dB GR on hits.', 'Compare bypass at matched level.'],
    adjustmentBranches: [br('Cymbals pump', 'Lengthen release or reduce GR; HPF the detector/key if available.'), br('Want more energy', 'Try parallel compression: a second, heavily compressed bus blended underneath.')],
    safetyNotes: ['Group compression affects every drum at once; small amounts go a long way.'],
    consoleTaskId: 'compressor'
  }),
  card({
    id: 'drum-reverb',
    title: 'Snare & Drum Reverb',
    shortDescription: 'A short plate or room that adds size without wash.',
    sourceIds: ['snare', 'toms', 'drum-bus'],
    processorType: 'reverb',
    tags: ['reverb', 'plate', 'room', 'snare', 'drums', 'fx'],
    symptomIds: ['fx-wet-dry'],
    summaryParameters: [p('Type', 'Plate / room'), p('Decay', '0.8–1.4 s'), p('Pre-delay', '10–30 ms'), p('Return HPF', '200–300 Hz')],
    listenFor: ['Snare tail that blurs the groove.', 'Reverb wash from cymbal bleed into the send.'],
    startingSteps: ['Send snare (and toms if needed) post-fader to a dedicated reverb.', 'Keep decay short enough to clear before the next backbeat.', 'Filter the return low end.', 'Bring the return up until you just notice it, then pull back slightly.'],
    adjustmentBranches: [br('Room is already lively', 'Shorten decay or skip drum reverb.'), br('Reverb sounds trashy', 'Lower hi-hat bleed into the send; HPF/LPF the return.')],
    safetyNotes: ['Keep FX returns out of monitor mixes unless requested.'],
    consoleTaskId: 'fx-send'
  }),
  card({
    id: 'percussion-eq',
    title: 'Hand Percussion',
    shortDescription: 'Congas, bongos and shakers that sparkle without spiking.',
    sourceIds: ['percussion'],
    processorType: 'eq',
    tags: ['congas', 'bongos', 'shaker', 'cajon', 'percussion', 'peaky'],
    summaryParameters: [p('HPF', '80–150 Hz', 'Congas lower, shakers higher'), p('Ring', '200–600 Hz', 'Cut if boxy'), p('Slap', '3–6 kHz', 'Careful')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 100, slope: 12 },
        { type: 'peak', freq: 400, gain: -2, q: 1.4 },
        { type: 'peak', freq: 5000, gain: 1.5, q: 1.0 }
      ],
      caption: 'Illustrative example for congas. Shakers and tambourine usually need a much higher HPF.'
    },
    listenFor: ['Very peaky slaps that spike above the mix.', 'Boxy, ringing shells.'],
    startingSteps: ['Set gain on the loudest slaps.', 'Use HPF to fit the instrument.', 'Consider light compression with slow attack to tame spikes.'],
    adjustmentBranches: [br('Slaps too spiky', 'Light compression (2:1–3:1) or a narrow cut at the slap peak.')],
    safetyNotes: ['Percussion transients can clip the input; leave headroom.'],
    consoleTaskId: 'hpf-eq'
  })
];
