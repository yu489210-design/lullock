// The night's sound, made entirely in code: a low hum and a rare soft chime,
// both generated with WebAudio, so the app needs no sound files and no network.
// The volume follows the dimming: as the scene darkens, the sound quiets.
// Audio starts only on the player's first gesture, as browsers require.

export function createLullabyAudio() {
  let ctx = null;
  let humGain = null;
  let chimeGain = null;
  let started = false;
  let muted = false;
  let nextChimeAt = 0;

  function start() {
    if (started) return;
    started = true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);

      // The hum: two low sines a fifth apart, barely there.
      humGain = ctx.createGain();
      humGain.gain.value = 0.05;
      humGain.connect(master);
      for (const freq of [110, 164.81]) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(humGain);
        osc.start();
      }
      // A slow swell on the hum, so it breathes instead of sitting flat.
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.08;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.015;
      lfo.connect(lfoGain);
      lfoGain.connect(humGain.gain);
      lfo.start();

      chimeGain = ctx.createGain();
      chimeGain.gain.value = 0;
      chimeGain.connect(master);
      nextChimeAt = ctx.currentTime + 6;
    } catch {
      ctx = null;
    }
  }

  // A single soft chime on a slow pentatonic step, fading over six seconds.
  function chime() {
    if (!ctx || muted) return;
    const notes = [523.25, 587.33, 659.25, 783.99, 880];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 6);
    osc.connect(gain);
    gain.connect(chimeGain);
    osc.start(now);
    osc.stop(now + 6.5);
  }

  return {
    start,
    toggleMute() {
      muted = !muted;
      if (ctx) ctx.resume?.();
      return muted;
    },
    isMuted() { return muted; },
    /** dim 0 (dusk, full sound) to 1 (night, nearly silent). Called every frame. */
    setQuietness(dim, nowSeconds) {
      if (!ctx || !humGain) return;
      if (muted) {
        humGain.gain.value = 0;
        return;
      }
      const target = 0.05 * (1 - dim * 0.9);
      humGain.gain.setTargetAtTime(target, ctx.currentTime, 1.5);
      if (ctx.currentTime >= nextChimeAt && dim < 0.95) {
        chime();
        nextChimeAt = ctx.currentTime + 14 + Math.random() * 10;
      }
    },
  };
}
