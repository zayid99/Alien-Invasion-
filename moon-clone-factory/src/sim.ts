// The whole game without any drawing: runs in the browser and in Node (tools/stopwatch.mjs plays it with a bot).
import { AWAY, CARDS, CITIES, FUN, Fun, GIFTS, HALF, HELPER, Item, MOON_R, PADS, PadDef, PLAYER, POWER, ROOMS, SOON_AT, SPOT, STACK_H, START } from './data';

export interface V { x: number; y: number; z: number }
export const v3 = (x = 0, y = 0, z = 0): V => ({ x, y, z });
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const d2 = (a: V, x: number, z: number) => Math.hypot(a.x - x, a.z - z);

/** Everything that is saved. The rest is rebuilt from it. */
export interface Save {
  v: 1; coins: number; gems: number; t: number; lv: Record<string, number>; paid: Record<string, number>; beams: number; fast: number;
  city: number; cityP: number; cards: Record<string, number>; launches: number; giftDay: number; giftLast: string; fun: number; caught: number; at: number; seen: Record<string, 1>; owedCards: number;
}
export const newSave = (): Save => ({ v: 1, coins: START.coins, gems: 0, t: 0, lv: {}, paid: {}, beams: 0, fast: 0, city: 0, cityP: 0, cards: {}, launches: 0, giftDay: 0, giftLast: '', fun: 0, caught: 0, at: 0, seen: {}, owedCards: 0 });
export let S: Save = newSave();

type Handler = (d?: any) => void;
const subs: Record<string, Handler[]> = {};
export const on = (n: string, f: Handler) => { (subs[n] ||= []).push(f); };
const emit = (n: string, d?: any) => { for (const f of subs[n] || []) f(d); };
/** Stopwatch log: every new thing the player gets. */
export const LOG: { t: number; what: string }[] = [];
export function mark(what: string, once = true) { if (once && S.seen[what]) return; S.seen[what] = 1; LOG.push({ t: S.t, what }); emit('mark', what); }

export class Stack {
  n = 0; inc = 0;
  constructor(public type: Item, public x: number, public z: number, public max: number, public cols: number, public rows: number, public gap: number, public y = 0.35) {}
  get room() { return this.max - this.n - this.inc; }
  slot(i: number): V {
    const per = this.cols * this.rows, l = Math.floor(i / per), k = i % per, c = k % this.cols, r = Math.floor(k / this.cols);
    return v3(this.x + (c - (this.cols - 1) / 2) * this.gap, this.y + l * STACK_H[this.type], this.z + (r - (this.rows - 1) / 2) * this.gap);
  }
}
export interface Flight { type: Item | 'coin'; from: V; to: () => V; t: number; dur: number; arc: number; done: () => void; spin: number }
export const flights: Flight[] = [];
function fly(type: Flight['type'], from: V, to: () => V, dur: number, arc: number, done: () => void) { flights.push({ type, from: { ...from }, to, t: 0, dur, arc, done, spin: rnd(-1, 1) }); }

export class Carrier {
  p = v3(); vx = 0; vz = 0; dir = 0; moving = false; items: Item[] = []; inc = 0; cd = 0; tray = v3();
  constructor(public who: 'player' | 'helper') {}
  get load() { return this.items.length + this.inc; }
  /** Where item i sits: on the head, or on the hover tray that floats behind the player. */
  slot(i: number, tray: number): V {
    if (!tray) { let y = 1.95; for (let k = 0; k < i; k++) y += STACK_H[this.items[k] || 'cow']; return v3(this.p.x, y, this.p.z); }
    const cols = [1, 2, 2, 4, 4][tray] || 4, rows = [1, 1, 2, 2, 3][tray] || 3, per = cols * rows, l = Math.floor(i / per), k = i % per, g = 0.86;
    const lx = ((k % cols) - (cols - 1) / 2) * g, lz = (Math.floor(k / cols) - (rows - 1) / 2) * g, s = Math.sin(this.dir), c = Math.cos(this.dir);
    return v3(this.tray.x + lx * c + lz * s, 0.95 + l * 0.72, this.tray.z - lx * s + lz * c);
  }
  tick(dt: number) {
    const bx = this.p.x - Math.sin(this.dir) * 1.75, bz = this.p.z - Math.cos(this.dir) * 1.75, k = 1 - Math.exp(-9 * dt);
    this.tray.x += (bx - this.tray.x) * k; this.tray.z += (bz - this.tray.z) * k;
  }
}
export const player = new Carrier('player');
export interface Helper extends Carrier { route: { r: number; leg: 'A' | 'B' } | null; back: boolean }
export const helpers: Helper[] = [];

