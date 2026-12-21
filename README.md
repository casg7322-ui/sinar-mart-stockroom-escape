# Locked In at Sinar Mart — Escape the Stockroom Before Dawn

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/casg7322-ui/sinar-mart-stockroom-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/casg7322-ui/sinar-mart-stockroom-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A one-room escape game built for the make.fun bounty
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

2 a.m., night shift at Sinar Mart, a little neighbourhood minimarket. The
roller shutter rattled down, the till phone is dead, and the morning shift
arrives at six. Everything you need is in the stockroom — including a clue
that has been hanging on the wall in plain sight all night. Mimi the shop
cat is asleep on the noodle crate and will not be helping.

New to make.fun? Join here: https://make.fun/r/e0ar5hn0

## How to play

Serve the `game/` folder with any static file server and open `index.html`
(for example `python3 -m http.server -d game 8080`, then visit the page).
No network, no build step, no assets to load.

One room, three chained locks:

1. **Keypad locker** — a 4-digit code. The promo poster knows it:
   Kopi, Teh, Roti, Susu, in that order.
2. **Chiller dials** — three dials on the drinks chiller, set from a note
   you wrote to yourself and locked away.
3. **Shutter door** — needs its key (taped somewhere a screwdriver can
   reach) and the crank handle (kept cold, behind the soda crates).

Click any labelled part of the room to examine it up close. What you find
goes into the inventory bar at the bottom. The HUD tracks your time and the
three locks; hints are always available but each one adds 30 seconds.
Escape before dawn for a rank from S ("Dawn Shift Legend") to D
("Slept in the Stockroom"). Wrong codes buzz, shake the panel, and count
against your rank — but the room is forgiving: nothing can be lost, and
every lock stays open once opened.

### Controls

| Input | Action |
| --- | --- |
| Mouse click | Examine / use the poster, locker, chiller, vent, shutter, shelves, counter |
| Arrow keys / Tab | Move focus between room hotspots |
| Enter | Examine the focused hotspot |
| 0–9, Backspace | Type on the locker keypad |
| Esc | Close the examine panel |
| H | Hint (+30 seconds) |
| M | Mute / unmute |
| R | Play again after escaping |

## Design notes

- The whole room is one canvas frame: stock shelves, promo poster, wall
  vent, counter with a steaming rice cooker, staff locker, drinks chiller
  and the roller shutter, under string lights — warm minimarket colours
  chosen to stay readable at thumbnail size.
- Puzzle logic (`game/src/logic.js`) is pure and DOM-free: keypad, dials,
  vent, shutter, hints, timer and ranking, with the intended solve path
  written out as data. The same module is exercised headlessly to prove
  the room can be escaped and that wrong codes are rejected.
- Sounds are WebAudio synth only (keypad beeps, wrong-code buzz, unlock
  arpeggio, shutter ratchet, dawn chord). No external assets, no network.
- Screenshots are real renders of the game staged with `?shot=` parameters
  (cover mid-escape, keypad entry, chiller dials, dawn ending).

## License

MIT — see `LICENSE`.
