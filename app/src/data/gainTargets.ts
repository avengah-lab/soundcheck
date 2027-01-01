/**
 * Input gain guidance per source. The meter target is the same for every channel;
 * the preamp gain needed to reach it is not, so we describe the typical need instead of a fake dB number.
 */
export const GAIN_TARGET = {
  peak: 'Average ≈ −18 dBFS',
  tip: 'For every instrument, aim for the meter to average around the orange area. On many desks that is about −18 dBFS.',
  note: 'Peaks will then land around −12. If a channel hits −6 or higher once the show gets loud, turn the gain down a little.'
};

export type GainNeed = 'low' | 'medium' | 'high' | 'varies';
export const gainNeedLabel: Record<GainNeed, string> = { low: 'Usually little gain', medium: 'Moderate gain', high: 'Usually more gain', varies: 'Varies widely' };

export const gainBySource: Record<string, { need: GainNeed; note: string }> = {
  'lead-vocal': { need: 'medium', note: 'Quiet verses vs belted hooks can differ by 20 dB — set on the loudest part, and watch singers who pull the mic away.' },
  'backing-vocal': { need: 'medium', note: 'Set each singer individually even with identical mics.' },
  speech: { need: 'high', note: 'Speech is often quieter and further from the mic than singing.' },
  choir: { need: 'high', note: 'Distant area mics need a lot of gain, which limits gain-before-feedback.' },
  kick: { need: 'low', note: 'Very loud source close to the mic. Set from the hardest hits; transients read high on the meter.' },
  snare: { need: 'low', note: 'Set from rim shots and accents, not ghost notes. Watch the pad if the meter clips early.' },
  toms: { need: 'low', note: 'Check the hardest fills — toms often get hit harder in the show than in line check.' },
  hihat: { need: 'medium', note: 'Quiet source but sharp transients; condensers may need a pad.' },
  overheads: { need: 'medium', note: 'Set on crashes, not the ride pattern.' },
  'drum-bus': { need: 'varies', note: 'Bus, not an input: gain is set on each drum channel.' },
  percussion: { need: 'varies', note: 'Shakers need lots of gain; congas and cajón much less.' },
  bass: { need: 'low', note: 'DI and amp mic differ. Set from slaps and the loudest low notes — reggae bass lines can be very hot.' },
  'electric-guitar': { need: 'low', note: 'Mic on a loud cab needs little gain; set from the loudest solo or lead tone.' },
  'acoustic-guitar': { need: 'varies', note: 'Pickup/DI vs mic differ a lot; strummed peaks are much louder than picking.' },
  piano: { need: 'medium', note: 'Acoustic piano mics need more; stage pianos via DI often run hot.' },
  keys: { need: 'low', note: 'Line-level DI sources are hot; patch volume changes between sounds, so check the loudest patch.' },
  horns: { need: 'low', note: 'Loud and close to the mic; check the loudest stab or solo.' },
  strings: { need: 'medium', note: 'Clip-on mics and pickups differ; set on the loudest passage.' },
  tracks: { need: 'low', note: 'Line level from playback; agree the playback device output level and leave it fixed.' }
};
