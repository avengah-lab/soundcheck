import type { EqBand } from './schema';

/**
 * Reference mixes: settings read from the user's own screenshots of a studio session,
 * translated to what a typical live console can do (HPF + 4 parametric bands, ±15 dB, Q 0.3–10).
 *
 * "studio" = what the session's plugins do, read from the screenshots (graph values are approximate;
 *            only values printed on screen are exact).
 * "console" = SoundCheck's live translation. Same shape, shallower where a desk cannot go that deep.
 */

export type RefChannel = {
  id: string;
  name: string;
  /** tape label shown on the channel */
  tape: string;
  /** links the channel to a source page */
  sourceId?: string;
  /** fader level in the session, dB */
  fader?: number;
  /** what the session's plugins do */
  studio: string[];
  /** live console version */
  console?: { hpf?: { freq: number; slope: 12 | 18 | 24 }; bands: EqBand[] };
  /** dynamics used in the studio session */
  dynamics?: string[];
  /** dynamics to set on the desk; typical = general reggae starting point, not from the session */
  desk?: { label: 'Comp' | 'Gate' | 'Room' | 'Plate' | 'Delay'; text: string; typical?: boolean }[];
  /** live cautions and tips */
  live: string[];
};

export type RefMix = {
  id: string;
  title: string;
  shortTitle: string;
  summary: string;
  session: string[];
  channels: RefChannel[];
};

const p = (freq: number, gain: number, q: number, note?: string): EqBand => ({ type: 'peak', freq, gain, q, ...(note ? { note } : {}) });
const ls = (freq: number, gain: number, note?: string): EqBand => ({ type: 'lowShelf', freq, gain, ...(note ? { note } : {}) });
const hs = (freq: number, gain: number, note?: string): EqBand => ({ type: 'highShelf', freq, gain, ...(note ? { note } : {}) });