export interface Lane { busy: boolean; t: number; fed: number }
export interface Tube { items: number[]; cd: number }
export interface Room {
  i: number; open: boolean; srcOut: Stack; in: Stack; out: Stack; podIn: Stack; beamT: number[]; lanes: Lane[]; pod: { n: number; inc: number; away: number; cd: number }; tubeA: Tube; tubeB: Tube; x: number; z: number;
}
export let rooms: Room[] = [];
export interface Coin { p: V; val: number; t: number; to: V; from: V }
export const coins: Coin[] = [];
export interface Runner { kind: 'golden' | 'crate' | 'rain'; p: V; dir: number; life: number; t: number; val: number; y0: number }
export const runners: Runner[] = [];
export const fun = { boost: 0, rush: null as null | { left: number; need: number; got: number; reward: number }, next: FUN.first, rain: 0, rainCd: 0 };
export const input = { x: 0, z: 0 };
/** Three cards on offer; the UI shows them until one is picked. */
export let offer: string[] | null = null;
export let show = 0;   // > 0 while the camera looks at something else (the player stands still)

export const lv = (id: string) => S.lv[id] || 0, card = (id: string) => S.cards[id] || 0;
export const trayLv = () => lv('tray3') ? 3 : lv('tray2') ? 2 : lv('tray1');
export const carryCap = () => PLAYER.carry[trayLv()] + 3 * card('carry');
export const playerSpeed = () => PLAYER.speed * (1 + 0.12 * card('speed'));
export const lanesOf = (r: number) => 1 + lv(`vat${r}a`) + lv(`vat${r}b`);
export const podSize = (r: number) => ROOMS[r].pods[lv(`pod${r}a`)];
export const beamsOf = (r: number) => r === 0 ? 1 + S.beams : ROOMS[r].beams;
export const beamEvery = (r: number) => ROOMS[r].beamEvery * (r === 0 ? 0.72 ** S.fast : 1) * 0.87 ** lv(`rate${r}`) / (1 + 0.2 * card('beam'));
export const vatTime = (r: number) => ROOMS[r].vatTime * 0.87 ** lv(`rate${r}`) / (1 + 0.2 * card('vat'));
export const priceOf = (r: number) => ROOMS[r].price * 1.3 ** lv(`cash${r}`) * (1 + lv(`gold${r}`)) * (1 + 0.2 * card('cash')) * (fun.boost > 0 ? 2 : 1);
const helperSpeed = () => HELPER.speed * (1 + 0.3 * card('crew') + 0.4 * lv('boots'));
const helperCap = () => HELPER.carry[Math.min(3, lv('boots') + (lv('helper2') ? 1 : 0) + (lv('helper3') ? 1 : 0))];
export const auto = (r: number) => !!lv(`tubeA${r}`) && !!lv(`tubeB${r}`);
/** Coins per second an automated room makes when nobody touches it. */
export const roomRate = (r: number) => rooms[r]?.open ? Math.min(lanesOf(r) / vatTime(r), beamsOf(r) / beamEvery(r) / ROOMS[r].need) * priceOf(r) : 0;
/** What a surprise is worth: seconds of play, never enough to skip ahead. */
let earned = 0, earnRate = 4;
export const income = () => Math.max(4, earnRate);

const at = (r: { x: number; z: number }, s: readonly number[]) => [r.x + s[0], r.z + s[1]] as [number, number];
function makeRoom(i: number): Room {
  const d = ROOMS[i], r = { x: d.at[0], z: d.at[1] };
  const st = (t: Item, s: readonly number[], max: number, c: number, w: number) => { const [x, z] = at(r, s); return new Stack(t, x, z, max, c, w, 0.92); };
  return { i, open: i === 0 || !!lv('room' + i), ...r, srcOut: st(d.src, SPOT.srcOut, 24, 4, 2), in: st(d.src, SPOT.in, 18, 3, 2), out: st(d.out, SPOT.out, 18, 3, 2), podIn: st(d.out, SPOT.podIn, 18, 3, 2),
    beamT: [0.2, 0.9, 1.4], lanes: [0, 1, 2].map(() => ({ busy: false, t: 0, fed: 0 })), pod: { n: 0, inc: 0, away: 0, cd: 0 }, tubeA: { items: [], cd: 0 }, tubeB: { items: [], cd: 0 } };
}

