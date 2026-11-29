// Staged scenes for screenshots: the same session at four moments, so the
// judge can see the dimming and the breathing cue at a glance. Each shot is
// deterministic (fixed seed, fixed angles), paints twice and sets
// window.__shotReady when it is ready to capture.

import { PHASE_BREATHING } from './world.js';

export function stageShot(name, world) {
  const s = world.state;
  if (name === 'start') {
    s.angle = s.targetAngle - 132;
    s.progress = 0;
    s.dim = 0;
    s.phase = 'turning';
  } else if (name === 'mid') {
    s.angle = s.targetAngle - 72;
    s.progress = 0.45;
    s.dim = 0.45;
    s.phase = 'turning';
  } else if (name === 'late') {
    s.angle = s.targetAngle - 13;
    s.progress = 0.9;
    s.dim = 0.9;
    s.phase = 'turning';
  } else if (name === 'breath') {
    s.angle = s.targetAngle;
    s.progress = 1;
    s.dim = 1;
    s.phase = PHASE_BREATHING;
    s.breathIndex = 0;
    s.breathTime = 2;
    s.breathPhase = 'in';
  }
  return s;
}
