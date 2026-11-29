// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The session has one arc — turn, rest,
// breathe, goodnight — and no score, timer or fail state anywhere.
//
// ?seed=N fixes the stars and fireflies. ?shot=start|mid|late|breath (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createLullabyAudio } from './audio.js';
import { createInput, ACTION_MUTE, ACTION_RESTART } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createLullabyAudio();
const renderer = createRenderer(canvas);

let world = createWorld(createRandom(seed));
let input = createInput(canvas, world, onAction);

function onAction(action) {
  if (action === ACTION_MUTE) {
    audio.start();
    const muted = audio.toggleMute();
    status.textContent = muted ? 'Sound off.' : 'Sound on.';
  } else if (action === ACTION_RESTART) {
    world = createWorld(createRandom(seed));
    input = createInput(canvas, world, onAction);
    status.textContent = 'A new night begins. Turn the moon slowly.';
  }
}

// The first gesture wakes the sound; the sound is part of the wind-down.
window.addEventListener('pointerdown', () => audio.start(), { once: true });
window.addEventListener('keydown', () => audio.start(), { once: true });

function runShot(name) {
  const state = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(state, 12);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  let accumulator = 0;
  let elapsed = 0;
  function frame(now) {
    const frameTime = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += frameTime;
    while (accumulator >= STEP) {
      input.update(STEP);
      world.update(STEP);
      accumulator -= STEP;
      elapsed += STEP;
    }
    audio.setQuietness(world.state.dim, elapsed);
    renderer.draw(world.state, elapsed);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
