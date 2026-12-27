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