export function start(save?: Save) {
  S = save || newSave(); rooms = ROOMS.map((_, i) => makeRoom(i)); flights.length = coins.length = runners.length = helpers.length = LOG.length = 0; offer = null;
  player.items = []; player.inc = 0; player.p = v3(rooms[0].x - 5.6, 0, rooms[0].z + 1.6); player.dir = Math.PI; player.tray = { ...player.p };
  fun.boost = 0; fun.rush = null; fun.rain = 0; fun.next = Math.max(FUN.first, S.t + 25); earnRate = 4; earned = 0; show = 0; lastFun = S.t;
  for (const k of ['helper1', 'helper2', 'helper3']) if (lv(k)) addHelper();
  if (S.owedCards > 0) makeOffer();
}
function addHelper() { const h = new Carrier('helper') as Helper; h.p = v3(rooms[0].x - 10, 0, rooms[0].z + 6); h.route = null; h.back = false; helpers.push(h); assign(); }
/** Spread helpers over every route that has no tube yet. */
function assign() {
  const routes: Helper['route'][] = [];
  for (const r of rooms) if (r.open) { if (!lv(`tubeA${r.i}`)) routes.push({ r: r.i, leg: 'A' }); if (!lv(`tubeB${r.i}`)) routes.push({ r: r.i, leg: 'B' }); }
  helpers.forEach((h, i) => { h.route = routes.length ? routes[i % routes.length] : null; });
}

export function addCoins(n: number, why = '') { S.coins += n; if (why !== 'gift') earned += n; emit('coins', { n, why }); }
export function addGems(n: number) { S.gems += n; emit('gems', n); }

// ---- the two big buttons of the first seconds
export function buyStart(k: 'beams' | 'fast') {
  if (S[k] >= START.each || S.coins < START.cost) return false;
  S.coins -= START.cost; S[k]++; mark(k === 'beams' ? `Beam ${S.beams + 1}` : `Faster beam ${S.fast}`); emit('start', k); return true;
}
export const startLeft = () => START.each * 2 - S.beams - S.fast;

// ---- buying circles
export const padCost = (p: PadDef) => Math.round(p.cost * (p.grow || 1) ** lv(p.id));
export const padOpen = (p: PadDef) => lv(p.id) < (p.max || 1) && S.launches >= (p.launches || 0) && (p.after || []).every(a => lv(a));
export const padAt = (p: PadDef): [number, number] => at(rooms[p.room], p.at);
let padLock = '';   // one stop on a circle buys one thing
export const PAD_R = 1.35;
function tickPads(dt: number) {
  let inside = '';
  for (const p of PADS) {
    if (!padOpen(p)) continue; const [x, z] = padAt(p); if (d2(player.p, x, z) > PAD_R) continue;
    const spot = x + ':' + z; inside = spot; if (padLock === spot) continue;
    const cost = padCost(p), paid = S.paid[p.id] || 0, purse = p.gem ? S.gems : S.coins;
    const step = Math.min(purse, cost - paid, Math.max(1, cost / 0.55 * dt)), pay = p.gem ? Math.floor(Math.min(purse, cost - paid)) : step;
    if (pay <= 0) { emit('poor', p); continue; }
    if (p.gem) S.gems -= pay; else S.coins -= pay; S.paid[p.id] = paid + pay; emit('pay', p);
    if (S.paid[p.id] >= cost - 0.01) { S.paid[p.id] = 0; S.lv[p.id] = lv(p.id) + 1; padLock = spot; bought(p); }
  }
  if (!inside) padLock = '';
}
function bought(p: PadDef) {
  if (p.id.startsWith('helper')) addHelper();
  if (p.id.startsWith('room')) { const i = +p.id[4]; rooms[i].open = true; mark(`Chapter ${i + 1}: ${ROOMS[i].name}`); emit('room', i); assign(); }
  else mark(p.name + (p.max > 1 ? ` ${lv(p.id)}` : ` (${p.id})`));
  if (p.id.startsWith('tube')) { assign(); if (auto(p.room)) { mark(`${ROOMS[p.room].name} runs by itself`); emit('auto', p.room); } }
  emit('buy', p);
}

