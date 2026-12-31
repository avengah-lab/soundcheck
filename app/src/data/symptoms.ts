import { symptom as symptomSchema, type Symptom } from './schema';
import type { z } from 'zod';

const raw: z.input<typeof symptomSchema>[] = [
  {
    id: 'feedback', name: 'Feedback / ringing', emergency: true,
    aliases: ['squeal', 'howl', 'ringing', 'monitor feedback', 'feeding back', 'whistle', 'screech'],
    layer: ['channel', 'bus', 'output', 'room'],
    quickChecks: ['Pull down the affected monitor send or output immediately (or mute the channel if necessary) — then tell the performer/monitor engineer.', 'Identify which mic and which speaker: wedge, IEM ambient mic or main PA?', 'Has a performer moved, or a mic been pointed at a speaker?'],
    likelyCauses: ['Mic pointed at a wedge or the PA.', 'Monitor or channel level raised too far.', 'Recent EQ boost or added makeup gain.', 'Unused open microphones.'],
    fixes: [
      { change: 'Lower the affected send/output a few dB.', verify: 'Ringing stops; performer can still hear enough.' },
      { change: 'Mute unused mics and correct mic/wedge placement.', verify: 'Level can come back up partially without ringing.' },
      { change: 'Once safe, apply one narrow cut at the ringing frequency on that output EQ.', verify: 'At the same level, ringing does not return.' }
    ],
    next: 'If it keeps happening, ring out the wedge properly between songs or at changeover.',
    cardIds: ['wedge-ringout', 'prepost-sends'],
    avoid: ['Boosting EQ or sweeping boosts at performance volume to "find" the frequency.', 'Raising monitor level to compensate blindly.']
  },
  {
    id: 'no-signal', name: 'No signal at FOH', aliases: ['no sound', 'nothing', 'dead channel', 'silent', 'missing', 'no audio'],
    layer: ['source', 'channel', 'bus', 'output'],
    quickChecks: ['Is there an input meter on the channel?', 'Is the channel muted, in a muted DCA/mute group, or fader down?', 'Is the channel assigned to main/LR?'],
    likelyCauses: ['Cable, DI, phantom or stagebox patch.', 'Mute group or DCA muted.', 'Channel not assigned to the main bus.', 'Wrong input patch after a scene recall.'],
    fixes: [
      { change: 'No input meter: check source, cable, phantom (if needed) and input patch from the stage end.', verify: 'Input meter moves.' },
      { change: 'Meter present: check mutes, DCAs, mute groups and main assignment.', verify: 'Signal appears on the main meter.' },
      { change: 'Main meter moves but no sound: check output patch and amplifiers/system.', verify: 'Sound from the PA at low level.' }
    ],
    next: 'Change one variable at a time; keep outputs low while repatching.',
    cardIds: ['patch-signal-flow', 'tracks-routing']
  },
  {
    id: 'clipping', name: 'Clipping / distortion', aliases: ['clip', 'distorted', 'overload', 'red light', 'crackle'],
    layer: ['source', 'channel', 'output'],
    quickChecks: ['Which meter is red: input, channel, bus or output?', 'Is the distortion on the source itself (amp, DI, pickup)?'],
    likelyCauses: ['Preamp gain too high for the loudest moments.', 'Pad needed on hot line sources.', 'Bus or output overdriven by makeup gain/EQ boosts.'],
    fixes: [
      { change: 'Input clipping: reduce gain in small steps (tell monitors if shared).', verify: 'No clip indication on peaks.' },
      { change: 'Bus/output clipping: lower the bus master or reduce boosts/makeup.', verify: 'Output meters below clip with headroom.' }
    ],
    next: 'Reset gain structure at the next break if many channels are hot.',
    cardIds: ['gain-headroom', 'gain-shared']
  },
  {
    id: 'iem-low', name: 'IEM too quiet', aliases: ['in ear quiet', 'can\'t hear', 'iem low', 'more me', 'pack quiet'],
    layer: ['bus', 'output'],
    quickChecks: ['Is the pack volume up and on the correct frequency/channel?', 'Is the transmitter input level/sensitivity appropriate?', 'Is the console mix master and output level correct?'],
    likelyCauses: ['Pack volume low or RF problem.', 'Transmitter input sensitivity mismatched.', 'Mix master low or wrong output patch.'],
    fixes: [
      { change: 'Check pack and transmitter first, then mix master.', verify: 'Overall level rises safely.' },
      { change: 'If only one source is quiet, raise that send (check its tap and mute).', verify: 'Performer confirms balance.' }
    ],
    next: 'Increase in small steps with the performer; never defeat limiters.',
    cardIds: ['iem-low-level', 'iem-mix'],
    avoid: ['Raising preamp gain to make IEMs louder.']
  },
  {
    id: 'loud-breaths', name: 'Loud breaths', aliases: ['breathing', 'breath noise', 'gasps', 'inhale', 'breathing loud'],
    layer: ['channel'],
    quickChecks: ['How much gain reduction and makeup is on the compressor?', 'Is the singer very close to the mic?'],
    likelyCauses: ['Heavy compression plus makeup raising quiet sounds.', 'Close mic technique.'],
    fixes: [
      { change: 'Reduce compressor makeup and gain reduction.', verify: 'Breaths drop relative to words.' },
      { change: 'If available, add a gentle expander (limited range).', verify: 'Breaths quieter, word starts intact.' }
    ],
    next: 'Ride the fader between lines on quiet songs.',
    cardIds: ['vocal-breaths', 'lead-vocal-comp']
  },
  {
    id: 'harsh-vocal', name: 'Harsh vocal / mix', aliases: ['harsh', 'brittle', 'piercing', 'shrill', 'edgy', 'painful'],
    layer: ['source', 'channel', 'room'],
    quickChecks: ['Is it one source or the whole mix?', 'Does it happen only when loud (singer pushing)?'],
    likelyCauses: ['Presence boosts stacking across channels.', 'Cymbal/guitar bleed into vocal mics.', 'System/room brightness.'],
    fixes: [
      { change: 'Undo presence boosts; try a small cut around 2.5–5 kHz on the offender.', verify: 'Harshness reduced, words still clear.' },
      { change: 'If sibilance, use the de-esser.', verify: '"S" sounds tamed.' }
    ],
    next: 'If every channel is harsh, talk to the system tech about system EQ.',
    cardIds: ['lead-vocal-eq', 'lead-vocal-deess', 'guitar-eq', 'overheads-eq']
  },
  {
    id: 'sibilance', name: 'Sibilance', aliases: ['ess', 'esses', 's sounds', 'spitty', 'hissy'],
    layer: ['channel'],
    quickChecks: ['Is the vocal EQ boosting the 5–9 kHz region?', 'Is a de-esser available?'],
    likelyCauses: ['Bright mic plus presence/air boost.', 'Close singing.'],
    fixes: [{ change: 'Reduce high boosts, then set a de-esser for 2–4 dB on "s" only.', verify: 'Consonants tamed without lisping.' }],
    next: 'Check reverb send — sibilance splashes in plates.',
    cardIds: ['lead-vocal-deess']
  },
  {
    id: 'muddy-vocal', name: 'Muddy vocal', aliases: ['muddy voice', 'boomy vocal', 'woolly', 'unclear', 'muffled'],
    layer: ['source', 'channel'],
    quickChecks: ['Is the HPF engaged?', 'Is the singer cupping or very close to the mic (proximity)?'],
    likelyCauses: ['HPF off or too low.', 'Proximity effect.', 'Low-mid build-up from other sources.'],
    fixes: [
      { change: 'Raise the HPF until thin, then back off.', verify: 'Clearer without losing body.' },
      { change: 'Broad 2–3 dB cut around 200–400 Hz.', verify: 'Words separate.' }
    ],
    next: 'Clear low mids in keys and guitars too.',
    cardIds: ['lead-vocal-eq', 'lead-vocal-eq-warm']
  },
  {
    id: 'vocal-buried', name: 'Vocals buried', aliases: ['can\'t hear vocals', 'vocal lost', 'vocals too quiet', 'masked'],
    layer: ['channel', 'bus'],
    quickChecks: ['Is the vocal level actually lower (fader/DCA)?', 'Are tracks/keys/guitars too loud?'],
    likelyCauses: ['Band or tracks too loud.', 'Competing instruments in presence range.', 'Vocal compression too light for a dynamic singer.'],
    fixes: [
      { change: 'Lower the competing source first.', verify: 'Vocal sits on top without EQ.' },
      { change: 'Cut competitors in 1–4 kHz; small vocal presence move only if needed.', verify: 'Lyrics intelligible.' }
    ],
    next: 'Consider vocal-keyed ducking on dense tracks.',
    cardIds: ['lead-vocal-eq', 'tracks-vocal-space', 'keys-eq', 'lead-vocal-comp']
  },
  {
    id: 'kick-no-punch', name: 'Kick lacks punch', aliases: ['kick no punch', 'weak kick', 'kick thin', 'no thump'],
    layer: ['source', 'channel'],
    quickChecks: ['Mic position and polarity?', 'Compressor attack too fast?'],
    likelyCauses: ['Mic placement.', 'Fast compressor attack killing the transient.', 'Bass masking the kick.'],
    fixes: [
      { change: 'Lengthen compressor attack.', verify: 'Transient returns.' },
      { change: 'Cut boxiness (250–450 Hz) before boosting lows.', verify: 'Kick sounds tighter.' }
    ],
    next: 'Balance against the bass.',
    cardIds: ['kick-eq', 'kick-comp']
  },
  {
    id: 'kick-bass-conflict', name: 'Kick and bass clash', aliases: ['bass muddy', 'low end mud', 'boomy low end', 'bass kick'],
    layer: ['channel', 'room'],
    quickChecks: ['Which source should own the lowest octave in this genre?', 'Is the room booming at one note?'],
    likelyCauses: ['Both sources boosted in the same region.', 'Room mode.'],
    fixes: [{ change: 'Small complementary cuts — e.g. cut bass slightly where kick has weight, or vice versa.', verify: 'Both audible, low end tighter.' }],
    next: 'Use compression on bass for consistency.',
    cardIds: ['kick-eq', 'bass-eq', 'bass-comp']
  },
  {
    id: 'hollow-sound', name: 'Hollow / phasey sound', aliases: ['phasey', 'thin', 'hollow', 'cancellation', 'polarity'],
    layer: ['source', 'channel', 'room'],
    quickChecks: ['Are two mics/DIs on the same source (e.g. bass DI + amp, kick in/out)?', 'Is polarity flipped on one?'],
    likelyCauses: ['Polarity or timing mismatch between sources.', 'Over-EQ (too many cuts).'],
    fixes: [{ change: 'Flip polarity on one of the paired sources and keep the fuller option.', verify: 'Low end returns.' }],
    next: 'If the whole PA sounds hollow, check system polarity with the tech.',
    cardIds: ['bass-di-amp', 'pa-tonal-balance']
  },
  {
    id: 'fx-wet-dry', name: 'FX too wet or dry', aliases: ['too much reverb', 'too wet', 'too dry', 'washy', 'reverb'],
    layer: ['bus'],
    quickChecks: ['Is the effect return in the right place and not in monitors?', 'Is the room already reverberant?'],
    likelyCauses: ['Long decay in a live room.', 'Send post-fader levels changing with rides.'],
    fixes: [
      { change: 'Too wet: shorten decay or lower return.', verify: 'Words clearer.' },
      { change: 'Too dry: raise return slightly.', verify: 'Vocal feels connected without blurring.' }
    ],
    next: 'Mute FX for speech between songs.',
    cardIds: ['vocal-reverb', 'drum-reverb']
  },
  {
    id: 'track-masking', name: 'Tracks masking vocals', aliases: ['track masking vocals', 'tracks too loud', 'backing tracks overpower', 'playback loud'],
    layer: ['channel'],
    quickChecks: ['Tracks fader level vs live vocals?', 'Do tracks contain guide or backing vocals?'],
    likelyCauses: ['Tracks too loud.', 'Recorded vocals/synths in the same range.'],
    fixes: [
      { change: 'Lower the tracks.', verify: 'Vocal on top.' },
      { change: 'Broad 1–3 dB cut on tracks around 2–3 kHz.', verify: 'Lyrics clearer, tracks still energetic.' }
    ],
    next: 'Try subtle vocal-keyed ducking.',
    cardIds: ['tracks-vocal-space', 'tracks-ducking']
  },
  {
    id: 'wireless-dropout', name: 'Wireless dropouts', aliases: ['rf', 'dropout', 'wireless', 'radio mic', 'cutting out', 'static'],
    layer: ['source'],
    quickChecks: ['Battery level?', 'RF meter on the receiver during dropouts?', 'Is the antenna line-of-sight / distance changed?'],
    likelyCauses: ['Low batteries.', 'Interference or frequency clash.', 'Body blocking / distance.'],
    fixes: [
      { change: 'Swap batteries between songs.', verify: 'Stable RF and audio.' },
      { change: 'Keep a wired spare ready; rescan/coordinate frequencies at changeover.', verify: 'No further dropouts.' }
    ],
    next: 'RF coordination is venue-specific; consult the RF tech and manufacturer guidance.',
    cardIds: []
  },
  {
    id: 'monitor-changes', name: 'Monitor mix changes with FOH', aliases: ['monitor changes', 'wedge changes when fader', 'pre fader', 'pre-fader', 'post fader'],
    layer: ['bus'],
    quickChecks: ['Are monitor sends tapped post-fader?', 'Are you riding a DCA that affects monitors?'],
    likelyCauses: ['Post-fader monitor sends.', 'Post-EQ taps reacting to FOH EQ.'],
    fixes: [{ change: 'Switch monitor sends to pre-fader (agree with performers/monitor engineer).', verify: 'FOH fader moves no longer change monitors.' }],
    next: 'Check pre-EQ vs post-EQ options.',
    cardIds: ['prepost-sends', 'bgv-group']
  },
  {
    id: 'stereo-mono', name: 'Stereo / mono cancellation', aliases: ['mono', 'stereo missing', 'parts missing', 'phase cancellation'],
    layer: ['source', 'channel', 'output'],
    quickChecks: ['Do parts disappear when summed to mono?', 'Is the PA actually stereo for the whole audience?'],
    likelyCauses: ['Wide stereo effects on keys/tracks.', 'Polarity issue on one side.'],
    fixes: [{ change: 'Use one side only, or ask for a mono stem.', verify: 'Element audible in mono.' }],
    next: 'Keep critical elements centred.',
    cardIds: ['stereo-mono', 'tracks-routing']
  }
];

export const symptoms: Symptom[] = raw.map((s) => symptomSchema.parse(s));
export const symptomById = new Map(symptoms.map((s) => [s.id, s]));
