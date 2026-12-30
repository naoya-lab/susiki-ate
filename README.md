# パズルゲーム / susiki-ate
[Play](https://naoya-lab.github.io/susiki-ate/)

## Structure
- Root HTML: stable public entry points and game markup.
- assets/math/: solo equation generation and UI, update, online, navigation scripts.
- assets/<game>/: game-specific CSS and JS.
- server/: existing equation multiplayer Worker.
- board-server/: other multiplayer Worker.
- sw.js and version.json: app update and cache.

See AGENTS.md for maintenance instructions. No build step required; GitHub Pages serves static files.

- remove-one-server/worker.js: dedicated Remove One room service. Deploy by concatenating assets/remove-one/engine.js, then assets/remove-one/cpu.js, before the Worker source; keep CPU rules shared. Online supports 2–6 humans, CPU fills to seven.

- Remove One: engine.js owns rules/rank comparator; cpu.js owns public-information policies; view.js owns shared presentation; tutorial.js owns onboarding. Run `node --test tests/remove-one.test.cjs` and `python tests/remove-one-browser.py` from repository root (Playwright Chromium installed). Do not claim browser tests passed until CI result is confirmed.

- Equation Pyramid: `equation-pyramid.html`, `assets/equation-pyramid/{engine,ui}.js`, `style.css`. Exact rational arithmetic and exhaustive ordered triples; no online service in this release.
