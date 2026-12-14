// Sound effects made with the Web Audio API. No audio files, no music.
let AC = null, on = true;
export const setSound = v => { on = !!v; };
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) {} } return AC; }
export const unlock = ac;
function tone(f, d, type, vol, when) {
  const c = ac(); if (!c) return;
  try { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (when || 0); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || 0.07, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.03); } catch (e) {}
}
export function sfx(k, lv) {
  if (!on) return;
  if (k === 'move') tone(190, 0.05, 'triangle', 0.04);
  else if (k === 'spawn') tone(480, 0.04, 'sine', 0.02);
  else if (k === 'merge') tone(280 + (lv || 1) * 36, 0.13, 'sine', 0.09);
  else if (k === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.09, i * 0.11));
  else if (k === 'over') [330, 262, 196].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.04, i * 0.16));
  else if (k === 'coin') { tone(880, 0.08, 'square', 0.04); tone(1175, 0.12, 'square', 0.04, 0.07); }
  else if (k === 'tap') tone(340, 0.04, 'sine', 0.03);
}
