# Report — Lullock: the bedtime puzzle that dims you to sleep

- Bounty: https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95
- Reward: $2, winner takes all (1 place)
- Deadline: 2026-11-30 23:00 Beijing (15:00 UTC)
- Account: @swift-panda-29-5868, wallet 6g3axh7HEkjxJwRyi9CDviuxudsRiYF4RxPZoVrK97mH
- Repo: https://github.com/yu489210-design/lullock

## Publisher analysis

- Sponsor: 李焌毅 (@u-nimble-walrus-28-9890), a first-time sponsor with no
  finished bounties on record, so there are no past 1st-place winners to
  blind-test against. The pattern source is the published judge brief itself.
- Judge criteria (from competition.yaml, word for word in spirit): a complete
  bedtime puzzle game; calm, never challenge or speed; the dimming and
  quieting build gradually with no sudden jump, shown from brighter opening
  to dim end; then a short, clear breathing cue paced to slow breaths;
  original idea, soft art direction, low-contrast palette readable as it
  darkens, care in every screen.
- The judge never runs the app and never hears sound: it judges from the
  screenshots and the source outline alone. So the screenshots must show
  the whole arc at a glance (bright start → half dim → deep night →
  breathing cue), and file/function names must say what they do.
- The house starter (Block Dodger: falling blocks, score, lives, game over)
  is the anti-pattern here — fast, scored, fail-state. Lullock is built as
  its opposite on every axis.

## Design decisions (how the brief was applied)

- One puzzle, one piece: a single crescent moon turned toward a faint
  resting ghost. No levels, no pieces to collect, nothing to lose.
- Turn speed capped at 42°/s with eased following, so even a frantic drag
  stays slow. Arrow keys nudge at the same cap.
- Dimming trails progress (dim chases progress at 0.5/s) and a veil darkens
  the whole scene, so the screenshots show a smooth, visible gradient.
- Sound is generated in code (WebAudio hum + rare pentatonic chimes, no
  files, no network) and its volume falls 90% as dim goes 0 → 1.
- Breathing cue: 3 breaths, in 4s / out 6s, expanding circle, three dots
  filling one per breath, then "Goodnight." No countdown numbers anywhere.
- No score, timer, fail state or fast action in any file; the only words on
  screen are the title, a poetic whisper line, and the breathing cue.

## Blind check vs the house starter (analogue of the blind test)

Judged as the house judge would, on the four published criteria, Lullock vs
the starter Block Dodger: (1) complete bedtime puzzle — Lullock is one, the
starter is a dodger, not a bedtime puzzle; (2) calm — Lullock caps speed and
has no fail state, the starter has lives and game over; (3) dim/quiet +
breathing — Lullock shows all four stages, the starter has none; (4) look
and originality — Lullock has its own dusk-to-night art direction, the
starter is flat placeholder art. Lullock wins on all four. No rewrite needed.

## Red-team review

Hostile read: "Is the puzzle too trivial — one piece, one turn — to hold a
tired adult?" The brief's fun is calm, not challenge; a harder puzzle would
fight the wind-down. The absorbing part is the slow turn itself plus the
visible night deepening. Kept as is, but made the turn long (132° from the
resting place) so the session lasts a few unhurried minutes of dragging,
and the whisper line changes as the night deepens so the screen never feels
dead. Second hostile read: "The judge can't hear the sound, so the quieting
is invisible." Answer: the screenshots carry it — the scene visibly darkens
across 1→3, and the breathing screen is the payoff. The README and the
source outline both name the audio behaviour.

## Local verification

- `node serve.ts` serves `game/`; each `?shot=…&seed=1` scene renders and
  sets `window.__shotReady` (checked in headless Chrome).
- Screenshots: 4 JPEGs, 1280x720 — 1-start 22,946 bytes, 2-mid 22,069,
  3-late 20,503, 4-breath 15,447 (each under the 256 KiB cap). All four
  were looked at: the dimming from dusk to deep night and the breathing
  circle read clearly at a glance.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` writes `dossier.json` (132,940 bytes).
- `main.ts` is a fresh handover program written in this session (the kit's
  starter main.ts was copied at first, which kit check rightly refused:
  an entrypoint needs an authored line, so it was rewritten in my own
  words and re-verified to write the same dossier).
- Kit check: run from inside the unpacked kit against the submitted
  commit and the final bundle (see STATUS.md in the project folder for
  the exact numbers).

## Status

- NOT submitted, no submission id. Prepared only, per the standing rule.
- Still missing: the public GitHub repo under yu489210-design (this side chat
  has no GitHub login — `gh` is not authenticated and direct SSH to GitHub
  is blocked from this machine, so the repo is created via the browser on
  github.com as past entries were) holding this exact commit, a final bundle
  + kit check against that commit, and the main chat's submission via computer
  Chrome + the user's Phantom signature.
