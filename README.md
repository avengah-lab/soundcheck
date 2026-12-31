# SoundCheck — Claude Code handover

This package contains the exact original mobile prototype approved on 31 December 2026, plus the implementation plan. It is a portable offline copy; no ChatGPT account, hosting configuration, Git history or credentials are required. No paid StageDeck content is included.

## Start on your Mac

1. Unzip the package and open the `SoundCheck_Claude_Code` folder.
2. Open Terminal in that folder, or type `cd ` then drag the folder into Terminal and press Return.
3. Run `claude` (assuming Claude Code is installed and authenticated).
4. Paste the full text of START_HERE.md into Claude Code. Allow ordinary dependency installation and local file changes as needed. Review any prompts relating to API costs, external services or secrets.
5. Claude Code should preserve prototype/ and create the production project separately in app/. It should provide the exact local run command and a phone preview URL.

Optional: inspect the current prototype before starting. From this directory, run:

    python3 -m http.server 8080 --directory prototype

Then open http://localhost:8080/mobile-preview.html. Press Ctrl+C to stop the local server.

## Files

- START_HERE.md: single master prompt to give Claude Code.
- BUILD_SPEC.md: product requirements, data design, implementation phases, research and release tests.
- prototype/: approved buildless HTML/CSS/JavaScript prototype. `index.html` is the actual responsive app, `mobile-preview.html` shows phone framing, `design-options.html` is design history only; `data.js` contains original demonstration cards, and `app.js` contains interactions. The sample service worker is not production-grade.

The hosted prototype was privately deployed at https://soundcheck-live-toolkit.cuddlycider64.chatgpt.site/mobile-preview.html. The packaged preview does not depend on this link.

Current limitations: starter reference cards and example EQ curves have not undergone editorial or manufacturer verification; a few console-specific snippets exist but are unverified. The console assistant is a rule-based lookup, not a live AI service. Browser-local sample persistence and cache are not a dependable production offline strategy. The production specification requires verification, offline tests and an explicit distinction between example settings and console-specific instructions.
