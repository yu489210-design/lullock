// The session's state: one crescent moon piece, one faint resting outline,
// and the slow dimming that follows the piece home. No score, no timer,
// no fail state — progress is only how dark and quiet the night has grown.

import { BREATH, REST_BEFORE_BREATH, SETTLE_WITHIN_DEGREES } from './config.js';

export const PHASE_TURNING = 'turning';
export const PHASE_RESTING = 'resting';
export const PHASE_BREATHING = 'breathing';
export const PHASE_GOODNIGHT = 'goodnight';

function angleDistance(a, b) {
  let d = (a - b) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return Math.abs(d);
}

export function createWorld(random) {
  // The resting place: a crescent tilted like a hammock in the sky.
  const targetAngle = 38;
  // The piece starts a long, lazy turn away from it.
  const startAngle = targetAngle - 132;
  const state = {
    angle: startAngle,
    targetAngle,
    /** 0 at the start, 1 when the piece has found its place. */
    progress: 0,
    /** 0 (dusk) to 1 (deep night); trails progress so the dimming is smooth. */
    dim: 0,
    phase: PHASE_TURNING,
    restTime: 0,
    breathIndex: 0,
    breathTime: 0,
    breathPhase: 'in',
    // Stars and fireflies, placed once from the seed so every run looks the same.
    stars: Array.from({ length: 90 }, () => ({
      x: random() * 1280,
      y: random() * 520,
      r: 0.6 + random() * 1.4,
      twinkle: random() * Math.PI * 2,
    })),
    fireflies: Array.from({ length: 14 }, () => ({
      x: 120 + random() * 1040,
      y: 480 + random() * 180,
      r: 1.5 + random() * 1.5,
      drift: random() * Math.PI * 2,
    })),
  };

  function update(dt) {
    if (state.phase === PHASE_TURNING) {
      const away = angleDistance(state.angle, state.targetAngle);
      state.progress = Math.max(0, 1 - away / 132);
      // The dimming trails the progress: it never jumps.
      state.dim += (state.progress - state.dim) * Math.min(1, dt * 0.5);
      if (away <= SETTLE_WITHIN_DEGREES) {
        state.angle = state.targetAngle;
        state.progress = 1;
        state.phase = PHASE_RESTING;
        state.restTime = 0;
      }
    } else if (state.phase === PHASE_RESTING) {
      state.dim += (1 - state.dim) * Math.min(1, dt * 0.5);
      state.restTime += dt;
      if (state.restTime >= REST_BEFORE_BREATH) {
        state.phase = PHASE_BREATHING;
        state.breathIndex = 0;
        state.breathTime = 0;
        state.breathPhase = 'in';
      }
    } else if (state.phase === PHASE_BREATHING) {
      state.breathTime += dt;
      const need = state.breathPhase === 'in' ? BREATH.inSeconds : BREATH.outSeconds;
      if (state.breathTime >= need) {
        state.breathTime = 0;
        if (state.breathPhase === 'in') state.breathPhase = 'out';
        else {
          state.breathPhase = 'in';
          state.breathIndex += 1;
          if (state.breathIndex >= BREATH.count) state.phase = PHASE_GOODNIGHT;
        }
      }
    }
    return state;
  }

  return { state, update, angleDistance };
}
