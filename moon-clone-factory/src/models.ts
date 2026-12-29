import * as THREE from 'three';
import { C, cap, cone, cyl, Kit, kit, puck, rb, sph, tor } from './kit';
import type { Item } from './data';

const PI = Math.PI;
/** A small alien head: used by the player, the helpers and every clone. */
function head(k: Kit, y: number, s: number, z = 0, skin = C.skin) {
  const lo = s < 0.8;   // clones are small and many: fewer triangles
  k.add(sph(0.55 * s, lo ? 14 : 22, lo ? 10 : 18), skin, { p: [0, y, z], s: [1.12, 0.98, 0.98] }); k.add(sph(0.36 * s, lo ? 8 : 16, lo ? 6 : 12), skin, { p: [0, y - 0.24 * s, z + 0.1 * s], s: [1.05, 0.8, 1] });
  for (const x of [-1, 1]) {
    k.add(sph(0.21 * s, lo ? 8 : 16, lo ? 8 : 14), 0x15102e, { p: [x * 0.25 * s, y - 0.02 * s, z + 0.41 * s], r: [0, x * 0.35, x * 0.5], s: [0.82, 1.18, 0.62] });
    k.add(sph(0.06 * s, 5, 4), 0xffffff, { p: [x * 0.25 * s + 0.05 * s, y + 0.09 * s, z + 0.54 * s], m: 'glow' });
  }
  k.add(tor(0.1 * s, 0.022 * s, 4, lo ? 5 : 10, PI), 0x4c5670, { p: [0, y - 0.28 * s, z + 0.44 * s], r: [0.35, 0, PI] });
}
const ITEM: Record<Item, (k: Kit) => void> = {
  cow: k => {
    k.add(rb(0.84, 0.4, 0.5, 0.18), C.white, { p: [0, 0.33, 0] }); k.add(rb(0.32, 0.32, 0.36, 0.12), C.white, { p: [0.5, 0.44, 0] }); k.add(rb(0.16, 0.18, 0.3, 0.07), C.pink, { p: [0.67, 0.38, 0] });
    k.add(sph(0.16, 8, 6), C.ink, { p: [-0.14, 0.5, 0.12], s: [1.2, 0.5, 1] }); k.add(sph(0.14, 8, 6), C.ink, { p: [0.12, 0.34, -0.21], s: [1.1, 1, 0.5] }); k.add(sph(0.13, 8, 6), C.ink, { p: [-0.28, 0.3, 0.22], s: [1, 1, 0.45] });
    for (const z of [-1, 1]) { k.add(sph(0.04, 5, 4), C.ink, { p: [0.63, 0.52, z * 0.13] }); k.add(sph(0.08, 6, 5), C.pink, { p: [0.44, 0.58, z * 0.2], s: [0.7, 0.6, 1.2] }); for (const x of [-0.28, 0.28]) k.add(cyl(0.075, 0.085, 0.2, 7), C.ink, { p: [x, 0.1, z * 0.15] }); }
  },
  clone: k => { k.add(cap(0.17, 0.12, 10), C.mint, { p: [0, 0.24, 0] }); k.add(cyl(0.2, 0.2, 0.05, 14), C.teal, { p: [0, 0.22, 0] }); head(k, 0.58, 0.52); },
  car: k => {
    k.add(rb(0.95, 0.24, 0.52, 0.1), C.coral, { p: [0, 0.22, 0] }); k.add(rb(0.5, 0.22, 0.44, 0.09), C.white, { p: [-0.04, 0.4, 0] }); k.add(rb(0.53, 0.13, 0.36, 0.05), C.ink, { p: [-0.04, 0.4, 0] }); k.add(rb(0.38, 0.13, 0.47, 0.05), C.ink, { p: [-0.04, 0.4, 0] });
    for (const x of [-0.28, 0.28]) for (const z of [-0.25, 0.25]) k.add(cyl(0.12, 0.12, 0.09, 12), C.ink, { p: [x, 0.12, z], r: [PI / 2, 0, 0] }); for (const z of [-0.16, 0.16]) k.add(sph(0.05, 8, 6), C.sun, { p: [0.47, 0.24, z] });
  },
  ship: k => {
    k.add(puck(0.5, 0.16, 0.08, 22), C.violet, { p: [0, 0.18, 0] }); k.add(cone(0.36, 0.14, 18), C.steel, { p: [0, 0.07, 0], r: [PI, 0, 0] }); k.add(sph(0.25, 14, 10), C.sky, { p: [0, 0.25, 0], s: [1, 0.9, 1] });
    for (let i = 0; i < 6; i++) k.add(sph(0.05, 6, 6), C.sun, { p: [Math.cos(i * PI / 3) * 0.45, 0.2, Math.sin(i * PI / 3) * 0.45] });
  },
  tower: k => {
    k.add(rb(0.62, 0.14, 0.62, 0.05), C.rock2, { p: [0, 0.08, 0] }); k.add(rb(0.4, 0.55, 0.4, 0.05), C.cream, { p: [0, 0.4, 0] }); k.add(rb(0.48, 0.24, 0.48, 0.05), C.orange, { p: [0, 0.72, 0] }); k.add(cone(0.34, 0.3, 4), C.teal, { p: [0, 0.98, 0], r: [0, PI / 4, 0] });
    for (const a of [0, 1, 2, 3]) k.add(cyl(0.09, 0.09, 0.03, 12), C.white, { p: [Math.sin(a * PI / 2) * 0.25, 0.72, Math.cos(a * PI / 2) * 0.25], r: [PI / 2, 0, a * PI / 2] }), k.add(rb(0.08, 0.28, 0.03, 0.02), C.ink, { p: [Math.sin(a * PI / 2) * 0.2, 0.38, Math.cos(a * PI / 2) * 0.2], r: [0, a * PI / 2, 0] });
  },
  mega: k => {
    k.add(sph(0.33, 16, 12), C.violet, { p: [0, 0.72, 0], s: [1, 0.72, 1] }); k.add(tor(0.31, 0.06, 8, 22), C.sun, { p: [0, 0.68, 0], r: [PI / 2, 0, 0] }); k.add(sph(0.14, 12, 10), C.red, { p: [0, 0.76, 0.24] });
    for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; k.add(cap(0.055, 0.42, 8), C.steel, { p: [Math.sin(a) * 0.3, 0.34, Math.cos(a) * 0.3], r: [-Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4] }); k.add(puck(0.11, 0.08, 0.03, 12), C.ink, { p: [Math.sin(a) * 0.4, 0.05, Math.cos(a) * 0.4] }); }
  },
};
export const itemGeo = (t: Item) => mergeGlow(kit(ITEM[t]));
/** Items are drawn as one instanced mesh each, so the shiny eye dots join the solid part. */
function mergeGlow(k: Kit) { k.parts.solid.push(...k.parts.glow); k.parts.glow = []; return k.geo(); }
export const coinGeo = () => kit(k => { k.add(puck(0.3, 0.12, 0.05, 20), C.gold); k.add(puck(0.2, 0.15, 0.03, 16), 0xffe27a); }).geo();

