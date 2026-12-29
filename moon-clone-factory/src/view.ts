// Draws what sim.ts describes. Nothing here changes the rules.
import * as THREE from 'three';
import { feature } from 'topojson-client';
import land from 'world-atlas/land-110m.json';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CITIES, HALF, ITEMS, Item, MOON_R, PADS, PadDef, ROOMS, SOON_AT, SPOT, STACK_H } from './data';
import { C, cap, cone, cyl, GLASS, HOLO, kit, puck, rb, SOLID, sph, tor } from './kit';
import * as M from './models';
import { fmt, IMG } from './icons';
import * as sim from './sim';
import { beamsOf, beamX, Carrier, coins, dronePos, flights, fun, goal, helpers, laneX, lanesOf, lv, padAt, padCost, padOpen, PAD_R, player, podSize, rooms, runners, S, trayLv, V, vatTime } from './sim';

export const canvas = document.getElementById('game') as HTMLCanvasElement;
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.04; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const scene = new THREE.Scene(); export const camera = new THREE.PerspectiveCamera(38, 1, 1, 400);
const PI = Math.PI, rand = (a: number, b: number) => a + Math.random() * (b - a), damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
const pop = (t: number) => t >= 1 ? 1 : 1 - Math.pow(2, -9 * t) * Math.cos(t * 9);   // springy 0 -> 1

// ---- light and sky
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.34; pm.dispose();
scene.add(new THREE.HemisphereLight(0xdff4ff, 0xffd0b8, 0.72));
const sun = new THREE.DirectionalLight(0xffeccb, 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 20, bottom: -20, near: 5, far: 80 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 5; scene.add(sun, sun.target);
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=clamp(p.y*.9+.95,0.,1.);vec3 a=vec3(.36,.30,.84),b=vec3(.17,.55,.93),c=vec3(.45,.86,.95);gl_FragColor=vec4(h<.45?mix(a,b,h/.45):mix(b,c,(h-.45)/.55),1.);}' })); scene.add(sky);
{ const n = 260, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rand(0, 6.28), y = rand(-0.95, 0.3), r = Math.sqrt(1 - y * y); p.set([Math.cos(a) * r * 280, y * 280, Math.sin(a) * r * 280], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 3.2, sizeAttenuation: false, transparent: true, opacity: 0.85 }))); }

// ---- the hollow moon
{
  const moon = kit(k => {
    k.add(cyl(MOON_R + 0.6, MOON_R + 0.6, 0.6, 72), 0xb7a9dc, { p: [0, -0.36, 0] });
    const rim = tor(MOON_R + 1.3, 2.1, 14, 110), a = rim.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), n = 1 + 0.022 * Math.sin(x * 0.9) * Math.cos(y * 0.8) + 0.012 * Math.sin(x * 2.1 + y * 1.7); a.setXYZ(i, x * n, y * n, z * (0.95 + 0.16 * Math.sin(Math.atan2(y, x) * 9))); } rim.computeVertexNormals(); k.add(rim, C.rock, { p: [0, -0.2, 0], r: [PI / 2, 0, 0] });
    for (let i = 0; i < 26; i++) { const t = i / 26 * PI * 2 + rand(0, 0.12), R = MOON_R + 1.6, s = rand(0.5, 1.15); k.add(tor(s, s * 0.26, 8, 20), C.rock2, { p: [Math.cos(t) * R, 1.72, Math.sin(t) * R], r: [PI / 2 + 0.05, 0, 0] }); k.add(puck(s * 0.85, 0.1, 0.04, 18), 0xc2b1ad, { p: [Math.cos(t) * R, 1.76, Math.sin(t) * R] }); }
    for (let i = 0; i < 22; i++) { let t = 0, R = 0; do { t = rand(0, 6.28); R = rand(27, 31.4); } while (Math.abs(Math.cos(t) * R) < 27.2 && Math.abs(Math.sin(t) * R) < 21.4); const s = rand(0.35, 0.9); k.add(sph(s, 10, 8), i % 3 ? C.rock2 : 0xb9aed0, { p: [Math.cos(t) * R, s * 0.3, Math.sin(t) * R], s: [1, 0.75, 1] }); }
    // floor strips and arrows in the corridors
    for (let i = -6; i <= 6; i++) { if (i) { k.add(rb(1.1, 0.06, 0.34, 0.03), 0xd9cff2, { p: [i * 4.1, -0.04, 0] }); k.add(rb(0.34, 0.06, 1.1, 0.03), 0xd9cff2, { p: [0, -0.04, i * 3.4] }); } } k.add(puck(1.5, 0.08, 0.03, 32), 0xd9cff2, { p: [0, -0.03, 0] });
    k.add(new THREE.SphereGeometry(MOON_R + 2.6, 56, 24, 0, PI * 2, PI / 2, PI / 2), C.rock, { p: [0, -0.8, 0] });
  }).build(); moon.traverse(o => { o.castShadow = false; }); scene.add(moon);
}
const EARTH = new THREE.Vector3(26, -44, -88), EARTH_R = 26; const earth = new THREE.Group(); earth.position.copy(EARTH); scene.add(earth);
const LL = (la: number, lo: number, r: number) => { const a = la * PI / 180, b = lo * PI / 180; return new THREE.Vector3(r * Math.cos(a) * Math.cos(b), r * Math.sin(a), -r * Math.cos(a) * Math.sin(b)); };
{
  const c = document.createElement('canvas'); c.width = 1536; c.height = 768; const x = c.getContext('2d'); x.fillStyle = '#2f9df5'; x.fillRect(0, 0, 1536, 768); const g = (feature(land as any, (land as any).objects.land) as any), polys = (g.features || [g]).flatMap((f: any) => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates);
  const draw = (o: number) => { x.beginPath(); for (const p of polys) for (const r of p) for (const sh of [-1536, 0, 1536]) { let prev = r[0][0], add = 0; r.forEach(([lo, la]: number[], i: number) => { if (lo - prev > 180) add -= 360; else if (lo - prev < -180) add += 360; prev = lo; x[i ? 'lineTo' : 'moveTo']((lo + add + 180) / 360 * 1536 + sh, (90 - la) / 180 * 768 + o); }); } }; draw(5); x.fillStyle = '#1f7fd6'; x.fill('evenodd'); draw(0); x.fillStyle = '#5fd36a'; x.fill('evenodd'); x.strokeStyle = '#fdf3c4'; x.lineWidth = 3; x.lineJoin = 'round'; x.stroke(); x.fillStyle = '#f6fbff'; x.fillRect(0, 0, 1536, 34); x.fillRect(0, 716, 1536, 52);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; earth.add(new THREE.Mesh(new THREE.SphereGeometry(EARTH_R, 56, 36), new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 })));
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(EARTH_R * 1.07, 40, 28), new THREE.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.22, side: THREE.BackSide })));
}
const flags = CITIES.map(c => { const g = kit(k => { k.add(cap(0.16, 3, 8), C.white, { p: [0, 1.6, 0] }); k.add(rb(2, 1.25, 0.16, 0.07), C.violet, { p: [1.05, 2.6, 0], m: 'glow' }); for (const e of [-1, 1]) k.add(sph(0.24, 12, 10), 0xffffff, { p: [1.05 + e * 0.34, 2.6, 0], s: [0.8, 1.35, 0.5], r: [0, 0, e * 0.35], m: 'glow' }); k.add(sph(0.34, 12, 10), C.sun, { p: [0, 3.4, 0] }); k.add(puck(0.9, 0.3, 0.1, 20), C.lime); }).build(false), p = LL(c.at[0], c.at[1], EARTH_R); g.position.copy(p); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize()); g.userData.up = p.clone().normalize(); g.visible = false; earth.add(g); return g; });
const faceCity = (i: number) => { const [la, lo] = CITIES[i].at; return { x: (la - 56) * PI / 180, y: (-lo - 90) * PI / 180 + Math.atan2(-12, 62) }; };
let earthTo = { x: 0.2, y: 0 };