// ---- machines, tubes and rockets
function tickRoom(r: Room, dt: number) {
  const d = ROOMS[r.i], need = d.need, bx = r.x + SPOT.src[0], bz = r.z + SPOT.src[1];
  for (let b = 0; b < beamsOf(r.i); b++) {
    if ((r.beamT[b] -= dt) > 0) continue; if (r.srcOut.room <= 0) { r.beamT[b] = 0; continue; }
    r.beamT[b] = beamEvery(r.i) * rnd(0.9, 1.1); const s = r.srcOut; s.inc++;
    fly(d.src, v3(bx + beamX(b), 7.5, bz), () => s.slot(s.n), 0.75, 0.2, () => { s.inc--; s.n++; emit('drop', { s, r: r.i }); });
  }
  const n = lanesOf(r.i), T = vatTime(r.i);
  for (let l = 0; l < n; l++) {
    const L = r.lanes[l], lx = r.x + laneX(l), lz = r.z + SPOT.vat[1];
    if (!L.busy) { while (L.fed < need && r.in.n > 0) { const from = r.in.slot(r.in.n - 1); r.in.n--; L.fed++; fly(d.src, from, () => v3(lx, 1.4, lz), 0.28, 1.4, () => {}); } if (L.fed >= need && r.out.room > 0) { L.busy = true; L.t = -0.25; } }
    else if ((L.t += dt) >= T && r.out.room > 0) { L.busy = false; L.t = 0; L.fed = 0; const s = r.out; s.inc++; emit('made', { r: r.i, l }); fly(d.out, v3(lx, 1.3, lz + 1), () => s.slot(s.n), 0.35, 1.6, () => { s.inc--; s.n++; }); }
  }
  tickTube(r.tubeA, !!lv(`tubeA${r.i}`), r.srcOut, r.in, dt); tickTube(r.tubeB, !!lv(`tubeB${r.i}`), r.out, r.podIn, dt);
  const pod = r.pod, size = podSize(r.i);
  if (pod.away > 0) { if ((pod.away -= dt) <= 0) emit('podback', r.i); return; }
  if (pod.n + pod.inc < size && r.podIn.n > 0 && (pod.cd -= dt) <= 0) {
    pod.cd = 0.05; pod.inc++; const from = r.podIn.slot(r.podIn.n - 1); r.podIn.n--;
    fly(d.out, from, () => v3(r.x + SPOT.pod[0], 1.9, r.z + SPOT.pod[1]), 0.24, 1.2, () => { pod.inc--; pod.n++; emit('load', { r: r.i, k: pod.n / size }); });
  }
  if (pod.n >= size) launch(r);
}
export const beamX = (b: number) => [0, -2, 2][b], laneX = (l: number) => [0, -2.3, 2.3][l];
function tickTube(t: Tube, on: boolean, a: Stack, b: Stack, dt: number) {
  if (!on) return; t.cd -= dt;
  if (t.cd <= 0 && a.n > 0 && b.room > 0) { a.n--; b.inc++; t.items.push(0); t.cd = 0.16; }
  for (let i = t.items.length - 1; i >= 0; i--) if ((t.items[i] += dt / 1.1) >= 1) { t.items.splice(i, 1); b.inc--; b.n++; }
}
function launch(r: Room) {
  const d = ROOMS[r.i], n = r.pod.n, total = n * priceOf(r.i); r.pod.n = 0; r.pod.away = 1.7; S.launches++;
  mark('First rocket'); emit('launch', { r: r.i, n });
  const pieces = Math.min(14, Math.max(4, n + 1));
  for (let i = 0; i < pieces; i++) spill(r.x + SPOT.pod[0], r.z + SPOT.pod[1] + 1, r.x + SPOT.cash[0] + rnd(-2.6, 2.4), r.z + SPOT.cash[1] + rnd(-1.4, 1.8), total / pieces);
  invade(n * POWER[d.out]);
  if (fun.rush) { fun.rush.got += n; if (fun.rush.got >= fun.rush.need) { addGems(3); const c = fun.rush.reward; spray(r.x + SPOT.cash[0], r.z + SPOT.cash[1], c, 12); emit('rushwin'); mark('Rush order done', false); fun.rush = null; } }
  if (S.launches === 1) queueOffer();
}
function spill(x0: number, z0: number, x: number, z: number, val: number) {
  if (coins.length > 90) { coins[coins.length - 1].val += val; return; }
  coins.push({ from: v3(x0, 1.2, z0), to: v3(x, 0.25, z), p: v3(x0, 1.2, z0), val, t: 0 });
}
function spray(x: number, z: number, total: number, n: number) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), q = rnd(0.8, 3); spill(x, z, x + Math.cos(a) * q, z + Math.sin(a) * q, total / n); } }
function tickCoins(dt: number) {
  const drone = !!lv('drone'), reach = PLAYER.magnet;
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i]; c.t += dt; const k = Math.min(1, c.t / 0.5);
    c.p.x = c.from.x + (c.to.x - c.from.x) * k; c.p.z = c.from.z + (c.to.z - c.from.z) * k; c.p.y = c.from.y + (c.to.y - c.from.y) * k + Math.sin(k * Math.PI) * 2.6;
    if (k < 1) continue; const near = Math.hypot(player.p.x - c.p.x, player.p.z - c.p.z) < reach;
    if (!near && !(drone && c.t > 0.9)) continue;
    coins.splice(i, 1); const val = c.val;
    fly('coin', c.p, () => near ? v3(player.p.x, 1.3, player.p.z) : v3(dronePos.x, dronePos.y, dronePos.z), near ? 0.2 : 0.35, 0.6, () => { addCoins(val, near ? 'hand' : 'drone'); mark('First cash'); });
  }
}
export const dronePos = v3(-5, 3.4, -8);

