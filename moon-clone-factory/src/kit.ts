// Builds soft toy-like models from rounded shapes: many parts, merged into at most three meshes.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const C = {
  white: 0xfffaf2, cream: 0xffeccc, ink: 0x2a2350, coral: 0xff6a55, red: 0xf0443e, orange: 0xff9a3c, sun: 0xffd23f, lime: 0x9be03f, grass: 0x3fc36b, mint: 0x8ff0c8,
  teal: 0x21c4c0, sky: 0x57c3ff, blue: 0x3d7bff, violet: 0x8c62ff, pink: 0xff8fc0, skin: 0xb8c6d9, steel: 0x9aa6c2, dark: 0x4a4a78, rock: 0xe9dfd6, rock2: 0xd2c3bd, gold: 0xffc52e, brown: 0xa8683f, hot: 0xff3d7f,
};
export const SOLID = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0 });
export const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
export const GLASS = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.3, depthWrite: false });
export const HOLO = new THREE.MeshBasicMaterial({ color: 0x8fe9ff, transparent: true, opacity: 0.28, depthWrite: false });

type M = 'solid' | 'glow' | 'glass';
interface O { p?: number[]; r?: number[]; s?: number | number[]; m?: M }
export const rb = (w: number, h: number, d: number, r = 0.12, seg = 2) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (a: number, b: number, h: number, n = 24) => new THREE.CylinderGeometry(a, b, h, n);
export const sph = (r: number, a = 18, b = 14) => new THREE.SphereGeometry(r, a, b);
export const cap = (r: number, l: number, n = 14) => new THREE.CapsuleGeometry(r, l, 5, n);
export const cone = (r: number, h: number, n = 20) => new THREE.ConeGeometry(r, h, n);
export const tor = (R: number, r: number, a = 10, b = 32, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, a, b, arc);
/** A cylinder with rounded edges: the basic "toy" platform. */
export function puck(r: number, h: number, e = 0.12, n = 32) {
  const pts = [new THREE.Vector2(0, -h / 2)]; for (let i = 0; i <= 4; i++) { const a = -Math.PI / 2 + i / 4 * Math.PI / 2; pts.push(new THREE.Vector2(r - e + Math.cos(a) * e, -h / 2 + e + Math.sin(a) * e)); }
  for (let i = 0; i <= 4; i++) { const a = i / 4 * Math.PI / 2; pts.push(new THREE.Vector2(r - e + Math.cos(a) * e, h / 2 - e + Math.sin(a) * e)); } pts.push(new THREE.Vector2(0, h / 2));
  return new THREE.LatheGeometry(pts, n);
}
const col = new THREE.Color(), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
export class Kit {
  parts: Record<M, THREE.BufferGeometry[]> = { solid: [], glow: [], glass: [] };
  add(geo: THREE.BufferGeometry, color: number, o: O = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.morphAttributes = {};
    const s = o.s ?? 1, sv = Array.isArray(s) ? s : [s, s, s];
    mt.compose(new THREE.Vector3(...((o.p || [0, 0, 0]) as [number, number, number])), q.setFromEuler(e.set(...((o.r || [0, 0, 0]) as [number, number, number]))), new THREE.Vector3(...(sv as [number, number, number]))); g.applyMatrix4(mt);
    const n = g.attributes.position.count, a = new Float32Array(n * 3); col.set(color); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.parts[o.m || 'solid'].push(g); return this;
  }
  geo(m: M = 'solid') { return this.parts[m].length ? mergeGeometries(this.parts[m]) : null; }
  build(shadow = true): THREE.Group {
    const g = new THREE.Group();
    for (const [m, mat] of [['solid', SOLID], ['glow', GLOW], ['glass', GLASS]] as [M, THREE.Material][]) { const geo = this.geo(m); if (!geo) continue; const x = new THREE.Mesh(geo, mat); x.castShadow = shadow && m === 'solid'; x.receiveShadow = m === 'solid'; if (m === 'glass') x.renderOrder = 2; g.add(x); }
    return g;
  }
}
export const kit = (f: (k: Kit) => void) => { const k = new Kit(); f(k); return k; };
