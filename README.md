# The Night Porter

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600?ref=z9221bm1)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/pumagin/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600?ref=z9221bm1)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/pumagin/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600?ref=z9221bm1)

A one-room escape game. You are the night porter of a harbour lodge, and
the storm has locked you in with three locks on your own door: a padlock
on a chain, a keypad deadbolt, and a ring lock with three picture dials.
Everything needed to get out is already in the room — a sealed envelope,
a stopped clock, a desk drawer, and the ferry timetable that has been
hanging on the wall in plain sight all night.

## Play

Serve the `game/` folder with any static HTTP server and open
`game/index.html` in desktop Chrome. No build step, no network requests:
every sound is synthesized with WebAudio and every picture is drawn with
canvas paths.

- **Mouse:** click to examine, take and use. Click an item in your
  pockets to hold it, then click where it belongs. Double-click a paper
  to read it.
- **Keyboard:** `Tab` + `Enter` walks the room, `1`–`5` hold pocket
  items, digits type on the keypad, `1`–`3` turn the dials, `H` asks for
  a hint, `M` mutes, `Esc` steps back.
- **Hints** only wake after the room has stalled — 35 seconds without
  progress, or three failed attempts at a lock — and escalate from a
  nudge to nearly saying it plainly.

The clue chain, in the order the room teaches it: letter opener →
sealed envelope → a note in your own hand → a small iron key taped
beneath the clock → the desk drawer → a brass key and a torn card →
the padlock. The keypad keeps the hour of the last ferry home, and the
card's riddle — *first what rings over the water, then what climbs the
sky, then what carries you home* — turns the three dials. Neither lock
leaks a digit or a picture: understanding opens them, guessing does not.

## Source layout

`game/src/` is split one job per file: `state.js` (the whole game state),
`geometry.js` (where everything stands), `room-art.js` (the lodge drawn
each frame), `hotspots.js` (what answers a click), `puzzles.js` (the
clue chain and the locks), `inventory.js` (the pockets strip),
`overlays.js` (close looks: timetable, note, card, keypad, dials),
`narration.js` (the porter's inner voice), `hints.js` (stall-timed
help), `audio.js` (synthesized rain, bell and metal), `shots.js`
(staged screenshot moments via `?shot=start|room|play|dial|end`) and
`main.js` (boot, frame loop, input).

## Hand in

`node main.ts` copies `game/` and `screenshots/` to `$MAKEFUN_OUTPUT_DIR`
(default `/output`) and writes `dossier.json` with the kit's
`buildDossier` from `vendor/makefun-game.ts`.
