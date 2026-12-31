import type { ConsoleGuide, ConsolePack } from '../schema';

/**
 * Model-specific walkthroughs. Paraphrased from manufacturer documentation, using the official control labels.
 * "docs-verified" = checked line-by-line against the cited manual pages. Not hardware tested unless stated.
 * "needs-verification" = draft steps (e.g. carried from the prototype) that have NOT been checked; the UI shows
 * these behind a warning and leads with general guidance instead.
 */
export const consoleGuides: ConsoleGuide[] = [
  {
    id: 'm32-compressor',
    consoleModelIds: ['midas-m32'],
    taskId: 'compressor',
    firmwareRange: 'Not stated in the User Manual — confirm your firmware',
    interface: 'Physical surface',
    prerequisites: ['Know which input channel carries the source.', 'If you are on a shared console, check whether the channel compressor is already in use.'],
    steps: [
      { action: 'Press the channel\'s SEL button so the top-panel channel strip and Main Display control it.', expected: 'The channel is selected and shown on the Main Display.' },
      { action: 'In the top-panel DYNAMICS section, press COMP to engage the compressor.', expected: 'COMP is lit; the DYNAMICS LED display shows attenuation when compression occurs.' },
      { action: 'Press VIEW in the DYNAMICS section to open the dyn tab on the Main Display.' },
      { action: 'On dyn page 1, set ratio with the second push encoder, attack with the third, and release with the fifth.', expected: 'Values update on screen. Tapping the second encoder switches compression/expansion — leave it on compression.', caution: 'Tapping the third encoder toggles Peak/RMS detection; tapping the fourth toggles LIN/LOG. Change these deliberately, not by accident.' },
      { action: 'While the performer sings at show level, turn the top-panel THRESHOLD control (or the first dyn encoder) until loud phrases show a few dB of gain reduction.', expected: 'Gain reduction appears on the DYNAMICS LED display (0 to −30 dB) and on screen.' },
      { action: 'Use the sixth encoder (makeup gain) only if needed after comparing COMP on/off at a similar level.' }
    ],
    verify: ['Toggle COMP and compare at similar perceived level.', 'Check monitor sends: on the sends tab, see whether those sends are tapped pre- or post-EQ/dynamics.'],
    revert: ['Press COMP again to take the compressor out of the signal path.'],
    sourceRefs: ['m32-um-channel-strip', 'm32-um-dynamics-eq', 'm32-um-dyn-tab'],
    status: 'docs-verified',
    verifiedOnHardware: false,
    lastReviewed: '2026-12-31',
    editorNote: 'Knee is on dyn page 2 (third encoder, five settings). Key source/filter also on dyn page 2.'
  },
  {
    id: 'm32-gate',
    consoleModelIds: ['midas-m32'],
    taskId: 'gate',
    firmwareRange: 'Not stated in the User Manual — confirm your firmware',
    interface: 'Physical surface',
    prerequisites: ['Select the input channel with its SEL button.'],
    steps: [
      { action: 'In the top-panel GATE section, press GATE to engage the noise gate.', expected: 'The red GATE LED shows when the gate is acting.' },
      { action: 'Press VIEW in the GATE section to open the gate tab on the Main Display.' },
      { action: 'On gate page 1, set attack (third encoder), hold (fourth) and release (fifth).' },
      { action: 'Turn THRESHOLD (top panel, or first encoder on the gate tab) while the source plays, until bleed is reduced but quiet hits still pass.' },
      { action: 'If bleed from another source opens the gate, use page 2: set the key filter frequency (fourth encoder, tap to enable).', caution: 'The second encoder on page 1 sets a ducker range and toggles the ducker — that is a different effect from the gate.' }
    ],
    verify: ['Listen to the quietest playing; confirm soft hits are not lost.'],
    revert: ['Press GATE again to bypass.'],
    sourceRefs: ['m32-um-config-preamp', 'm32-um-home-tabs'],
    status: 'docs-verified',
    verifiedOnHardware: false,
    lastReviewed: '2026-12-31',
    editorNote: 'The manual does not expose a separately named "range" control for the gate on page 1; it lists a ducker range. Set depth by listening.'
  },
  {
    id: 'm32-hpf-eq',
    consoleModelIds: ['midas-m32'],
    taskId: 'hpf-eq',
    firmwareRange: 'Not stated in the User Manual — confirm your firmware',
    interface: 'Physical surface',
    prerequisites: ['Select the input channel with its SEL button. The low cut filter exists only on the 32 primary input channels.'],
    steps: [
      { action: 'In the Config/Preamp section, press LOW CUT and set the cut-off with the FREQUENCY control.', expected: 'Low cut engaged for the selected channel.' },
      { action: 'In the EQUALISER section, press EQ to engage the channel EQ.' },
      { action: 'Choose a band (LOW, LO MID, HI MID, HIGH). Use MODE to pick the filter type for that band (e.g. PEQ bell, LSHV/HSHV shelves on the LOW/HIGH bands).' },
      { action: 'Set FREQUENCY, WIDTH and GAIN for the band. A band at 0 dB gain is inactive.' },
      { action: 'Press VIEW in the EQUALISER section for the eq tab, which shows the curve; Up/Down navigation switches encoders between Gain, Frequency, Width and Mode pages.' }
    ],
    verify: ['Toggle EQ in/out (EQ button, or tap the sixth encoder on the eq tab) and compare.'],
    revert: ['Return band gains to 0 dB, or switch EQ out.'],
    sourceRefs: ['m32-um-config-preamp', 'm32-um-dynamics-eq', 'm32-um-eq-sends-tabs'],
    status: 'docs-verified',
    verifiedOnHardware: false,
    lastReviewed: '2026-12-31'
  },
  {
    id: 'm32-gain',
    consoleModelIds: ['midas-m32'],
    taskId: 'gain',
    firmwareRange: 'Not stated in the User Manual — confirm your firmware',
    interface: 'Physical surface',
    prerequisites: ['Channel fader down or channel muted.', 'Confirm whether the source needs phantom power, and whether the preamp is shared with another console.'],
    steps: [
      { action: 'Press the channel\'s SEL button.' },
      { action: 'If needed, press 48 V in the Config/Preamp section to apply phantom power to the selected channel\'s physical input.', caution: 'Switch phantom only with the channel muted; check with any engineer sharing the input.' },
      { action: 'Ask for performance-level signal and turn GAIN in the Config/Preamp section while watching its LED display (0 to −30 dB; CLIP lights above 0 dB).', expected: 'Healthy level with no CLIP indication on the loudest moments.' },
      { action: 'Press VIEW for more detail; the on-screen meter reads 0 to −60 dB.' }
    ],
    verify: ['Watch the meter during the first song; adjust in small steps only if needed.'],
    revert: ['Return GAIN to its previous setting; switch 48 V off with the channel muted if it was not needed.'],
    sourceRefs: ['m32-um-channel-strip', 'm32-um-config-preamp', 'm32-um-home-tabs'],
    status: 'docs-verified',
    verifiedOnHardware: false,
    lastReviewed: '2026-12-31',
    editorNote: 'Home tab page 2, first encoder tap also toggles +48V for the selected input.'
  },
  {
    id: 'm32-prepost',
    consoleModelIds: ['midas-m32'],
    taskId: 'prepost',
    firmwareRange: 'Not stated in the User Manual — confirm your firmware',
    interface: 'Physical surface',
    prerequisites: ['Select the input channel (SEL).'],
    steps: [
      { action: 'Press VIEW in the top-panel BUS SENDS section to open the sends tab.' },
      { action: 'Use the sixth encoder to focus the group of four sends that contains your monitor bus.' },
      { action: 'Go to sends page 2. Turn the first encoder (first two sends of the focused four) or the third encoder (second two) to choose the tap.', expected: 'Options: Pre-EQ, Post-EQ, Pre-fader, Post-fader, Sub-group.' },
      { action: 'For monitors, choose Pre-fader (or Pre-EQ if you want monitors unaffected by FOH EQ). For FX sends, Post-fader is typical.' }
    ],
    verify: ['Move the channel fader gently and confirm the monitor level does not follow it.'],
    revert: ['Set the tap back to its previous option.'],
    sourceRefs: ['m32-um-dynamics-eq', 'm32-um-eq-sends-tabs', 'm32-um-home-tabs'],
    status: 'docs-verified',
    verifiedOnHardware: false,
    lastReviewed: '2026-12-31',
    editorNote: 'Taps are set in pairs of sends. Mix bus config also offers a macro to set all channel taps to a bus at once (config tab note, p.21).'
  },
  {
    id: 'm32-mix-sends',
    consoleModelIds: ['midas-m32'],
    taskId: 'mix-sends',
    firmwareRange: 'Not stated in the User Manual — confirm your firmware',
    interface: 'Physical surface',
    prerequisites: ['Know which mix bus feeds the performer\'s wedge or IEM.'],
    steps: [
      { action: 'Select the input channel with SEL.' },
      { action: 'In the BUS SENDS section, press the select button for the bank containing the mix (1-4, 5-8, 9-12 or 13-16).', expected: 'The selected bank is highlighted on the Main Display.' },
      { action: 'Turn the matching rotary control (1–4) to set that channel\'s send to the mix.' },
      { action: 'For more detail (send muting, metering of all 16 sends), press VIEW to open the sends tab.' }
    ],
    verify: ['Confirm with the performer, raising levels in small steps.'],
    revert: ['Return the send to its previous level.'],
    sourceRefs: ['m32-um-dynamics-eq', 'm32-um-eq-sends-tabs'],
    status: 'docs-verified',
    verifiedOnHardware: false,
    lastReviewed: '2026-12-31',
    editorNote: 'The channel strip section notes that faders can show send levels in Sends on Faders mode (p.6); the exact steps to enter that mode were not checked.'
  },
  {
    id: 'm32-sidechain',
    consoleModelIds: ['midas-m32'],
    taskId: 'sidechain',
    firmwareRange: 'Not stated in the User Manual — confirm your firmware',
    interface: 'Physical surface',
    prerequisites: ['Select the channel whose compressor should duck (e.g. the tracks channel).'],
    steps: [
      { action: 'Press VIEW in the DYNAMICS section to open the dyn tab, then go to page 2.' },
      { action: 'Turn the sixth encoder to choose the key source (e.g. the lead vocal channel); tap it to assign.', expected: 'Choices include Self and other console inputs/outputs.' },
      { action: 'Tap the fifth encoder if you want to hear the key source on the solo bus while setting up.' },
      { action: 'Engage COMP and lower threshold until the tracks dip 1–3 dB when the vocal is active.' }
    ],
    verify: ['Listen for pumping; confirm monitor mixes do not change unexpectedly.'],
    revert: ['Set the key source back to Self, or switch COMP off.'],
    sourceRefs: ['m32-um-dyn-tab'],
    status: 'docs-verified',
    verifiedOnHardware: false,
    lastReviewed: '2026-12-31'
  },
  // ---- Draft steps carried over from the prototype; NOT verified. ----
  {
    id: 'cl-compressor-draft',
    consoleModelIds: ['yamaha-cl5', 'yamaha-cl3'],
    taskId: 'compressor',
    firmwareRange: 'Unknown — not checked',
    interface: 'Physical surface',
    prerequisites: ['Check the dynamics slot already in use before replacing a processor.'],
    steps: [
      { action: 'Select the intended vocal channel with its SEL key.' },
      { action: 'Open the selected-channel view and find its Dynamics 1 / Dynamics 2 fields; open the detailed dynamics window.' },
      { action: 'Choose a compressor type (if available for the slot and firmware) and switch the processor on.' },
      { action: 'Adjust ratio, timing, threshold and output gain while watching the reduction meter at performance level.' }
    ],
    verify: ['Compare at similar level; confirm monitor tap position.'],
    revert: ['Switch the dynamics processor off, or restore the previous type.'],
    sourceRefs: ['yamaha-cl-rm'],
    status: 'needs-verification',
    verifiedOnHardware: false,
    lastReviewed: '2026-12-31',
    editorNote: 'Field names have not been confirmed against the CL Reference Manual.'
  },
  {
    id: 'sl-rack-compressor-draft',
    consoleModelIds: ['presonus-sl32r', 'presonus-sl16r'],
    taskId: 'compressor',
    firmwareRange: 'Unknown — not checked',
    interface: 'UC Surface (remote control app)',
    prerequisites: ['Computer or tablet connected to the rack mixer\'s network, control software open.'],
    steps: [
      { action: 'Connect to the mixer from the control software and open the mixer view.' },
      { action: 'Select the vocal channel to open its Fat Channel.' },
      { action: 'Open the Compressor section of the Fat Channel and switch it on.' },
      { action: 'Set ratio, attack and release, then threshold while watching gain reduction.' }
    ],
    verify: ['Compare bypass at similar level; check monitor tap points.'],
    revert: ['Switch the compressor off.'],
    sourceRefs: ['presonus-fat-channel-kb'],
    status: 'needs-verification',
    verifiedOnHardware: false,
    lastReviewed: '2026-12-31',
    editorNote: 'Prototype referred to "Universal Control"; current PreSonus control apps and labels need checking against the owner\'s manual.'
  },
  {
    id: 'sl3-gain-draft',
    consoleModelIds: ['presonus-sl3-console', 'presonus-sl32r', 'presonus-sl16r'],
    taskId: 'gain',
    firmwareRange: 'Unknown — not checked',
    interface: 'Physical surface / UC Surface',
    prerequisites: ['Faders down or channel muted.'],
    steps: [
      { action: 'Select the channel to focus it in the Fat Channel.' },
      { action: 'Open the input controls and confirm the input source.' },
      { action: 'With performance-level signal, raise preamp gain while watching the input meter; avoid clipping.' }
    ],
    verify: ['Recheck levels during the first song.'],
    revert: ['Return gain to previous setting.'],
    sourceRefs: ['presonus-level-setting-kb'],
    status: 'needs-verification',
    verifiedOnHardware: false,
    lastReviewed: '2026-12-31'
  }
];

