import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { metreUV } from './surfaces';
import type { Kit } from './houses';

type V3 = [number, number, number];
const V = (p: V3) => new THREE.Vector3(...p);
/** Repeatable random numbers, so the site looks the same on every visit. */
const dice = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** Paints a whole part one colour and drops its index, so parts can be joined. */
const paintPart = (g: THREE.BufferGeometry, color: string, shade = 1) => {
  const o = g.index ? g.toNonIndexed() : g, c = new THREE.Color(color).multiplyScalar(shade), n = o.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  o.setAttribute('color', new THREE.BufferAttribute(a, 3)); o.deleteAttribute('uv');
  return o;
};
/** A tapered rod between two points. */
const rod = (a: V3, b: V3, r1: number, r2: number, sides = 10) => {
  const p = V(a), d = V(b).sub(p), l = d.length(), g = new THREE.CylinderGeometry(r2, r1, l, sides).translate(0, l / 2, 0);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(THREE.Object3D.DEFAULT_UP, d.normalize())).translate(p.x, p.y, p.z);
};

/* ---------- Planting ---------- */

type Ball = { r: number; at: V3 };
/** Thousands of single leaves around a dark core. Each leaf is two triangles, lit as part of the whole crown. */
const crown = (balls: Ball[], perArea: number, size: number, seed: number, tones: [string, string], round = 2) => {
  const rnd = dice(seed), pos: number[] = [], nor: number[] = [], col: number[] = [];
  const lowest = Math.min(...balls.map((b) => b.at[1] - b.r)), tall = Math.max(...balls.map((b) => b.at[1] + b.r)) - lowest;
  const a = new THREE.Color(tones[0]), b = new THREE.Color(tones[1]), c = new THREE.Color(), out = new THREE.Vector3(), dir = new THREE.Vector3(), side = new THREE.Vector3(), q = new THREE.Vector3(), n = new THREE.Vector3();
  for (const { r, at } of balls) {
    for (let k = 0, all = Math.round(4 * Math.PI * r * r * perArea); k < all; k++) {
      out.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
      const deep = 0.8 + rnd() * 0.32; q.copy(out).multiplyScalar(r * deep); q.y *= 0.9; q.add(dir.set(...at));
      if (balls.some((o) => o.r !== r && Math.hypot(q.x - o.at[0], q.y - o.at[1], q.z - o.at[2]) < o.r * 0.72)) continue;
      // The leaf hangs outwards and a little down, turned at random.
      n.set(rnd() - 0.5, rnd() - 0.3, rnd() - 0.5).multiplyScalar(1.1).add(out).normalize();
      dir.set(rnd() - 0.5, rnd() * -0.7, rnd() - 0.5).cross(n).normalize(); side.crossVectors(n, dir);
      const l = size * (0.7 + rnd() * 0.6), w = l * 0.34, p = (x: number, y: number, z: number) => pos.push(q.x + dir.x * x + side.x * y + n.x * z, q.y + dir.y * x + side.y * y + n.y * z, q.z + dir.z * x + side.z * y + n.z * z);
      p(0, 0, 0); p(l, 0, -l * 0.08); p(l * 0.5, w, l * 0.1); p(0, 0, 0); p(l * 0.5, -w, l * 0.1); p(l, 0, -l * 0.08);
      n.multiplyScalar(0.45).add(out).normalize();
      const lift = (q.y - lowest) / tall; c.copy(a).lerp(b, rnd() * 0.7 + lift * 0.3).multiplyScalar((0.5 + 0.6 * lift) * (0.62 + (deep - 0.8) * 1.5));
      for (let i = 0; i < 6; i++) { nor.push(n.x, n.y, n.z); col.push(c.r, c.g, c.b); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return mergeGeometries([g, ...balls.map(({ r, at }) => paintPart(new THREE.IcosahedronGeometry(r * 0.84, round).scale(1, 0.9, 1).translate(...at), tones[0], 0.3))]);
};

/** A date palm: ringed trunk, and long fronds with separate leaflets. */
const palm = (full: number) => {
  const rnd = dice(77), profile: THREE.Vector2[] = [];
  for (let i = 0; i <= 44; i++) { const t = i / 44; profile.push(new THREE.Vector2(0.115 + 0.075 * (1 - t) ** 3 + (i % 2 ? 0.02 : 0) + 0.035 * Math.max(0, t - 0.85) * 6, t * 3.15)); }
  const stem = new THREE.LatheGeometry(profile, 12), sp = stem.attributes.position;
  for (let i = 0; i < sp.count; i++) sp.setX(i, sp.getX(i) + 0.12 * Math.sin((sp.getY(i) / 3.15) * 1.6) - 0.02);
  stem.computeVertexNormals();
  const pos: number[] = [], nor: number[] = [], col: number[] = [], green = new THREE.Color('#5d8f45'), old = new THREE.Color('#a48a4d'), c = new THREE.Color(), n = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3();
  const tri = (a: THREE.Vector3, b: THREE.Vector3, d: THREE.Vector3, s: number) => { n.crossVectors(e.subVectors(b, a), f.subVectors(d, a)).normalize(); const up = n.y < 0; if (up) n.negate(); n.y += 0.7; n.normalize(); for (const v of up ? [a, d, b] : [a, b, d]) { pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(c.r * s, c.g * s, c.b * s); } };
  const fronds = 34, pairs = Math.round(26 * full);
  for (let k = 0; k < fronds; k++) {
    const age = k / fronds, turn = k * 2.4 + rnd() * 0.3, rise = 1.25 - age * 1.75, long = 1.75 + rnd() * 0.35 - age * 0.25, cos = Math.cos(turn), sin = Math.sin(turn);
    const spine = (t: number) => { const r = long * (t - 0.16 * t * t) * Math.cos(Math.max(-0.5, rise) * 0.75), y = 3.12 + long * (Math.sin(rise * 0.85) * t - (0.5 + age * 0.35) * t * t); return new THREE.Vector3(0.1 + cos * r, y, sin * r); };
    c.copy(green).lerp(old, age > 0.9 ? 0.85 : age * 0.16 + rnd() * 0.08);
    const across = new THREE.Vector3(-sin, 0, cos);
    for (let i = 0; i < 7; i++) { const a = spine(i / 7), b = spine((i + 1) / 7), w = 0.022 * (1 - i / 8); tri(a.clone().addScaledVector(across, w), a.clone().addScaledVector(across, -w), b, 0.95); }
    for (let i = 0; i < pairs; i++) {
      const t = 0.14 + (i / pairs) * 0.84, a = spine(t), b = spine(Math.min(1, t + 0.025 / full)), ahead = spine(Math.min(1, t + 0.2)).sub(a).normalize(), l = 0.46 * Math.sin(Math.PI * (0.16 + 0.76 * t)) * (0.9 + rnd() * 0.2);
      for (const s of [-1, 1]) { const tip = a.clone().addScaledVector(across, s * l * 0.82).addScaledVector(ahead, l * 0.55); tip.y += l * (0.2 - 0.45 * t) - rnd() * 0.05; tri(a, b.clone().addScaledVector(ahead, 0.02), tip, (0.72 + rnd() * 0.4) * (1 - age * 0.25)); }
    }
  }
  const top = new THREE.BufferGeometry();
  top.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); top.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); top.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return { stem, top };
};

const tree = (full: number) => {
  const balls: Ball[] = [{ r: 0.82, at: [0, 2.3, 0] }, { r: 0.6, at: [0.66, 1.92, 0.18] }, { r: 0.58, at: [-0.58, 1.98, -0.36] }, { r: 0.52, at: [-0.3, 1.86, 0.62] }, { r: 0.5, at: [0.26, 2.86, -0.16] }, { r: 0.46, at: [0.34, 1.86, -0.66] }];
  const parts = [new THREE.LatheGeometry([[0.2, 0], [0.14, 0.12], [0.11, 0.5], [0.1, 1.1], [0.085, 1.5]].map(([x, y]) => new THREE.Vector2(x, y)), 10), ...balls.map(({ at }, i) => rod([0, 1.05 + (i % 3) * 0.13, 0], [at[0] * 0.8, at[1] - 0.1, at[2] * 0.8], 0.06, 0.025, 7))];
  return { stem: mergeGeometries(parts.map((g) => { const o = g.toNonIndexed(); return o; })), top: crown(balls, 105 * full, 0.17, 11, ['#3f6d33', '#7fa552']), far: crown(balls, 26 * full, 0.33, 41, ['#477a38', '#8db65c'], 1) };
};

/* ---------- Workers ---------- */

type Pose = { hip: V3; chest: V3; head: V3; knee: [V3, V3]; foot: [V3, V3]; elbow: [V3, V3]; hand: [V3, V3]; hat: string; vest: string; tool: () => THREE.BufferGeometry[] };
const poses: Pose[] = [
  { // Digging
    hip: [0, 0.57, -0.02], chest: [0, 0.87, 0.06], head: [0, 1.045, 0.12], knee: [[0.085, 0.32, 0.07], [-0.08, 0.31, -0.01]], foot: [[0.1, 0.05, 0.08], [-0.1, 0.05, -0.12]], elbow: [[0.21, 0.7, 0.1], [-0.2, 0.67, 0.12]], hand: [[0.09, 0.68, 0.25], [-0.05, 0.46, 0.31]], hat: '#f4f3ee', vest: '#f0701c',
    tool: () => [paintPart(rod([0.17, 0.81, 0.21], [-0.26, 0.13, 0.4], 0.013, 0.013, 7), '#a9804f'), paintPart(new THREE.BoxGeometry(0.13, 0.19, 0.018).rotateX(-0.25).rotateZ(-0.55).translate(-0.31, 0.07, 0.42), '#6d7275'), paintPart(rod([0.13, 0.84, 0.21], [0.21, 0.79, 0.21], 0.014, 0.014, 7), '#33363a')],
  },
  { // Laying a turf roll
    hip: [0, 0.5, -0.13], chest: [0, 0.71, 0.13], head: [0, 0.8, 0.29], knee: [[0.1, 0.3, 0.06], [-0.1, 0.3, 0.06]], foot: [[0.11, 0.05, -0.05], [-0.11, 0.05, -0.09]], elbow: [[0.2, 0.5, 0.2], [-0.2, 0.5, 0.2]], hand: [[0.15, 0.3, 0.34], [-0.15, 0.3, 0.34]], hat: '#f2c230', vest: '#f0701c',
    tool: () => [paintPart(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 18).rotateZ(Math.PI / 2).translate(0, 0.16, 0.42), '#4f8a3f'), ...[-1, 1].map((s) => paintPart(new THREE.CylinderGeometry(0.11, 0.11, 0.01, 18).rotateZ(Math.PI / 2).translate(s * 0.25, 0.16, 0.42), '#6b4c34')), paintPart(new THREE.BoxGeometry(0.5, 0.03, 0.5).translate(0, 0.03, 0.62), '#57964a')],
  },
  { // Supervisor with a tablet
    hip: [0, 0.59, 0], chest: [0, 0.92, 0], head: [0, 1.105, 0.035], knee: [[0.075, 0.33, 0.02], [-0.075, 0.33, 0.01]], foot: [[0.09, 0.05, 0.03], [-0.095, 0.05, -0.03]], elbow: [[0.2, 0.71, 0.03], [-0.2, 0.71, 0.03]], hand: [[0.1, 0.74, 0.2], [-0.09, 0.73, 0.2]], hat: '#f4f3ee', vest: '#c9d63a',
    tool: () => [paintPart(new THREE.BoxGeometry(0.21, 0.015, 0.15).rotateX(0.6).translate(0, 0.775, 0.235), '#23282b'), paintPart(new THREE.BoxGeometry(0.18, 0.004, 0.12).rotateX(0.6).translate(0, 0.784, 0.229), '#bfe0d2')],
  },
];
const person = (p: Pose) => {
  const skin = '#a87450', denim = '#2f3d4f', boot = '#3a2c22', shirt = '#46566a', parts: THREE.BufferGeometry[] = p.tool();
  const limb = (a: V3, b: V3, r1: number, r2: number, c: string) => parts.push(paintPart(rod(a, b, r1, r2), c), paintPart(new THREE.SphereGeometry(r2, 10, 8).translate(...b), c), paintPart(new THREE.SphereGeometry(r1, 10, 8).translate(...a), c));
  for (const i of [0, 1] as const) {
    const s = i ? -1 : 1, f = p.foot[i], h = p.hand[i];
    limb([p.hip[0] + s * 0.062, p.hip[1], p.hip[2]], p.knee[i], 0.073, 0.054, denim); limb(p.knee[i], [f[0], f[1] + 0.06, f[2]], 0.054, 0.042, denim);
    parts.push(paintPart(rod([f[0], f[1], f[2]], [f[0], f[1] + 0.09, f[2]], 0.048, 0.044), boot), paintPart(new THREE.SphereGeometry(0.05, 12, 8).scale(0.95, 0.72, 1.75).translate(f[0], f[1] - 0.012, f[2] + 0.04), boot));
    limb([p.chest[0] + s * 0.135, p.chest[1] + 0.02, p.chest[2]], p.elbow[i], 0.05, 0.04, shirt); limb(p.elbow[i], [h[0], h[1], h[2]], 0.039, 0.028, shirt);
    parts.push(paintPart(new THREE.SphereGeometry(0.036, 10, 8).translate(...h), '#d8c9a4'));
  }
  // Torso: one smooth form from the hips to the neck, flatter front to back, with a safety vest and reflective bands.
  const up = V(p.chest).sub(V(p.hip)), len = up.length() + 0.09, turn = new THREE.Quaternion().setFromUnitVectors(THREE.Object3D.DEFAULT_UP, up.normalize());
  const lathe = (pts: number[][], c: string, k = 1) => parts.push(paintPart(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * k, y * len)), 18).scale(1, 1, 0.66).applyQuaternion(turn).translate(...p.hip), c));
  const width = (y: number) => 0.115 + 0.045 * Math.sin(Math.min(1, y / 0.8) * Math.PI * 0.62);
  lathe([[0.0, -0.12], [0.1, -0.1], [0.122, 0], [0.12, 0.1]], denim); lathe([[0.125, 0.03], ...[0.15, 0.3, 0.45, 0.6, 0.75].map((y) => [width(y), y]), [0.145, 0.88], [0.09, 0.97], [0.045, 1.02]], p.vest);
  for (const y of [0.24, 0.5]) lathe([[width(y), y], [width(y + 0.1), y + 0.1]], '#e6e9e2', 1.025);
  for (const s of [-1, 1]) parts.push(paintPart(new THREE.BoxGeometry(0.03, len * 0.42, 0.012).translate(s * 0.075, len * 0.72, 0.093).applyQuaternion(turn).translate(...p.hip), '#e6e9e2'));
  // Head, neck and helmet with a brim
  const [x, y, z] = p.head, tilt = p.chest[2] - p.hip[2] > 0.15 ? 0.5 : p.tool.length ? 0 : 0.12;
  const headPart = (g: THREE.BufferGeometry, c: string) => parts.push(paintPart(g.rotateX(tilt).translate(x, y, z), c));
  limb([p.chest[0], p.chest[1] + 0.06, p.chest[2]], [x, y - 0.06, z - 0.01], 0.042, 0.038, skin);
  headPart(new THREE.SphereGeometry(0.076, 18, 14).scale(0.88, 1.12, 1), skin); headPart(new THREE.SphereGeometry(0.014, 8, 6).translate(0, -0.012, 0.078), skin); headPart(new THREE.SphereGeometry(0.072, 14, 10).scale(0.9, 0.5, 0.92).translate(0, -0.04, 0.012), '#3a2a20');
  for (const s of [-1, 1]) { headPart(new THREE.SphereGeometry(0.016, 8, 6).scale(0.5, 1, 0.8).translate(s * 0.069, -0.005, 0), skin); headPart(new THREE.SphereGeometry(0.0085, 6, 5).translate(s * 0.028, 0.012, 0.069), '#1d1a18'); }
  headPart(new THREE.SphereGeometry(0.092, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.95, 0.95, 1.1).translate(0, 0.03, 0), p.hat); headPart(new THREE.CylinderGeometry(0.094, 0.1, 0.012, 20).scale(0.97, 1, 1.22).translate(0, 0.032, 0.012), p.hat); headPart(new THREE.CapsuleGeometry(0.014, 0.12, 3, 8).rotateX(Math.PI / 2).translate(0, 0.112, 0), p.hat);
  return mergeGeometries(parts);
};