// ---- instanced things: items, coins, puffs
const mx = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), ps = new THREE.Vector3(), sc = new THREE.Vector3();
class Pool { n = 0; mesh: THREE.InstancedMesh; constructor(geo: THREE.BufferGeometry, public max: number, mat: THREE.Material = SOLID) { this.mesh = new THREE.InstancedMesh(geo, mat, max); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.count = 0; scene.add(this.mesh); }
  put(x: number, y: number, z: number, ry = 0, s = 1, rx = 0, rz = 0) { if (this.n >= this.max) return; mx.compose(ps.set(x, y, z), qt.setFromEuler(eu.set(rx, ry, rz)), sc.setScalar(s)); this.mesh.setMatrixAt(this.n++, mx); }
  end() { this.mesh.count = this.n; this.mesh.visible = this.n > 0; this.mesh.instanceMatrix.needsUpdate = true; this.n = 0; } }
const pools = Object.fromEntries(ITEMS.map(t => [t, new Pool(M.itemGeo(t), 260)])) as Record<Item, Pool>, coinPool = new Pool(M.coinGeo(), 160);
const puffMat = new THREE.MeshStandardMaterial({ roughness: 0.6 }), puffs = new Pool(new THREE.IcosahedronGeometry(0.5, 1), 320, puffMat); puffs.mesh.castShadow = false;
interface Bit { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; life: number; s: number; c: THREE.Color; g: number; grow: number }
const bits: Bit[] = [];
export function burst(p: V, n: number, colors: number[], o: { v?: number; up?: number; s?: number; life?: number; g?: number; grow?: number; r?: number } = {}) {
  for (let i = 0; i < n && bits.length < 320; i++) { const a = rand(0, 6.28), v = rand(0.4, 1) * (o.v ?? 4), r = o.r ?? 0.2; bits.push({ x: p.x + Math.cos(a) * r, y: p.y, z: p.z + Math.sin(a) * r, vx: Math.cos(a) * v, vy: rand(0.5, 1) * (o.up ?? 5), vz: Math.sin(a) * v, t: 0, life: rand(0.6, 1) * (o.life ?? 0.7), s: rand(0.6, 1) * (o.s ?? 0.3), c: new THREE.Color(colors[i % colors.length]), g: o.g ?? 14, grow: o.grow ?? 0 }); }
}
export const CONFETTI = [C.coral, C.sun, C.sky, C.lime, C.pink, C.violet];