export const referenceMixes: RefMix[] = [
  {
    id: 'mrd-drums',
    title: 'MRD Reggae Drum Mix',
    shortTitle: 'MRD Drums',
    summary:
      'Drum settings from a Modern Reggae Drummer session (sampled kit, 72 BPM), read from your screenshots and converted to settings you can dial in on a live desk.',
    session: [
      'Sampled drum instrument with separate outputs: kick, snare top, snare bottom, cross-stick, hi-hat, high and low toms, timbale, overhead L/R.',
      'Every channel goes to one drum bus: PuigTec EQ → L1 limiter → a second PuigTec left flat (used for tone only).',
      'Session tempo 72 BPM.',
      'Graph values are read off the screenshots, so treat them as close, not exact. The cross-stick channel has no plugins, and the second kick EQ and the right overhead were not in the screenshots.'
    ],
    channels: [
      {
        id: 'kick', name: 'Kick', tape: 'KICK', sourceId: 'kick', fader: -18.1,
        studio: [
          'Pro-Q 3 (net curve): steep HPF ~28 Hz.',
          'Keeps 40–70 Hz at full level (a +12 dB bell at ~58 Hz balances the cuts around it).',
          'Narrow −30 dB notch at ~107 Hz; wide cuts from 120 Hz up. The result is about −33 dB at 150–200 Hz, −20 dB at 400 Hz, −10 dB at 1 kHz.',
          '+3 dB wide at ~3.1 kHz for the beater.',
          'A second Pro-Q 3 on the channel was not shown.',
          'No compressor or gate on the kick in the session; the desk dynamics are typical reggae starting points.'
        ],
        console: { hpf: { freq: 30, slope: 24 }, bands: [p(60, 3, 1.4, 'thump'), p(105, -12, 4, 'boom just above the thump'), p(250, -15, 0.6, 'wide scoop 120–500 Hz'), p(3200, 3, 1.2, 'beater click')] },
        desk: [
          { label: 'Gate', text: 'Range 10–20 dB, attack 0.5 ms, hold 40–80 ms, release 100–200 ms. Shortens the tail so it does not smear into the bass.', typical: true },
          { label: 'Comp', text: 'Ratio 4:1, attack 20–30 ms, release 80–120 ms, 3–5 dB reduction. The slow attack keeps the beater; at 65–85 BPM it recovers well before the next hit.', typical: true }
        ],
        live: [
          'The studio scoop goes down to −50 dB; a desk stops at −15. This is the same shape, shallower. Bring the fader up to make up the level.',
          'A real kick mic picks up the rest of the kit, so sweep the 105 Hz notch to wherever your drum booms.',
          'Check the kick against the bass; the reggae kick and bass card has the split.'
        ]
      },
      {
        id: 'snare-top', name: 'Snare Top', tape: 'SNR TOP', sourceId: 'snare', fader: -15.1,
        studio: [
          'Pro-Q 3 "Timbale" (same EQ as the timbale channel): steep HPF ~150 Hz, +6.5 dB at ~200 Hz, +9.5 dB at ~550 Hz, about −4 dB from 1–2 kHz, high shelf about +10 dB at 7 kHz rising towards 20 kHz.',
          'API 550A: LF shelf +4 dB at 100 Hz, MF −4 dB at 800 Hz, HF shelf +6 dB at 10 kHz.',
          'Smack Attack transient shaper: attack +24, sustain +10, output 0 dB.'
        ],
        console: { hpf: { freq: 150, slope: 24 }, bands: [p(220, 6, 1.2, 'body'), p(550, 8, 1.5, 'the ring / tonk'), p(1500, -4, 1, 'scoop'), hs(7000, 8, 'crack and sizzle')] },
        dynamics: [
          'Session: transient shaper, attack +24.'
        ],
        desk: [
          { label: 'Comp', text: 'Slow attack 15–25 ms, release 60–100 ms, 3–4:1, 2–4 dB reduction. The slow attack lets the hit through.' }
        ],
        live: [
          'Boosting the ring at 550 Hz is what makes it sound like a timbale. Most live guides cut there; this session leans into it.',
          'The high shelf also lifts hi-hat bleed and feedback risk. Start at +4 and go up only if the hat stays clean.',
          'Ask for open hits and cross-stick when you check it.'
        ]
      },
      {
        id: 'snare-bottom', name: 'Snare Bottom', tape: 'SNR BOT', sourceId: 'snare', fader: -18.1,
        studio: [
          'Pro-Q 3 "Snare 1 bottom – Bleed Control and Resonance": HPF ~155 Hz, +3 to +5 dB around 250 Hz, dynamic cut about −8 dB at ~700 Hz (only when it rings), about −6 dB wide at ~7.5 kHz, output +1 dB.',
          'API 550A: same as the top (LF +4 at 100 Hz shelf, MF −4 at 800 Hz, HF +6 at 10 kHz shelf).',
          'Smack Attack: attack +24, sustain +77 (lots of wire buzz), output +0.2 dB.'
        ],
        console: { hpf: { freq: 150, slope: 24 }, bands: [p(250, 4, 1, 'body'), p(750, -8, 1.2, 'ring; the studio cut is dynamic'), p(7500, -2, 0.8), hs(12000, 3, 'wire sizzle')] },
        dynamics: [
          'Session: sustain +77 brings the snare wires up after each hit.'
        ],
        desk: [
          { label: 'Comp', text: 'Fast attack 1–5 ms, 4:1, 4–6 dB reduction, then raise the fader to bring the wires up.' }
        ],
        live: [
          'Flip polarity on the bottom mic. The sampled kit is already lined up, so the session does not show it, but a live top and bottom mic cancel without it.',
          'Sits about 3 dB under the top in the session.'
        ]
      },
      {
        id: 'cross-stick', name: 'Cross-Stick', tape: 'X-STICK', sourceId: 'snare', fader: -20.5,
        studio: ['Its own sample output with no plugins, about 5 dB under the snare top. The desk settings are typical starting points for a dedicated rim mic, not from the session.'],
        console: { hpf: { freq: 200, slope: 24 }, bands: [p(350, -3, 1.5, 'boxy snare body; the top mic has that'), p(800, 2, 1.5, 'woody knock'), p(3000, 3, 1.2, 'click'), hs(8000, -3, 'hi-hat bleed')] },
        desk: [
          { label: 'Gate', text: 'Range 10–15 dB (not fully closed), attack 0.5 ms, hold 30–50 ms, release 80–150 ms. Opens on the click, pulls the mic down between hits.', typical: true },
          { label: 'Comp', text: 'Ratio 3:1, attack 5–10 ms, release 50–80 ms, 2–3 dB reduction. Keeps every click on the drop at the same level.', typical: true }
        ],
        live: [
          'Aim the mic at the spot where the stick hits the rim, angled away from the hi-hat.',
          'Check polarity against the snare top: flip it if the snare gets thinner when both are up.',
          'Keep it about 5 dB under the snare top and blend it in until the click on the drop is clear.',
          'For songs with no cross-stick, pull it down or mute it to cut the hi-hat bleed.'
        ]
      },
      {
        id: 'hihat', name: 'Hi-Hat', tape: 'HAT', sourceId: 'hihat', fader: -19.1,
        studio: [
          'Pro-Q 3 "HiHat 2 – Accenting High-Mids": gentle 6 dB/oct roll-off from ~500 Hz (about −12 dB at 225 Hz, −3 dB at 1 kHz).',
          'Dynamic cuts around 650 Hz, 4.8 kHz (narrow) and 8 kHz that only act on loud hits.',
          'High shelf about +4 dB above 7 kHz; output +5 dB.'
        ],
        console: { hpf: { freq: 200, slope: 12 }, bands: [ls(700, -5, 'gentle low-mid roll-off'), p(4800, -3, 5, 'harsh hits; dynamic in the studio'), hs(7000, 4, 'air')] },
        desk: [
          { label: 'Comp', text: 'Ratio 2:1, attack 5–10 ms, release 50–100 ms, 1–3 dB reduction. Often not needed; use it only to even out a player who swings between soft and loud.', typical: true }
        ],
        live: [
          'Brighter than most live advice, but the studio keeps it in check with dynamic cuts. Most desks cannot do that on a channel, so keep the 4.8 kHz cut in and the shelf modest.',
          'Do not gate the hat.'
        ]
      },
      {
        id: 'tom-high', name: 'Tom High', tape: 'TOM 1', sourceId: 'toms', fader: -17.1,
        studio: [
          'Pro-Q 3 "Tom High": HPF ~93 Hz, boosts around 175–190 Hz that keep 100–200 Hz near 0 dB.',
          'Cuts: about −10 dB at ~370 Hz, narrow −28 dB at ~480 Hz, narrow −25 dB at ~1.2 kHz.',
          '+14 dB wide at ~6.6 kHz. Net: about −36 dB at 480 Hz, −29 dB at 1.2 kHz, +12 dB at 6.6 kHz.'
        ],
        console: { hpf: { freq: 90, slope: 24 }, bands: [p(180, 3, 1.5, 'body'), p(480, -15, 2, 'box'), p(1200, -12, 3, 'ring'), p(6500, 8, 1.2, 'stick attack')] },
        desk: [
          { label: 'Comp', text: 'Ratio 4:1, attack 10–20 ms, release 100–200 ms, 3–6 dB reduction. Evens out fills while keeping the stick attack.', typical: true }
        ],
        live: ['Tom mics hear the cymbals. +8 dB at 6.5 kHz lifts them too, so back it off if the cymbals get louder when you open the toms.']
      },
      {
        id: 'tom-low', name: 'Tom Low', tape: 'TOM 3', sourceId: 'toms', fader: -16.1,
        studio: [
          'Pro-Q 3 "Tom Low": HPF ~70 Hz, +3 dB at ~155 Hz.',
          'Cuts of about −9 dB at ~275 Hz, ~570 Hz and ~1 kHz (net −15 dB at 550 Hz).',
          'Exact on screen: +7.3 dB at 4967 Hz, Q 5.8, plus about +4 dB wide at 5.2 kHz (net +11 dB at 5 kHz).'
        ],
        console: { hpf: { freq: 70, slope: 24 }, bands: [p(150, 3, 1.5, 'body'), p(550, -12, 0.8, 'wide box cut 250 Hz–1 kHz'), p(1000, -5, 2, 'ring'), p(5000, 10, 2, 'attack')] },
        desk: [
          { label: 'Comp', text: 'Ratio 4:1, attack 10–20 ms, release 150–250 ms, 3–6 dB reduction. A longer release suits the longer floor tom decay.', typical: true }
        ],
        live: ['The floor tom sits about 1 dB above the rack toms in the session.']
      },
      {
        id: 'timbale', name: 'Timbale', tape: 'TIMB', sourceId: 'percussion', fader: -14.1,
        studio: ['Pro-Q 3 "Timbale": the same EQ as the snare top (HPF ~150 Hz, +6.5 dB at 200 Hz, +9.5 dB at 550 Hz, −4 dB at 1–2 kHz, high shelf about +10 dB at 7 kHz). No other plugins. Loudest fader in the session.'],
        console: { hpf: { freq: 150, slope: 24 }, bands: [p(200, 6, 1.2, 'body'), p(550, 9, 1.5, 'ring'), p(1500, -4, 1, 'scoop'), hs(7000, 8, 'crack')] },
        desk: [
          { label: 'Comp', text: 'Ratio 4:1, attack 10–20 ms, release 60–100 ms, 3–4 dB reduction. Catches loud fills so they cut through without jumping out.', typical: true }
        ],
        live: ['Timbale fills are short and loud. Watch the level; a +9 dB ring boost can feed back on a loud stage.']
      },
      {
        id: 'overheads', name: 'Overheads', tape: 'OH L/R', sourceId: 'overheads', fader: -20.6,
        studio: [
          'Pro-Q 3 "Overhead Left" (net curve): about −40 dB at 50 Hz, −28 dB at 100 Hz, −18 dB at 200–400 Hz, −21 dB at ~870 Hz, −11 dB at 1.5 kHz.',
          'A narrow dip to about −15 dB near 2.9 kHz, about −5 to −7 dB from 3–7 kHz, flat above 10 kHz.',
          'The right overhead was not shown; it is assumed to match.'
        ],
        console: { hpf: { freq: 400, slope: 12 }, bands: [ls(1200, -15, 'everything under ~1 kHz down'), p(2900, -8, 4, 'narrow harsh spot'), p(6500, -5, 2)] },
        desk: [
          { label: 'Comp', text: 'Ratio 2:1, attack 20–30 ms, release 100–200 ms, 1–3 dB reduction, or none. Keep it light so cymbals do not pump.', typical: true }
        ],
        live: [
          'Cymbals only: this works when every drum has its own mic. If the overheads are your main kit sound, use a much lower HPF.',
          'Lowest faders in the session, about 5 dB under the snare top.'
        ]
      },
      {
        id: 'drum-bus', name: 'Drum Bus', tape: 'DRUM BUS', sourceId: 'drum-bus',
        studio: [
          'PuigTec EQP-1A #1: low frequency 60 Hz, boost 3 and atten 3 (the Pultec trick: more thump with a dip just above). High frequency 10 kHz, boost 5, bandwidth 10 (broad). Atten select 20 kHz, atten 1. Gain 0.',
          'L1 limiter: threshold −17.7 dB, ceiling −0.1 dB, release 1.00 ms. The input peaked around −28 dB, below the threshold, so it was mostly adding about 17.6 dB of level and only catching peaks.',
          'PuigTec EQP-1A #2: every boost and cut at 0, used only for its tone.'
        ],
        console: { bands: [ls(60, 3, 'Pultec boost'), p(200, -2, 1, 'Pultec dip above the boost'), hs(10000, 3, 'air')] },
        dynamics: [
          'Session: L1 limiter, threshold −17.7 dB, ceiling −0.1 dB.'
        ],
        desk: [
          { label: 'Comp', text: 'Light: 2:1, 2–3 dB reduction, attack 20–30 ms. Do not add 17 dB of make-up on a live bus.' }
        ],
        live: ['Pultec curves are broad and musical; a digital shelf and bell only get close. Set them by ear.']
      },
      {
        id: 'vocal-bus', name: 'Vocal Bus', tape: 'VOX BUS',
        studio: ['From the MRD notes: compressor on the vocal bus for glue. Fast attack 0.1, release 0.5, ratio 2:1, aiming for 1–2 dB of gain reduction.'],
        desk: [
          { label: 'Comp', text: 'Glue: ratio 2:1, attack 0.1 ms (fastest), release 0.5 s, 1–2 dB of gain reduction.' }
        ],
        live: [
          'Route the lead and backing vocal channels to one bus (or DCA plus a group) and put the compressor there.',
          'Keep it to 1–2 dB. If the meter sits at 3 dB or more, raise the threshold: more than that starts pumping the band behind the vocals.',
          'Keep each vocal channel\'s own compressor; this is only a light touch on top.'
        ]
      }
    ]
  },
  {
    id: 'art-vocals',
    title: 'A.R.T Vocal Chains',
    shortTitle: 'A.R.T Vocals',
    summary: 'Studio vocal chains for the A.R.T singers, converted for a live desk. One tab per singer.',
    session: [
      'Ana: one chain of six plugins in the studio session: Pro-Q 3 → Pro-MB → RCompressor → Pro-C 2 → ValhallaRoom → ValhallaPlate.',
      'Both reverbs are inserts on her channel with a low wet mix (about 7%). Live, they become two effects sends.',
      'EQ and multiband values are read off the graphs, so treat them as close, not exact. Numbers printed on the plugins are exact.'
    ],
    channels: [
      {
        id: 'ana', name: 'Ana Vocal', tape: 'ANA VOX', sourceId: 'lead-vocal',
        studio: [
          'Pro-Q 3: steep HPF around 75–80 Hz; about −1 dB wide at ~300 Hz; two dynamic bands at ~1.8 kHz and ~2.7 kHz that only dip (up to about −3 to −4 dB) when she gets harsh; a gentle high shelf, about +1.5 dB from ~8.5 kHz.',
          'Pro-MB: four gentle bands, crossovers near 400 Hz, 1.9 kHz and 7.5 kHz, each moving only a couple of dB to keep the tone even.',
          'RCompressor: threshold −19.5, ratio 2:1, attack 29.1 ms, release 17.6 ms, about 4.7 dB of reduction, +4.4 dB makeup.',
          'Pro-C 2 after it: Opto style, soft knee, a second slower levelling stage (knob positions read from the screenshot, so approximate).',
          'ValhallaRoom, 7.4% mix: Medium Room, pre-delay 10 ms, decay 0.73 s, high cut 3.8 kHz, early size 30 ms.',
          'ValhallaPlate, 7% mix: "Large-Adamantium Vocal Air" preset, pre-delay 0 ms, decay 3.9 s, size 40%, width 100%, −1.7 dB above 14 kHz, no modulation.'
        ],
        console: { hpf: { freq: 80, slope: 24 }, bands: [p(300, -1, 1, 'slight mud'), p(1800, -1.5, 2.5, 'harshness'), p(2700, -2, 3, 'edge'), hs(8500, 1.5, 'air')] },
        desk: [
          { label: 'Comp', text: 'One compressor in place of the two: ratio 2:1–3:1, attack 25–30 ms, release 80–150 ms (or auto), soft knee, 4–6 dB of reduction on loud phrases, makeup gain to match.' },
          { label: 'Room', text: 'Short room reverb: decay 0.7 s, pre-delay 10 ms, high cut about 4 kHz. Keep the send low: it thickens her voice rather than sounding like a space.' },
          { label: 'Plate', text: 'Vocal plate: 3.9 s in the studio; start at 2.5–3 s live. Pre-delay 20–40 ms, high cut 10–12 kHz, low cut 150–200 Hz on the return. Send about as low as the room.' }
        ],
        live: [
          'The studio cuts at 1.8 and 2.7 kHz only happen when she pushes. On the desk they are fixed cuts; if her quiet lines sound dull, halve them. If your desk can insert a dynamic EQ or de-esser, use that at 2.7 kHz instead.',
          'The studio release (17.6 ms) is very fast. Live, that makes the stage spill in her mic pump, so use 80–150 ms.',
          'Skip the multiband compressor live; it only moves a couple of dB.',
          'A 7% wet mix on a studio insert is roughly a send 20 dB under her dry level. Start low and bring it up by ear, because the room adds its own reverb.',
          'Keep the reverb sends post-fader, so the reverb follows her fader when she drops back to backing vocals.',
          'The makeup gain and the air shelf both add level to the wedges. Watch for feedback around 2–4 kHz and 8 kHz.'
        ]
      }
    ]
  }
];

