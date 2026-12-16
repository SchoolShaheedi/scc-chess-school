// Sound effects, synthesised with the Web Audio API: no audio files, nothing to license, nothing to download, works
// offline. The "Royal gold" set (DECISIONS #152, the user's pick from 02_Design/trials/sound-sets-2026-12.html after
// three rounds): a solid wooden landing with a faint golden shimmer for a move, gold bells for a capture, check and a
// right answer, a soft low thud for wrong (never a harsh buzzer), and a short golden swell when a lesson or game is won.
// Short effects only, never a tune and never Gurbani (DECISIONS #6, #43); the live kirtan player (#129) is separate. Off/on in Settings.
import { store } from "./store";

let ctx: AudioContext | null = null;
const ac = () => {
  if (!ctx) { try { ctx = new AudioContext(); } catch { return null; } }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
};
// browsers only allow audio after a tap; wake the context on the first one
addEventListener("pointerdown", () => { if (store.get().sound) ac(); }, { once: true, capture: true });

/** A short room echo (a generated impulse), shared by every sound, so the gold rings out. */
let rev: ConvolverNode | null = null;
function out(node: AudioNode, wet = true) {
  const a = ac(); if (!a) return;
  node.connect(a.destination);
  if (!wet) return;
  if (!rev) {
    const len = Math.floor(a.sampleRate * 1.6), b = a.createBuffer(2, len, a.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    rev = a.createConvolver(); rev.buffer = b;
    const g = a.createGain(); g.gain.value = 0.3; rev.connect(g).connect(a.destination);
  }
  node.connect(rev);
}
/** A pitched impact that drops in pitch: the body of a piece landing. */
function hit(at: number, f0: number, f1: number, dur: number, vol: number) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); out(g); o.start(t); o.stop(t + dur + 0.05);
}
/** A short filtered noise burst: the click of wood on wood. */
function click(vol: number) {
  const a = ac(); if (!a) return;
  const len = Math.floor(a.sampleRate * 0.04), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf; f.type = "bandpass"; f.frequency.value = 1550; f.Q.value = 1.2; g.gain.value = vol;
  src.connect(f).connect(g); out(g, false); src.start();
}
/** A soft golden bell (FM). */
function bell(f: number, at: number, dur: number, vol: number) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + at, c = a.createOscillator(), m = a.createOscillator(), mg = a.createGain(), g = a.createGain();
  c.frequency.value = f; m.frequency.value = f * 2.76;
  mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  m.connect(mg).connect(c.frequency); c.connect(g); out(g);
  c.start(t); m.start(t); c.stop(t + dur + 0.05); m.stop(t + dur + 0.05);
}
/** A soft brass-like swell, for the win. */
function swell(at: number, f: number, dur: number, vol: number) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain();
  o.type = "sawtooth"; o.frequency.value = f;
  fl.type = "lowpass"; fl.frequency.setValueAtTime(300, t); fl.frequency.linearRampToValueAtTime(2000, t + dur * 0.3); fl.frequency.linearRampToValueAtTime(600, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(fl).connect(g); out(g); o.start(t); o.stop(t + dur + 0.05);
}
/** Each move sounds a touch different, so a game never sounds machine-made. */
const jit = () => 1 + (Math.random() - 0.5) * 0.06;

const on = () => store.get().sound;

export const sound = {
  move: () => { if (on()) { hit(0, 150 * jit(), 70, 0.2, 0.4); click(0.35); bell(1568 * jit(), 0.02, 0.5, 0.025); } },
  capture: () => { if (on()) { hit(0, 120, 50, 0.3, 0.5); click(0.4); bell(784, 0.02, 1, 0.07); bell(1175, 0.06, 1, 0.05); } },
  check: () => { if (on()) { bell(1175, 0, 1.2, 0.08); bell(1760, 0.1, 1.2, 0.06); } },
  correct: () => { if (on()) { bell(1046.5, 0, 0.8, 0.07); bell(1568, 0.1, 0.9, 0.06); } },
  wrong: () => { if (on()) hit(0, 110, 55, 0.3, 0.35); },
  complete: () => { if (on()) { [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) => bell(f, i * 0.09, 1.5, 0.06)); swell(0.5, 261.6, 1.6, 0.06); } },
};
