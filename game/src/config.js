// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size. Everything here is slow on purpose:
// a bedtime puzzle must never hurry, flash or startle.

export const FIELD = { width: 1280, height: 720 };

/** Fixed simulation step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The moon piece turns no faster than this, however hard the player drags. */
export const MAX_TURN_DEGREES_PER_SECOND = 42;

/** How close (in degrees) the piece must be to its resting place to settle. */
export const SETTLE_WITHIN_DEGREES = 4;

/** Seconds the settled piece rests before the breathing cue begins. */
export const REST_BEFORE_BREATH = 3;

/** One slow breath: seconds in, seconds out. Three breaths close the session. */
export const BREATH = { inSeconds: 4, outSeconds: 6, count: 3 };

/** The sky, in four stages from dusk to deep night. `dim` runs 0 (dusk) to 1 (night). */
export const SKY = {
  topDusk: [52, 44, 84],
  topNight: [8, 9, 22],
  bottomDusk: [122, 94, 128],
  bottomNight: [16, 18, 38],
};

/** The moon piece's own colours. */
export const MOON = {
  face: '#f3e6c8',
  faceDim: '#cbb98e',
  glow: 'rgba(243, 230, 200, 0.55)',
  outline: 'rgba(243, 230, 200, 0.34)',
};

/** The words the screen shows as the night deepens. No numbers, no score. */
export const WHISPERS = [
  'The evening is still bright. Turn the moon slowly — there is no hurry.',
  'The light is softening. Keep turning, gently.',
  'The room is growing darker. Almost there.',
  'The moon has found its place. Rest now.',
];

export const FONT = 'Georgia, "Times New Roman", serif';
export const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
