# Kepulauan Lentera

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/munawarajha/kepulauan-lentera/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/munawarajha/kepulauan-lentera/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An open-world archipelago adventure in the browser. Walk six islands —
Desa Awal, Hutan Pinus, Pelabuhan Timur, Padang Bunga, Pulau Karang and
Gunung Lentera — sail a boat between their docks, discover landmarks,
collect the five lost lanterns and relight the lighthouse.

## Play

Serve `game/` with any static HTTP server and open `index.html`, or run
`node serve.ts` and open http://localhost:8080. No network, no libraries,
no build step.

- **WASD / arrow keys** — walk and sail
- **Shift** — run / sail faster
- **E** — board the boat / step ashore at a dock
- **M** — big map with sailing routes
- **Mouse click** — walk or sail toward a point

The quest tracker and compass point to the nearest lost lantern; the
minimap and big map show the whole archipelago, its landmarks and the
dashed sailing routes between docks.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — islands, landmarks, lanterns, docks
- `game/src/world.js` — terrain queries and seeded decoration
- `game/src/render.js` — canvas rendering of sea, islands, boat, player
- `game/src/hud.js` — quest tracker, minimap, big map, title and win screens
- `game/src/audio.js` — generated WebAudio waves and chimes
- `game/src/main.js` — game state, input, movement and quest logic
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's `buildDossier`
- `screenshots/` — four renders of the game itself

Entered in make.fun's "Make the best open world game" bounty:
https://make.fun/bounty/best-open-world-game-20261224-0000