// ---- people
export interface Rig { root: THREE.Group; body: THREE.Group; head: THREE.Group; legs: THREE.Group[]; arms: THREE.Group[] }
export function alien(suit: number, trim: number, hat = false): Rig {
  const root = new THREE.Group(), body = kit(k => { k.add(cap(0.34, 0.26, 18), suit, { p: [0, 0.82, 0] }); k.add(tor(0.33, 0.055, 8, 24), trim, { p: [0, 0.72, 0], r: [PI / 2, 0, 0] }); k.add(rb(0.44, 0.44, 0.22, 0.1, 3), trim, { p: [0, 0.92, -0.33] }); k.add(sph(0.075, 10, 8), C.sun, { p: [0, 0.94, 0.33] }); }).build();
  const hd = kit(k => { head(k, 0, 1); if (hat) { k.add(new THREE.SphereGeometry(0.4, 18, 9, 0, PI * 2, 0, PI / 2), C.orange, { p: [0, 0.36, -0.08], r: [-0.18, 0, 0], s: [1, 0.85, 1] }); k.add(puck(0.47, 0.07, 0.03, 22), C.orange, { p: [0, 0.37, -0.05], r: [-0.18, 0, 0] }); k.add(rb(0.12, 0.08, 0.6, 0.03), C.white, { p: [0, 0.69, -0.13], r: [-0.18, 0, 0] }); } }).build(); hd.position.y = 1.52;
  const limb = (g: THREE.BufferGeometry, c: number, foot: boolean) => kit(k => { k.add(g, c, { p: [0, -0.17, 0] }); if (foot) k.add(sph(0.16, 12, 10), trim, { p: [0, -0.36, 0.06], s: [0.95, 0.7, 1.3] }); else k.add(sph(0.11, 10, 8), C.skin, { p: [0, -0.36, 0] }); }).build();
  const legs = [-1, 1].map(s => { const g = limb(cap(0.13, 0.16, 10), suit, true); g.position.set(s * 0.17, 0.5, 0); return g; }), arms = [-1, 1].map(s => { const g = limb(cap(0.09, 0.2, 10), suit, false); g.position.set(s * 0.4, 1.04, 0); g.rotation.z = s * 0.35; return g; });
  root.add(body, hd, ...legs, ...arms); return { root, body, head: hd, legs, arms };
}

