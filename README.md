# Lantern Lock Room: Five Chained Locks in the Keeper's Room

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/asfel307/lantern-lock-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/asfel307/lantern-lock-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

One room. Five chained locks. The keeper never came back.

Lantern Lock Room is a complete, original escape room game that plays
offline in a desktop browser from static files, built for make.fun's
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600)
bounty. Storm night in a harbour keeper's room: a swaying lantern, dust
in the warm light, rain on the window, and the whole room in a single
frame with every lock labelled and your inventory always on screen.

## The five chained locks

Each lock hands you exactly what the next one needs, so the chain only
walks in order:

1. **The desk drawer.** A small brass key is buried where the fern soil
   is soft. Inside, a note points at the harbour painting.
2. **The wall safe.** A four digit keypad code hides in plain sight in
   the painting: count the waves, the moons, the stars, the lantern.
   Inside, the keeper's journal and a silver clasp key.
3. **The signal books.** The silver key frees the bookshelf clasp, then
   four coloured books must be pressed in the journal's flag order,
   amber, teal, crimson, violet. A secret compartment holds a brass
   clock gear.
4. **The constellation clock.** Fit the gear and set the hands to 11:45,
   the hour the journal says the harbour light went out. The niche
   beneath springs open with the heavy iron key.
5. **The exit door.** Three symbol dials in the order carved inside the
   safe lid, moon, star, wave, then turn the iron key.

## Difficulty, journal, score

- Choose your watch first: **Keeper** (10:00 par, 8 hints, score x1),
  **Storm** (7:00 par, 5 hints, score x1.5) or **Midnight** (5:00 par,
  3 hints, score x2).
- The keeper's journal is a readable two-page overlay (JOURNAL button
  or the J key) carrying the story and both late clues.
- Escaping scores points for locks, beating par, and clean play, scaled
  by difficulty, and earns a Gold, Silver or Bronze Lantern medal shown
  with your time, hints and moves on the ending screen.

## How to play

- Click objects to search, unlock and take items. Hovering names each
  hotspot, and the narration strip tells you what just happened.
- Click the safe for the keypad panel (keyboard digits, Backspace and
  Enter work there too), the bookshelf for the signal books, the clock
  to fit the gear and set the hands, and the door for the symbol dials.
- The inventory bar shows everything you have found. Click an item to
  inspect it; the drawer note reopens its clue.
- The objective, five lock pips, watch and timer stay in the top HUD.
  HINT (or H) gives escalating hints within your allowance, JOURNAL
  (or J) reopens the journal, SOUND toggles audio, RESTART starts over,
  and Escape closes any panel.
- Procedural WebAudio sounds mark pickups, book thuds, gear clicks,
  clock chimes, unlocks, wrong tries and the medal fanfare. No audio
  files, no network requests, no build step.

## Run it

Serve the `game/` folder with any static file server and open it in a
desktop browser, for example:

```sh
python3 -m http.server 8080 --directory game
```

Deterministic screenshot states are available as `?shot=cover` (the
difficulty picker over the full five-lock room), `?shot=books` (lock 3
mid-sequence), `?shot=clock` (lock 4 with the journal clue card) and
`?shot=escape` (open door, score and medal).

## Layout

- `game/` the playable static game, plain ES modules split by task:
  puzzle state and the five-lock chain, room rendering with the swaying
  lantern and dust, keypad and dial panels, the bookshelf colour lock,
  the constellation clock lock, the keeper journal and difficulty
  picker, inventory and clues, HUD and objective, procedural audio.
- `screenshots/` four real renders of the game at 1280x800.
- `main.ts` hands the entry in and writes the dossier through the
  vendored make.fun library in `vendor/makefun-game.ts`.

MIT licensed. Original idea, art, sounds and names.
