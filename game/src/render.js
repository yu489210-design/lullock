// Painting: a dusk sky that deepens into night, a crescent moon piece over
// its faint resting ghost, stars and fireflies, and the closing breathing
// circle. One canvas, one fixed 1280x720 logical field, scaled to the window.
// The palette stays low-contrast and readable even at full dim.

import { BREATH, FIELD, FONT, MOON, SANS, SKY, WHISPERS } from './config.js';
import { PHASE_BREATHING, PHASE_GOODNIGHT, PHASE_RESTING, PHASE_TURNING } from './world.js';

function mix(a, b, t) {
  return a.map((v, i) => Math.round(v + (b[i] - v) * t));
}

function rgb(c) { return `rgb(${c[0]}, ${c[1]}, ${c[2]})`; }

/** The crescent, painted once to an offscreen canvas and drawn rotated. */
function makeCrescentSprite() {
  const size = 360;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const grad = g.createLinearGradient(cx - 150, cy - 150, cx + 150, cy + 150);
  grad.addColorStop(0, MOON.face);
  grad.addColorStop(1, MOON.faceDim);
  g.fillStyle = grad;
  g.beginPath();
  g.arc(cx, cy, 150, 0, Math.PI * 2);
  g.fill();
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.arc(cx + 58, cy - 38, 132, 0, Math.PI * 2);
  g.fill();
  return c;
}

function smoothstep(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const crescent = makeCrescentSprite();

  function drawSky(dim) {
    const top = mix(SKY.topDusk, SKY.topNight, dim);
    const bottom = mix(SKY.bottomDusk, SKY.bottomNight, dim);
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, rgb(top));
    grad.addColorStop(1, rgb(bottom));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawStars(state, time) {
    ctx.save();
    for (const s of state.stars) {
      const alpha = state.dim * (0.35 + 0.45 * Math.abs(Math.sin(time * 0.6 + s.twinkle)));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#f5f0dd';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFireflies(state, time) {
    const alpha = Math.sin(state.dim * Math.PI) * 0.55;
    if (alpha <= 0.02) return;
    ctx.save();
    for (const f of state.fireflies) {
      const x = f.x + Math.sin(time * 0.25 + f.drift) * 26;
      const y = f.y + Math.cos(time * 0.2 + f.drift) * 12;
      ctx.globalAlpha = alpha * (0.5 + 0.5 * Math.sin(time * 0.9 + f.drift * 3));
      ctx.fillStyle = '#e8d98a';
      ctx.beginPath();
      ctx.arc(x, y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHills(dim) {
    ctx.save();
    ctx.fillStyle = rgb(mix([74, 58, 92], [10, 11, 24], dim));
    ctx.beginPath();
    ctx.moveTo(0, 720);
    ctx.lineTo(0, 620);
    ctx.quadraticCurveTo(320, 540, 640, 610);
    ctx.quadraticCurveTo(960, 670, 1280, 590);
    ctx.lineTo(1280, 720);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawMoon(state) {
    const cx = 640;
    const cy = 330;
    ctx.save();
    ctx.translate(cx, cy);
    // The resting ghost: where the piece belongs, faint and patient.
    ctx.save();
    ctx.rotate((state.targetAngle * Math.PI) / 180);
    ctx.globalAlpha = 0.16 + state.dim * 0.05;
    ctx.drawImage(crescent, -180, -180);
    ctx.restore();
    // The piece itself, with a soft glow that fades as night deepens.
    ctx.shadowColor = MOON.glow;
    ctx.shadowBlur = 42 * (1 - state.dim * 0.6);
    ctx.rotate((state.angle * Math.PI) / 180);
    ctx.globalAlpha = 1 - state.dim * 0.25;
    ctx.drawImage(crescent, -180, -180);
    ctx.restore();
  }

  function drawText(state) {
    ctx.save();
    ctx.textAlign = 'center';
    const textAlpha = 0.92 - state.dim * 0.25;
    ctx.fillStyle = `rgba(240, 234, 220, ${textAlpha})`;
    ctx.font = `42px ${FONT}`;
    ctx.fillText('Lullock', 640, 76);
    ctx.font = `15px ${SANS}`;
    ctx.globalAlpha = 0.6;
    ctx.fillText('the bedtime puzzle that dims you to sleep', 640, 104);
    ctx.globalAlpha = 1;
    // The whisper line follows the night, never a number.
    const whisperIndex = state.phase === PHASE_RESTING || state.phase === PHASE_BREATHING || state.phase === PHASE_GOODNIGHT
      ? 3
      : state.progress < 0.35 ? 0 : state.progress < 0.75 ? 1 : 2;
    ctx.font = `italic 20px ${FONT}`;
    ctx.fillStyle = `rgba(240, 234, 220, ${Math.max(0.55, textAlpha)})`;
    ctx.fillText(WHISPERS[whisperIndex], 640, 676);
    ctx.font = `13px ${SANS}`;
    ctx.globalAlpha = 0.45;
    ctx.fillText('drag to turn  ·  ← → nudge  ·  M sound  ·  R begin again', 640, 706);
    ctx.restore();
  }

  function drawBreathing(state) {
    const inT = state.breathPhase === 'in'
      ? smoothstep(state.breathTime / BREATH.inSeconds)
      : 1 - smoothstep(state.breathTime / BREATH.outSeconds);
    const radius = 62 + inT * 58;
    ctx.save();
    ctx.translate(640, 420);
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = 'rgba(243, 230, 200, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.12 + inT * 0.1;
    ctx.fillStyle = '#f3e6c8';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = 'rgba(240, 234, 220, 0.95)';
    ctx.font = `30px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(state.breathPhase === 'in' ? 'Breathe in…' : 'Breathe out…', 0, 10);
    // Three small dots: one fills per breath, so the end is never a surprise.
    for (let i = 0; i < BREATH.count; i++) {
      ctx.globalAlpha = i < state.breathIndex || (i === state.breathIndex && state.breathPhase === 'out') ? 0.9 : 0.3;
      ctx.beginPath();
      ctx.arc((i - 1) * 26, 118, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGoodnight() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(240, 234, 220, 0.95)';
    ctx.font = `46px ${FONT}`;
    ctx.fillText('Goodnight.', 640, 320);
    ctx.font = `italic 20px ${FONT}`;
    ctx.globalAlpha = 0.8;
    ctx.fillText('Close the tab when you are ready — or press R to begin again.', 640, 368);
    ctx.restore();
  }

  function draw(state, time) {
    drawSky(state.dim);
    drawStars(state, time);
    drawFireflies(state, time);
    drawHills(state.dim);
    if (state.phase === PHASE_BREATHING) {
      // The moon rests small and high while you breathe below it.
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.translate(640, 138);
      ctx.rotate((state.targetAngle * Math.PI) / 180);
      ctx.scale(0.32, 0.32);
      ctx.drawImage(crescent, -180, -180);
      ctx.restore();
      drawBreathing(state);
    } else if (state.phase === PHASE_GOODNIGHT) {
      drawMoon({ ...state, angle: state.targetAngle });
      drawGoodnight();
    } else {
      drawMoon(state);
    }
    // The veil: the whole scene darkens smoothly with the session.
    ctx.fillStyle = `rgba(3, 3, 10, ${state.dim * 0.38})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    if (state.phase !== PHASE_BREATHING && state.phase !== PHASE_GOODNIGHT) drawText(state);
    if (state.phase === PHASE_BREATHING) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(240, 234, 220, 0.75)';
      ctx.font = `italic 18px ${FONT}`;
      ctx.fillText('three slow breaths, then sleep', 640, 676);
      ctx.restore();
    }
  }

  return { draw };
}
