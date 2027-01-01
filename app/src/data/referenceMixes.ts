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
  /** dynamics: session and live substitute */
  dynamics?: string[];
  /** live cautions and tips */
  live: string[];
};

export type RefMix = {
  id: string;
  title: string;
  shortTitle: string;
  summary: string;
  session: string[];
  compare: { channel: string; typical: string; here: string }[];
  channels: RefChannel[];
  balanceNote: string;
};

const p = (freq: number, gain: number, q: number, note?: string): EqBand => ({ type: 'peak', freq, gain, q, ...(note ? { note } : {}) });
const ls = (freq: number, gain: number, note?: string): EqBand => ({ type: 'lowShelf', freq, gain, ...(note ? { note } : {}) });
const hs = (freq: number, gain: number, note?: string): EqBand => ({ type: 'highShelf', freq, gain, ...(note ? { note } : {}) });

export const referenceMixes: RefMix[] = [
  {
    id: 'mrd-drums',
    title: 'MRD reggae drum mix',
    shortTitle: 'MRD drums',
    summary:
      'Drum settings from a Modern Reggae Drummer session (sampled kit, 72 BPM), read from your screenshots and converted to settings you can dial in on a live desk.',
    session: [
      'Sampled drum instrument with separate outputs: kick, snare top, snare bottom, cross-stick, hi-hat, three toms, timbale, overhead L/R.',
      'Every channel goes to one drum bus: PuigTec EQ → L1 limiter → a second PuigTec left flat (used for tone only).',
      'Session tempo 72 BPM.',
      'Graph values are read off the screenshots, so treat them as close, not exact. The cross-stick channel has no plugins, and the second kick EQ and the right overhead were not in the screenshots.'
    ],
    compare: [
      { channel: 'Kick', typical: 'HPF ~35 Hz, −4 dB around 250–450 Hz, small click ~3 kHz', here: 'Same HPF and click, but 100 Hz–1 kHz is cut 10–50 dB. Only the 40–70 Hz thump and the click are left.' },
      { channel: 'Snare', typical: 'HPF 70–100 Hz, no body boost, small 3–4 kHz lift, cut ring', here: 'Uses the timbale EQ: HPF 150 Hz, boosts 200 Hz and 550 Hz (the ring), big high shelf. Plus a transient shaper for attack.' },
      { channel: 'Hi-hat', typical: 'HPF 200–300 Hz, small cut 4–8 kHz', here: 'Gentle roll-off below ~1 kHz, +4 dB shelf above 7 kHz, with dynamic cuts that only catch harsh hits.' },
      { channel: 'Toms', typical: 'HPF 60–100 Hz, −4 dB at 300–600 Hz, small lift 3–5 kHz', here: 'Same shape, far deeper: −10 to −35 dB between 250 Hz and 1.2 kHz, +7 to +13 dB at 5–7 kHz.' },
      { channel: 'Overheads', typical: 'HPF 150–400 Hz, cymbals only, faders low', here: 'Everything under ~1 kHz is 15–40 dB down, so only cymbals are left. Lowest faders in the mix.' },
      { channel: 'Drum bus', typical: 'Light compression, if any', here: 'Pultec low trick at 60 Hz, broad 10 kHz air, and a limiter that mostly adds level.' }
    ],
    balanceNote:
      'Faders from the session, relative to the snare top. The samples were recorded at their own levels, so use this as the balance order, not exact dB.',
    channels: [
      {
        id: 'kick', name: 'Kick', tape: 'KICK', sourceId: 'kick', fader: -18.1,
        studio: [
          'Pro-Q 3 (net curve): steep HPF ~28 Hz.',
          'Keeps 40–70 Hz at full level (a +12 dB bell at ~58 Hz balances the cuts around it).',
          'Narrow −30 dB notch at ~107 Hz; wide cuts from 120 Hz up. The result is about −33 dB at 150–200 Hz, −20 dB at 400 Hz, −10 dB at 1 kHz.',
          '+3 dB wide at ~3.1 kHz for the beater.',
          'A second Pro-Q 3 on the channel was not shown.'
        ],
        console: { hpf: { freq: 30, slope: 24 }, bands: [p(60, 3, 1.4, 'thump'), p(105, -12, 4, 'boom just above the thump'), p(250, -15, 0.6, 'wide scoop 120–500 Hz'), p(3200, 3, 1.2, 'beater click')] },
        live: [
          'The studio scoop goes down to −50 dB; a desk stops at −15. This is the same shape, shallower. Bring the fader up to make up the level.',
          'A real kick mic picks up the rest of the kit, so sweep the 105 Hz notch to wherever your drum booms.',
          'Check the kick against the bass; the reggae kick and bass card has the split.'
        ]
      },
      {
        id: 'snare-top', name: 'Snare top', tape: 'SNR TOP', sourceId: 'snare', fader: -15.1,
        studio: [
          'Pro-Q 3 "Timbale" (same EQ as the timbale channel): steep HPF ~150 Hz, +6.5 dB at ~200 Hz, +9.5 dB at ~550 Hz, about −4 dB from 1–2 kHz, high shelf about +10 dB at 7 kHz rising towards 20 kHz.',
          'API 550A: LF shelf +4 dB at 100 Hz, MF −4 dB at 800 Hz, HF shelf +6 dB at 10 kHz.',
          'Smack Attack transient shaper: attack +24, sustain +10, output 0 dB.'
        ],
        console: { hpf: { freq: 150, slope: 24 }, bands: [p(220, 6, 1.2, 'body'), p(550, 8, 1.5, 'the ring / tonk'), p(1500, -4, 1, 'scoop'), hs(7000, 8, 'crack and sizzle')] },
        dynamics: [
          'Session: transient shaper, attack +24.',
          'Live substitute: compressor with slow attack 15–25 ms, release 60–100 ms, 3–4:1, 2–4 dB reduction. The slow attack lets the hit through.'
        ],
        live: [
          'Boosting the ring at 550 Hz is what makes it sound like a timbale. Most live guides cut there; this session leans into it.',
          'The high shelf also lifts hi-hat bleed and feedback risk. Start at +4 and go up only if the hat stays clean.',
          'Ask for open hits and cross-stick when you check it.'
        ]
      },
      {
        id: 'snare-bottom', name: 'Snare bottom', tape: 'SNR BOT', sourceId: 'snare', fader: -18.1,
        studio: [
          'Pro-Q 3 "Snare 1 bottom – Bleed Control and Resonance": HPF ~155 Hz, +3 to +5 dB around 250 Hz, dynamic cut about −8 dB at ~700 Hz (only when it rings), about −6 dB wide at ~7.5 kHz, output +1 dB.',
          'API 550A: same as the top (LF +4 at 100 Hz shelf, MF −4 at 800 Hz, HF +6 at 10 kHz shelf).',
          'Smack Attack: attack +24, sustain +77 (lots of wire buzz), output +0.2 dB.'
        ],
        console: { hpf: { freq: 150, slope: 24 }, bands: [p(250, 4, 1, 'body'), p(750, -8, 1.2, 'ring; the studio cut is dynamic'), p(7500, -2, 0.8), hs(12000, 3, 'wire sizzle')] },
        dynamics: [
          'Session: sustain +77 brings the snare wires up after each hit.',
          'Live substitute: compressor with fast attack (1–5 ms), 4:1, 4–6 dB reduction, then raise the fader to bring the wires up.'
        ],
        live: [
          'Flip polarity on the bottom mic. The sampled kit is already lined up, so the session does not show it, but a live top and bottom mic cancel without it.',
          'Sits about 3 dB under the top in the session.'
        ]
      },
      {
        id: 'cross-stick', name: 'Cross-stick', tape: 'X-STICK', sourceId: 'snare', fader: -20.5,
        studio: ['Its own sample output with no plugins, about 5 dB under the snare top.'],
        live: [
          'Live there is usually no separate cross-stick mic. Aim the snare top mic so the rim click comes through as well as the open hit.',
          'If the drummer plays mostly cross-stick on the drop, a dedicated mic near the rim is worth a channel.'
        ]
      },
      {
        id: 'hihat', name: 'Hi-hat', tape: 'HAT', sourceId: 'hihat', fader: -19.1,
        studio: [
          'Pro-Q 3 "HiHat 2 – Accenting High-Mids": gentle 6 dB/oct roll-off from ~500 Hz (about −12 dB at 225 Hz, −3 dB at 1 kHz).',
          'Dynamic cuts around 650 Hz, 4.8 kHz (narrow) and 8 kHz that only act on loud hits.',
          'High shelf about +4 dB above 7 kHz; output +5 dB.'
        ],
        console: { hpf: { freq: 200, slope: 12 }, bands: [ls(700, -5, 'gentle low-mid roll-off'), p(4800, -3, 5, 'harsh hits; dynamic in the studio'), hs(7000, 4, 'air')] },
        live: [
          'Brighter than most live advice, but the studio keeps it in check with dynamic cuts. Most desks cannot do that on a channel, so keep the 4.8 kHz cut in and the shelf modest.',
          'Do not gate the hat.'
        ]
      },
      {
        id: 'tom-high', name: 'Tom high', tape: 'TOM 1', sourceId: 'toms', fader: -17.1,
        studio: [
          'Pro-Q 3 "Tom High": HPF ~93 Hz, boosts around 175–190 Hz that keep 100–200 Hz near 0 dB.',
          'Cuts: about −10 dB at ~370 Hz, narrow −28 dB at ~480 Hz, narrow −25 dB at ~1.2 kHz.',
          '+14 dB wide at ~6.6 kHz. Net: about −36 dB at 480 Hz, −29 dB at 1.2 kHz, +12 dB at 6.6 kHz.'
        ],
        console: { hpf: { freq: 90, slope: 24 }, bands: [p(180, 3, 1.5, 'body'), p(480, -15, 2, 'box'), p(1200, -12, 3, 'ring'), p(6500, 8, 1.2, 'stick attack')] },
        live: ['Tom mics hear the cymbals. +8 dB at 6.5 kHz lifts them too, so back it off if the cymbals get louder when you open the toms.']
      },
      {
        id: 'tom-mid', name: 'Tom mid', tape: 'TOM 2', sourceId: 'toms', fader: -17.1,
        studio: [
          'Pro-Q 3 "Tom Medium": HPF ~86 Hz, +2.7 dB at ~160 Hz.',
          'Cuts of −5 to −8 dB at ~385 Hz, ~550 Hz, ~800 Hz and ~1.4 kHz, adding up to about −15 dB at 450 Hz and −10 dB at 1.2 kHz.',
          '+7 dB wide at ~7.7 kHz.'
        ],
        console: { hpf: { freq: 85, slope: 24 }, bands: [p(150, 2, 1.5, 'body'), p(500, -12, 0.9, 'wide box cut 380–800 Hz'), p(1300, -8, 2, 'ring'), p(7500, 7, 1, 'attack')] },
        live: ['Same bleed warning as the high tom.']
      },
      {
        id: 'tom-low', name: 'Tom low', tape: 'TOM 3', sourceId: 'toms', fader: -16.1,
        studio: [
          'Pro-Q 3 "Tom Low": HPF ~70 Hz, +3 dB at ~155 Hz.',
          'Cuts of about −9 dB at ~275 Hz, ~570 Hz and ~1 kHz (net −15 dB at 550 Hz).',
          'Exact on screen: +7.3 dB at 4967 Hz, Q 5.8, plus about +4 dB wide at 5.2 kHz (net +11 dB at 5 kHz).'
        ],
        console: { hpf: { freq: 70, slope: 24 }, bands: [p(150, 3, 1.5, 'body'), p(550, -12, 0.8, 'wide box cut 250 Hz–1 kHz'), p(1000, -5, 2, 'ring'), p(5000, 10, 2, 'attack')] },
        live: ['The floor tom sits about 1 dB above the rack toms in the session.']
      },
      {
        id: 'timbale', name: 'Timbale', tape: 'TIMB', sourceId: 'percussion', fader: -14.1,
        studio: ['Pro-Q 3 "Timbale": the same EQ as the snare top (HPF ~150 Hz, +6.5 dB at 200 Hz, +9.5 dB at 550 Hz, −4 dB at 1–2 kHz, high shelf about +10 dB at 7 kHz). No other plugins. Loudest fader in the session.'],
        console: { hpf: { freq: 150, slope: 24 }, bands: [p(200, 6, 1.2, 'body'), p(550, 9, 1.5, 'ring'), p(1500, -4, 1, 'scoop'), hs(7000, 8, 'crack')] },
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
        live: [
          'Cymbals only: this works when every drum has its own mic. If the overheads are your main kit sound, use a much lower HPF.',
          'Lowest faders in the session, about 5 dB under the snare top.'
        ]
      },
      {
        id: 'drum-bus', name: 'Drum bus', tape: 'DRUM BUS', sourceId: 'drum-bus',
        studio: [
          'PuigTec EQP-1A #1: low frequency 60 Hz, boost 3 and atten 3 (the Pultec trick: more thump with a dip just above). High frequency 10 kHz, boost 5, bandwidth 10 (broad). Atten select 20 kHz, atten 1. Gain 0.',
          'L1 limiter: threshold −17.7 dB, ceiling −0.1 dB, release 1.00 ms. The input peaked around −28 dB, below the threshold, so it was mostly adding about 17.6 dB of level and only catching peaks.',
          'PuigTec EQP-1A #2: every boost and cut at 0, used only for its tone.'
        ],
        console: { bands: [ls(60, 3, 'Pultec boost'), p(200, -2, 1, 'Pultec dip above the boost'), hs(10000, 3, 'air')] },
        dynamics: [
          'Session: L1 limiter, threshold −17.7 dB, ceiling −0.1 dB.',
          'Live substitute: light bus compression, 2:1, 2–3 dB reduction, attack 20–30 ms. Do not add 17 dB of make-up on a live bus.'
        ],
        live: ['Pultec curves are broad and musical; a digital shelf and bell only get close. Set them by ear.']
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
  c.dynamics?.filter((d) => d.startsWith('Live')).forEach((d) => lines.push(d));
  return lines.join('\n');
}
