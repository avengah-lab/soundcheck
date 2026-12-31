import { card, p, br } from './helpers';

export const instrumentCards = [
  card({
    id: 'bass-eq',
    title: 'Bass guitar definition',
    shortDescription: 'Keep the low end round and distinct from kick.',
    sourceIds: ['bass'],
    processorType: 'eq',
    tags: ['bass', 'di', 'low end', 'muddy', 'round', 'definition', 'reggae'],
    symptomIds: ['kick-bass-conflict'],
    summaryParameters: [p('HPF', '30–45 Hz', 'Remove unusable rumble'), p('Mud', '200–300 Hz', 'Cut if woolly'), p('Definition', '700 Hz–1.5 kHz', 'Note clarity')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 35, slope: 12 },
        { type: 'peak', freq: 250, gain: -2.5, q: 1.2 },
        { type: 'peak', freq: 900, gain: 1.5, q: 1.4 }
      ],
      caption: 'Illustrative example only. Do not impose a fixed kick/bass split; tune to the actual sources.'
    },
    listenFor: ['Notes blurring into a single low hum.', 'Bass disappearing on small speakers (lacks mid definition).', 'Boom in the room at one particular note.'],
    startingSteps: ['Confirm DI level and the player\'s tone.', 'Roll off unusable subsonics.', 'Listen with the kick to reduce masking.', 'Use modest compression for consistency.'],
    adjustmentBranches: [
      br('Reggae / dub bass should dominate', 'Let the bass own the sub; keep the kick rounder and higher; avoid a high HPF.'),
      br('One note booms in the room', 'Narrow cut at that note frequency, small amount.'),
      br('Bass inaudible on small PA', 'Add definition around 700 Hz–1.5 kHz rather than more lows.')
    ],
    safetyNotes: ['Large low boosts eat amplifier and subwoofer headroom.'],
    applicableGenres: ['Reggae', 'R&B / soul', 'Pop', 'Rock'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['bass-comp', 'kick-eq', 'bass-di-amp']
  }),
  card({
    id: 'bass-comp',
    title: 'Bass compression',
    shortDescription: 'Maintain consistent low-end energy with a natural attack.',
    sourceIds: ['bass'],
    processorType: 'compression',
    tags: ['bass', 'compressor', 'consistent', 'even'],
    summaryParameters: [p('Ratio', '3:1–4:1'), p('Attack', '20–40 ms'), p('Release', '100–200 ms'), p('Peak GR', '3–6 dB')],
    transfer: { ratio: 4, kneeDb: 6 },
    listenFor: ['Some notes much louder than others.', 'Lost pluck/attack when attack is too fast.'],
    startingSteps: ['Listen for level variations in the performance.', 'Set moderate ratio and attack; lower threshold to manage peaks.', 'Adjust release to recover naturally between notes.', 'Compare bypass at matched level, with the kick playing.'],
    adjustmentBranches: [br('Low-frequency distortion', 'Lengthen attack and release; very fast times can distort lows.'), br('Bass loses punch', 'Reduce GR or lengthen attack.')],
    safetyNotes: ['Over-compression may reduce transient definition or cause low-frequency distortion.'],
    consoleTaskId: 'compressor'
  }),
  card({
    id: 'bass-di-amp',
    title: 'Bass DI + amp blend',
    shortDescription: 'Combine DI and mic without phase cancellation.',
    sourceIds: ['bass'],
    processorType: 'routing',
    tags: ['bass', 'di', 'amp', 'phase', 'polarity', 'hollow', 'blend'],
    symptomIds: ['hollow-sound'],
    summaryParameters: [p('DI', 'Main low end'), p('Amp mic', 'Grit / mids'), p('Polarity', 'Check flip'), p('Delay', '0–3 ms', 'Align if available')],
    listenFor: ['Thin, hollow low end when both are up.', 'Low end that changes dramatically when polarity is flipped.'],
    startingSteps: ['Bring up the DI alone and set a base tone.', 'Add the amp mic; flip polarity on one and keep whichever sounds fuller.', 'If the console has input delay, try small delay on the DI to align with the mic.', 'Blend to taste; DI usually carries the lows.'],
    adjustmentBranches: [br('Still hollow after polarity check', 'Try 1–3 ms delay on the DI (if available) or use one source only.')],
    safetyNotes: ['Polarity changes alter the sound in monitors too if sends are post-processing; coordinate.'],
    consoleTaskId: 'input-patch'
  }),
  card({
    id: 'guitar-eq',
    title: 'Electric guitar balance',
    shortDescription: 'Make guitar sit around the vocal and keys.',
    sourceIds: ['electric-guitar'],
    processorType: 'eq',
    tags: ['guitar', 'amp', 'cab', 'harsh', 'fizzy', 'muddy'],
    symptomIds: ['harsh-vocal'],
    summaryParameters: [p('HPF', '80–120 Hz'), p('Low mid', '200–500 Hz', 'Cut if boomy'), p('Harsh', '2–5 kHz', 'Cut if fizzy')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 100, slope: 12 },
        { type: 'peak', freq: 350, gain: -2, q: 1.0 },
        { type: 'peak', freq: 3500, gain: -2, q: 1.4 },
        { type: 'lpf', freq: 10000, slope: 12 }
      ],
      caption: 'Illustrative example only. Moving the mic can be more effective than EQ.'
    },
    listenFor: ['Boomy cab low end muddying the mix.', 'Fizz that competes with vocal consonants.'],
    startingSteps: ['Start with amp tone and mic position.', 'Remove unnecessary low frequencies.', 'Assess harshness while the band plays.', 'Use small cuts rather than boosts.'],
    adjustmentBranches: [br('Guitar masks the vocal', 'Cut guitar around 2–4 kHz a little rather than boosting the vocal.'), br('Guitar too loud from the stage already', 'Ask for amp level reduction or angle the amp; you may need very little in the PA.')],
    safetyNotes: ['Loud guitar amps on small stages may be louder than the PA; agree levels before the show.'],
    consoleTaskId: 'hpf-eq'
  }),
  card({
    id: 'acoustic-eq',
    title: 'Acoustic guitar clarity',
    shortDescription: 'Control pickup boom and brittle attack.',
    sourceIds: ['acoustic-guitar'],
    processorType: 'eq',
    tags: ['acoustic', 'piezo', 'di', 'boom', 'quack', 'brittle'],
    summaryParameters: [p('HPF', '80–130 Hz'), p('Boom', '100–250 Hz', 'Cut'), p('Quack', '1–3 kHz', 'Piezo honk')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 100, slope: 12 },
        { type: 'peak', freq: 180, gain: -3, q: 1.4 },
        { type: 'peak', freq: 2000, gain: -2, q: 2 }
      ],
      caption: 'Illustrative example only.'
    },
    listenFor: ['Boom from the body resonance.', 'Quacky, brittle piezo attack.'],
    startingSteps: ['Check pickup, DI and instrument output.', 'High-pass carefully; keep useful body.', 'Identify resonances and piezo harshness.', 'Check monitor feedback at show level.'],
    adjustmentBranches: [br('Boom feeds back in wedges', 'Cut the boom frequency narrowly in the monitor mix and reduce level.'), br('Guitar disappears', 'You may have cut too much midrange; undo some cuts.')],
    safetyNotes: ['Acoustic guitars feed back easily around 100–250 Hz near wedges.'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['acoustic-comp', 'wedge-ringout']
  }),
  card({
    id: 'acoustic-comp',
    title: 'Acoustic guitar compression',
    shortDescription: 'Even out strumming and picking dynamics.',
    sourceIds: ['acoustic-guitar'],
    processorType: 'compression',
    tags: ['acoustic', 'compressor', 'strumming'],
    summaryParameters: [p('Ratio', '2:1–3:1'), p('Attack', '15–30 ms'), p('Release', '100–200 ms'), p('Peak GR', '2–4 dB')],
    transfer: { ratio: 2.5, kneeDb: 6 },
    listenFor: ['Strummed sections much louder than picking.'],
    startingSteps: ['Set gain on the loudest strum.', 'Gentle ratio, moderate attack.', 'Aim for 2–4 dB GR on loud strums.'],
    adjustmentBranches: [br('Picking sounds squashed', 'Reduce GR or lengthen attack.')],
    safetyNotes: ['Makeup gain on acoustic guitar reduces feedback margin.'],
    consoleTaskId: 'compressor'
  }),
  card({
    id: 'piano-eq',
    title: 'Piano clarity',
    shortDescription: 'Natural piano that stays clear of vocals and bass.',
    sourceIds: ['piano'],
    processorType: 'eq',
    tags: ['piano', 'grand', 'stage piano', 'muddy', 'boomy'],
    summaryParameters: [p('HPF', '40–80 Hz', 'Depends on role'), p('Mud', '200–400 Hz', 'Cut in a busy mix'), p('Clarity', '2–5 kHz', 'Small moves')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 60, slope: 12 },
        { type: 'peak', freq: 300, gain: -2, q: 0.9 }
      ],
      caption: 'Illustrative example only.'
    },
    listenFor: ['Left hand clashing with bass guitar.', 'Piano masking vocals in the mids.'],
    startingSteps: ['Decide whether piano or bass owns the low end in this arrangement.', 'HPF accordingly.', 'Make small low-mid cuts if the mix is busy.'],
    adjustmentBranches: [br('Solo piano / ballad', 'Lower the HPF and remove cuts to restore fullness.')],
    safetyNotes: ['Acoustic piano mics are sensitive to stage spill and feedback.'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['piano-comp']
  }),
  card({
    id: 'piano-comp',
    title: 'Piano compression',
    shortDescription: 'Gentle control for wide piano dynamics.',
    sourceIds: ['piano'],
    processorType: 'compression',
    tags: ['piano', 'compressor'],
    summaryParameters: [p('Ratio', '2:1'), p('Attack', '20–40 ms'), p('Release', '150–300 ms'), p('Peak GR', '1–3 dB')],
    transfer: { ratio: 2, kneeDb: 8 },
    listenFor: ['Loud chords jumping out of the mix.'],
    startingSteps: ['Start gentle with slow attack.', 'Lower threshold until loud chords show 1–3 dB GR.'],
    adjustmentBranches: [br('Piano sounds lifeless', 'Reduce GR or bypass; ride the fader instead.')],
    safetyNotes: ['Over-compression flattens musical dynamics.'],
    consoleTaskId: 'compressor'
  }),
  card({
    id: 'keys-eq',
    title: 'Keyboards & pads',
    shortDescription: 'Keep keys musical without masking vocals.',
    sourceIds: ['keys'],
    processorType: 'eq',
    tags: ['keys', 'synth', 'pads', 'keyboard', 'organ', 'masking'],
    symptomIds: ['vocal-buried'],
    summaryParameters: [p('HPF', 'By patch', 'Pads often 100–200 Hz'), p('Masking', '200 Hz–3 kHz', 'Cut for vocals'), p('Stereo', 'Check mono')],
    eqExample: {
      kind: 'regions',
      regions: [
        { fromHz: 30, toHz: 120, label: 'Sub / LH bass', effect: 'weight' },
        { fromHz: 200, toHz: 500, label: 'Pad mud', effect: 'mud' },
        { fromHz: 1000, toHz: 3000, label: 'Vocal space', effect: 'presence' }
      ],
      caption: 'Illustrative frequency regions to check, not a filter response.'
    },
    listenFor: ['Pads filling the same space as vocals.', 'Synth bass clashing with bass guitar.'],
    startingSteps: ['Check stereo DI and phase compatibility.', 'Listen to different patches at performance level.', 'Reduce overlapping midrange when vocals need space.', 'Keep stereo width appropriate to audience coverage.'],
    adjustmentBranches: [br('Big level jumps between patches', 'Ask the player to balance patch volumes; ride the fader.'), br('Keys vanish in mono', 'Check the stereo patch for phase-y chorus effects.')],
    safetyNotes: ['A patch that sounds good alone can overwhelm the band.'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['stereo-mono']
  }),
  card({
    id: 'horns-eq',
    title: 'Horn section',
    shortDescription: 'Bright, punchy horns without piercing stabs.',
    sourceIds: ['horns'],
    processorType: 'eq',
    tags: ['sax', 'trumpet', 'trombone', 'brass', 'horns', 'piercing'],
    summaryParameters: [p('HPF', '80–150 Hz', 'Trombone lower'), p('Honk', '500 Hz–1 kHz', 'Sax'), p('Bite', '2–5 kHz', 'Cut if piercing')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 120, slope: 12 },
        { type: 'peak', freq: 3000, gain: -2, q: 1.2 }
      ],
      caption: 'Illustrative example for trumpet/sax. Each horn differs.'
    },
    listenFor: ['Trumpet stabs that pierce.', 'Honky sax.'],
    startingSteps: ['Set gain on the loudest stabs; horns are loud.', 'HPF per instrument.', 'Cut piercing bite rather than boosting others.'],
    adjustmentBranches: [br('Section level jumps with solos', 'Use a horns DCA and ride solos; or light compression.')],
    safetyNotes: ['Clip-on horn mics can clip the preamp; leave headroom.'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['horns-comp']
  }),
  card({
    id: 'horns-comp',
    title: 'Horn compression',
    shortDescription: 'Tame stab peaks while keeping punch.',
    sourceIds: ['horns'],
    processorType: 'compression',
    tags: ['horns', 'compressor', 'stabs'],
    summaryParameters: [p('Ratio', '3:1'), p('Attack', '10–20 ms'), p('Release', '80–150 ms'), p('Peak GR', '2–5 dB')],
    transfer: { ratio: 3, kneeDb: 4 },
    listenFor: ['Stabs far above sustained lines.'],
    startingSteps: ['Moderate ratio, medium attack.', 'Lower threshold toward stab peaks.'],
    adjustmentBranches: [br('Horns sound dull', 'Lengthen attack.')],
    safetyNotes: ['Avoid makeup gain that raises stage bleed.'],
    consoleTaskId: 'compressor'
  }),
  card({
    id: 'strings-eq',
    title: 'Strings (pickups & mics)',
    shortDescription: 'Natural violin/cello tone from pickups without quack or feedback.',
    sourceIds: ['strings'],
    processorType: 'eq',
    tags: ['violin', 'cello', 'fiddle', 'pickup', 'quack', 'feedback', 'upright bass'],
    summaryParameters: [p('HPF', '150–250 Hz', 'Violin; cello/bass lower'), p('Nasal', '800 Hz–1.5 kHz', 'Cut if honky'), p('Scratch', '3–6 kHz', 'Cut if edgy')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 200, slope: 12 },
        { type: 'peak', freq: 1200, gain: -2, q: 1.4 },
        { type: 'peak', freq: 4500, gain: -2, q: 1.2 }
      ],
      caption: 'Illustrative example for violin pickup. Cello and double bass need lower filters.'
    },
    listenFor: ['Nasal "pickup" quack.', 'Bow scratch.', 'Low feedback from the instrument body near wedges.'],
    startingSteps: ['Check pickup/preamp output and DI.', 'Set HPF to the instrument range.', 'Cut nasal and scratchy regions gently.'],
    adjustmentBranches: [br('Body feedback in wedges', 'Reduce wedge level and notch the ringing frequency in that monitor mix.')],
    safetyNotes: ['Acoustic string instruments with pickups feed back easily near wedges.'],
    consoleTaskId: 'hpf-eq'
  }),
  card({
    id: 'tracks-routing',
    title: 'Backing track routing',
    shortDescription: 'Keep playback reliable and click out of the PA.',
    sourceIds: ['tracks'],
    processorType: 'routing',
    tags: ['ableton', 'tracks', 'stereo', 'click', 'playback', 'redundancy', 'cues', 'laptop'],
    symptomIds: ['no-signal', 'stereo-mono'],
    summaryParameters: [p('Tracks', 'Stereo/mono as needed'), p('Click', 'IEM only', 'Never FOH'), p('Backup', 'Test failover'), p('Level', 'Line', 'Use DI if needed')],
    listenFor: ['Click or cue count-ins leaking to the PA.', 'Ground hum from laptop outputs.', 'Elements missing when summed to mono.'],
    startingSteps: [
      'Label every playback output (Tracks L/R, Click, Cues, Bass stem, etc.) before connecting.',
      'Confirm click and cues are not assigned to the main mix — check the channel\'s main/LR assignment.',
      'Use DIs or isolated outputs to avoid hum; check line level and pad.',
      'Check stereo material in mono and balance against live vocals.',
      'Test the redundant system (failover) before doors.'
    ],
    adjustmentBranches: [br('Hum from laptop', 'Use a DI with ground lift, or run the laptop on battery as a test.'), br('Tracks drown vocals', 'See "Tracks vs vocals" card; lower tracks and carve space.')],
    safetyNotes: ['Do not change playback routing mid-show without a coordinated test.', 'Click in the PA at show level is a serious failure; verify assignment with faders up but outputs muted.'],
    applicableGenres: ['R&B / soul', 'Reggae', 'Pop'],
    consoleTaskId: 'input-patch',
    relatedCardIds: ['tracks-vocal-space', 'tracks-ducking']
  }),
  card({
    id: 'tracks-vocal-space',
    title: 'Tracks vs vocals',
    shortDescription: 'Stop backing tracks masking live vocals.',
    sourceIds: ['tracks', 'lead-vocal'],
    processorType: 'eq',
    tags: ['tracks', 'masking', 'vocals buried', 'backing tracks too loud', 'carve'],
    symptomIds: ['track-masking', 'vocal-buried'],
    summaryParameters: [p('Level', 'Tracks first', 'Turn down before EQ'), p('Cut', '1–4 kHz', 'Broad, 1–3 dB'), p('Low mid', '200–500 Hz', 'If cluttered')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'peak', freq: 300, gain: -1.5, q: 0.8 },
        { type: 'peak', freq: 2500, gain: -2.5, q: 0.9 }
      ],
      caption: 'Illustrative example on the tracks channel, carving space for live vocals.'
    },
    listenFor: ['Recorded vocals or synths in the tracks sitting where the live vocal is.', 'Lead vocal intelligible alone but lost when tracks play.'],
    startingSteps: ['Lower the tracks level first; most masking is level.', 'Apply a broad, small cut on the tracks in the vocal presence region.', 'If available, ask for a stem without backing vocals or lead guide.', 'Consider gentle vocal-keyed ducking for dense songs.'],
    adjustmentBranches: [br('Still masked', 'Try vocal-keyed sidechain ducking on the tracks (see card).'), br('Tracks lose excitement', 'Narrow the cut or reduce depth; ride levels per song.')],
    safetyNotes: ['Check that cuts on tracks do not remove essential bass or click info for monitors (tap points).'],
    applicableGenres: ['R&B / soul', 'Reggae', 'Pop'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['tracks-ducking', 'lead-vocal-eq']
  }),
  card({
    id: 'tracks-ducking',
    title: 'Vocal-keyed track ducking',
    shortDescription: 'Create subtle space in dense backing tracks.',
    sourceIds: ['tracks'],
    processorType: 'dynamics',
    tags: ['sidechain', 'key', 'external', 'compressor', 'tracks', 'vocals', 'ducking'],
    symptomIds: ['track-masking'],
    summaryParameters: [p('Ratio', '2:1'), p('Reduction', '1–3 dB', 'When vocal active'), p('Attack', '10–30 ms'), p('Release', '150–300 ms')],
    transfer: { ratio: 2, kneeDb: 6 },
    listenFor: ['Tracks audibly pumping with the singer.', 'Vocal space opening when the singer sings.'],
    startingSteps: [
      'Check whether the console supports an external key (sidechain) source on the tracks channel or group compressor.',
      'Select the lead vocal (or a vocal group) as the key source.',
      'Set modest gain reduction when the vocal is active.',
      'Adjust attack/release; verify monitors are unaffected.'
    ],
    adjustmentBranches: [br('Pumping is obvious', 'Reduce depth or lengthen release.'), br('Console has no external key', 'Ride the tracks fader and use the static EQ cut instead.')],
    safetyNotes: ['Not every console supports this routing; an overactive ducking compressor can pump and distract.'],
    consoleTaskId: 'sidechain'
  })
];