export function createLife({ box, mesh, add, mat, pbr, env }: Kit, light: boolean) {
  const full = light ? 0.5 : 1;
  const leaf = mat('#ffffff', { vertexColors: true, side: THREE.DoubleSide, roughness: 0.72 }), cloth = mat('#ffffff', { vertexColors: true, roughness: 0.82 }); cloth.userData.plain = true;
  const flower = leaf.clone(); flower.userData.plain = true;
  const bush: Ball[] = [{ r: 0.4, at: [0, 0.36, 0] }, { r: 0.29, at: [0.31, 0.29, 0.1] }, { r: 0.3, at: [-0.25, 0.28, 0.17] }];
  // Leaves on the garden hedges: a thin coat over the sides and the top.
  const hedge = () => {
    const rnd = dice(5), pos: number[] = [], nor: number[] = [], col: number[] = [], a = new THREE.Color('#3c6a31'), b = new THREE.Color('#7ba34e'), c = new THREE.Color();
    for (let i = 0, all = Math.round(1500 * full); i < all; i++) {
      const s = i % 5 < 2 ? -1 : i % 5 < 4 ? 1 : 0, z = (rnd() - 0.5) * 5.9, x = s ? s * (0.1 + rnd() * 0.03) : (rnd() - 0.5) * 0.24, y = s ? 0.1 + rnd() * 0.45 : 0.54 + rnd() * 0.04, l = 0.07 + rnd() * 0.05, t = rnd() * 6.28, u = Math.cos(t) * l, v = Math.sin(t) * l;
      const p = (k: number, w: number) => (s ? pos.push(x + s * (0.02 + k * 0.03), y + v * k + u * w, z + (u * k - v * w) * -s) : pos.push(x + u * k - v * w, y + 0.02 + k * 0.03, z - v * k - u * w));
      p(0, 0); p(1, 0); p(0.5, 0.36); p(0, 0); p(0.5, -0.36); p(1, 0);
      c.copy(a).lerp(b, rnd()).multiplyScalar(0.55 + y * 0.75); for (let k = 0; k < 6; k++) { nor.push(s * 0.85, s ? 0.5 : 1, 0); col.push(c.r, c.g, c.b); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
  };

  /* Trucks: a cab-over flatbed. Front is +x */
  const white = mat('#eef0ee', { roughness: 0.26, metalness: 0.12, envMap: env, envMapIntensity: 0.55 }), black = mat('#1b1d1e', { roughness: 0.62 }), rubber = mat('#191a1b', { roughness: 0.93 }), steel = mat('#a9adb0', { roughness: 0.36, metalness: 0.75, envMap: env, envMapIntensity: 0.8 }), frame = mat('#33373a', { roughness: 0.6, metalness: 0.4 });
  const window_ = mat('#1c2a2c', { roughness: 0.04, metalness: 0.5, envMap: env, envMapIntensity: 0.9 }), clear = mat('#f7f8f4', { roughness: 0.08, metalness: 0.2, emissive: '#fff0d0', emissiveIntensity: 0.12 }), amber = mat('#e58a1c', { roughness: 0.3 }), tail = mat('#b3202c', { roughness: 0.3 });
  const planks = pbr('#a07a55', 'timber'), turf = pbr('#4c8f4c', 'grass'), earth = pbr('#6f523a', 'soil'), strap = mat('#e0662a', { roughness: 0.7 });
  const slab = (points: number[][], depth: number, z: number, m: THREE.Material, p: THREE.Object3D, soft = 0) => {
    const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    return add(mesh(new THREE.ExtrudeGeometry(s, { depth: depth - soft * 2, bevelEnabled: soft > 0, bevelSize: soft, bevelThickness: soft, bevelSegments: 3 }), m), 0, 0, z - depth / 2 + soft, p);
  };
  const R = 0.34;
  const axle = (x: number, twin: boolean, p: THREE.Object3D) => {
    const g = add(new THREE.Group(), x, R, 0, p);
    const tyre = new THREE.LatheGeometry([[0.2, -0.085], [0.29, -0.095], [0.325, -0.085], [R, -0.06], [R, -0.022], [R - 0.014, -0.018], [R - 0.014, 0.018], [R, 0.022], [R, 0.06], [0.325, 0.085], [0.29, 0.095], [0.2, 0.085]].map(([r, y]) => new THREE.Vector2(r, y)), 36).rotateX(Math.PI / 2);
    for (const s of [-1, 1]) {
      for (const z of twin ? [0.55, 0.35] : [0.55]) add(mesh(tyre.clone(), rubber), 0, 0, s * z, g);
      // Dished rim, hub and wheel nuts
      const rim = add(mesh(new THREE.LatheGeometry([[0.0, twin ? -0.02 : 0.05], [0.075, twin ? -0.02 : 0.05], [0.09, twin ? -0.045 : 0.03], [0.15, twin ? -0.05 : 0.01], [0.185, 0.06], [0.205, 0.088], [0.215, 0.08], [0.2, -0.08]].map(([r, y]) => new THREE.Vector2(r, y)), 28).rotateX(Math.PI / 2), steel), 0, 0, s * 0.55, g); if (s < 0) rim.rotation.y = Math.PI;
      (rim.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; add(mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.03, 6).rotateX(Math.PI / 2), frame, false), Math.cos(a) * 0.115, Math.sin(a) * 0.115, s * (0.55 + (twin ? -0.03 : 0.035)), g); }
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 10).rotateX(Math.PI / 2), black, false), Math.cos(a) * 0.165, Math.sin(a) * 0.165, s * (0.55 + 0.028), g); }
    }
    add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 10).rotateX(Math.PI / 2), frame), 0, 0, 0, g);
    return g;
  };
  const guard = (x: number, w: number, p: THREE.Object3D, m: THREE.Material) => { for (const s of [-1, 1]) { const o = add(mesh(new THREE.CylinderGeometry(R + 0.035, R + 0.035, w, 20, 1, true, -Math.PI * 0.42, Math.PI * 0.84).rotateX(-Math.PI / 2), m), x, R, s * 0.5, p); (o.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; } };
  const mudguard = mat('#222527', { roughness: 0.7, side: THREE.DoubleSide });

  const truck = (g: THREE.Object3D, cargo: THREE.Object3D) => {
    // Frame, tank, battery box, exhaust and rear bar
    for (const z of [-0.26, 0.26]) box(3.9, 0.13, 0.07, frame, -0.1, 0.42, z, g);
    for (const x of [-1.9, -0.3, 0.6]) box(0.07, 0.1, 0.5, frame, x, 0.43, 0, g);
    add(mesh(new THREE.CapsuleGeometry(0.15, 0.42, 4, 16).rotateZ(Math.PI / 2), steel), 0.02, 0.36, 0.5, g); for (const x of [-0.12, 0.16]) box(0.03, 0.32, 0.32, black, x, 0.2, 0.5, g);
    box(0.42, 0.26, 0.24, black, 0.05, 0.24, -0.5, g); add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 10), steel), 0.83, 1.05, -0.5, g);
    box(0.05, 0.1, 1.2, frame, -2.02, 0.28, 0, g); for (const z of [-0.45, 0.45]) { box(0.05, 0.18, 0.05, frame, -2, 0.34, z, g); box(0.03, 0.09, 0.24, tail, -2.055, 0.45, z, g); box(0.032, 0.09, 0.07, amber, -2.056, 0.45, z * 1.32, g); } box(0.02, 0.09, 0.3, clear, -2.06, 0.36, 0, g);
    guard(-1.36, 0.3, g, mudguard); guard(1.35, 0.26, g, mudguard);
    // Cab: raked windscreen, doors, grille, lamps, mirrors
    slab([[0.98, 0.72], [1.93, 0.72], [1.97, 1.0], [1.84, 1.56], [1.7, 1.66], [1.02, 1.66], [0.98, 1.6]], 1.3, 0, white, g, 0.03);
    slab([[1.7, 0.4], [2, 0.4], [2, 0.74], [1.7, 0.74]], 1.3, 0, white, g, 0.025); slab([[0.95, 0.5], [1.02, 0.5], [1.02, 0.74], [0.95, 0.74]], 1.28, 0, white, g, 0.015);
    slab([[1.71, 0.3], [2.05, 0.3], [2.05, 0.43], [1.71, 0.45]], 1.34, 0, black, g, 0.02);
    const wind = add(mesh(new THREE.BoxGeometry(0.02, 0.5, 1.16), window_), 1.938, 1.28, 0, g); wind.rotation.z = 0.228;
    for (const s of [-1, 1]) {
      slab([[1.16, 1.06], [1.86, 1.06], [1.775, 1.5], [1.16, 1.5]], 0.012, s * 0.654, window_, g); box(0.025, 0.46, 0.016, white, 1.62, 1.05, s * 0.656, g);
      for (const x of [1.1, 1.915]) box(0.01, x < 1.5 ? 0.86 : 0.32, 0.006, black, x, 0.74, s * 0.652, g); box(0.82, 0.01, 0.006, black, 1.51, 0.74, s * 0.652, g); box(0.11, 0.026, 0.02, black, 1.2, 0.94, s * 0.657, g);
      for (const y of [0.42, 0.58]) box(0.24, 0.025, 0.1, steel, 1.86, y, s * 0.63, g);
      box(0.03, 0.03, 0.17, black, 1.86, 1.52, s * 0.72, g); box(0.055, 0.3, 0.14, black, 1.88, 1.2, s * 0.8, g); box(0.008, 0.26, 0.115, steel, 1.85, 1.22, s * 0.8, g);
      box(0.03, 0.13, 0.26, clear, 2.01, 0.5, s * 0.46, g); box(0.032, 0.05, 0.1, amber, 2.01, 0.65, s * 0.54, g); box(0.02, 0.05, 0.12, clear, 2.05, 0.34, s * 0.48, g);
      const wiper = add(mesh(new THREE.BoxGeometry(0.012, 0.012, 0.42), black, false), 1.978, 1.1, s * 0.27, g); wiper.rotation.x = 0.25 * s;
    }
    for (let i = 0; i < 5; i++) box(0.02, 0.028, 0.62, black, 2.005, 0.5 + i * 0.05, 0, g); box(0.02, 0.17, 0.9, black, 1.965, 0.8, 0, g); box(0.025, 0.014, 0.92, steel, 1.968, 0.88, 0, g);
    box(0.012, 0.085, 0.3, clear, 2.062, 0.33, 0, g);
    const visor = add(mesh(new THREE.BoxGeometry(0.17, 0.018, 1.2), black), 1.9, 1.6, 0, g); visor.rotation.z = -0.35;
    slab([[1.05, 1.66], [1.62, 1.66], [1.36, 1.79], [1.08, 1.83]], 1.06, 0, white, g, 0.03); for (const z of [-0.42, 0, 0.42]) box(0.05, 0.03, 0.07, amber, 1.66, 1.665, z, g);
    // Flatbed: timber floor, ribbed drop sides, stakes and headboard
    const bed = add(new THREE.Group(), 0, 0.14, 0, g); box(2.7, 0.16, 0.6, frame, -0.62, 0.41, 0, bed);
    box(2.82, 0.07, 1.34, frame, -0.62, 0.56, 0, bed); for (let i = 0; i < 9; i++) box(2.76, 0.025, 0.138, planks, -0.62, 0.63, -0.588 + i * 0.147, bed);
    for (const s of [-1, 1]) { box(2.78, 0.27, 0.025, white, -0.62, 0.64, s * 0.665, bed); for (const y of [0.7, 0.79]) box(2.76, 0.018, 0.012, steel, -0.62, y, s * 0.682, bed); for (let i = 0; i < 5; i++) box(0.045, 0.34, 0.04, frame, -1.99 + i * 0.685, 0.6, s * 0.676, bed); for (let i = 0; i < 4; i++) box(0.09, 0.03, 0.012, amber, -1.65 + i * 0.685, 0.575, s * 0.676, bed); }
    box(0.025, 0.27, 1.34, white, -2.02, 0.64, 0, bed); box(0.05, 0.98, 1.34, frame, 0.79, 0.6, 0, bed); for (let i = 0; i < 6; i++) box(0.055, 0.03, 1.3, steel, 0.782, 0.74 + i * 0.15, 0, bed);
    // Turf rolls: grass outside, earth and wound layers at the ends, tied down with straps
    const load = add(new THREE.Group(), 0, 0.14, 0, cargo);
    const at: [number, number][] = [[-1.5, 1.07], [-0.62, 1.07], [0.26, 1.07], [-1.06, 1.81], [-0.18, 1.81]];
    at.forEach(([x, y], k) => {
      const o = add(mesh(metreUV(new THREE.CylinderGeometry(0.42, 0.42, 1.2, 30, 1, true).rotateX(Math.PI / 2)), turf), x, y, 0, load); o.rotation.z = k * 1.3;
      for (const s of [-1, 1]) { add(mesh(new THREE.CylinderGeometry(0.415, 0.415, 0.02, 30).rotateX(Math.PI / 2), earth), x, y, s * 0.592, load); for (const r of [0.4, 0.325, 0.25, 0.175, 0.1]) add(mesh(new THREE.TorusGeometry(r, 0.013, 5, 26), turf, false), x + (r % 0.15) * 0.1, y, s * 0.603, load); }
    });
    for (const z of [-0.32, 0.32]) { const path: V3[] = [[-2, 0.9, z], [-1.93, 1.15, z], [-1.5, 1.95, z], [-1.33, 2.17, z], [-1.06, 2.245, z], [-0.18, 2.245, z], [0.09, 2.17, z], [0.26, 1.95, z], [0.69, 1.15, z], [0.76, 0.9, z]]; for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = add(mesh(new THREE.BoxGeometry(l + 0.01, 0.012, 0.06), strap, false), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, load); s.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); } }
    return [axle(1.35, false, g), axle(-1.0, true, g), axle(-1.72, true, g)];
  };

  return {
    truck, R, leaf, flower, cloth, hedge, palm: palm(light ? 0.7 : 1), tree: tree(full), people: poses.map(person),
    /** Lighter plants for the flower beds and the roadsides: the same shapes with fewer, larger leaves. */
    clump: crown(bush, 44 * full, 0.24, 43, ['#3f7233', '#86b356'], 1),
    pinks: crown(bush, 46 * full, 0.2, 47, ['#b32a66', '#f283b2'], 1), violets: crown(bush, 46 * full, 0.2, 53, ['#6a55b0', '#b7a4ec'], 1),
    shrub: crown(bush, 150 * full, 0.13, 23, ['#3f6d33', '#86ab56']), blossom: crown(bush, 120 * full, 0.11, 31, ['#a8265c', '#ec6aa4']),
    glow: (night: number) => { clear.emissiveIntensity = 0.12 + night * 1.8; white.envMapIntensity = 0.55 - night * 0.45; steel.envMapIntensity = window_.envMapIntensity = 0.85 - night * 0.7; },
  };
}