// ---- text on the floor and over things
function board(w = 256, h = 256) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, x: c.getContext('2d'), t }; }
const FONT = (px: number) => `800 ${px}px "Baloo 2", system-ui, sans-serif`;
interface PadV { p: PadDef; root: THREE.Group; b: ReturnType<typeof board>; key: string; t: number }
const padV = new Map<string, PadV>();
function drawPad(v: PadV, k: number, left: number, afford: boolean) {
  const { x, c, t } = v.b; x.clearRect(0, 0, 256, 256); x.save(); x.translate(128, 128);
  x.fillStyle = afford ? '#fffdf6' : '#ffffffd9'; x.beginPath(); x.roundRect(-116, -116, 232, 232, 58); x.fill();
  if (k > 0) { x.save(); x.clip(); x.fillStyle = '#bff0a0'; x.fillRect(-116, 116 - 232 * k, 232, 232 * k); x.restore(); }
  x.lineWidth = 12; x.strokeStyle = afford ? '#3fc36b' : '#cfc8ea'; x.beginPath(); x.roundRect(-109, -109, 218, 218, 52); x.stroke();
  x.drawImage(IMG[v.p.icon], -44, -98, 88, 88); x.fillStyle = '#2a2350'; x.textAlign = 'center'; let px = 40; x.font = FONT(px); while (x.measureText(v.p.name).width > 196 && px > 20) x.font = FONT(px -= 2); x.fillText(v.p.name, 0, 26);
  const txt = fmt(Math.ceil(left)); x.font = FONT(52); const w = x.measureText(txt).width; x.drawImage(IMG[v.p.gem ? 'gem' : 'coin'], -w / 2 - 25, 40, 46, 46); x.fillText(txt, 25, 82); x.restore(); void c; t.needsUpdate = true;
}
const padPlane = new THREE.PlaneGeometry(2.9, 2.9).rotateX(-PI / 2);
function tickPadViews(dt: number) {
  for (const p of PADS) {
    const open = padOpen(p) && rooms[p.room].open; let v = padV.get(p.id);
    if (!open) { if (v) { scene.remove(v.root); v.b.t.dispose(); padV.delete(p.id); } continue; }
    if (!v) { const b = board(), root = new THREE.Group(), [x, z] = padAt(p); const m = new THREE.Mesh(padPlane, new THREE.MeshBasicMaterial({ map: b.t, transparent: true, depthWrite: false, toneMapped: false })); m.position.y = 0.16; m.renderOrder = 1; root.add(m); root.position.set(x, 0, z); scene.add(root); v = { p, root, b, key: '', t: 0 }; padV.set(p.id, v); }
    v.t += dt; const cost = padCost(p), paid = S.paid[p.id] || 0, afford = (p.gem ? S.gems : S.coins) >= cost - paid, key = `${Math.ceil((cost - paid) / Math.max(1, cost / 40))}${afford}${cost}`; if (key !== v.key) { v.key = key; drawPad(v, paid / cost, cost - paid, afford); }
    const on = Math.hypot(player.p.x - v.root.position.x, player.p.z - v.root.position.z) < PAD_R; v.root.scale.setScalar(pop(Math.min(1, v.t / 0.6)) * (on ? 1.1 : afford ? 1 + Math.sin(S.t * 5) * 0.035 : 0.94)); v.root.position.y = 0.01;
  }
}
function podLabel() { const b = board(256, 128), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: b.t, transparent: true, depthTest: false, toneMapped: false })); s.scale.set(2.1, 1.05, 1); s.renderOrder = 5; return { b, s, key: '' }; }
function drawLabel(l: ReturnType<typeof podLabel>, txt: string, k: number) { if (l.key === txt) return; l.key = txt; const { x, t } = l.b; x.clearRect(0, 0, 256, 128); x.fillStyle = '#fffdf6'; x.beginPath(); x.roundRect(8, 14, 240, 96, 48); x.fill(); x.save(); x.clip(); x.fillStyle = '#ffd23f'; x.fillRect(8, 14, 240 * k, 96); x.restore(); x.lineWidth = 8; x.strokeStyle = '#2a2350'; x.stroke(); x.fillStyle = '#2a2350'; x.font = FONT(64); x.textAlign = 'center'; x.fillText(txt, 128, 84); t.needsUpdate = true; }

