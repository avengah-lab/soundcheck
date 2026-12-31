# SoundCheck: Live Sound Toolkit (PWA)

SoundCheck is a mobile-first, offline-capable reference for live sound engineers. You pick an instrument (the Source Selector), then a processor, and you get a starting-point card with readable numbers, an illustrative EQ or compression chart, what to listen for, and what to do if it sounds wrong.

> **A reference, not a controller.** Every value is a starting point, so trust your ears. SoundCheck does not connect to or control a mixer.

The approved UI comes from `../prototype/index.html`: dark violet palette, coral EQ curves, a bottom nav on phones (Mix / Library / Console / Saved / More) and a side nav on desktop. The prototype folder has not been changed.

## Requirements

- Node 20 or newer (built and tested on Node 26.14 with npm 11.21)
- The e2e tests need Playwright Chromium: run `npx playwright install chromium` once.

## Commands

```bash
npm install            # install dependencies
npm run dev            # dev server at http://localhost:5173
npm run typecheck      # TypeScript, strict
npm test               # unit + integration tests (Vitest)
npm run test:e2e       # Playwright at 360 / 390 / 430 px and desktop (builds first)
npm run build          # production build to dist/ (with service worker)
npm run preview        # serve the production build at http://localhost:4173
npm run content:check  # validate all bundled content and cross-references
npm run content:report # print the source × processor coverage matrix
npm run coach          # optional AI coach server (mock provider by default)
```

## Testing on a phone (same Wi-Fi)

Service workers and "Add to Home Screen" need a secure context, and plain `http://<LAN IP>` is not one. Use the built-in self-signed HTTPS mode instead:

```bash
npm run preview:https
```

1. Open the `Network:` URL it prints (for example `https://192.168.68.59:4173`) on your phone.
2. Accept the certificate warning. The certificate is self-signed and generated locally.
   - iOS Safari: tap "Show Details", then "visit this website".
   - Android Chrome: tap "Advanced", then "Proceed".
3. Install it:
   - iOS: Share, then "Add to Home Screen".
   - Android: ⋮ menu, then "Install app" / "Add to Home screen".
4. Wait for "Ready to work offline" to appear, then turn on airplane mode and reopen the app. It should still load.

For quick layout checks without PWA features, `npm run dev -- --host` also works over plain HTTP.

On iOS, a self-signed certificate is enough to open the page, but iOS may not keep the service worker alive. For a reliable offline test, use a trusted certificate (for example `mkcert`, installing its root CA on the phone) or a hosted preview (see Deployment).

## Data and privacy

- All content is bundled and versioned (`src/data`, `CONTENT_VERSION`).
- User data lives on the device in IndexedDB (Dexie): saved cards, notes, recent history, preferences, console choice, artist profiles and show plans. **Settings → Backup** exports and imports JSON, with a preview step and a choice of Merge or Replace.
- Legacy prototype `localStorage` favourites are migrated once and never deleted.
- CSV exports guard against spreadsheet formula injection.

## Console guides and verification

Exact console steps appear only for guides whose status is **docs-verified** (checked against the manufacturer manual, with page citations) or **hardware-tested**. Everything else shows generic steps plus a clear "needs verification" draft. See `docs/VERIFICATION_LOG.md`.

## Optional AI coach (off by default)

The Console page always gives an offline answer built from local data. An online "Ask coach" button appears only after the user opts in under **Settings → AI**.

- The browser calls same-origin `/api/coach`. The Vite dev and preview servers proxy that path to `http://127.0.0.1:8787`.
- `npm run coach` starts the server using the **mock** provider: no key, no cost.
- To use a real provider, copy `.env.example` to `.env`, then set `AI_PROVIDER=anthropic`, `AI_API_KEY` and `AI_MODEL`. The key is read on the server only. Never prefix it with `VITE_`, because that would put it in the browser bundle. `.env` is gitignored.
- The server binds to localhost, rate-limits requests, caps body size, never logs keys or questions, and drops any citation that is not in the retrieved local sources.

Using a paid provider incurs costs on your account, so it is an explicit opt-in step for you.

## Install on your phone (GitHub Pages)

This uses the same setup as the family shopping list. `.github/workflows/deploy-pages.yml` builds the app with `BASE_PATH=/soundcheck/` and publishes it to `https://<github-user>.github.io/soundcheck/` on every push to `main`.

1. Create a public GitHub repo named `soundcheck` and push this folder's repo to it.
2. In the repo, go to **Settings → Pages** and set **Source: GitHub Actions**.
3. On your phone, open the Pages URL:
   - iPhone (Safari): Share, then **Add to Home Screen**.
   - Android (Chrome): ⋮ menu, then **Install app**.
4. Open it once while online so everything downloads ("Ready to work offline" appears). After that it works with no signal.

Updates: push to `main`. The app shows "An update is ready" and applies it when you tap **Update now**, so your saved data is kept.

## Or: Firebase Hosting (like Fairwayz)

`firebase.json` serves `dist/` at the site root, sends deep links to the app, and stops `sw.js` and `index.html` from being cached, so updates arrive promptly. Because SoundCheck needs no database, only Hosting is used (the free Spark plan).

```bash
npm install -g firebase-tools
firebase login
npm run build
firebase deploy --only hosting --project <your-project-id>
```

Then open `https://<project-id>.web.app` on your phone and add it to the home screen, as above.

## Deployment options (other hosts)

`dist/` is a static site plus `sw.js`. Any static host with HTTPS works: Netlify, Vercel, Cloudflare Pages, GitHub Pages, or S3 with CloudFront. Configure an SPA fallback to `/index.html` and serve `sw.js` with `Cache-Control: no-cache`. The coach server is optional and has to run somewhere that keeps the key server-side (a serverless function or a small Node host), reached at `/api/coach`.

## Project layout

```
src/data        content: cards, sources, console models/tasks/guides, symptoms, glossary (Zod-validated)
src/lib         eq maths, calculators, search, csv, coverage, storage (Dexie), assistant
src/components  layout, card detail modal, charts, UI primitives
src/pages       Mix, Source, Library, Saved, Console, Packs, Troubleshoot, Festival, Artists, Tools, Glossary, Settings, Coverage
server          optional coach server (mock + Anthropic adapter)
e2e             Playwright tests
docs            verification log and test report
```
