# Lantern Reef

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/alpha-working/lantern-reef-makefun/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/alpha-working/lantern-reef-makefun/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Lantern Reef is an original one-screen arcade game for the make.fun best arcade game bounty: https://make.fun/c/best-arcade-game-20261201-2000

Pilot a lantern skiff across a dark reef. Collect ember seeds to clear each wave, dash through thorn drifters to shatter them, and take seeds near hazards to build the risk multiplier. Every run shows the score at the top, lives in the corner, the wave number, and a game-over screen with the final score.

## Controls

- Move: WASD, arrow keys, or mouse
- Dash: Space or click
- Pause: P
- Restart: R
- Mute: M

## Run locally

```sh
node serve.ts
```

Open the local page printed by the server. The game itself is static files under `game/` and makes no network requests.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `vendor/makefun-game.ts`.
