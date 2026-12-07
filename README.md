# The Tidebell Keeper — a point-and-click adventure

[![Competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ahmadzul/tidebell-keeper/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ahmadzul/tidebell-keeper/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point-and-click adventure for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Dawn over Karang Bay. The ferry is an hour out, riding the flood tide through
fog — and the harbour is not ready. The **tidebell** has lost its clapper to a
large, smug gull. The **lighthouse lamp** is dark, its reservoir dry and its
lens filmed with salt. You are **Nara**, the keeper, in the yellow coat.
Bell first, lamp second, panic never: trade a salted fish for the clapper,
ring the bell so the ferry can hear the shore, then oil, polish, and light
the lamp so it can see its way home.

## Play it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

The game is plain static files under `game/` — no build step, no network
requests, every scene painted and every sound synthesized by its own code.

| Input | Keeper's hands |
| --- | --- |
| Click | Walk there, examine, talk |
| Click an item, then a place | Use the item there |
| Click an item twice | Look at it closely |
| Arrow keys / WASD | Walk |
| E | Examine whatever is near |
| H | A keeper's-instinct hint |
| M | Sound on / off |

## The morning

- **Three painted scenes** — the harbour at first light, the keeper's
  workshop (supervised by Bimo the cat), and the lamp room above the bay.
- **A puzzle chain that follows the story**: a notice board names the
  suspect, a fish buys back the clapper, a drawer keeps the matches dry,
  and oil goes in before the cloth, the cloth before the match.
- **Sari remembers.** The ferryman reacts to the bell, the lamp, and your
  progress every time you talk to her, with dialogue choices along the way.
- **Hotspots that answer back**: gold markers pulse over everything usable,
  and hovering names the verb — *Talk to Sari*, *Open fish crate*,
  *Examine tidebell*.
- Synthesized harbour ambience, gull cries, a real bell, and a struck match.
  No audio files, no images, no libraries.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored library.
- `game/` — the game itself: `index.html` plus one module per job under
  `game/src/` (`config`, `state`, `story`, `paint`, `actors`, `ui`,
  `audio`, `main`).
- `screenshots/` — four real renders of the game, staged reproducibly via
  the `?shot=` scenes listed in `shots.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged.

Hand it in with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see `LICENSE`.