// ---- rooms
const FLOOR = [[0xc9f2df, 0xb2e8cf], [0xffe3b0, 0xffd592], [0xffcfd6, 0xffbcc7], [0xd6cef6, 0xc8bef0]], ACC = [C.lime, C.orange, C.coral], TRIM = [C.teal, C.violet, C.coral];
function floor(i: number, x: number, z: number) {
  const b = board(768, 576), g = b.x, [a, c] = FLOOR[i].map(h => '#' + h.toString(16).padStart(6, '0')); g.fillStyle = a; g.fillRect(0, 0, 768, 576); g.fillStyle = c; for (let r = 0; r < 9; r++) for (let q = 0; q < 12; q++) if ((r + q) % 2) { g.beginPath(); g.roundRect(q * 64 + 2, r * 64 + 2, 60, 60, 12); g.fill(); }
  const root = new THREE.Group(), slab = kit(k => k.add(rb(HALF.x * 2 + 0.7, 0.5, HALF.z * 2 + 0.7, 0.22, 3), C.white, { p: [0, -0.14, 0] })).build(false), top = new THREE.Mesh(new THREE.PlaneGeometry(HALF.x * 2 - 0.1, HALF.z * 2 - 0.1).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: b.t, roughness: 0.7 })); top.position.y = 0.125; top.receiveShadow = true; root.add(slab, top); root.position.set(x, 0, z); scene.add(root); return root;
}
interface RoomV { i: number; root: THREE.Group; beams: { g: THREE.Group; cone: THREE.Mesh; t: number }[]; lanes: { m: M.Machine; t: number; bump: number }[]; pod: THREE.Group; podY: number; label: ReturnType<typeof podLabel>; tubes: (null | { g: THREE.Group; curve: THREE.CatmullRomCurve3; t: number })[]; built: boolean; holo: THREE.Group; fence: THREE.Group; fenceT: number }
const roomV: RoomV[] = [];
const coneMat = (c: number) => { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 64; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#fff'); g.addColorStop(1, '#333'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); return new THREE.MeshBasicMaterial({ color: c, alphaMap: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }); };
const coneMats = [0x7dffb0, 0xffd27d, 0xff9fc0].map(coneMat), coneGeo = new THREE.CylinderGeometry(0.62, 1, 5.8, 28, 1, true).translate(0, 3.1, 0);
function fence(x: number, z: number, c: number) {
  const g = kit(k => { const n = 6, m = 5; for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { k.add(cap(0.2, 1.3, 10), C.white, { p: [-12 + i * 4, 0.8, s * 9] }); k.add(sph(0.27, 12, 10), c, { p: [-12 + i * 4, 1.75, s * 9] }); } for (let i = 1; i < m; i++) for (const s of [-1, 1]) { k.add(cap(0.2, 1.3, 10), C.white, { p: [s * 12, 0.8, -9 + i * 3.6] }); k.add(sph(0.27, 12, 10), c, { p: [s * 12, 1.75, -9 + i * 3.6] }); }
    for (const y of [0.6, 1.25]) { for (const s of [-1, 1]) { k.add(rb(24, 0.14, 0.1, 0.04), c, { p: [0, y, s * 9] }); k.add(rb(0.1, 0.14, 18, 0.04), c, { p: [s * 12, y, 0] }); } } }).build(); g.position.set(x, 0, z); scene.add(g); return g;
}
function sign(text: string, sub: string, x: number, z: number) {
  const b = board(512, 256), g = b.x; g.fillStyle = '#fffdf6'; g.beginPath(); g.roundRect(10, 10, 492, 236, 60); g.fill(); g.lineWidth = 14; g.strokeStyle = '#8c62ff'; g.stroke(); g.fillStyle = '#2a2350'; g.textAlign = 'center'; g.font = FONT(78); g.fillText(text, 256, 122); g.fillStyle = '#8c62ff'; g.font = FONT(46); g.fillText(sub, 256, 192);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: b.t, transparent: true, toneMapped: false })); s.scale.set(6.4, 3.2, 1); s.position.set(x, 3.6, z); return s;
}
export function buildWorld() {
  ROOMS.forEach((d, i) => {
    const [x, z] = d.at; floor(i, x, z); const root = new THREE.Group(); root.position.set(x, 0, z); scene.add(root);
    const holo = new THREE.Group(); for (const l of [0, 1, 2]) { const m = M.machine(i).root; m.position.set(laneX(l), 0, SPOT.vat[1]); holo.add(m); } const pd = M.pod(TRIM[i]); pd.position.set(SPOT.pod[0], 0, SPOT.pod[1]); holo.add(pd); holo.traverse((o: any) => { if (o.isMesh) { o.material = HOLO; o.castShadow = o.receiveShadow = false; } }); holo.add(sign(d.name, `Chapter ${i + 1}`, 0, 3)); root.add(holo);
    roomV.push({ i, root, beams: [], lanes: [], pod: null, podY: 0, label: podLabel(), tubes: [null, null], built: false, holo, fence: i ? fence(x, z, TRIM[i]) : new THREE.Group(), fenceT: 0 });
  });
  floor(3, ...SOON_AT); fence(...SOON_AT, C.violet); scene.add(sign('Soon', 'Chapter 4', SOON_AT[0], SOON_AT[1] + 2));
  const boxes = kit(k => { for (let i = 0; i < 9; i++) k.add(rb(rand(1.4, 2.4), rand(1.2, 2.4), rand(1.4, 2.4), 0.25, 3), [C.violet, C.pink, C.sky, C.white][i % 4], { p: [-7 + (i % 5) * 3.4, 0.9, -4 + Math.floor(i / 5) * 3.6], r: [0, rand(-0.4, 0.4), 0] }); }).build(); boxes.position.set(SOON_AT[0], 0, SOON_AT[1]); scene.add(boxes);
}
function openRoom(v: RoomV) {
  const d = ROOMS[v.i], r = rooms[v.i], g = v.root; v.built = true; v.holo.visible = false; g.add(M.props(v.i));
  const pl = (s: { x: number; z: number; cols: number; rows: number }, c: number) => { const m = M.plate(s.cols * 0.92 + 0.75, s.rows * 0.92 + 0.75, c); m.position.set(s.x - r.x, 0.06, s.z - r.z); g.add(m); }; pl(r.srcOut, C.mint); pl(r.in, C.sky); pl(r.out, C.lime); pl(r.podIn, C.sun);
  const base = M.podBase(TRIM[v.i]); base.position.set(SPOT.pod[0], 0.1, SPOT.pod[1]); g.add(base); v.pod = M.pod(TRIM[v.i]); v.pod.position.set(SPOT.pod[0], 0.1, SPOT.pod[1]); g.add(v.pod); v.label.s.position.set(SPOT.pod[0], 1.15, SPOT.pod[1] + 1.75); g.add(v.label.s); void d;
}
function tickRoomV(v: RoomV, dt: number) {
  const r = rooms[v.i]; if (!r.open) return; if (!v.built) openRoom(v);
  if (v.fenceT < 1) { v.fenceT = Math.min(1, v.fenceT + dt / 0.9); v.fence.position.y = -2.4 * v.fenceT * v.fenceT; if (v.fenceT >= 1) v.fence.visible = false; }
  while (v.beams.length < beamsOf(v.i)) { const g = new THREE.Group(), n = v.beams.length, co = new THREE.Mesh(coneGeo, coneMats[v.i]); co.renderOrder = 3; g.add(M.beamPad(ACC[v.i]), M.beamTop(TRIM[v.i]), co); g.position.set(SPOT.src[0] + beamX(n), 0.1, SPOT.src[1]); v.root.add(g); v.beams.push({ g, cone: co, t: 0 }); if (S.t > 0.5) burst({ x: r.x + g.position.x, y: 0.6, z: r.z + g.position.z }, 22, CONFETTI); }
  for (const [n, b] of v.beams.entries()) { b.t += dt; b.g.scale.setScalar(pop(Math.min(1, b.t / 0.7))); const w = 1 + 0.1 * Math.sin(S.t * (6 + S.fast * 3) + n); b.cone.scale.set(w, 1, w); }
  while (v.lanes.length < lanesOf(v.i)) { const l = v.lanes.length, m = M.machine(v.i); m.root.position.set(laneX(l), 0.1, SPOT.vat[1]); v.root.add(m.root); v.lanes.push({ m, t: 0, bump: 0 }); if (S.t > 0.5) burst({ x: r.x + laneX(l), y: 1, z: r.z + SPOT.vat[1] }, 26, CONFETTI, { up: 7 }); }
  for (const [l, L] of v.lanes.entries()) {
    L.t += dt; L.bump = Math.max(0, L.bump - dt * 3.5); const q = r.lanes[l], T = vatTime(v.i), k = q.busy ? Math.max(0, Math.min(1, q.t / T)) : 0, s = pop(Math.min(1, L.t / 0.7)), w = q.busy ? Math.sin(S.t * 22 + l) * 0.018 : 0; L.m.root.scale.set(s * (1 + w + L.bump * 0.12), s * (1 - w - L.bump * 0.16 + (q.busy ? 0.02 : 0)), s * (1 + w + L.bump * 0.12));
    if (v.i === 0) L.m.move.scale.y = damp(L.m.move.scale.y, q.busy ? 1.5 : 0.7, 6, dt); else if (v.i === 1) L.m.move.position.y = 2.1 - (q.busy ? Math.abs(Math.sin(k * PI * 3)) * 1.05 : 0); else L.m.move.rotation.x += dt * (q.busy ? 5 : 0.4);
    if (q.busy && q.t > 0) { const d = ROOMS[v.i], done = k > 0.62, y = 0.1 + L.m.spot + Math.sin(S.t * 6 + l) * 0.08; if (v.i !== 2) pools[done ? d.out : d.src].put(r.x + laneX(l), y, r.z + SPOT.vat[1], S.t * 5, (done ? 0.6 + (k - 0.62) * 1.2 : 1 - k * 0.6) * (v.i ? 1 : 0.95)); if (v.i === 2 && Math.random() < dt * 7) burst({ x: r.x + laneX(l) + (Math.random() < 0.5 ? -0.52 : 0.52), y: 3.7, z: r.z + SPOT.vat[1] - 0.35 }, 1, [0xffffff, 0xe8e4f4], { v: 0.3, up: 1.6, s: 0.45, life: 1.2, g: -0.6, grow: 0.7 }); }
  }
  [lv(`tubeA${v.i}`), lv(`tubeB${v.i}`)].forEach((on, n) => {
    if (!on) return; let t = v.tubes[n]; if (!t) { const a = n ? r.out : r.srcOut, b = n ? r.podIn : r.in, x0 = a.x - r.x, z0 = a.z - r.z, x1 = b.x - r.x, z1 = b.z - r.z, h = 2.5; const curve = new THREE.CatmullRomCurve3([[x0, 0.9, z0 - 0.2], [x0, h - 0.4, z0 - 0.3], [x0 + (x1 - x0) * 0.2, h + 0.1, z0 - 0.3], [x0 + (x1 - x0) * 0.8, h + 0.1, z1 - 0.3], [x1, h - 0.4, z1 - 0.3], [x1, 0.9, z1 - 0.2]].map(p => new THREE.Vector3(...(p as [number, number, number]))), false, 'catmullrom', 0.35);
      const g = new THREE.Group(), glass = new THREE.Mesh(new THREE.TubeGeometry(curve, 44, 0.52, 14), new THREE.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.36, roughness: 0.05, depthWrite: false })); glass.renderOrder = 2; g.add(glass, kit(k => { for (const u of [0, 0.25, 0.5, 0.75, 1]) { const p = curve.getPointAt(u), tn = curve.getTangentAt(u), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tn)); k.add(tor(0.56, 0.1, 8, 22), n ? C.sun : TRIM[v.i], { p: p.toArray(), r: [e.x, e.y, e.z] }); } }).build()); v.root.add(g); t = v.tubes[n] = { g, curve, t: 0 }; if (S.t > 0.5) for (const u of [0, 0.5, 1]) { const p = curve.getPointAt(u); burst({ x: p.x + r.x, y: p.y, z: p.z + r.z }, 14, CONFETTI); } }
    t.t += dt; t.g.scale.setScalar(pop(Math.min(1, t.t / 0.7))); const it = ROOMS[v.i][n ? 'out' : 'src']; for (const k of (n ? r.tubeB : r.tubeA).items) { const p = t.curve.getPointAt(Math.min(1, k)); pools[it].put(r.x + p.x, p.y - 0.28, r.z + p.z, S.t * 2, 0.78); }
  });
  const p = r.pod; if (p.away > 0) { const t = 1.7 - p.away; v.podY = t < 1.15 ? 26 * t * t : p.away < 0.5 ? 16 * p.away * p.away * 4 : 40; if (t < 0.9 && Math.random() < dt * 60) burst({ x: r.x + SPOT.pod[0], y: Math.max(0.5, v.podY), z: r.z + SPOT.pod[1] }, 2, [0xffffff, C.sun, C.orange], { v: 2.6, up: 0.5, s: 0.7, life: 0.7, g: 0, grow: 0.8 }); } else v.podY = 0;
  const f = p.n / podSize(v.i), wob = p.away > 0 ? 0 : Math.sin(S.t * 30) * 0.012 * f; v.pod.position.y = 0.1 + v.podY; v.pod.rotation.z = wob; const sq = 1 + (p.inc ? 0.03 : 0); v.pod.scale.set(sq * (1 + lv(`pod${v.i}a`) * 0.18), (2 - sq) * (1 + lv(`pod${v.i}a`) * 0.12), sq * (1 + lv(`pod${v.i}a`) * 0.18)); v.pod.visible = v.podY < 30; v.label.s.visible = p.away <= 0; drawLabel(v.label, `${p.n}/${podSize(v.i)}`, f);
  for (const s of [r.srcOut, r.in, r.out, r.podIn]) for (let i = 0; i < s.n; i++) { const q = s.slot(i); pools[s.type].put(q.x, q.y, q.z, (i * 2.4) % 0.5 - 0.25 + (s.type === 'clone' ? 0 : s.type === 'cow' ? 0.3 : 0)); }
}

