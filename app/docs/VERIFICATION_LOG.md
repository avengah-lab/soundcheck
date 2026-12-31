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
