// Tiny WebAudio plucks: no files, starts only after a user gesture.
let ctx = null;
export function wakeAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, t0, dur, gain = 0.08, type = 'sine') {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, ctx.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + dur + 0.05);
}
export const sfx = {
  pickup: () => { tone(660, 0, 0.18); tone(990, 0.09, 0.24); },
  deliver: () => { tone(523, 0, 0.2); tone(659, 0.1, 0.2); tone(784, 0.2, 0.34); },
  shell: () => tone(1320, 0, 0.14, 0.05, 'triangle'),
  splash: () => tone(220, 0, 0.25, 0.04, 'triangle'),
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.45)),
};
