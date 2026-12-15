# Twin Lanterns — a spot-the-difference hunt

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Hasanrdp/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Hasanrdp/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two lantern-lit pictures hang side by side — an original and its twin.
Somewhere between them, small things have quietly changed: a moon filled
in, a boat renamed, a cat wandered off, a clock jumped an hour. Find them
all before your streak cools.

Built for the make.fun bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

## The three scenes

1. **Ember Harbor at Dusk** — 10 differences among the boats, cottages
   and the lighthouse beam.
2. **The Lantern Market** — 12 differences among noodle stalls, fruit
   piles, silk bolts and a very patient cat.
3. **The Star Observatory** — 12 differences under the aurora: a comet,
   a tilted telescope, a one-antlered deer and an owl that may not stay.

Every scene is painted fresh by code on a canvas — no image files, no
network requests, everything deterministic, so the twins differ only
where a difference says they do.

## How to play

- **Mouse:** click either picture where the twins disagree. Found
  differences are ringed and numbered on both panels; the counter at the
  top always says how many are found and how many still hide.
- **Keyboard:** arrow keys move the brass ring, Enter marks it, Tab
  switches picture, `H` spends a hint, `R` restarts, `1`–`3` jump
  between scenes.
- Scoring: 100 points per find plus a streak bonus that grows with
  consecutive finds; a wrong guess costs 25 points and the streak.
  Three hints per scene pulse around one hiding difference for −50.
- Finish a scene for a one-to-three-star rating based on time, misses
  and hints kept.

## Run it

Serve the `game/` folder with any static file server and open it in a
desktop browser, or open `game/index.html` directly:

```sh
python3 -m http.server --directory game 8080
# then visit http://localhost:8080
```

To hand the entry in, `main.ts` (Node 22+) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page, HUD and controls
- `game/src/scene-harbor.js`, `scene-market.js`, `scene-observatory.js`
  — each scene's painting and its list of differences
- `game/src/paint-kit.js` — shared deterministic brushes (lanterns,
  people, cats, windows…)
- `game/src/hunt-state.js` — the rules: finding, streaks, hints, stars
- `game/src/panel-renderer.js` — found rings, hint pulse, sparkles
- `game/src/sound-chimes.js` — synthesized WebAudio chimes, no files
- `game/src/main.js` — boot, input, HUD, screenshot staging
- `screenshots/` — real renders of the game mid-hunt
- `vendor/makefun-game.ts` — the kit's dossier builder, unchanged

## License

MIT — see [LICENSE](LICENSE).
