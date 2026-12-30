# Development guide
- Preserve root HTML URLs and localStorage keys; do not break existing games or rooms.
- HTML is markup; CSS and JS live in assets/<game>/. Math scripts load in solo, update, online, navigation order (classic scripts share globals).
- server/worker.js is the equation game Worker; board-server/worker.js is the board game Worker. Never deploy one in place of the other.
- For each change, test game rules, script syntax, HTML asset paths, mobile layout and online behavior where possible. Record limitations. Keep version.json, assets/math/update.js and sw.js versions synchronized.
- Prefer focused modules and shared pure rules; avoid changing unrelated games. Keep new game engines independently testable.

- remove-one-server/worker.js: dedicated Remove One room service. Deploy by concatenating assets/remove-one/engine.js, then assets/remove-one/cpu.js, before the Worker source; keep CPU rules shared. Online supports 2–6 humans, CPU fills to seven.

- Remove One: engine.js owns rules/rank comparator; cpu.js owns public-information policies; view.js owns shared presentation; tutorial.js owns onboarding. Run `node --test tests/remove-one.test.cjs` and `python tests/remove-one-browser.py` from repository root (Playwright Chromium installed). Do not claim browser tests passed until CI result is confirmed.

- Equation Pyramid: `equation-pyramid.html`, `assets/equation-pyramid/{engine,ui}.js`, `style.css`. Exact rational arithmetic and exhaustive ordered triples; no online service in this release.
