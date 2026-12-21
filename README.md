# Lantern Lock Room

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/asfel307/lantern-lock-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/asfel307/lantern-lock-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

One room. Three locks. A clue hidden in plain sight.

Lantern Lock Room is a complete, original escape room game that plays
offline in a desktop browser from static files, built for make.fun's
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600)
bounty. The whole room fits in a single frame: a teal harbour room lit by
amber lanterns, with the desk drawer, the wall safe and the exit door all
visible at once, and your inventory always on screen below.

## The three locks

1. **The desk drawer.** A small brass key is buried where the soil is soft.
2. **The wall safe.** A four digit keypad code hides in plain sight in the
   framed harbour painting. Count carefully, in the order the drawer note
   gives you.
3. **The exit door.** Three symbol dials and a heavy iron key. The safe
   lid carved the dial order.

## How to play

- Click objects to search, unlock and take items. Hovering names each
  hotspot, and the narration strip tells you what just happened.
- Click the safe for the keypad panel. Keyboard digits, Backspace and
  Enter work there too. Click the door for the symbol dial panel, and
  click a dial to turn it.
- The inventory bar shows everything you have found. Click an item to
  inspect it; the drawer note reopens its clue.
- The objective, lock count and timer stay in the top HUD. HINT (or the
  H key) gives escalating hints, RESTART starts the room over, and Escape
  closes any panel.
- Procedural WebAudio sounds mark pickups, unlocks, wrong codes and the
  escape. No audio files, no network requests, no build step.

## Run it

Serve the `game/` folder with any static file server and open it in a
desktop browser, for example:

```sh
python3 -m http.server 8080 --directory game
```

Deterministic screenshot states are available as `?shot=cover`,
`?shot=keypad`, `?shot=safe` and `?shot=escape`.

## Layout

- `game/` the playable static game, plain ES modules split by task:
  puzzle state and locks, room rendering, keypad and dial panels,
  inventory and clues, HUD and objective, procedural audio.
- `screenshots/` four real renders of the game at 1280x800.
- `main.ts` hands the entry in and writes the dossier through the
  vendored make.fun library in `vendor/makefun-game.ts`.

MIT licensed. Original idea, art, sounds and names.
