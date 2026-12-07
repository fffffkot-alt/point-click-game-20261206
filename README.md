[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/fffffkot-alt/point-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/fffffkot-alt/point-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Lighthouse Keeper's Last Light

A point-and-click adventure game, made for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Elin Marrow has kept the lighthouse for sixty years. Tonight a storm is chewing
the coast, a packet ship is fighting the swell offshore, and the lamp is dark.
Find the key her late husband hid, open the sea-chest, and light the lamp
before the ship is lost to the rocks.

## How to play

- **Mouse:** click a hotspot to look at it or use it. Click an object in the
  inventory strip to pick it up, then click a hotspot to use it there.
- **Keyboard:** `1` / `2` select inventory objects, `Tab` cycles hotspots,
  `Enter` uses the highlighted hotspot, `Esc` puts an object back, `R`
  restarts after the ending.
- **The puzzle:** the folded letter hints where the key is; the key opens the
  chest; the oil in the chest lights the lamp in the window. Elin remembers
  what you did — her lines change as the night goes on.

## Run it

Serve `game/` with any static server and open it in a desktop browser, or:

```sh
node serve.ts
# then open http://localhost:8080
```

No build step, no network requests: every picture is painted in code with
Canvas 2D, and every sound is synthesized with WebAudio. `?shot=start|play|lamp|win`
opens one of the four screenshot scenes.

## Layout

- `game/` — the game itself (`index.html` and its ES modules under `src/`)
- `screenshots/` — four real renders of the game in a browser
- `main.ts` — the program that hands the entry in (Node 22, writes
  `game/`, `screenshots/` and `dossier.json` to `$MAKEFUN_OUTPUT_DIR`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `serve.ts` — a tiny static server for local play-testing


Built for the make.fun point-and-click game bounty.