export const consolePacks: ConsolePack[] = [
  { id: 'midas-m32', title: 'Midas M32 essentials', consoleModelIds: ['midas-m32'], version: '1.0.0', sourceDate: '2026-12-31', guideIds: ['m32-compressor', 'm32-gate', 'm32-hpf-eq', 'm32-gain', 'm32-prepost', 'm32-mix-sends', 'm32-sidechain'] },
  { id: 'yamaha-cl', title: 'Yamaha CL (draft)', consoleModelIds: ['yamaha-cl5', 'yamaha-cl3', 'yamaha-cl1'], version: '0.1.0', sourceDate: '2026-12-31', guideIds: ['cl-compressor-draft'] },
  { id: 'presonus-sl3-rack', title: 'PreSonus StudioLive III rack (draft)', consoleModelIds: ['presonus-sl32r', 'presonus-sl16r'], version: '0.1.0', sourceDate: '2026-12-31', guideIds: ['sl-rack-compressor-draft', 'sl3-gain-draft'] }
];

export function findGuide(consoleModelId: string, taskId: string): ConsoleGuide | undefined {
  const matches = consoleGuides.filter((g) => g.taskId === taskId && g.consoleModelIds.includes(consoleModelId));
  const rank = { 'hardware-tested': 0, 'docs-verified': 1, 'needs-verification': 2, 'general-guidance': 3 } as const;
  return matches.sort((a, b) => rank[a.status] - rank[b.status])[0];
}

export const isAuthoritative = (g?: ConsoleGuide) => !!g && (g.status === 'docs-verified' || g.status === 'hardware-tested');
