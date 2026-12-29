// All sound is made on the spot: no audio files to download.
let ctx: AudioContext, out: GainNode, mus: GainNode, noise: AudioBuffer; export let muted = false; let hold = false;
export function wake() {
  if (!ctx) { try { ctx = new AudioContext(); } catch { return; } out = ctx.createGain(); const c = ctx.createDynamicsCompressor(); out.connect(c).connect(ctx.destination); mus = ctx.createGain(); mus.gain.value = 0.3; mus.connect(out); noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; vol(); setInterval(music, 120); }
  if (ctx.state === 'suspended' && !hold) ctx.resume();
}
const vol = () => { if (out) out.gain.value = muted || hold ? 0 : 0.55; };
export const setMuted = (m: boolean) => { muted = m; vol(); }, setHold = (h: boolean) => { hold = h; vol(); };
function tone(f: number, d: number, o: { type?: OscillatorType; v?: number; to?: number; at?: number; bus?: GainNode } = {}) {
  if (!ctx || (muted && !o.bus)) return; const t = ctx.currentTime + (o.at || 0), s = ctx.createOscillator(), g = ctx.createGain(); s.type = o.type || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v ?? 0.2, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(g).connect(o.bus || out); s.start(t); s.stop(t + d + 0.02);
}
function hiss(d: number, f: number, to: number, v: number) { if (!ctx || muted) return; const t = ctx.currentTime, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.Q.value = 0.8; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + d); }
const last: Record<string, number> = {}; const ready = (k: string, ms: number) => { const n = performance.now(); if (n - (last[k] || 0) < ms) return false; last[k] = n; return true; };
const up = (n: number) => 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, n)] / 12); let run = 0, runT = 0;
const climb = () => { const n = performance.now(); run = n - runT < 420 ? run + 1 : 0; runT = n; return up(run % 11); };
export const sfx = {
  take: () => { if (ready('t', 28)) tone(380 * climb(), 0.09, { v: 0.16 }); }, give: () => { if (ready('g', 28)) tone(300 * climb(), 0.09, { v: 0.16, type: 'sine' }); },
  coin: () => { if (ready('c', 35)) { const f = 880 * climb(); tone(f, 0.08, { v: 0.12, type: 'square' }); tone(f * 1.5, 0.12, { v: 0.1, at: 0.04 }); } }, made: () => { if (ready('m', 70)) tone(520, 0.12, { to: 900, v: 0.09, type: 'sine' }); },
  pay: () => { if (ready('p', 60)) tone(620 * up(Math.floor(performance.now() / 90) % 5), 0.05, { v: 0.08, type: 'square' }); }, buy: () => [0, 4, 7, 12].forEach((n, i) => tone(440 * 2 ** (n / 12), 0.22, { at: i * 0.06, v: 0.2 })),
  launch: () => { hiss(1.3, 300, 1800, 0.35); tone(110, 1, { to: 420, v: 0.14, type: 'sawtooth' }); }, win: () => [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone(523 * 2 ** (n / 12), 0.3, { at: i * 0.1, v: 0.22, type: i > 4 ? 'square' : 'triangle' })),
  moo: () => { if (ready('moo', 900)) { tone(210, 0.55, { to: 130, v: 0.16, type: 'sawtooth' }); tone(214, 0.55, { to: 128, v: 0.1, type: 'triangle' }); } }, pop: () => { if (ready('pop', 40)) tone(260, 0.1, { to: 620, v: 0.14, type: 'sine' }); }, alert: () => [0, 1, 2].forEach(i => tone(i % 2 ? 990 : 740, 0.12, { at: i * 0.13, v: 0.18, type: 'square' })), no: () => { if (ready('no', 500)) tone(200, 0.16, { to: 140, v: 0.12, type: 'square' }); },
};
// a small bouncing tune: four chords, bass on the beat, a pentatonic line on top
let next = 0, stepN = 0; const CH = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]], LINE = [0, -1, 4, 7, -1, 9, 7, -1, 4, -1, 2, 4, -1, 7, -1, -1];
function music() { if (!ctx || muted || hold || ctx.state !== 'running') { next = 0; return; } if (!next) next = ctx.currentTime + 0.05; while (next < ctx.currentTime + 0.3) { const b = stepN % 16, c = CH[Math.floor(stepN / 16) % 4], at = next - ctx.currentTime; if (b % 4 === 0) tone(131 * 2 ** (c[0] / 12), 0.24, { v: 0.3, at, type: 'triangle', bus: mus }); if (b % 4 === 2) for (const n of c) tone(262 * 2 ** (n / 12), 0.12, { v: 0.09, at, type: 'triangle', bus: mus }); const l = LINE[(b + Math.floor(stepN / 32) * 5) % 16]; if (l >= 0 && Math.floor(stepN / 64) % 3 !== 2) tone(523 * 2 ** ((l + (c[0] === 5 ? 5 : 0)) / 12), 0.16, { v: 0.1, at, type: 'sine', bus: mus }); stepN++; next += 0.145; } }