// ---- cities
export const city = () => CITIES[Math.min(S.city, CITIES.length - 1)];
function invade(power: number) {
  if (S.city >= CITIES.length) return; S.cityP += power;
  if (S.cityP < city().need) { emit('invade', power); return; }
  const c = city(); S.cityP = Math.min(S.cityP - c.need, (CITIES[S.city + 1]?.need || 0) * 0.3); S.city++;
  const pay = Math.round(income() * 12); addGems(2); mark(`City: ${c.name}`); emit('city', { c, i: S.city - 1, pay });
  spray(player.p.x, player.p.z, pay, 14); queueOffer();
}

// ---- cards
function queueOffer() { S.owedCards++; if (!offer) makeOffer(); }
function makeOffer() {
  const pool = CARDS.filter(c => card(c.id) < c.max && (c.id !== 'crew' || helpers.length)).map(c => c.id);
  if (S.launches === 1) offer = ['speed', 'carry', 'cash']; else { offer = []; while (offer.length < 3 && pool.length) offer.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); }
  if (!offer.length) { offer = null; S.owedCards = 0; }
}
export function pick(id: string) { if (!offer?.includes(id)) return; S.cards[id] = card(id) + 1; S.owedCards = Math.max(0, S.owedCards - 1); offer = null; mark(`Card: ${id}`, false); emit('card', id); if (S.owedCards) makeOffer(); }