// ---- people
const zib = M.alien(C.coral, C.white); { const an = kit(k => { for (const s of [-1, 1]) { k.add(cap(0.035, 0.34, 8), C.skin, { p: [s * 0.24, 0.66, 0], r: [0, 0, s * -0.35] }); k.add(sph(0.12, 12, 10), C.sun, { p: [s * 0.33, 0.9, 0] }); } }).build(); zib.head.add(an); } zib.root.scale.setScalar(1.12); scene.add(zib.root); const crew: M.Rig[] = []; let tray: THREE.Group = null, trayN = 0;
function animate(r: M.Rig, c: Carrier, t: number, dt: number, full: boolean) {
  r.root.position.set(c.p.x, 0.12, c.p.z); r.root.rotation.y = c.dir; const w = c.moving ? 1 : 0, ph = t * 13; for (const s of [0, 1]) { const a = Math.sin(ph + s * PI) * 0.85 * w; r.legs[s].rotation.x = damp(r.legs[s].rotation.x, a, 20, dt); const up = full ? -2.75 : -a * 0.9 + (w ? 0 : Math.sin(t * 2) * 0.06); r.arms[s].rotation.x = damp(r.arms[s].rotation.x, up, 14, dt); r.arms[s].rotation.z = (s ? 1 : -1) * (full ? 0.12 : 0.35); }
  const b = Math.abs(Math.sin(ph)) * 0.11 * w + (w ? 0 : Math.sin(t * 2.2) * 0.02); r.body.position.y = b; r.head.position.y = 1.52 + b * 1.2; r.head.rotation.z = Math.sin(ph) * 0.05 * w; r.root.rotation.x = 0; r.body.rotation.x = 0.12 * w;
}
function carried(c: Carrier, tl: number) { let lag = c.who === 'player' ? 1 : 0.6; c.items.forEach((t, i) => { const p = c.slot(i, tl), h = tl ? Math.floor(i / 4) : i, sway = Math.sin(S.t * 7 + i * 0.4) * 0.014 * h * (c.moving ? 2.2 : 1) * lag; const back = c.moving && !tl ? 0.05 * h : 0; pools[t].put(p.x - Math.sin(c.dir) * back + sway, p.y, p.z - Math.cos(c.dir) * back, c.dir + (t === 'clone' ? 0 : PI / 2) + (tl ? ((i * 1.7) % 0.4) - 0.2 : 0)); }); void STACK_H; }
const dr = M.drone(); dr.visible = false; scene.add(dr);
const arrow = M.arrow3d(); scene.add(arrow); const pointer = kit(k => { const s = new THREE.Shape(); s.moveTo(0, 0.78); s.lineTo(0.42, -0.35); s.lineTo(0, -0.12); s.lineTo(-0.42, -0.35); s.closePath(); k.add(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }).rotateX(PI / 2), C.hot, { m: 'glow' }); }).build(false); scene.add(pointer);
const runV = new Map<any, THREE.Group>();

