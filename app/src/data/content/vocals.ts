import { card, p, br } from './helpers';

export const vocalCards = [
  card({
    id: 'lead-vocal-eq',
    title: 'Lead Vocal Clarity',
    shortDescription: 'Make the vocal intelligible without adding harshness.',
    sourceIds: ['lead-vocal'],
    processorType: 'eq',
    tags: ['presence', 'hpf', 'mud', 'intelligibility', 'buried', 'muddy', 'clarity'],
    symptomIds: ['vocal-buried', 'muddy-vocal'],
    summaryParameters: [p('HPF', '80–120 Hz', 'Only as high as the voice allows'), p('Mud', '200–400 Hz', 'Broad cut if boomy'), p('Presence', '2–4 kHz', 'Small move, or cut competitors')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 100, slope: 12 },
        { type: 'peak', freq: 300, gain: -2.5, q: 1.0 },
        { type: 'peak', freq: 3200, gain: 2, q: 1.2 }
      ],
      caption: 'Illustrative example only — one possible starting curve, not a measurement. Your mic, singer and room decide the real moves.'
    },
    listenFor: ['Boom or chestiness that blurs words (low mids).', 'Consonants getting lost under keys and guitars (presence region).', 'Harsh "pointy" edge on loud notes (2.5–5 kHz) — do not boost into it.'],
    startingSteps: [
      'Listen to the vocal alone (PFL) and then in the full mix.',
      'Raise the HPF until the voice starts to thin, then back it off slightly.',
      'If words sound blurred, try a broad 2–3 dB cut somewhere in 200–400 Hz.',
      'If still masked, first try cutting the competing instrument in the same region; boost presence only by a small amount.',
      'Re-check at performance level for harshness and feedback.'
    ],
    adjustmentBranches: [
      br('Vocal sounds thin after the HPF', 'Lower the HPF frequency; deep male or reggae vocals may need 70–90 Hz.'),
      br('Vocal sounds harsh or brittle when loud', 'Reduce presence boost; try a small cut around 3–5 kHz or check the de-esser.'),
      br('Vocal still buried under the band', 'Ride the fader and carve space in keys/guitars before adding more vocal EQ.'),
      br('Feedback appears after a boost', 'Undo the boost; pull that band back and check monitor sends.')
    ],
    safetyNotes: ['Never boost presence blindly; every boost in a wedge or near a PA reduces gain-before-feedback.'],
    applicableGenres: ['R&B / soul', 'Reggae'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['lead-vocal-comp', 'lead-vocal-deess', 'tracks-vocal-space']
  }),
  card({
    id: 'lead-vocal-eq-warm',
    title: 'Warm R&B / Reggae Lead',
    shortDescription: 'Keep body and warmth in soulful or reggae vocals while staying clear.',
    sourceIds: ['lead-vocal'],
    processorType: 'eq',
    tags: ['warm', 'soul', 'rnb', 'reggae', 'body', 'thin vocal'],
    symptomIds: ['muddy-vocal'],
    summaryParameters: [p('HPF', '70–100 Hz', 'Lower than a pop vocal'), p('Body', '150–250 Hz', 'Keep; cut only if boomy'), p('Air', '8–12 kHz', 'Gentle shelf if dull')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 85, slope: 12 },
        { type: 'peak', freq: 350, gain: -1.5, q: 1.4 },
        { type: 'highShelf', freq: 10000, gain: 2, q: 0.7 }
      ],
      caption: 'Illustrative example only. Genre variants are starting ideas, not authoritative prescriptions.'
    },
    listenFor: ['Chest resonance that carries emotion (keep it unless it booms).', 'Dull top end on dark dynamic mics.', 'Breath and lip noise exaggerated by an air shelf.'],
    startingSteps: [
      'Start with a lower HPF than usual and listen for rumble or handling noise.',
      'Leave 150–250 Hz alone unless the voice booms in the room.',
      'If dull, add a gentle high shelf instead of a narrow presence boost.',
      'Balance against bass and keys, which share the warmth region.'
    ],
    adjustmentBranches: [
      br('Boomy when the singer works close to the mic', 'Add a broad cut near 200 Hz or raise the HPF slightly; proximity effect varies with distance.'),
      br('Shelf makes breaths or sibilance obvious', 'Reduce the shelf and check the de-esser instead.')
    ],
    safetyNotes: ['Air shelves add level in the same range as sibilance and cymbal bleed; listen in the full mix.'],
    applicableGenres: ['R&B / soul', 'Reggae'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['lead-vocal-eq', 'lead-vocal-deess']
  }),
  card({
    id: 'lead-vocal-comp',
    title: 'Vocal Compression',
    shortDescription: 'Smooth peaks while retaining expression and clarity.',
    sourceIds: ['lead-vocal'],
    processorType: 'compression',
    tags: ['compressor', 'ratio', 'attack', 'release', 'threshold', 'dynamics', 'breathing', 'uneven', 'jumps out'],
    symptomIds: ['loud-breaths', 'vocal-buried'],
    summaryParameters: [p('Ratio', '3:1', '2:1–4:1 range'), p('Attack', '10–20 ms'), p('Release', '80–150 ms', 'Or auto'), p('Peak GR', '3–6 dB', 'On louder phrases')],
    transfer: { ratio: 3, kneeDb: 6 },
    listenFor: ['Loud phrases jumping out, quiet phrases disappearing.', 'Pumping or audible "breathing" of the background when GR recovers.', 'Breaths and spill rising as gain reduction and makeup increase.'],
    startingSteps: [
      'Set input gain and listen with the compressor bypassed.',
      'Enable the compressor. Start with ratio 3:1, attack about 15 ms, release about 100 ms.',
      'Lower the threshold while the singer performs until loud phrases show 3–6 dB of gain reduction. Threshold depends on signal level, so do not copy a number.',
      'Compare bypassed and engaged at a similar perceived level; add makeup gain only as needed.',
      'Check whether monitor sends are tapped before or after the compressor.'
    ],
    adjustmentBranches: [
      br('Consonants sound dull or squashed', 'Lengthen attack toward 20–30 ms so transients pass through.'),
      br('Vocal pumps or breathes', 'Lengthen release or use less gain reduction.'),
      br('Breaths and stage spill are loud', 'Reduce makeup gain and GR; consider an expander or better mic technique rather than more compression.'),
      br('Peaks still leap out', 'Lower threshold slightly or raise ratio toward 4:1; avoid more than about 8 dB GR live.')
    ],
    safetyNotes: ['Heavy compression plus makeup gain reduces gain-before-feedback in wedges; check monitor tap points before adding makeup.'],
    applicableGenres: ['R&B / soul', 'Reggae'],
    consoleTaskId: 'compressor',
    relatedCardIds: ['lead-vocal-eq', 'vocal-breaths', 'rnb-vocal-space'],
    sourceRefs: ['tf-reggae-foh', 'mm-rnb-vocals']
  }),
  card({
    id: 'lead-vocal-deess',
    title: 'Control Sibilance',
    shortDescription: 'Manage sharp consonants without dulling the vocal.',
    sourceIds: ['lead-vocal', 'backing-vocal', 'speech'],
    processorType: 'deesser',
    tags: ['ess', 'sibilance', 'de-esser', 'harsh s', 's sounds', 'spitty'],
    symptomIds: ['sibilance', 'harsh-vocal'],
    summaryParameters: [p('Band', '5–9 kHz', 'Find it by ear'), p('Reduction', '2–4 dB', 'On "s" only'), p('Mode', 'Split / band', 'If available')],
    eqExample: {
      kind: 'regions',
      regions: [
        { fromHz: 2500, toHz: 5000, label: 'Harshness', effect: 'harsh' },
        { fromHz: 5000, toHz: 9000, label: 'Sibilance', effect: 'sibilance' },
        { fromHz: 9000, toHz: 16000, label: 'Air', effect: 'air' }
      ],
      caption: 'Illustrative frequency regions, not a filter response. Where sibilance sits varies by singer and mic.'
    },
    listenFor: ['"S", "t" and "sh" sounds that cut through louder than the words.', 'A lisping or dull sound when the de-esser over-acts.'],
    startingSteps: [
      'Listen for the offending consonants during a loud phrase.',
      'Use the de-esser\'s listen/solo function (if present) to find the frequency where "s" is strongest.',
      'Set threshold so only sibilant moments trigger 2–4 dB of reduction.',
      'Compare in the full mix at performance level.'
    ],
    adjustmentBranches: [
      br('No de-esser on this console', 'Try a narrow dynamic EQ band, or a small static cut in the sibilance region, and accept a slight change in tone.'),
      br('Vocal sounds lispy or dull', 'Raise threshold or reduce range.'),
      br('Sibilance only harsh in wedges', 'Treat the monitor mix/output instead of the FOH channel if the tap allows.')
    ],
    safetyNotes: ['Over-de-essing removes intelligibility; aim to tame, not remove, consonants.'],
    consoleTaskId: 'deesser',
    relatedCardIds: ['lead-vocal-eq']
  }),
  card({
    id: 'vocal-breaths',
    title: 'Loud Breaths & Spill',
    shortDescription: 'Reduce breath noise and stage spill between phrases without chopping words.',
    sourceIds: ['lead-vocal', 'backing-vocal'],
    processorType: 'dynamics',
    tags: ['breathing', 'breaths', 'expander', 'spill', 'bleed', 'noise between phrases'],
    symptomIds: ['loud-breaths'],
    summaryParameters: [p('Expander', '1:2 ratio', 'Gentle'), p('Range', '6–10 dB', 'Not a full gate'), p('Release', '150–300 ms')],
    listenFor: ['Breaths louder than the sung words after compression.', 'Drums or wedges heard through the vocal mic between lines.'],
    startingSteps: [
      'Check compression first: lower makeup gain and gain reduction before adding an expander.',
      'If the console has an expander, use a gentle ratio and limited range.',
      'Set threshold just below the quietest sung words, never above them.',
      'Use a slow-ish release so tails of words are not cut.'
    ],
    adjustmentBranches: [
      br('Word beginnings are clipped', 'Lower threshold or shorten attack; reduce range.'),
      br('Breaths are still obvious', 'Ask the singer to angle slightly off-axis on inhales; ride the fader between lines.')
    ],
    safetyNotes: ['Gating a lead vocal can drop soft phrases; test with the quietest song in the set.'],
    consoleTaskId: 'gate',
    relatedCardIds: ['lead-vocal-comp']
  }),
  card({
    id: 'bgv-eq',
    title: 'Backing Vocal Blend',
    shortDescription: 'Help harmony singers sit behind the lead as one stack.',
    sourceIds: ['backing-vocal'],
    processorType: 'eq',
    tags: ['harmonies', 'trio', 'blend', 'stack', 'art', 'backing'],
    summaryParameters: [p('HPF', '100–150 Hz', 'Higher than lead'), p('Low mid', '200–400 Hz', 'Cut to reduce clutter'), p('Presence', 'Below the lead', 'Leave room')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 120, slope: 12 },
        { type: 'peak', freq: 280, gain: -2, q: 1.0 },
        { type: 'peak', freq: 3000, gain: -1, q: 1.0 }
      ],
      caption: 'Illustrative example only. Each singer needs individual settings even with matching microphones.'
    },
    listenFor: ['Low-mid build-up when three or more voices sing together.', 'One singer poking out tonally from the stack.', 'Harmonies competing with the lead\'s presence range.'],
    startingSteps: [
      'Gain-stage each singer individually.',
      'Use a slightly higher HPF than the lead to reduce stacked low mids.',
      'Match perceived brightness between singers; small cuts usually beat boosts.',
      'Ride the stack relative to the lead rather than EQ-ing it louder.'
    ],
    adjustmentBranches: [
      br('Stack sounds woolly', 'Add a broad low-mid cut on the group or each channel.'),
      br('One voice stands out', 'Lower its level first; then compare EQ with the others.')
    ],
    safetyNotes: ['Several open vocal mics reduce gain-before-feedback; mute harmony mics when not in use.'],
    applicableGenres: ['R&B / soul', 'Reggae'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['bgv-comp', 'bgv-group']
  }),
  card({
    id: 'bgv-comp',
    title: 'Backing Vocal Compression',
    shortDescription: 'Keep harmony singers consistent without flattening expression.',
    sourceIds: ['backing-vocal'],
    processorType: 'compression',
    tags: ['harmonies', 'compressor', 'consistent', 'ratio'],
    summaryParameters: [p('Ratio', '2:1–3:1'), p('Attack', '15–25 ms'), p('Release', '80–150 ms'), p('Peak GR', '2–5 dB')],
    transfer: { ratio: 2.5, kneeDb: 6 },
    listenFor: ['Uneven level between singers on louder passages.', 'Squashed, lifeless harmonies when over-compressed.'],
    startingSteps: [
      'Set preamp and EQ for each singer individually.',
      'Enable a gentle ratio, then lower threshold while each sings at full level.',
      'Watch gain reduction per singer; thresholds will differ.',
      'Check the blend at show level.'
    ],
    adjustmentBranches: [
      br('One singer much louder than others', 'Balance with faders first; compression only smooths peaks.'),
      br('Stack sounds flat', 'Reduce GR to 1–3 dB or lower ratio.')
    ],
    safetyNotes: ['Copying a threshold between singers rarely gives the same compression.'],
    consoleTaskId: 'compressor',
    relatedCardIds: ['bgv-eq']
  }),
  card({
    id: 'bgv-group',
    title: 'Vocal Group / DCA',
    shortDescription: 'Ride harmonies as one with a DCA or subgroup.',
    sourceIds: ['backing-vocal', 'lead-vocal'],
    processorType: 'routing',
    tags: ['dca', 'vca', 'subgroup', 'group', 'harmonies', 'ride'],
    summaryParameters: [p('DCA', 'Level only', 'No summing'), p('Subgroup', 'Shared processing'), p('Monitors', 'Unaffected', 'If pre-fader')],
    listenFor: ['Harmonies drifting relative to the lead during dynamic songs.'],
    startingSteps: [
      'Assign all backing vocal channels to one DCA for quick rides.',
      'If you want shared compression or reverb on the stack, route them to a subgroup instead (or as well).',
      'Label the DCA clearly (e.g. "BGVs").',
      'Check monitor sends are tapped so DCA moves do not change wedges/IEMs.'
    ],
    adjustmentBranches: [
      br('Monitors change when you ride the DCA', 'Monitor sends are post-fader; switch to pre-fader taps (coordinate with monitors).'),
      br('Subgroup processing doubles reverb', 'Send reverb from either channels or the group, not both.')
    ],
    safetyNotes: ['Changing send tap points mid-show changes performers\' mixes; agree it with them first.'],
    consoleTaskId: 'dca-mute',
    relatedCardIds: ['prepost-sends']
  }),
  card({
    id: 'speech-eq',
    title: 'Speech & MC Clarity',
    shortDescription: 'Clear, natural announcements that do not boom or feed back.',
    sourceIds: ['speech'],
    processorType: 'eq',
    tags: ['mc', 'speech', 'announcement', 'intelligibility', 'boomy', 'host'],
    symptomIds: ['vocal-buried'],
    summaryParameters: [p('HPF', '100–150 Hz', 'Higher than singing'), p('Boom', '150–300 Hz', 'Cut if handheld close'), p('Clarity', '2–4 kHz', 'Avoid boosting near PA')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 130, slope: 18 },
        { type: 'peak', freq: 220, gain: -3, q: 1.2 }
      ],
      caption: 'Illustrative example only. Lavalier and headset mics need different treatment from handhelds.'
    },
    listenFor: ['Boom when the presenter holds the mic close.', 'Ringing tones when they walk in front of the PA.'],
    startingSteps: ['Set gain with the presenter speaking at their real announcement level.', 'Use a higher HPF than for singing.', 'Cut boom rather than boosting clarity.', 'Keep the channel dry (no reverb/delay) for intelligibility.'],
    adjustmentBranches: [
      br('Feedback when presenter walks downstage', 'Reduce level and ask them to stay behind the PA line; avoid boosting to compensate.'),
      br('Voice sounds thin', 'Lower the HPF a little.')
    ],
    safetyNotes: ['Presenters often hold mics far from the mouth; resist large gain boosts that invite feedback.'],
    consoleTaskId: 'hpf-eq'
  }),
  card({
    id: 'speech-comp',
    title: 'Speech Compression',
    shortDescription: 'Even out quiet and loud talkers.',
    sourceIds: ['speech'],
    processorType: 'compression',
    tags: ['mc', 'speech', 'compressor', 'quiet talker', 'leveler'],
    summaryParameters: [p('Ratio', '3:1–4:1'), p('Attack', '5–15 ms'), p('Release', '100–200 ms'), p('Peak GR', '4–8 dB')],
    transfer: { ratio: 4, kneeDb: 6 },
    listenFor: ['Laughs and shouts jumping out.', 'Noise floor rising between sentences.'],
    startingSteps: ['Set gain on the loudest expected speech.', 'Use a moderate-to-high ratio and fairly fast attack.', 'Lower threshold until peaks show 4–8 dB GR.', 'Compare at equal perceived level.'],
    adjustmentBranches: [br('Room noise pumps up between words', 'Reduce GR or makeup; add a gentle expander if needed.')],
    safetyNotes: ['Makeup gain on an open lectern mic reduces feedback margin.'],
    consoleTaskId: 'compressor'
  }),
  card({
    id: 'choir-coverage',
    title: 'Choir Microphone Coverage',
    shortDescription: 'Balance area pickup, spill and gain before feedback.',
    sourceIds: ['choir'],
    processorType: 'gain',
    tags: ['choir', 'condenser', 'area mic', 'ensemble', 'gospel', 'overhead'],
    summaryParameters: [p('Mics', 'Fewest that cover', 'Each mic adds feedback risk'), p('HPF', '100–150 Hz', 'Context dependent'), p('Gain', 'Conservative')],
    listenFor: ['Uneven section balance (one section dominating).', 'PA and wedge spill making the choir sound distant or ringy.'],
    startingSteps: ['Place mics to cover singers evenly while pointing away from PA and wedges.', 'Test with the choir performing, section by section.', 'Use conservative HPF and broad EQ.', 'Keep monitor levels low to avoid spill and feedback.'],
    adjustmentBranches: [
      br('Feedback before the choir is loud enough', 'Reduce the number of open mics, move them closer, or lower wedge levels; you cannot EQ your way past physics.'),
      br('Choir sounds distant', 'Move mics closer to the front row rather than adding gain.')
    ],
    safetyNotes: ['More open microphones reduce gain-before-feedback; only open what the coverage requires.'],
    consoleTaskId: 'gain'
  }),
  card({
    id: 'choir-eq',
    title: 'Choir Tone',
    shortDescription: 'Natural ensemble tone from area microphones.',
    sourceIds: ['choir'],
    processorType: 'eq',
    tags: ['choir', 'ensemble', 'tone', 'muddy'],
    summaryParameters: [p('HPF', '100–150 Hz'), p('Mud', '250–500 Hz', 'Broad cut'), p('Ring', 'Narrow cuts', 'Only if feeding back')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 120, slope: 12 },
        { type: 'peak', freq: 400, gain: -2, q: 0.8 }
      ],
      caption: 'Illustrative example only.'
    },
    listenFor: ['Muddy, roomy sound from distant pickup.', 'A single ringing tone near feedback.'],
    startingSteps: ['Apply HPF to remove stage rumble.', 'Try a broad low-mid cut if the choir sounds muddy.', 'Notch only genuine ringing frequencies, by small amounts.'],
    adjustmentBranches: [br('Choir sounds thin', 'Reduce the low-mid cut and lower HPF.')],
    safetyNotes: ['Do not sweep boosts at performance volume to find rings.'],
    consoleTaskId: 'hpf-eq'
  })
];
