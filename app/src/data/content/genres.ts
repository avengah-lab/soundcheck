import { card, p, br } from './helpers';

/**
 * Reggae and R&B cards (target tempo range 65–85 BPM).
 * Numbers come from the cited genre references where those give them; everything else is a general starting point.
 * Still editorially "draft" until reviewed by an engineer.
 */
export const genreCards = [
  card({
    id: 'reggae-kick-bass',
    title: 'Reggae kick & bass lock',
    shortDescription: 'Deep, round bass with a defined one-drop kick — complementary, not stacked.',
    sourceIds: ['kick', 'bass'],
    processorType: 'eq',
    tags: ['reggae', 'one drop', 'kick', 'bass', 'sub', 'low end', 'kick bass conflict', 'muddy', 'roots', 'dub'],
    symptomIds: ['kick-bass-conflict'],
    summaryParameters: [p('Kick thump', '50–80 Hz', 'Defined, short'), p('Bass body', '80–120 Hz', 'Plus mid-bass harmonics'), p('Others HPF', '80–100 Hz', 'Guitars, keys, vocals'), p('Horns HPF', '~150 Hz')],
    eqExample: {
      kind: 'regions',
      regions: [
        { fromHz: 50, toHz: 80, label: 'Kick thump', effect: 'weight' },
        { fromHz: 80, toHz: 120, label: 'Bass body', effect: 'body' },
        { fromHz: 200, toHz: 400, label: 'Mud', effect: 'mud' }
      ],
      caption: 'Illustrative regions only. The real split depends on the bass tone, kick tuning and the PA/sub alignment.'
    },
    listenFor: ['Kick and bass blurring into one boom on the drop.', 'Bass that is loud but not deep — energy sitting in the low mids instead of the lows.', 'Kick tail ringing into the next bass note.'],
    startingSteps: [
      'Check kick mic and bass DI/amp polarity against each other; flip one if the low end gets thinner when both play.',
      'Give each its own region: kick thump around 50–80 Hz, bass body around 80–120 Hz. Do not boost the same frequency on both.',
      'High-pass guitars, keys and vocals around 80–100 Hz (horns nearer 150 Hz) so the low end belongs to kick and bass.',
      'If the kick tail smears, shorten it with a gate or transient control rather than more EQ.',
      'Only if they still fight: a gentle sidechain (or dynamic EQ around 60 Hz) on the bass keyed from the kick.'
    ],
    adjustmentBranches: [
      br('Bass sounds big but muddy', 'Cut a little around 200–400 Hz on the bass before adding any lows.'),
      br('Kick disappears when bass plays', 'Check polarity first, then a small dip in the bass where the kick thumps.'),
      br('Low end is overwhelming in the room', 'Lower the sub/bass level — do not chase depth with boosts at performance volume.')
    ],
    safetyNotes: ['Reggae audiences expect deep bass, but sub level is a PA/system decision — coordinate with the system tech and respect SPL limits.'],
    applicableGenres: ['Reggae'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['kick-eq', 'bass-eq', 'reggae-skank-bubble'],
    sourceRefs: ['tf-reggae-foh']
  }),
  card({
    id: 'reggae-snare',
    title: 'Reggae snare: rim click & timbale crack',
    shortDescription: 'High-tuned, dry snare where the cross-stick on the drop matters as much as the open hit.',
    sourceIds: ['snare'],
    processorType: 'eq',
    tags: ['reggae', 'one drop', 'snare', 'rim shot', 'rimshot', 'cross-stick', 'rim click', 'timbale', 'dub', 'snare dub', 'roots'],
    summaryParameters: [p('HPF', '70–100 Hz', 'Same as any snare'), p('Crack', '3–4 kHz', 'Small boost only'), p('Body boost', 'Usually none', 'Drum is tuned high'), p('FX', 'Own reverb & delay', 'For dub throws')],
    eqExample: {
      kind: 'regions',
      regions: [
        { fromHz: 400, toHz: 900, label: 'Ring', effect: 'boxy' },
        { fromHz: 3000, toHz: 4000, label: 'Crack / rim click', effect: 'attack' }
      ],
      caption: 'Illustrative regions only. A high-tuned reggae snare has little low body to add; tuning and the rim click decide the tone.'
    },
    listenFor: [
      'The cross-stick on the drop getting lost while the open hits sound fine (or the reverse).',
      'A hard, tinny ring from the high tuning that sits on top of the vocal.',
      'Hi-hat getting harsher every time you add snare top end.'
    ],
    startingSteps: [
      'Expect a high-tuned snare, often with the snares loose or off so it sounds closer to a timbale. Do not EQ it back into a rock snare.',
      'Place the mic so the open hit and the cross-stick both come through; move the mic before reaching for EQ. Ask the drummer to play both.',
      'High-pass around 70–100 Hz as usual. Skip the 150–250 Hz body boost unless the drum really sounds thin.',
      'If it needs more snap, a small boost around 3–4 kHz. Check the hat in the snare mic each time.',
      'Cut ring narrowly only if one tone rings on after every hit.',
      'Put snare reverb and delay on their own sends (a static reverb plus a separate one for dub throws) so you can ride them without touching the channel.'
    ],
    adjustmentBranches: [
      br('Cross-stick disappears on the drop', 'Move or angle the mic toward the rim side first; a touch of 3–4 kHz second.'),
      br('Snare sounds like a rock backbeat', 'Pull back low-mid boosts and heavy compression; keep it dry and short.'),
      br('Dub throw smears the groove', 'Shorten delay feedback or time the throw to the tempo (see the dub delay card).')
    ],
    safetyNotes: ['Snare dub throws with high feedback can run away and get very loud. Keep a hand on the return.'],
    applicableGenres: ['Reggae'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['snare-eq', 'reggae-dub-delay', 'reggae-hats-overheads'],
    sourceRefs: ['wailers-foh-cowlin', 'telerama-dub-drums', 'audiolover-reggae-snare', 'rm-1992-reggae-roots']
  }),
  card({
    id: 'reggae-hats-overheads',
    title: 'Reggae hi-hat & overheads',
    shortDescription: 'Clear off-beat hat licks, cymbals kept back, overheads used lightly.',
    sourceIds: ['hihat', 'overheads'],
    processorType: 'eq',
    tags: ['reggae', 'hi-hat', 'hats', 'overheads', 'cymbals', 'ride', 'harsh', 'shrill', 'bleed', 'wash'],
    summaryParameters: [p('Hat HPF', '200–300 Hz', 'Removes snare thump'), p('Shrill hat', '4–8 kHz', 'Small cut'), p('Overheads', 'Low by default', 'Up for cymbal features'), p('Gate hat', 'No', 'It plays throughout')],
    eqExample: {
      kind: 'response',
      bands: [
        { type: 'hpf', freq: 250, slope: 18 },
        { type: 'peak', freq: 6000, gain: -2, q: 1.2 }
      ],
      caption: 'Illustrative hi-hat example only. Overheads follow the same idea with the HPF set by their role.'
    },
    listenFor: [
      'Hat licks and off-beats that are hard to hear against the skank guitar.',
      'A shrill, splashy hat or cymbal wash covering the vocal.',
      'Kick and snare thump coming through the overheads and clouding the low end.'
    ],
    startingSteps: [
      'Spot-mic the hat (and ride if used). Aim the hat mic off the edge of the cymbal, not straight down at the bell, to soften the attack.',
      'High-pass the hat around 200–300 Hz. If it is shrill, a small cut somewhere in 4–8 kHz.',
      'Do not gate the hat: it plays all the way through and the gate would chop the groove.',
      'Treat the overheads as cymbals only: high-pass high, keep the faders low, and bring them up only when the drummer features cymbals.',
      'On a loud stage one overhead, or none, may be enough. Tight-pattern mics pick up less of the band.'
    ],
    adjustmentBranches: [
      br('Hat lost in the mix', 'Raise the hat fader a little before boosting top end; a boost also lifts snare bleed.'),
      br('Cymbals harsh or splashy', 'Pull the overheads down first, then cut 4–8 kHz; the acoustic cymbals may already be loud enough.'),
      br('Persistent hiss or ring in the overheads', 'A narrow notch around 8 kHz or above.')
    ],
    safetyNotes: ['In small rooms the hats and cymbals are loud acoustically; they may need little or no reinforcement.'],
    applicableGenres: ['Reggae'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['hihat-eq', 'overheads-eq', 'reggae-snare'],
    sourceRefs: ['tf-reggae-foh', 'rm-1992-reggae-roots']
  }),
  card({
    id: 'reggae-skank-bubble',
    title: 'Skank guitar & bubble organ',
    shortDescription: 'Keep the offbeat chop and organ bubble separate and percussive.',
    sourceIds: ['electric-guitar', 'keys'],
    processorType: 'eq',
    tags: ['reggae', 'skank', 'chop', 'bubble', 'organ', 'offbeat', 'guitar', 'keys', 'masking'],
    summaryParameters: [p('Skank attack', '2–3 kHz'), p('Guitar dip', '~500 Hz', 'Room for organ'), p('Bubble', '300 Hz–1 kHz'), p('Keys notch', '2–4 kHz', 'Room for pluck')],
    eqExample: {
      kind: 'regions',
      regions: [
        { fromHz: 300, toHz: 1000, label: 'Organ bubble', effect: 'body' },
        { fromHz: 2000, toHz: 3000, label: 'Skank attack', effect: 'attack' }
      ],
      caption: 'Illustrative regions only. Adjust to the actual guitar, organ patch and player.'
    },
    listenFor: ['Skank and bubble merging into one mid-range smear.', 'Skank losing its percussive "chk" in the full band.', 'Over-scooped mids making both thin.'],
    startingSteps: [
      'High-pass both around 80–100 Hz.',
      'Let the guitar own the pluck around 2–3 kHz; dip the guitar slightly near 500 Hz.',
      'Let the organ own roughly 300 Hz–1 kHz; a gentle notch on keys around 2–4 kHz if it masks the skank.',
      'Pan guitar and keys mildly apart.',
      'Keep the skank dry or only lightly reverbed; save spring/dub effects for deliberate moments.'
    ],
    adjustmentBranches: [
      br('Skank sounds washy', 'Pull its reverb send down — sources differ on skank reverb, so dry is the safe start.'),
      br('Both sound thin', 'Undo some of the cuts; avoid over-scooping the mids.')
    ],
    safetyNotes: ['Small moves first; one change at a time and check in the full band.'],
    applicableGenres: ['Reggae'],
    consoleTaskId: 'hpf-eq',
    relatedCardIds: ['guitar-eq', 'keys-eq', 'reggae-kick-bass'],
    sourceRefs: ['tf-reggae-foh']
  }),
  card({
    id: 'reggae-dub-delay',
    title: 'Reggae dub delay at 65–85 BPM',
    shortDescription: 'Tempo-locked vocal and snare throws for slow grooves.',
    sourceIds: ['lead-vocal', 'snare'],
    processorType: 'delay',
    tags: ['reggae', 'dub', 'delay', 'throw', 'echo', 'tempo', 'bpm', 'one drop', 'snare', 'triplet', 'fx'],
    symptomIds: ['fx-wet-dry'],
    summaryParameters: [p('75 BPM ⅛ triplet', '267 ms', '65–85 BPM: 308–235'), p('75 BPM dotted ⅛', '600 ms', '65–85 BPM: 692–529'), p('75 BPM quarter', '800 ms', '65–85 BPM: 923–706'), p('Feedback', 'Low; raise only on throws')],
    listenFor: ['Repeats landing in the groove rather than flamming against the one drop.', 'Long feedback masking the next lyric.', 'Throws left up after the phrase.'],
    startingSteps: [
      'Set up separate returns: a tap-tempo vocal delay, a slapback for texture, and a "grab" delay for dub throws (plus a snare delay/reverb for dubs if you have the busses).',
      'Tap or enter the song tempo. At 65–85 BPM, quarter notes are long (706–923 ms); eighth-triplet (235–308 ms) or dotted-eighth (529–692 ms) usually suit vocals.',
      'Send post-fader; filter the returns so repeats sit behind the dry vocal.',
      'Throw the send on phrase endings or snare hits, then pull it back — do not leave the throw open.',
      'If your tap reads double (130–170 BPM) the band is counting in double time; halve it or use the next longer division.'
    ],
    adjustmentBranches: [
      br('Echoes clutter verses', 'Keep verses dry; throw only on hooks and last words.'),
      br('Throw feels late', 'Use a shorter division (eighth triplet instead of eighth) or re-tap the tempo.'),
      br('Runaway feedback', 'Pull feedback down immediately; never route a return back into its own input.')
    ],
    safetyNotes: ['High feedback can self-oscillate; keep a hand on the return fader during throws.'],
    applicableGenres: ['Reggae'],
    consoleTaskId: 'tempo-delay',
    relatedCardIds: ['vocal-delay-tempo', 'vocal-slapback'],
    sourceRefs: ['wailers-foh-cowlin', 'tf-reggae-foh']
  }),
  card({
    id: 'rnb-vocal-space',
    title: 'R&B vocal space',
    shortDescription: 'Warm plate and ad-lib slap that keep a smooth vocal intimate and clear.',
    sourceIds: ['lead-vocal', 'backing-vocal'],
    processorType: 'reverb',
    tags: ['r&b', 'rnb', 'soul', 'plate', 'reverb', 'ad-lib', 'slap', 'smooth', 'warm', 'fx'],
    symptomIds: ['fx-wet-dry'],
    summaryParameters: [p('Plate decay', '1.8–2.5 s', 'Shorter in live rooms'), p('Pre-delay', '20–30 ms'), p('Ad-lib slap', '100–150 ms', 'Own send'), p('Harmonies', '4–6 dB under lead')],
    listenFor: ['A warm, dark tail rather than a bright splash.', 'Words blurring on long decays in a reflective room.', 'Ad-libs competing with the lead.'],
    startingSteps: [
      'Put the vocal on a warm plate; start near the short end (about 1.8 s) live and lengthen only if the room is dry.',
      'Use 20–30 ms pre-delay so words stay ahead of the tail; filter the return so it sits dark.',
      'Give ad-libs their own short slap delay (100–150 ms) rather than more reverb.',
      'Sit stacked harmonies about 4–6 dB under the lead; doubles moderately wide, not hard-panned.',
      'Ride the reverb send: a little more on hooks, less on verses.'
    ],
    adjustmentBranches: [
      br('Vocal sounds distant or washy', 'Shorten decay or lower the send — live rooms add their own reverb.'),
      br('Ad-libs clash with lead lines', 'Lower the ad-lib channel and slap return, or pan ad-libs off-centre.')
    ],
    safetyNotes: ['These ranges come from studio guidance; a live room already adds reverb, so start drier than a record.'],
    applicableGenres: ['R&B / soul'],
    consoleTaskId: 'fx-send',
    relatedCardIds: ['vocal-reverb', 'vocal-plate', 'lead-vocal-comp'],
    sourceRefs: ['mm-rnb-vocals']
  })
];