// ---- surprises
let lastFun = 0;
function tickFun(dt: number) {
  if (fun.boost > 0 && (fun.boost -= dt) <= 0) emit('boostend');
  if (fun.rush && (fun.rush.left -= dt) <= 0) { fun.rush = null; emit('rushlost'); }
  if (fun.rain > 0) { fun.rain -= dt; if ((fun.rainCd -= dt) <= 0) { fun.rainCd = 0.3; const r = hereRoom(); runners.push({ kind: 'rain', p: v3(r.x + rnd(-10, 10), 9, r.z + rnd(-0.5, 7.5)), y0: 0.35, dir: rnd(0, 6), life: 9, t: 0, val: income() * 0.9 }); } }
  const calm = LOG.length ? S.t - LOG[LOG.length - 1].t : 0;   // the director: never a long stretch with nothing new
  if ((S.t >= fun.next || (S.t > FUN.first && calm > FUN.quiet && S.t - lastFun > FUN.atLeast && runners.length < 2)) && !show && !offer) { const k = FUN.order[S.fun % FUN.order.length]; S.fun++; lastFun = S.t; fun.next = S.t + rnd(FUN.every[0], FUN.every[1]); surprise(k); }
  for (let i = runners.length - 1; i >= 0; i--) {
    const q = runners[i]; q.t += dt; q.life -= dt; const fall = q.kind !== 'golden';
    if (fall && q.p.y > q.y0) q.p.y = Math.max(q.y0, q.p.y - (q.kind === 'crate' ? 4.5 : 9) * dt);
    if (q.kind === 'golden') {
      const away = Math.atan2(q.p.x - player.p.x, q.p.z - player.p.z), near = d2(player.p, q.p.x, q.p.z) < 6; q.dir += near ? Math.sin(away - q.dir) * 6 * dt : Math.sin(q.t * 1.7) * 2.2 * dt;
      const sp = near ? 6.3 : 3; q.p.x += Math.sin(q.dir) * sp * dt; q.p.z += Math.cos(q.dir) * sp * dt; q.p.y = Math.abs(Math.sin(q.t * 9)) * 0.35;
      const r = hereRoom(), cx = Math.max(r.x - 10, Math.min(r.x + 10, q.p.x)), cz = Math.max(r.z - 0.6, Math.min(r.z + 7.6, q.p.z)); if (cx !== q.p.x || cz !== q.p.z) { q.p.x = cx; q.p.z = cz; q.dir = Math.atan2(r.x - cx, r.z + 3 - cz) + rnd(-0.7, 0.7); }
    }
    if (q.p.y < 1.6 && d2(player.p, q.p.x, q.p.z) < 1.5) {
      runners.splice(i, 1); S.caught++;
      if (q.kind === 'golden') { addGems(2); spray(q.p.x, q.p.z, q.val, 14); mark('Caught the golden cow', false); }
      if (q.kind === 'crate') { if (S.fun % 4 === 0) { fun.boost = FUN.boostFor; mark('Double cash', false); emit('boost'); } else { spray(q.p.x, q.p.z, q.val, 18); addGems(1); mark('Coin shower', false); } }
      if (q.kind === 'rain') addCoins(q.val, 'rain'); emit('catch', q);
    } else if (q.life <= 0) { runners.splice(i, 1); emit('gone', q); }
  }
}
const hereRoom = () => { let b = rooms[0], bd = 1e9; for (const r of rooms) if (r.open) { const d = d2(player.p, r.x, r.z); if (d < bd) { bd = d; b = r; } } return b; };
export function surprise(k: Fun) {
  const r = hereRoom(), inc = income();
  if (k === 'golden') { runners.push({ kind: 'golden', p: v3(r.x + (player.p.x > r.x ? -7 : 7), 0, r.z + 4), y0: 0, dir: 0, life: FUN.goldenLife, t: 0, val: inc * 14 }); mark('Golden cow', false); }
  if (k === 'crate') { runners.push({ kind: 'crate', p: v3(r.x + rnd(-6, 4), 11, r.z + rnd(2, 6)), y0: 0.6, dir: 0, life: 40, t: 0, val: inc * 14 }); mark('Gift crate', false); }
  if (k === 'rain') { fun.rain = FUN.rainFor; mark('Cow rain', false); }
  if (k === 'rush') { const rate = rooms.reduce((a, q) => a + (q.open ? lanesOf(q.i) / vatTime(q.i) : 0), 0), need = Math.max(8, Math.round(rate * FUN.rushFor * 0.45)); fun.rush = { left: FUN.rushFor, need, got: 0, reward: inc * 15 }; mark('Rush order', false); }
  emit('surprise', k);
}

// ---- daily gift and away pay
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const giftReady = () => S.giftLast !== today() && S.t > 62;
/** Gifts count days played, not days in a row: missing a day never costs anything. */
export function claimGift() {
  if (S.giftLast === today()) return null; const g = GIFTS[S.giftDay % 7]; S.giftDay++; S.giftLast = today();
  if (g.coins) addCoins(Math.round(Math.max(g.coins, income() * g.coins / 4)), 'gift'); if (g.gems) addGems(g.gems); if (g.boost) { fun.boost = g.boost; emit('boost'); }
  mark('Daily gift'); emit('gift', g); return g;
}
export function awayPay(now: number) {
  const s = (now - S.at) / 1000; if (!S.at || s < AWAY.minSeconds) return 0;
  const rate = rooms.reduce((a, r) => a + (r.open && auto(r.i) ? roomRate(r.i) : 0), 0); return Math.round(rate * AWAY.rate * Math.min(s, AWAY.maxHours * 3600));
}

