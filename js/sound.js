// Tiny Web Audio foley kit - no audio files needed.
const SFX = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function beep(freq, dur, type = 'triangle', vol = 0.14, endFreq = null, delay = 0) {
    if (muted || !ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (endFreq !== null) o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  return {
    unlock: ensure,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted: () => muted,
    throwMail() {
      ensure();
      beep(520, 0.11, 'triangle', 0.12, 260);
    },
    deliver(combo = 1) {
      ensure();
      const base = 440 + Math.min(combo, 6) * 45;
      beep(base, 0.12, 'square', 0.07);
      beep(base * 1.5, 0.18, 'triangle', 0.12, null, 0.05);
    },
    catchLetter() {
      ensure();
      beep(660, 0.09, 'sine', 0.13, 880);
    },
    bell() {
      ensure();
      beep(1320, 0.22, 'sine', 0.11);
      beep(1980, 0.16, 'sine', 0.06, null, 0.02);
    },
    bump() {
      ensure();
      beep(160, 0.14, 'sawtooth', 0.09, 75);
    },
    bark() {
      ensure();
      beep(240, 0.08, 'sawtooth', 0.08, 120);
      beep(210, 0.09, 'sawtooth', 0.06, 95, 0.08);
    },
    splash() {
      ensure();
      beep(280, 0.12, 'sine', 0.08, 110);
    },
    dayWin() {
      ensure();
      [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.24, 'triangle', 0.13, null, i * 0.08));
    },
    fail() {
      ensure();
      [330, 294, 262, 220].forEach((f, i) => beep(f, 0.22, 'triangle', 0.11, null, i * 0.1));
    },
    bossHit() {
      ensure();
      beep(310, 0.1, 'square', 0.1, 140);
      beep(520, 0.12, 'triangle', 0.08, 720, 0.04);
    },
    horn() {
      ensure();
      beep(195, 0.22, 'sawtooth', 0.09, 185);
      beep(246, 0.22, 'sawtooth', 0.07, 235);
    },
    bossDown() {
      ensure();
      [440, 554, 659, 880, 1108].forEach((f, i) => beep(f, 0.2, 'triangle', 0.13, null, i * 0.07));
    },
  };
})();
