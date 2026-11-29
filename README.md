# Lullock — the bedtime puzzle that dims you to sleep

[![Lullock rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/yu489210-design/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Lullock reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/yu489210-design/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

An original, playable web app for desktop Chrome: one slow rotating puzzle
that gradually dims and quiets, then ends on a short breathing cue. No score,
no timer, no fail state, no fast action — a calm wind-down for an adult who
plays to switch off.

## How to open it

No install, no network. Serve the `game/` folder with any static server and
open it in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. Everything it
loads (scripts, sound, fonts) is a file under `game/` or generated in code.

## How a session goes

1. **Turn.** Drag slowly — or nudge with ← → — to turn the big crescent
   moon piece toward its faint resting outline. The piece never hurries:
   its turn speed is capped and it eases after your drag.
2. **Dim and quiet.** As the piece nears its place, the dusk sky deepens
   into night, stars come out, and the low hum and rare soft chimes
   (generated with WebAudio, no sound files) grow quieter. Nothing jumps:
   the dimming trails your progress.
3. **Rest.** When the moon settles, it rests a few seconds in the dark.
4. **Breathe.** Three slow breaths — in for 4, out for 6 — with a circle
   that grows and shrinks, then "Goodnight." Press R to begin a new night,
   M to mute.

## Files

- `game/index.html` — the page; `game/src/main.js` — boot and loop
- `game/src/config.js` — every tuning number and colour
- `game/src/world.js` — session state: angle, progress, dimming, phases
- `game/src/render.js` — sky, stars, fireflies, moon, breathing circle
- `game/src/input.js` — drag and keys, with the gentle turn cap
- `game/src/audio.js` — hum and chimes, made in code with WebAudio
- `game/src/random.js` — seeded random, so screenshots are repeatable
- `game/src/shots.js` — staged scenes for the screenshots
- `main.ts` — hands `game/` and `screenshots/` to make.fun's dossier builder

## Screenshots

`1-start.jpg` (bright dusk, the moon far from its place), `2-mid.jpg`
(half dimmed), `3-late.jpg` (deep night, nearly settled), `4-breath.jpg`
(the closing breathing cue). Each is staged deterministically with
`?shot=start|mid|late|breath&seed=1`.

## License

MIT — see `LICENSE`. Entry for the make.fun bounty
[Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).
