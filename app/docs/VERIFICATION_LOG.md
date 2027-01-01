# Console guide verification log

Status meanings: **docs-verified** means every step was checked against the manufacturer's manual, with page citations. **hardware-tested** means it was confirmed on a real desk. **needs-verification** means a draft whose exact steps stay hidden behind a warning. **general-guidance** means generic, console-agnostic steps.

No guide in this build is hardware-tested.

| Guide | Console(s) | Status | Source | Checked |
|---|---|---|---|---|
| m32-gain | Midas M32 / M32R | docs-verified | M32 User Manual pp. 6, 8, 20–21 | 2026-12-31 |
| m32-hpf-eq | Midas M32 / M32R | docs-verified | M32 User Manual pp. 8, 9–10, 23 | 2026-12-31 |
| m32-gate | Midas M32 / M32R | docs-verified | M32 User Manual pp. 8, 20–21 | 2026-12-31 |
| m32-compressor | Midas M32 / M32R | docs-verified | M32 User Manual pp. 6, 9–10, 22 | 2026-12-31 |
| m32-sidechain | Midas M32 / M32R | docs-verified | M32 User Manual p. 22 (dyn tab, key source) | 2026-12-31 |
| m32-mix-sends | Midas M32 / M32R | docs-verified | M32 User Manual pp. 9–10, 23 | 2026-12-31 |
| m32-prepost | Midas M32 / M32R | docs-verified | M32 User Manual pp. 9–10, 20–21, 23 | 2026-12-31 |
| cl-compressor-draft | Yamaha CL5 / CL3 | needs-verification | CL Reference Manual (link from the prototype) | Blocked |
| sl-rack-compressor-draft | PreSonus StudioLive 32R / 16R | needs-verification | PreSonus KB "Fat Channel" | Blocked |
| sl3-gain-draft | PreSonus StudioLive Series III | needs-verification | PreSonus KB "Level Setting Procedure" | Blocked |

## Notes

- **Midas M32.** The official PDF (`cdn-media.empowertribe.com/…/M32_M_EN.pdf`) was downloaded and its text extracted locally. The PDF prints no revision number or date, so the citations name the section and page instead.
- **Yamaha CL.** On 2026-12-31 the reference manual exceeded the research tool's download size limit, and usa.yamaha.com returned HTTP 403. The draft keeps the prototype's sequence, marked as unverified.
- **PreSonus.** On 2026-12-31 support.presonus.com returned HTTP 403 and presonus.com returned HTTP 429. The drafts are marked as unverified.
- **Every other console** in the picker (31 models) shows general-guidance steps with no invented button paths.

## How to verify a draft

1. Open the official manual. Record its revision or date and the page for every step.
2. Update the guide in `src/data/consoles/guides.ts` and its reference in `sourceRefs.ts` (`documentRevision`, `page`, `checkedAt`).
3. Set the status to `docs-verified`, then run `npm run content:check && npm test`.
4. After you confirm it on a real desk, set `hardware-tested`.

## Genre references (reggae and R&B, 65–85 BPM)

These are mixing-practice references, not manufacturer documents. They were read on 2026-12-31 and are cited in the app's "Sources & notes".

| Ref | What it supports | Reliability |
|---|---|---|
| tf-reggae-foh: Ticket Fairy, "FOH Sound for Reggae Festivals" (2025, updated 2026) | Kick 50–80 Hz and bass 80–120 Hz; HPF 80–100 Hz (horns ~150 Hz); skank 2–3 kHz, organ 300 Hz–1 kHz; vocal 3:1 "slowish attack" | Live-specific blog. Unnamed author; some unsourced anecdotes |
| wailers-foh-cowlin: The Wailers FOH interview (2023) | FX layout: 4 reverbs and 4 delays (tap vocal delay, slapback, dub "grab" delay, snare dubs) | Primary source from a working reggae FOH engineer. No numbers |
| tf-reggae-foh (re-read 2027-01-01) | Hi-hat HPF 200–300 Hz, small cut 4–8 kHz if shrill, mic aimed off the cymbal edge; overheads minimal and low by default, tight-pattern mics, notch 8 kHz+ for hiss | As above |
| wailers-foh-cowlin (re-read 2027-01-01) | Snare mic placed to balance the open hit and cross-stick; static snare reverb plus a separate dub reverb and delay | As above |
| telerama-dub-drums: Télérama Dub Festival blog (undated) | High, dry snare tuning; long reverbs on snare and toms for dub | General guide, no numbers |
| audiolover-reggae-snare: AudioLover (2024) | High tuning, rimshot and cross-stick; snare high-mid boost around 3–4 kHz | Generic blog; one number |
| rm-1992-reggae-roots: Recording Musician, Dec 1992 | Rim shot "chunky and solid" on beat 3; snare fat and dry or bright and tinny; hat eighths with accents; timbale used sparingly | Drum-programming article, no frequencies |
| mm-rnb-vocals: mixingandmastering.ca, "How to Mix R&B Vocals" (2026) | Ratio 2:1–3:1, attack 15–25 ms, 3–4 dB GR; plate 1.8–2.5 s, pre-delay 20–30 ms; ad-lib slap 100–150 ms; harmonies 4–6 dB under the lead | Studio-oriented blog, adapted for live use |

Delay times for 65–85 BPM are calculated (60000 ÷ BPM) and unit-tested. No standards body publishes "best" genre settings, so these values stay starting points, and the cards stay "draft" until an engineer reviews them.
