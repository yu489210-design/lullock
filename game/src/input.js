// Pointer and keyboard input. Dragging turns the piece, but the piece itself
// never hurries: the turn speed is capped, and the piece eases toward the
// drag instead of snapping to it. Arrow keys nudge it just as slowly.

import { MAX_TURN_DEGREES_PER_SECOND } from './config.js';

export const ACTION_MUTE = 'mute';
export const ACTION_RESTART = 'restart';

export function createInput(canvas, world, onAction) {
  let dragging = false;
  let lastPointerAngle = 0;
  let pendingTurn = 0;
  let keys = { left: false, right: false };

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (1280 / rect.width) - 640;
    const y = (event.clientY - rect.top) * (720 / rect.height) - 330;
    return (Math.atan2(y, x) * 180) / Math.PI;
  }

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastPointerAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastPointerAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    pendingTurn += delta;
    lastPointerAngle = angle;
  });
  function endDrag() { dragging = false; }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') keys.left = true;
    if (event.key === 'ArrowRight') keys.right = true;
    if (event.key === 'm' || event.key === 'M') onAction(ACTION_MUTE);
    if (event.key === 'r' || event.key === 'R') onAction(ACTION_RESTART);
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft') keys.left = false;
    if (event.key === 'ArrowRight') keys.right = false;
  });

  /** Apply the queued turn, capped at the gentle maximum. Called each step. */
  function update(dt) {
    const cap = MAX_TURN_DEGREES_PER_SECOND * dt;
    let turn = pendingTurn;
    if (keys.left) turn -= MAX_TURN_DEGREES_PER_SECOND * dt;
    if (keys.right) turn += MAX_TURN_DEGREES_PER_SECOND * dt;
    // Ease: the piece follows the drag with a soft lag, never a snap.
    const applied = Math.max(-cap, Math.min(cap, turn * 0.25));
    pendingTurn = Math.max(-cap * 4, Math.min(cap * 4, pendingTurn - applied));
    if (world.state.phase === 'turning') {
      world.state.angle = (world.state.angle + applied + 360) % 360;
    }
  }

  return { update };
}