// ---- stations
export const beamPad = (c: number) => kit(k => { k.add(puck(1.15, 0.24, 0.1), C.white, { p: [0, 0.12, 0] }); k.add(tor(0.86, 0.07, 8, 36), c, { p: [0, 0.26, 0], r: [PI / 2, 0, 0], m: 'glow' }); }).build();
export const beamTop = (c: number) => kit(k => { k.add(tor(0.72, 0.2, 12, 32), C.white, { p: [0, 6.2, 0], r: [PI / 2, 0, 0] }); k.add(tor(0.72, 0.09, 8, 32), c, { p: [0, 6.03, 0], r: [PI / 2, 0, 0], m: 'glow' });
  k.add(cap(0.16, 4.6, 12), C.steel, { p: [0, 3.1, -1.75] }); k.add(cap(0.14, 0.9, 10), C.steel, { p: [0, 5.75, -1.28], r: [1.15, 0, 0] }); k.add(puck(0.5, 0.34, 0.1, 20), C.dark, { p: [0, 0.17, -1.75] }); }).build();
export interface Machine { root: THREE.Group; move: THREE.Object3D; spot: number }
/** One production lane. Lab: a glass vat. Shipyard: a stamping press. Mega Works: a furnace with chimneys. */
export function machine(style: number): Machine {
  const root = new THREE.Group(); let move: THREE.Object3D;
  if (style === 0) {
    root.add(kit(k => { k.add(puck(1.02, 0.6, 0.14), C.white, { p: [0, 0.3, 0] }); k.add(tor(0.95, 0.08, 8, 32), C.lime, { p: [0, 0.34, 0], r: [PI / 2, 0, 0] }); k.add(rb(0.62, 0.26, 0.2, 0.08), C.ink, { p: [0, 0.3, 0.95] }); k.add(rb(0.5, 0.14, 0.05, 0.03), C.lime, { p: [0, 0.31, 1.05], m: 'glow' });
      k.add(cyl(0.78, 0.78, 1.75, 28), C.mint, { p: [0, 1.45, 0], m: 'glass' }); k.add(puck(0.92, 0.36, 0.14), C.white, { p: [0, 2.45, 0] }); k.add(sph(0.52, 18, 12), C.lime, { p: [0, 2.6, 0], s: [1, 0.62, 1] }); k.add(cap(0.1, 0.4, 8), C.steel, { p: [0, 3, 0] }); k.add(sph(0.17, 12, 10), C.coral, { p: [0, 3.35, 0] });
      for (const s of [-1, 1]) k.add(cap(0.11, 1.9, 10), C.steel, { p: [s * 0.72, 1.4, -0.62] }); }).build());
    move = new THREE.Mesh(cyl(0.7, 0.7, 1, 24).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: C.lime, transparent: true, opacity: 0.5, roughness: 0.2, emissive: 0x7fd020, emissiveIntensity: 0.35, depthWrite: false })); move.position.y = 0.6; move.scale.y = 1.2; move.renderOrder = 1; root.add(move);
    return { root, move, spot: 1.05 };
  }
  if (style === 1) {
    root.add(kit(k => { k.add(rb(2.05, 0.6, 1.9, 0.16, 3), C.white, { p: [0, 0.3, 0] }); k.add(rb(1.5, 0.12, 1.3, 0.05), C.steel, { p: [0, 0.64, 0] }); for (const s of [-1, 1]) { k.add(rb(0.34, 2.9, 0.5, 0.12, 3), C.orange, { p: [s * 0.9, 1.7, -0.3] }); k.add(rb(0.36, 0.2, 0.52, 0.06), C.white, { p: [s * 0.9, 2.1, -0.3] }); }
      k.add(rb(2.3, 0.62, 0.9, 0.2, 3), C.orange, { p: [0, 3.15, -0.3] }); k.add(rb(0.7, 0.2, 0.06, 0.03), C.sky, { p: [0, 3.18, 0.17], m: 'glow' }); k.add(rb(0.62, 0.2, 0.1, 0.05), C.ink, { p: [0, 0.3, 0.95] }); }).build());
    move = kit(k => { k.add(rb(1.35, 0.3, 1.1, 0.1), C.dark, { p: [0, 0, 0] }); k.add(cap(0.16, 0.8, 10), C.steel, { p: [0, 0.65, -0.1] }); k.add(rb(1.2, 0.08, 0.95, 0.03), C.sun, { p: [0, -0.18, 0], m: 'glow' }); }).build(); move.position.set(0, 2.1, 0); root.add(move);
    return { root, move, spot: 0.75 };
  }
  root.add(kit(k => { k.add(rb(2.05, 0.5, 2, 0.16, 3), C.white, { p: [0, 0.25, 0] }); k.add(sph(1.02, 24, 18), C.coral, { p: [0, 1.35, -0.15], s: [1, 1.1, 0.95] }); k.add(tor(0.56, 0.15, 10, 28), C.white, { p: [0, 1.25, 0.78] }); k.add(cyl(0.52, 0.52, 0.1, 24), C.sun, { p: [0, 1.25, 0.78], r: [PI / 2, 0, 0], m: 'glow' });
    for (const s of [-1, 1]) { k.add(cyl(0.24, 0.3, 1.5, 16), C.steel, { p: [s * 0.52, 2.75, -0.35] }); k.add(tor(0.25, 0.08, 8, 20), C.sun, { p: [s * 0.52, 3.45, -0.35], r: [PI / 2, 0, 0] }); } }).build());
  move = kit(k => { k.add(tor(0.5, 0.13, 8, 24), C.gold); for (let i = 0; i < 8; i++) k.add(rb(0.2, 0.22, 0.24, 0.05), C.gold, { p: [Math.cos(i * PI / 4) * 0.64, Math.sin(i * PI / 4) * 0.64, 0], r: [0, 0, i * PI / 4] }); }).build(); move.position.set(1.02, 1.2, 0); move.rotation.y = PI / 2; root.add(move);
  return { root, move, spot: 1.2 };
}
export const plate = (w: number, d: number, c: number) => kit(k => { k.add(rb(w, 0.3, d, 0.14, 3), C.white, { p: [0, 0.1, 0] }); k.add(rb(w - 0.35, 0.08, d - 0.35, 0.04, 2), c, { p: [0, 0.25, 0] }); }).build();
export const podBase = (c: number) => kit(k => { k.add(puck(1.85, 0.3, 0.12, 40), C.white, { p: [0, 0.15, 0] }); k.add(tor(1.5, 0.07, 8, 40), c, { p: [0, 0.32, 0], r: [PI / 2, 0, 0], m: 'glow' }); k.add(puck(1.05, 0.1, 0.04, 30), C.dark, { p: [0, 0.32, 0] }); k.add(rb(0.4, 3.6, 0.4, 0.12, 3), C.steel, { p: [-1.75, 1.8, -0.8] }); k.add(rb(1.1, 0.24, 0.24, 0.08), C.sun, { p: [-1.25, 2.9, -0.6], r: [0, -0.35, 0] }); }).build();
export const pod = (c: number) => kit(k => {
  k.add(cap(0.95, 1.25, 26), C.white, { p: [0, 2.1, 0] }); k.add(new THREE.SphereGeometry(0.97, 26, 14, 0, PI * 2, 0, PI / 2.6), c, { p: [0, 2.74, 0] }); k.add(tor(0.96, 0.1, 10, 32), c, { p: [0, 1.5, 0], r: [PI / 2, 0, 0] });
  k.add(tor(0.42, 0.1, 10, 26), c, { p: [0, 2.3, 0.88] }); k.add(sph(0.4, 18, 12), C.sky, { p: [0, 2.3, 0.82], s: [1, 1, 0.45] }); k.add(sph(0.09, 8, 8), 0xffffff, { p: [-0.13, 2.43, 1.02], m: 'glow' });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.add(rb(0.2, 1, 0.62, 0.09, 3), c, { p: [Math.sin(a) * 1.02, 0.95, Math.cos(a) * 1.02], r: [0.18 * Math.cos(a), a, -0.18 * Math.sin(a)] }); } k.add(cyl(0.45, 0.62, 0.4, 20), C.dark, { p: [0, 0.75, 0] });
}).build();
export const trayModel = (n: number) => kit(k => { const w = [0, 1.15, 2, 3.6][n] || 1.15, d = [0, 1.15, 2, 2][n] || 1.15; k.add(rb(w, 0.16, d, 0.08, 3), C.sun, { p: [0, 0.78, 0] }); k.add(rb(w - 0.25, 0.06, d - 0.25, 0.03), C.white, { p: [0, 0.88, 0] }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.add(puck(0.17, 0.12, 0.05, 14), C.sky, { p: [x * (w / 2 - 0.22), 0.62, z * (d / 2 - 0.22)], m: 'glow' }); }).build();
export const drone = () => kit(k => { k.add(sph(0.42, 18, 14), C.white, { s: [1.1, 0.85, 1.1] }); k.add(tor(0.45, 0.09, 8, 26), C.gold, { r: [PI / 2, 0, 0] }); k.add(sph(0.17, 12, 10), C.ink, { p: [0, 0.03, 0.36] }); k.add(sph(0.05, 8, 6), 0xffffff, { p: [0.05, 0.09, 0.5], m: 'glow' }); k.add(cone(0.26, 0.24, 18), C.steel, { p: [0, -0.42, 0] }); for (const s of [-1, 1]) k.add(puck(0.34, 0.05, 0.02, 18), C.sky, { p: [s * 0.62, 0.3, 0] }), k.add(cap(0.045, 0.3, 6), C.steel, { p: [s * 0.45, 0.18, 0], r: [0, 0, s * -1] }); }).build();
export const crate = () => kit(k => { k.add(rb(1.15, 1, 1.15, 0.14, 3), C.pink, { p: [0, 0, 0] }); k.add(rb(0.26, 1.04, 1.19, 0.05), C.white); k.add(rb(1.19, 1.04, 0.26, 0.05), C.white); for (const s of [-1, 1]) k.add(tor(0.2, 0.08, 8, 16), C.sun, { p: [s * 0.2, 0.64, 0], r: [0, 0, 0] }); }).build();
export const chute = () => kit(k => { k.add(new THREE.SphereGeometry(1.3, 20, 10, 0, PI * 2, 0, PI / 2), C.sun, { p: [0, 1.6, 0], s: [1, 0.75, 1] }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.add(cap(0.03, 1.5, 6), C.white, { p: [x * 0.55, 1, z * 0.55], r: [z * 0.42, 0, -x * 0.42] }); }).build();
export const goldCow = () => { const g = kit(ITEM.cow).geo(), a = g.attributes.color as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) { const l = a.getX(i) * 0.5 + a.getY(i) * 0.5; a.setXYZ(i, 0.35 + 0.65 * l, 0.16 + 0.42 * l, 0.02); } const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.35, emissive: 0xff9a00, emissiveIntensity: 0.25 })); m.castShadow = true; m.scale.setScalar(1.75); const r = new THREE.Group(); m.rotation.y = -PI / 2; r.add(m); return r; };
export const arrow3d = () => kit(k => { for (const [g, c, z] of [[0.17, 0xffffff, 0], [0, C.hot, 0.09]]) { const s = new THREE.Shape(), w = 0.62 + g * 1.3, b = 0.26 + g; s.moveTo(0, -0.62 - g * 1.5); s.lineTo(w, 0.12 + g); s.lineTo(b, 0.12 + g); s.lineTo(b, 0.8 + g); s.lineTo(-b, 0.8 + g); s.lineTo(-b, 0.12 + g); s.lineTo(-w, 0.12 + g); s.closePath(); k.add(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }), c, { p: [0, 0, z], m: 'glow' }); } }).build(false);

