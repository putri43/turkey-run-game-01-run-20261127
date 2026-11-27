# Gobble Run — A Turkey's Great Escape

A complete, original turkey escape game: the player is a turkey running from
Thanksgiving dinner, chased by the farmer and his dog, dodging ovens and
carving knives across the farmyard, the pumpkin patch and the kitchen — 1000 m
to freedom. Screenshot-first storybook art: every picture is drawn in code,
warm paper-cut autumn palette, no image files, no network requests.

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/putri43/turkey-run-game-01-run-20261127/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/putri43/turkey-run-game-01-run-20261127/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

## Play

```sh
python3 -m http.server --directory game 8080
# open http://localhost:8080 — or open game/index.html directly
```

Keyboard + mouse, offline, no account. `SPACE` / `↑` / click — jump.
`↓` / `S` — duck under the carving knife. Hold `↓` inside a haystack — hide
from the farmer and he loses the trail. `M` — sound on/off. `R` — restart.

The farmer is always behind you: every stumble lets him surge closer, and at
each stage change he sprints to cut you off. Grab corn for score, golden corn
for +50, hide in haystacks for +25 sneaky. Three lives, 1000 m to escape.

## Files

- `game/index.html` — the page, loads `main.js` as a module
- `game/main.js` — game loop, states (title / playing / caught / escaped),
  input, HUD, spawning, collisions, scoring
- `game/art.js` — every picture drawn in code (turkey, farmer, dog, oven,
  knife, farm, kitchen)
- `game/farmer.js` — the farmer AI: chase, search, corner
- `game/hazards.js` — fences, ovens, knives, pots, corn, haystacks
- `game/stages.js` — farmyard, pumpkin patch, kitchen: palettes and pace
- `game/particles.js` — feathers, dust, falling leaves
- `game/audio.js` — all sound synthesized with WebAudio, no audio files
- `main.ts` — the hand-in program (Node 22, standard library only): copies
  `game/` and `screenshots/` to the output directory and writes `dossier.json`

## Hand in (program)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