// ---- carrying
function trade(c: Carrier, dt: number) {
  if ((c.cd -= dt) > 0) return; const cap = c.who === 'player' ? carryCap() : helperCap(), tray = c.who === 'player' ? trayLv() : 0, reach = PLAYER.reach;
  for (const r of rooms) {
    if (!r.open || Math.abs(c.p.x - r.x) > 14 || Math.abs(c.p.z - r.z) > 11) continue;
    const h = c as Helper, A = c.who === 'player' || (h.route?.r === r.i && h.route.leg === 'A'), B = c.who === 'player' || (h.route?.r === r.i && h.route.leg === 'B');
    if (A && give(c, r.in, reach)) return; if (B && give(c, r.podIn, reach)) return;
    if (A && !(c.who === 'helper' && h.back) && take(c, r.srcOut, reach, cap, tray)) return; if (B && !(c.who === 'helper' && h.back) && take(c, r.out, reach, cap, tray)) return;
  }
}
function give(c: Carrier, s: Stack, reach: number) {
  if (s.room <= 0 || d2(c.p, s.x, s.z) > reach) return false; const i = c.items.lastIndexOf(s.type); if (i < 0) return false;
  const from = c.slot(i, c.who === 'player' ? trayLv() : 0); c.items.splice(i, 1); s.inc++; c.cd = PLAYER.every;
  fly(s.type, from, () => s.slot(s.n), 0.24, 1.3, () => { s.inc--; s.n++; }); emit('give', c); return true;
}
function take(c: Carrier, s: Stack, reach: number, cap: number, tray: number) {
  if (s.n <= 0 || c.load >= cap || d2(c.p, s.x, s.z) > reach) return false; const from = s.slot(s.n - 1); s.n--; c.inc++; c.cd = PLAYER.every;
  fly(s.type, from, () => c.slot(c.items.length, tray), 0.2, 1.1, () => { c.inc--; c.items.push(s.type); emit('take', c); }); return true;
}

// ---- moving
export function blocked(p: V, rad = 0.55) {
  const R = Math.hypot(p.x, p.z), lim = MOON_R - 1.6; if (R > lim) { p.x *= lim / R; p.z *= lim / R; }
  const mx = SOON_AT[0] + HALF.x + 0.6, mz = SOON_AT[1] + HALF.z + 0.6; p.x = Math.max(-mx, Math.min(mx, p.x)); p.z = Math.max(-mz, Math.min(mz, p.z));   // never out onto the moon's edge
  const box = (x: number, z: number, hx: number, hz: number) => {
    const dx = p.x - x, dz = p.z - z, ox = hx + rad - Math.abs(dx), oz = hz + rad - Math.abs(dz);
    if (ox > 0 && oz > 0) { if (ox < oz) p.x += Math.sign(dx) * ox; else p.z += Math.sign(dz) * oz; }
  };
  for (const r of rooms) if (!r.open) box(r.x, r.z, HALF.x, HALF.z); else {
    const w = lanesOf(r.i); box(r.x + SPOT.vat[0], r.z + SPOT.vat[1], w === 1 ? 1.2 : 3.5, 1.1); box(r.x + SPOT.pod[0], r.z + SPOT.pod[1], 1.6, 1.4); box(r.x + SPOT.src[0], r.z + SPOT.src[1], 3, 1.2); box(r.x, r.z - HALF.z, HALF.x, 0.5);
  }
  box(SOON_AT[0], SOON_AT[1], HALF.x, HALF.z);
}
function walk(c: Carrier, x: number, z: number, sp: number, dt: number) {
  const m = Math.hypot(x, z); c.moving = m > 0.08;
  if (c.moving) { const k = Math.min(1, m); c.p.x += x / m * k * sp * dt; c.p.z += z / m * k * sp * dt; const a = Math.atan2(x, z); let d = a - c.dir; d = Math.atan2(Math.sin(d), Math.cos(d)); c.dir += d * Math.min(1, 14 * dt); }
  blocked(c.p, c.who === 'helper' ? 0.2 : 0.55); c.tick(dt);
}
function tickHelper(h: Helper, dt: number) {
  const rt = h.route; let tx = h.p.x, tz = h.p.z;
  if (rt) {
    const r = rooms[rt.r], src = rt.leg === 'A' ? r.srcOut : r.out, dst = rt.leg === 'A' ? r.in : r.podIn, cap = helperCap();
    const wrong = h.items.some(i => i !== src.type); if (wrong) h.items = [];
    if (!h.back && (h.load >= cap || (h.items.length > 0 && src.n === 0 && !h.inc && d2(h.p, src.x, src.z) < 2.2))) h.back = true; if (h.back && h.load === 0) h.back = false;
    const s = h.back ? dst : src; tx = s.x; tz = s.z + 1.7;
  } else {   // nothing left to carry: dance by the rockets
    const i = helpers.indexOf(h), r = rooms[0]; tx = r.x + 2 + i * 1.6; tz = r.z + 1.2; h.items = [];
  }
  const dx = tx - h.p.x, dz = tz - h.p.z, d = Math.hypot(dx, dz); walk(h, d > 0.25 ? dx / d : 0, d > 0.25 ? dz / d : 0, helperSpeed(), dt); trade(h, dt);
}