// ---- camera
const look = new THREE.Vector3(), eye = new THREE.Vector3(), camP = new THREE.Vector3(0, 30, 30), camL = new THREE.Vector3(); let shakeT = 0, camReady = false;
type Shot = { t: number; i?: number; cut?: boolean; age?: number; to: () => [THREE.Vector3, THREE.Vector3] }; let shots: Shot[] = [];
export const shake = (s: number) => { shakeT = Math.max(shakeT, s); };
export function look_at(x: number, z: number, t: number, zoom = 0.85) { shots.push({ t, to: () => { const d = dist() * (camera.aspect < 0.8 ? Math.max(0.78, zoom) : zoom); return [new THREE.Vector3(x, 14.6 * d, z + 15 * d), new THREE.Vector3(x, 0, z)]; } }); sim.setShow(sim.show + t); }
let flagNow = -1; const wipeEl = document.getElementById('wipe');
/** A circle closes, the picture changes, the circle opens: no flying through walls. */
function wipe() { wipeEl.classList.remove('on'); void wipeEl.offsetWidth; wipeEl.classList.add('on'); }
export function showEarth(i: number, t: number) { earthTo = faceCity(i); earth.rotation.set(earthTo.x + 0.25, earthTo.y - 0.9, 0); shots.push({ t, i, cut: true, to: () => { const w = camera.aspect < 1 ? 1.5 : 1; return [new THREE.Vector3(EARTH.x - 12 * w, EARTH.y + 30 * w, EARTH.z + 62 * w), EARTH.clone().add(new THREE.Vector3(0, 13, 0))]; } }); sim.setShow(sim.show + t); }
const dist = () => camera.aspect < 0.8 ? 1.78 : camera.aspect < 1.2 ? 1.36 : 1.22;
export const skipShots = () => { shots = []; camReady = false; sim.setShow(0); };
function tickCam(dt: number) {
  const d = dist(), s = shots[0]; let k = 6;
  if (s) {
    const [e, l] = s.to(), a = s.age ?? 0; s.age = a + dt; eye.copy(e); look.copy(l); k = 4.2;
    if (s.cut) { if (!a) wipe(); if (a < 0.24) { eye.copy(camP); look.copy(camL); } else if (a - dt < 0.24) { camP.copy(eye); camL.copy(look); } if (a < 0.95 && s.age >= 0.95) { const f = flags[s.i]; flagNow = s.i; f.visible = true; f.userData.t = 0; f.getWorldPosition(ps); burst({ x: ps.x, y: ps.y + 2, z: ps.z }, 60, CONFETTI, { v: 16, up: 24, s: 1.5, life: 1.6, g: 22 }); } if (s.t < 0.24 && s.t + dt >= 0.24) wipe(); }
    if ((s.t -= dt) <= 0) { shots.shift(); if (s.cut && !shots.length) camReady = false; }
  }
  if (!shots.length) { const ahead = camera.aspect < 1 ? 0.6 : 1.6; look.set(player.p.x + Math.sin(player.dir) * (player.moving ? ahead : 0), 0, player.p.z + Math.cos(player.dir) * (player.moving ? ahead * 0.6 : 0) - (camera.aspect < 1 ? 0.2 : 1)); eye.set(look.x, 14.6 * d, look.z + 15 * d); }
  if (!camReady && !shots.length) { camP.copy(eye); camL.copy(look); camReady = true; } const m = 1 - Math.exp(-k * dt); camP.lerp(eye, m); camL.lerp(look, m); shakeT = Math.max(0, shakeT - dt * 1.6);
  camera.position.copy(camP); camera.position.x += Math.sin(S.t * 60) * shakeT * 0.22; camera.position.y += Math.cos(S.t * 53) * shakeT * 0.22; camera.lookAt(camL); sun.target.position.set(camL.x, 0, camL.z); sun.position.set(camL.x - 14, 32, camL.z + 13);
}
export const project = (x: number, y: number, z: number) => { ps.set(x, y, z).project(camera); return [(ps.x * 0.5 + 0.5) * innerWidth, (-ps.y * 0.5 + 0.5) * innerHeight] as [number, number]; };