export const referenceMixById = new Map(referenceMixes.map((m) => [m.id, m]));

/** channels of any reference mix that relate to a source */
export const referenceChannelsForSource = (sourceId: string) =>
  referenceMixes.flatMap((m) => m.channels.filter((c) => c.sourceId === sourceId).map((c) => ({ mix: m, channel: c })));

const fmtHz = (f: number) => (f >= 1000 ? `${+(f / 1000).toFixed(2)} kHz` : `${f} Hz`);
const fmtDb = (g: number) => `${g > 0 ? '+' : g < 0 ? '−' : ''}${Math.abs(g)} dB`;
const typeLabel: Record<EqBand['type'], string> = { peak: 'Bell', lowShelf: 'Low shelf', highShelf: 'High shelf', hpf: 'HPF', lpf: 'LPF' };

export const describeConsoleBand = (b: EqBand) => ({ type: typeLabel[b.type], freq: fmtHz(b.freq), gain: b.gain === undefined ? '' : fmtDb(b.gain), q: b.q === undefined ? '' : String(b.q) });

/** plain-text version for copying */
export function channelAsText(mix: RefMix, c: RefChannel): string {
  const lines = [`${mix.shortTitle} · ${c.name}${c.fader !== undefined ? ` (fader ${fmtDb(c.fader)})` : ''}`];
  if (c.console?.hpf) lines.push(`HPF ${fmtHz(c.console.hpf.freq)}, ${c.console.hpf.slope} dB/oct`);
  c.console?.bands.forEach((b, i) => {
    const d = describeConsoleBand(b);
    lines.push(`Band ${i + 1}: ${d.type} ${d.freq} ${d.gain}${d.q ? ` Q ${d.q}` : ''}${b.note ? ` (${b.note})` : ''}`);
  });
  c.desk?.forEach((d) => lines.push(`${d.label}: ${d.text}`));
  return lines.join('\n');
}
