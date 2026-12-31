# Test report (2026-12-31)

These are actual results from this build, on Node 26.14 / macOS.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | Pass |
| Unit + integration | `npm test` | 8 files, 85 tests passed |
| Content validation | `npm run content:check` | 54 cards, 10 console guides, 0 issues |
| Production build | `npm run build` | Pass. JS 661 kB (202 kB gzip), precache 16 entries (696 KiB) |
| Secret scan of `dist/` | `grep -rE "AI_API_KEY\|x-api-key\|sk-ant" dist` | No matches |
| E2E (Playwright) | `npm run test:e2e` | 132 passed, 4 skipped, on two consecutive runs. The skipped tests are desktop-only or phone-only checks on the other viewports. |

## E2E notes

The e2e tests run against their own production preview on `127.0.0.1:4179`, never reusing a server. An earlier run reused port 4173, which an unrelated local server also held, so it was discarded. Two tests were then fixed: an ambiguous "Compression" locator, and a scroll-measurement timing issue in the test itself. The app's scroll restore worked correctly in both cases.

## E2E coverage

Projects: phone-360 (360×780), phone-390 (390×844), phone-430 (430×932) and desktop (1280×860).

- No horizontal overflow on 17 routes, on every viewport.
- Bottom nav: reachable, does not cover the last content, touch targets ≥ 44 px.
- Home opens on the Source Selector with two-column tiles on phones.
- Lead vocals → Compression in 3 taps or fewer: the 3:1 ratio, timing and GR are readable.
- The EQ card shows its chart and text. The FX tab works in the processing view.
- Card detail: Back restores the filter and scroll position. Back from a source page restores the home scroll.
- Modal: close button, Escape, and focus return.
- The Saved toggle persists across a reload and appears in Saved.
- Search for "muddy vocal", "breathing", "kick" and "pre-fader" returns relevant results.
- The console selection persists globally and changes the guide.
- Calculator: 120 BPM gives 500 / 250 / 375 ms, and invalid input is rejected.
- Desktop shows the side navigation.
- An offline cold reload works once the service worker has installed.

## Unit/integration coverage

- Calculators: 10 m gives 29.15 ms, 100 Hz is 3.43 m, 6 dB is ×1.995, plus validation.
- EQ maths: filter slopes, peak, shelves, transfer curve.
- Content schemas and references.
- Search ranking and synonyms, CSV escaping and formula-injection guard.
- User store: favourites, notes, history, preferences, artists, shows, export/import merge and replace, legacy migration.
- Offline assistant (no exact steps from unverified guides).
- Online coach client: error states, citation filtering.
- Coach server: mock provider, validation, body limit, rate limit.
- App render and routing.

## Not covered

- Real-phone install and offline testing (iOS Safari, Android Chrome).
- Screen-reader walkthrough (VoiceOver / TalkBack).
- Real AI provider calls (only the mock was exercised).