// ---- one frame
export function draw(dt: number) {
  const t = S.t; for (const v of roomV) tickRoomV(v, dt); const tl = trayLv(); animate(zib, player, t, dt, !tl && player.load > 0); carried(player, tl);
  if (tl !== trayN) { if (tray) scene.remove(tray); trayN = tl; tray = tl ? M.trayModel(tl) : null; if (tray) { scene.add(tray); if (t > 0.5) burst(player.tray, 20, CONFETTI); } } if (tray) { tray.position.set(player.tray.x, 0.05 + Math.sin(t * 3) * 0.04, player.tray.z); tray.rotation.y = player.dir; }
  while (crew.length < helpers.length) { const r = M.alien([C.teal, C.violet, C.pink][crew.length % 3], C.white, true); r.root.scale.setScalar(0.88); scene.add(r.root); crew.push(r); burst(helpers[crew.length - 1].p, 20, CONFETTI); }
  helpers.forEach((h, i) => { animate(crew[i], h, t + i, dt, h.load > 0); carried(h, 0); if (!h.route) { crew[i].root.rotation.y = Math.sin(t * 2 + i) * 0.6; crew[i].root.position.y = 0.12 + Math.abs(Math.sin(t * 6 + i)) * 0.28; } });
  for (const f of flights) { const k = f.t / f.dur, e = f.type === 'coin' || f.arc > 0.3 ? k : k * k, to = f.to(), x = f.from.x + (to.x - f.from.x) * e, y = f.from.y + (to.y - f.from.y) * e + Math.sin(k * PI) * f.arc, z = f.from.z + (to.z - f.from.z) * e; if (f.type === 'coin') coinPool.put(x, y, z, t * 9, 1 - k * 0.4, PI / 2); else pools[f.type].put(x, y, z, f.spin * (1 - k) * 4 + (f.arc < 0.3 ? 0.3 : 0), f.arc < 0.3 ? Math.min(1, 0.4 + k * 1.3) : 1, f.arc < 0.3 ? (1 - k) * f.spin * 2 : 0); }
  for (const c of coins) coinPool.put(c.p.x, c.p.y + (c.t > 0.5 ? 0.12 + Math.sin(t * 4 + c.p.x * 3) * 0.05 : 0), c.p.z, t * 2.4 + c.p.x, c.val > sim.income() * 2 ? 1.25 : 1, c.t > 0.5 ? 1.25 : t * 12);
  for (const r of runners) { if (r.kind === 'rain') { pools.cow.put(r.p.x, r.p.y, r.p.z, r.dir, 1.15, 0, r.p.y > 0.5 ? r.t * 4 : 0); continue; } let g = runV.get(r); if (!g) { g = new THREE.Group(); g.add(r.kind === 'golden' ? M.goldCow() : M.crate()); if (r.kind === 'crate') g.add(M.chute()); scene.add(g); runV.set(r, g); }
    g.position.set(r.p.x, r.p.y + (r.kind === 'golden' ? 0.1 : 0), r.p.z); g.rotation.y = r.kind === 'golden' ? r.dir : Math.sin(t) * 0.2; if (r.kind === 'crate') { g.children[1].visible = r.p.y > r.y0 + 0.05; g.children[0].scale.setScalar(1 + (r.p.y > r.y0 ? 0 : Math.sin(t * 6) * 0.06)); } if (r.kind === 'golden' && Math.random() < dt * 14) burst(r.p, 1, [C.sun, 0xffffff], { v: 0.6, up: 2, s: 0.18, life: 0.6, g: 2 }); }
  for (const [r, g] of runV) if (!runners.includes(r)) { scene.remove(g); runV.delete(r); }
  dr.visible = !!lv('drone'); if (dr.visible) { const c = coins.find(q => q.t > 0.6), r = rooms[c ? 0 : 0], tx = c ? c.to.x : r.x + SPOT.cash[0], tz = c ? c.to.z : r.z + SPOT.cash[1]; dronePos.x = damp(dronePos.x, tx, 3.5, dt); dronePos.z = damp(dronePos.z, tz, 3.5, dt); dronePos.y = 3 + Math.sin(t * 3) * 0.2; dr.position.set(dronePos.x, dronePos.y, dronePos.z); dr.rotation.set(0.1, Math.sin(t) * 0.4, (tx - dronePos.x) * -0.05); }
  for (const p of Object.values(pools)) p.end(); coinPool.end();
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t > b.life) { bits.splice(i, 1); continue; } b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < 0.15 && b.y > -3 && b.g > 0) { b.y = 0.15; b.vy *= -0.4; b.vx *= 0.7; b.vz *= 0.7; } const k = b.t / b.life; puffs.mesh.setColorAt(puffs.n, b.c); puffs.put(b.x, b.y, b.z, b.t * 6, b.s * (b.grow ? (1 + k * b.grow) * (1 - k * k) : 1 - k * k), b.t * 5); } if (puffs.mesh.instanceColor) puffs.mesh.instanceColor.needsUpdate = true; puffs.end();
  tickPadViews(dt); const g = goal(), on = !!g.at && !sim.show; arrow.visible = on; pointer.visible = on;
  if (on) { const [x, z] = g.at, dx = x - player.p.x, dz = z - player.p.z, d = Math.hypot(dx, dz); arrow.position.set(x, 3.3 + Math.sin(t * 6) * 0.28, z); arrow.rotation.x = -0.55; pointer.visible = d > 3.4; const a = Math.atan2(dx, dz); pointer.position.set(player.p.x + Math.sin(a) * 1.75, 0.3, player.p.z + Math.cos(a) * 1.75); pointer.rotation.y = a; pointer.scale.setScalar(1 + Math.sin(t * 8) * 0.1); }
  earth.rotation.x = damp(earth.rotation.x, earthTo.x, 3, dt); earth.rotation.y = damp(earth.rotation.y, earthTo.y, 3, dt); for (const f of flags) if (f.visible) { f.userData.t = (f.userData.t ?? 9) + dt; f.scale.setScalar(pop(Math.min(1, f.userData.t / 0.7)) * (f === flags[flagNow] ? 2.1 : 1)); if (shots[0]?.cut) { const up = f.userData.up as THREE.Vector3, n = up.clone().applyQuaternion(earth.quaternion), z = camera.position.clone().sub(EARTH); z.addScaledVector(n, -z.dot(n)).normalize(); f.quaternion.setFromRotationMatrix(mx.makeBasis(n.clone().cross(z), n, z)).premultiply(qt.copy(earth.quaternion).invert()); } }
  tickCam(dt); sky.position.copy(camera.position); void fun; void GLASS; void cone; renderer.render(scene, camera);
}
export function restoreView() { for (let i = 0; i < S.city; i++) flags[i].visible = true; roomV.forEach(v => { if (rooms[v.i].open) { v.fence.visible = false; v.fenceT = 1; } }); earthTo = faceCity(Math.min(S.city, CITIES.length - 1)); earth.rotation.set(earthTo.x, earthTo.y, 0); camReady = false; }

// ---- size and quality: start sharp, step down if frames are slow
export let tier = 2; let slow = 0, seen = 0;
export function resize() { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, [0.75, 1, 1.75][tier])); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
export function setTier(t: number) { tier = t; sun.shadow.mapSize.setScalar(t === 2 ? 2048 : 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; if (t === 0) { sun.castShadow = false; } resize(); }
export function watchSpeed(ms: number) { if (ms > 400 || ++seen < 40) return; slow = slow * 0.97 + ms * 0.03; if (seen > 130 && slow > 27 && tier > 0) { setTier(tier - 1); seen = 0; slow = 0; } }