// ---- decoration, one list per room
export function props(r: number): THREE.Group {
  const PLANT = (k: Kit, x: number, z: number, c: number, s = 1) => { k.add(cyl(0.34 * s, 0.26 * s, 0.5 * s, 18), C.white, { p: [x, 0.25 * s, z] }); for (let i = 0; i < 5; i++) { const a = i * 1.26; k.add(sph(0.26 * s, 10, 8), c, { p: [x + Math.cos(a) * 0.2 * s, (0.72 + (i % 2) * 0.22) * s, z + Math.sin(a) * 0.2 * s] }); } k.add(sph(0.3 * s, 10, 8), c, { p: [x, 1.12 * s, z] }); };
  return kit(k => {
    const wall = [0x7fd8c4, 0xffb566, 0xff9fb4][r] ?? 0xb9c1dd, trim = [C.teal, C.orange, C.coral][r] ?? C.steel;
    k.add(rb(24, 1.9, 0.7, 0.3, 3), wall, { p: [0, 0.75, -9] }); k.add(rb(24.2, 0.34, 0.95, 0.16, 3), C.white, { p: [0, 1.75, -9] }); for (let x = -9; x <= 9; x += 4.5) { k.add(puck(0.52, 0.12, 0.04, 24), C.white, { p: [x + 2.2, 0.85, -8.63], r: [PI / 2, 0, 0] }); k.add(puck(0.4, 0.14, 0.03, 24), r === 1 ? C.sun : C.sky, { p: [x + 2.2, 0.85, -8.61], r: [PI / 2, 0, 0] }); }
    for (const s of [-1, 1]) { k.add(puck(0.62, 1.5, 0.2, 22), C.white, { p: [s * 11.8, 0.6, 8.8] }); k.add(sph(0.42, 16, 12), trim, { p: [s * 11.8, 1.55, 8.8] }); k.add(puck(0.7, 2.5, 0.25, 22), C.white, { p: [s * 11.9, 1, -8.9] }); k.add(sph(0.5, 16, 12), trim, { p: [s * 11.9, 2.55, -8.9] }); }
    if (r === 0) { PLANT(k, 5.2, -7.6, C.grass, 1.1); PLANT(k, -4.4, -7.7, C.grass); PLANT(k, 11.1, 6.6, C.lime, 1.2); for (let i = 0; i < 5; i++) { k.add(cyl(0.24, 0.24, 0.62, 14), [C.pink, C.sky, C.sun, C.lime, C.violet][i], { p: [-11.3, 1.12, 2.4 + i * 0.66] }); k.add(cyl(0.26, 0.26, 0.1, 14), C.white, { p: [-11.3, 1.46, 2.4 + i * 0.66] }); } k.add(rb(0.9, 0.8, 3.6, 0.12), C.white, { p: [-11.3, 0.4, 3.7] }); }
    if (r === 1) { for (const [x, z, n] of [[11, 6.6, 3], [4.9, -7.6, 2], [-11.2, 2.8, 3]]) for (let i = 0; i < n; i++) k.add(tor(0.46, 0.22, 10, 22), C.ink, { p: [x, 0.24 + i * 0.4, z], r: [PI / 2, 0, 0] }); k.add(rb(1.2, 1.1, 1.2, 0.12), C.sun, { p: [-4.6, 0.55, -7.5] }); k.add(rb(0.8, 0.7, 0.8, 0.1), C.sky, { p: [-4.6, 1.45, -7.5], r: [0, 0.5, 0] }); }
    if (r === 2) { for (const x of [-4.7, 5]) { k.add(cyl(0.5, 0.5, 1.5, 20), C.teal, { p: [x, 0.75, -7.6] }); k.add(tor(0.5, 0.08, 8, 24), C.white, { p: [x, 0.5, -7.6], r: [PI / 2, 0, 0] }); k.add(tor(0.5, 0.08, 8, 24), C.white, { p: [x, 1.1, -7.6], r: [PI / 2, 0, 0] }); } PLANT(k, 11, 6.6, C.orange, 1.2); PLANT(k, -11.1, 3, C.orange); }
  }).build();
}
