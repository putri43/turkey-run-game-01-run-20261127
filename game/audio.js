// audio.js — all sound is synthesized with WebAudio: no audio files, no
// network. A gobble is a wobbling oscillator; the rest are tiny blips.

export function createAudio() {
  return { ctx: null, muted: false };
}

function ensureCtx(audio) {
  if (!audio.ctx) {
    try { audio.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audio.ctx = null; }
  }
  if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
  return audio.ctx;
}

function tone(audio, freq, dur, type, vol, slideTo) {
  if (audio.muted) return;
  const ctx = ensureCtx(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gain.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + dur);
}

export function soundJump(audio) { tone(audio, 300, 0.18, 'sine', 0.10, 620); }
export function soundPickup(audio) { tone(audio, 880, 0.09, 'triangle', 0.10, 1320); }
export function soundGold(audio) { tone(audio, 660, 0.12, 'triangle', 0.12, 990); tone(audio, 1320, 0.16, 'triangle', 0.08, 1760); }
export function soundThud(audio) { tone(audio, 140, 0.2, 'sawtooth', 0.14, 60); }
export function soundHide(audio) { tone(audio, 500, 0.25, 'sine', 0.08, 240); }
export function soundClick(audio) { tone(audio, 700, 0.06, 'square', 0.06); }

export function soundGobble(audio) {
  if (audio.muted) return;
  const ctx = ensureCtx(audio);
  if (!ctx) return;
  // six quick "gob-bob-bob" wobbles
  for (let i = 0; i < 6; i++) {
    const t0 = ctx.currentTime + i * 0.09;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(180 + (i % 2) * 60, t0);
    osc.frequency.exponentialRampToValueAtTime(90, t0 + 0.08);
    gain.gain.setValueAtTime(0.06, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.09);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + 0.1);
  }
}

export function soundWin(audio) {
  [523, 659, 784, 1047].forEach((f, i) => {
    setTimeout(() => tone(audio, f, 0.28, 'triangle', 0.12), i * 130);
  });
}

export function soundCaught(audio) {
  [392, 330, 262, 196].forEach((f, i) => {
    setTimeout(() => tone(audio, f, 0.3, 'sawtooth', 0.07), i * 150);
  });
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}