export function setShow(s: number) { show = s; }
export function step(dt: number) {
  S.t += dt; if (show > 0) show = Math.max(0, show - dt);
  walk(player, show ? 0 : input.x, show ? 0 : input.z, playerSpeed(), dt); trade(player, dt);
  for (const h of helpers) tickHelper(h, dt);
  for (const r of rooms) if (r.open) tickRoom(r, dt);
  for (let i = flights.length - 1; i >= 0; i--) { const f = flights[i]; f.t += dt; if (f.t >= f.dur) { flights.splice(i, 1); f.done(); } }
  tickCoins(dt); if (!show) tickPads(dt); tickFun(dt);
  earnRate += (earned / dt - earnRate) * (1 - Math.exp(-dt / 25)); earned = 0;
}

// ---- the one goal on screen
export interface Goal { text: string; icon: string; at: [number, number] | null; k: number; sub?: string }
export const visiblePads = () => PADS.filter(p => padOpen(p));
/** The next thing to save for: the cheapest open circle that costs coins. */
export function nextPad(): PadDef | null { let b: PadDef = null; for (const p of visiblePads()) if (!p.gem && (!b || padCost(p) - (S.paid[p.id] || 0) < padCost(b) - (S.paid[b.id] || 0))) b = p; return b; }
const nearCoin = (): [number, number] => { let b = coins[0], bd = 1e9; for (const c of coins) { const d = d2(player.p, c.to.x, c.to.z); if (d < bd) { bd = d; b = c; } } return [b.to.x, b.to.z]; };
function work(): Goal {
  for (let i = rooms.length - 1; i >= 0; i--) {
    const r = rooms[i], d = ROOMS[i]; if (!r.open || auto(i)) continue; const N: Record<string, string> = { cow: 'cows', clone: 'clones', car: 'cars', ship: 'saucers', tower: 'towers', mega: 'walkers' };
    const A = !lv(`tubeA${i}`), B = !lv(`tubeB${i}`), hasA = helpers.some(h => h.route?.r === i && h.route.leg === 'A'), hasB = helpers.some(h => h.route?.r === i && h.route.leg === 'B');
    if (B && player.items.includes(d.out)) return { text: 'Load the rocket', icon: 'pod', at: [r.podIn.x, r.podIn.z], k: -1 };
    if (A && player.items.includes(d.src)) return { text: `Feed the ${['vat', 'press', 'forge'][i]}`, icon: 'vat', at: [r.in.x, r.in.z], k: -1 };
    const cash = coins.reduce((a, c) => a + c.val, 0); if (!lv('drone') && cash > income() * 5) return { text: 'Grab the cash', icon: 'cash', at: nearCoin(), k: -1 };
    if (B && r.out.n >= (hasB ? 5 : Math.min(3, d.pods[0]))) return { text: `Grab ${N[d.out]}`, icon: 'pod', at: [r.out.x, r.out.z], k: -1 };
    if (A && r.in.n < 8 && !(hasA && r.in.n > 3)) return { text: `Grab ${N[d.src]}`, icon: 'beam', at: [r.srcOut.x, r.srcOut.z], k: -1 };
    if (B) return { text: `Grab ${N[d.out]}`, icon: 'pod', at: [r.out.x, r.out.z], k: -1 };
    if (A) return { text: `Grab ${N[d.src]}`, icon: 'beam', at: [r.srcOut.x, r.srcOut.z], k: -1 };
  }
  return { text: 'Conquer Earth', icon: 'pod', at: null, k: -1 };
}
export function goal(): Goal {
  if (startLeft() && S.t < 16 && !S.launches) return { text: 'Spend your coins', icon: 'beam', at: null, k: -1 };
  const g = runners.find(r => r.kind !== 'rain'); if (g) return { text: g.kind === 'golden' ? 'Catch the golden cow!' : 'Open the gift!', icon: 'gift', at: [g.p.x, g.p.z], k: -1 };
  const p = nextPad(), w = work(); if (!p) return w;
  const cost = padCost(p), have = S.coins + (S.paid[p.id] || 0), k = Math.min(1, have / cost);
  if (k >= 1 && !(player.items.length >= 3 && S.launches < 4)) return { text: `Buy: ${p.name}`, icon: p.icon, at: padAt(p), k: 1 };
  return { ...w, text: S.launches < 2 ? w.text : `Next: ${p.name}`, icon: S.launches < 2 ? w.icon : p.icon, k: S.launches < 2 ? -1 : k, sub: w.text };
}
