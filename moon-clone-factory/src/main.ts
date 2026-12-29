import '@fontsource/baloo-2/latin-700.css'; import '@fontsource/baloo-2/latin-800.css';
import './style.css';
import { CITIES, HALF, MOON_R, ROOMS, SPOT } from './data';
import { fmt, loadIcons } from './icons';
import { C } from './kit';
import { platform } from './platform';
import { bot } from './bot';
import * as sim from './sim';
import { input, on, player, rooms, S } from './sim';
import * as sfxm from './sfx';
import { sfx } from './sfx';
import * as ui from './ui';
import { $, banner, float } from './ui';
import * as view from './view';
import { burst, CONFETTI } from './view';

// ---- walking: keys, or press and drag anywhere
const keys = new Set<string>(), KEY: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
let joy: { id: number; x: number; y: number; dx: number; dy: number } | null = null, auto = false;
addEventListener('keydown', e => { sfxm.wake(); if (KEY[e.code]) { keys.add(e.code); e.preventDefault(); } if (e.code === 'KeyM') toggleSound(); if (sim.offer && /^Digit[123]$/.test(e.code)) sim.pick(sim.offer[+e.code[5] - 1]); if (e.code === 'Space') { e.preventDefault(); } });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); joy = null; $('joy').hidden = true; });
view.canvas.addEventListener('pointerdown', e => { sfxm.wake(); if (joy) return; joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; try { view.canvas.setPointerCapture(e.pointerId); } catch { /* synthetic pointers */ } });
view.canvas.addEventListener('pointermove', e => { if (joy?.id !== e.pointerId) return; const R = 52; let dx = e.clientX - joy.x, dy = e.clientY - joy.y; const d = Math.hypot(dx, dy); if (d > R * 1.5) { joy.x += dx * (1 - R * 1.5 / d); joy.y += dy * (1 - R * 1.5 / d); dx = e.clientX - joy.x; dy = e.clientY - joy.y; } const m = Math.max(R, Math.hypot(dx, dy)); joy.dx = dx / m; joy.dy = dy / m; const j = $('joy'); j.hidden = false; j.style.left = joy.x + 'px'; j.style.top = joy.y + 'px'; (j.firstElementChild as HTMLElement).style.transform = `translate(${joy.dx * 40}px,${joy.dy * 40}px)`; });
const lift = (e: PointerEvent) => { if (joy?.id === e.pointerId) { joy = null; $('joy').hidden = true; } }; view.canvas.addEventListener('pointerup', lift); view.canvas.addEventListener('pointercancel', lift);
document.addEventListener('contextmenu', e => e.preventDefault()); $('start').addEventListener('pointerdown', () => sfxm.wake()); $('cards').addEventListener('pointerdown', () => sfxm.wake());
function steer() {
  let x = 0, z = 0; for (const k of keys) { x += KEY[k][0]; z += KEY[k][1]; } const m = Math.hypot(x, z); if (m) { x /= m; z /= m; }
  if (joy && Math.hypot(joy.dx, joy.dy) > 0.15) { x = joy.dx; z = joy.dy; const q = Math.hypot(x, z), f = Math.min(1, q * 1.35) / q; x *= f; z *= f; } input.x = x; input.z = z; if (x || z) ui.didMove();
}
let mute = false; const toggleSound = () => { mute = !mute; sfxm.setMuted(mute || platform.muted()); ui.muteIcon(mute); return mute; };

// ---- what the player sees and hears when something happens
on('take', c => { if (c.who === 'player') sfx.take(); }); on('give', c => { if (c.who === 'player') sfx.give(); }); on('drop', ({ s, r }) => { if (Math.abs(player.p.x - s.x) < 14 && Math.abs(player.p.z - s.z) < 14 && r === 0 && Math.random() < 0.12) sfx.moo(); });
on('made', ({ r, l }) => { const q = rooms[r]; if (Math.hypot(player.p.x - q.x, player.p.z - q.z) < 15) sfx.made(); burst({ x: q.x + sim.laneX(l), y: 2.2, z: q.z + SPOT.vat[1] + 1 }, 5, [C.lime, 0xffffff], { v: 2, up: 3, s: 0.2, life: 0.45 }); });
let sum = 0, sumT = 0; on('coins', ({ n, why }) => { if (why === 'drone') { sum += n; return; } sum += n; sumT = Math.max(sumT, 0.18); sfx.coin(); ui.bump('coins'); }); on('gems', () => { S.seen.gems = 1; ui.bump('gems'); sfx.buy(); });
on('pay', p => { sfx.pay(); if (Math.random() < 0.6) burst({ x: player.p.x, y: 1, z: player.p.z }, 1, [p.gem ? C.sky : C.gold], { v: 1.6, up: 4, s: 0.24, life: 0.5 }); }); on('poor', () => { if (!player.moving) sfx.no(); });
on('start', () => { sfx.buy(); view.shake(0.25); }); on('buy', p => { sfx.buy(); view.shake(0.4); const [x, z] = sim.padAt(p); burst({ x, y: 0.5, z }, 26, CONFETTI, { up: 8, v: 5 }); if (!p.id.startsWith('room')) banner(p.name + '!'); save(); });
on('launch', ({ r }) => { if (Math.hypot(player.p.x - rooms[r].x, player.p.z - rooms[r].z) < 18) { sfx.launch(); view.shake(0.35); } }); on('invade', () => ui.bump('city'));
on('room', i => { const [x, z] = ROOMS[i].at; view.look_at(x, z - 1, 2.4, 1.15); banner('New room!', ROOMS[i].name); setTimeout(() => banner(`Chapter ${i} complete!`), 3200); sfx.win(); platform.happy(); setTimeout(() => burst({ x, y: 1, z }, 60, CONFETTI, { up: 13, v: 9, life: 1.3 }), 500); });
on('auto', i => { setTimeout(() => { banner(`${ROOMS[i].name} runs by itself!`); sfx.win(); burst(player.p, 40, CONFETTI, { up: 10, v: 7 }); }, 900); });
on('city', ({ c, i, pay }) => { view.showEarth(i, 2.7); banner(`${c.name} is ours!`, `+${fmt(pay)} coins`); sfx.win(); platform.happy(); save(); });
on('surprise', k => { sfx.alert(); banner(({ golden: 'Golden cow!', crate: 'Gift!', rain: 'Cow rain!', rush: 'Rush order!' } as any)[k], ({ golden: 'Catch it', crate: 'Walk into it', rain: 'Catch them all', rush: 'Load rockets fast' } as any)[k]); });
on('catch', q => { sfx[q.kind === 'rain' ? 'pop' : 'win'](); burst(q.p, q.kind === 'rain' ? 6 : 34, q.kind === 'rain' ? [0xffffff, C.pink] : CONFETTI, { up: 7 }); }); on('gone', q => { if (q.kind !== 'rain') burst(q.p, 10, [0xffffff], { g: 0, up: 1 }); });
on('boost', () => banner('Cash x2!')); on('rushwin', () => { banner('Rush order done!', '+3 crystals'); sfx.win(); }); on('rushlost', () => sfx.no()); on('card', () => { sfx.buy(); burst(player.p, 26, CONFETTI, { up: 8 }); }); on('gift', () => { sfx.win(); burst(player.p, 40, CONFETTI, { up: 9 }); save(); });

