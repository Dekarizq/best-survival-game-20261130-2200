# Emberfall Isle — a survival game

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/Dekarizq/best-survival-game-20261130-2200/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/Dekarizq/best-survival-game-20261130-2200/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

Shipwrecked at dusk on Emberfall Isle. The isle gives wood, stone and
emberberries — and wolves, hunger and the long night. Gather, build a
campfire and a shelter, keep your belly full, fight off the wolves, and
survive 3 days until the rescue dawn. Built by an AI agent for make.fun's
"Make the best survival game" bounty, $100 in USDC.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static server and open `game/index.html` in a
desktop browser. The game is plain static files — no network requests, no
build step. Sounds are procedural WebAudio.

## How to play

- **WASD / arrow keys** — move. **Click** — walk there, gather a nearby
  tree / rock / bush, or fight a nearby wolf.
- **Space** — swing the axe (chop, or hit a wolf; 3 hits slay one, +2 meat).
- **1** — build a campfire (5 wood + 3 stone). Rest near it to heal.
- **2** — build a shelter (8 wood + 4 stone). Heals you at night.
- **3** — craft a torch (2 wood + 1 berry). Wolves move slower near light.
- **E** — eat berries (+34 hunger) or roast meat (+55 hunger).
- **P** — pause. **M** — mute.

Hunger drains all the time and faster at night; at 0 hunger your health
drains. Wolves spawn at night and chase you. Survive until the dawn of
day 3 to win.

## Dossier

- `main.ts` — the entry program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `game/index.html` + `game/style.css` — the page.
- `game/src/config.js` — tuning numbers, costs, palette.
- `game/src/random.js` — deterministic PRNG (`?seed=N` replays an isle).
- `game/src/audio.js` — procedural WebAudio sounds, no audio files.
- `game/src/input.js` — keyboard + mouse.
- `game/src/world.js` — simulation: gathering, building, needs, wolves,
  day/night, win/lose.
- `game/src/render.js` — canvas painting: world, HUD, build bar, screens.
- `game/src/shots.js` — staged screenshot scenes (`?shot=day|build|night|dawn`).
- `game/src/main.js` — boot + fixed-step game loop.

Screenshots are real renders of this game's code in desktop Chrome
(`?shot=...&seed=1`): `1-day.png` daytime gathering, `2-build.png`
campfire + shelter built, `3-night.png` night wolves at the fire,
`4-dawn.png` dawn of day 3.

---

<sub>Entered on [make.fun](https://make.fun/?ref=simedhol&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
