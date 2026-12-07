// audio.js — the game's sounds, synthesized with WebAudio so the game
// needs no sound files at all: a click, a chime for picking things up,
// a low creak for the lighthouse door, a warm swell for the lit beacon.
// One clear job: sounds.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, vol, when = 0) {
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() {
    tone(660, 0.07, 'triangle', 0.08);
  },
  pickup() {
    tone(880, 0.12, 'sine', 0.1);
    tone(1318, 0.16, 'sine', 0.08, 0.07);
  },
  talk() {
    tone(392, 0.1, 'triangle', 0.06);
    tone(523, 0.12, 'triangle', 0.05, 0.08);
  },
  door() {
    tone(110, 0.5, 'sawtooth', 0.05);
    tone(82, 0.6, 'sawtooth', 0.04, 0.15);
  },
  beacon() {
    tone(262, 1.4, 'sine', 0.1);
    tone(392, 1.4, 'sine', 0.08, 0.1);
    tone(523, 1.6, 'sine', 0.07, 0.2);
    tone(784, 1.8, 'sine', 0.06, 0.3);
  },
  step() {
    tone(180, 0.05, 'triangle', 0.025);
  },
};