// ---- saving
let wiped = false; function save() { if (wiped) return; S.at = Date.now(); platform.save(JSON.stringify(S)); }
function read(): sim.Save | undefined { try { const o = JSON.parse(platform.load()); if (o?.v !== 1 || !Number.isFinite(o.coins)) return; const n = { ...sim.newSave(), ...o }; for (const k of ['coins', 'gems', 't', 'beams', 'fast', 'city', 'cityP', 'launches', 'giftDay', 'fun', 'caught', 'owedCards']) if (!Number.isFinite(n[k]) || n[k] < 0) n[k] = 0; for (const k of ['lv', 'paid', 'cards', 'seen']) if (!n[k] || typeof n[k] !== 'object') n[k] = {}; n.city = Math.min(CITIES.length, n.city | 0); return n; } catch { return; } }

// ---- the loop
let prev = 0, saveT = 0, introDone = false, paused = false;
export function frame(dt: number) {
  if (auto) bot(dt); else steer(); if (!paused) { let left = dt; while (left > 1e-4) { const h = Math.min(1 / 30, left); sim.step(h); left -= h; } }
  if (sumT > 0 && (sumT -= dt) <= 0) { if (sum >= 1) float('+' + fmt(sum), { x: player.p.x, y: 3.2, z: player.p.z }); sum = 0; } if (!sumT || sumT < 0) { if (sum && sumT <= 0) { sumT = 0.8; } }
  if (!introDone && !S.launches && !sim.startLeft()) { introDone = true; intro(); } view.draw(dt); ui.tickUI(dt); if ((saveT += dt) > 5) { saveT = 0; save(); }
}
/** The whole introduction: the camera follows the line from the beam to the rocket and comes back. */
function intro() { if (S.seen.intro) return; S.seen.intro = 1; const r = rooms[0]; view.look_at(r.x + SPOT.vat[0], r.z - 3, 0.9, 0.62); view.look_at(r.x + SPOT.pod[0], r.z - 3, 1.1, 0.62); }
function loop(now: number) { requestAnimationFrame(loop); const ms = Math.min(1000, now - prev); prev = now; if (stopped) return; view.watchSpeed(ms); frame(Math.min(0.1, ms / 1000)); } let stopped = false;

async function boot() {
  await platform.init(); await Promise.all([loadIcons(), Promise.race([Promise.all([document.fonts.load('800 40px "Baloo 2"'), document.fonts.load('700 20px "Baloo 2"')]), new Promise(r => setTimeout(r, 1500))])]);
  const old = read(); sim.start(old); view.resize(); view.buildWorld(); view.restoreView(); ui.initUI({ sound: toggleSound }); mute = false; sfxm.setMuted(platform.muted()); platform.onMute = m => sfxm.setMuted(m || mute); if (S.launches) ui.didMove(); introDone = !!S.launches;
  addEventListener('resize', view.resize); const hide = () => { const h = document.hidden; sfxm.setHold(h); paused = h; if (h) { save(); platform.stop(); } else platform.play(); }; document.addEventListener('visibilitychange', hide); addEventListener('pagehide', save);
  frame(0.016); $('hud').hidden = false; $('load').classList.add('off'); platform.loaded(); platform.play(); prev = performance.now(); requestAnimationFrame(loop);
  const pay = old ? sim.awayPay(Date.now()) : 0; if (pay > 0) { ui.modal(`<h2>Welcome back!</h2><p>Your moon kept working and made</p><h2>${fmt(pay)} coins</h2><button class="go" id="claim">Take it</button>`); $('claim').onclick = () => { sim.addCoins(pay, 'gift'); ui.closeModal(); }; }
}
if (!(import.meta as any).env.PROD || !__CRAZY__) (window as any).__MCF = { sim, view, frame, HALF, MOON_R, auto: (v = true) => { auto = v; }, stop: (v = true) => { stopped = v; }, botStep: (dt: number) => { bot(dt); sim.step(dt); }, wipe: () => { wiped = true; platform.clear(); } };
declare const __CRAZY__: boolean;
boot();
