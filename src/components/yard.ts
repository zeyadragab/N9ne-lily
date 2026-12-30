import * as THREE from 'three';
import type { createHouses, Kit } from './houses';

type V3 = [number, number, number];
type Houses = ReturnType<typeof createHouses>;

/** The gate, its cameras, the showroom and the nursery tunnels. All sizes are in the same units as the houses. */
export function createYard({ box, mesh, add, mat, pbr, env }: Kit, h: Houses) {
  const { face, parapet, cooler, panels, battens, metal, paving, plaster, sand, wood, roof, unit, lamp, hedge } = h;
  const steel = mat('#b4b8ba', { roughness: 0.38, metalness: 0.7, envMap: env, envMapIntensity: 0.75 }), white = mat('#f1f2ef', { roughness: 0.4 }), red = mat('#c22f3d', { roughness: 0.42 }), yellow = mat('#e3b22b', { roughness: 0.6 }), rubber = mat('#1c1d1e', { roughness: 0.9 }), orange = mat('#e5692a', { roughness: 0.55 });
  const lens = mat('#0b1016', { roughness: 0.04, metalness: 0.6, envMap: env, envMapIntensity: 1.2 }), dome = mat('#20262b', { roughness: 0.05, metalness: 0.4, envMap: env, envMapIntensity: 0.9 }), signal = mat('#3ddc7f', { emissive: '#28d070', emissiveIntensity: 0.9 });
  const soil = pbr('#80634a', 'soil'), clay = pbr('#b8714f', 'concrete'), sack = pbr('#d8cfae', 'concrete');
  const tube = (points: V3[], r: number, m: THREE.Material, p: THREE.Object3D, smooth = false, steps = 24) => {
    const v = points.map((q) => new THREE.Vector3(...q)), c = smooth ? new THREE.CatmullRomCurve3(v) : new THREE.LineCurve3(v[0], v[1]);
    return add(mesh(new THREE.TubeGeometry(c, smooth ? steps : 1, r, 8), m), 0, 0, 0, p);
  };
  const drum = (r1: number, r2: number, l: number, m: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D, sides = 20) => add(mesh(new THREE.CylinderGeometry(r2, r1, l, sides), m), x, y + l / 2, z, p);

  /** Guard room, stone piers, barrier, card reader and road markings. Returns the arm, which lifts. */
  const gate = (root: THREE.Object3D) => {
    // Guard room: glazed on the road side and towards the trucks
    const g = add(new THREE.Group(), 1.2, 0, 6.4, root), q = Math.PI / 2;
    box(2.6, 0.2, 2.5, paving, 0, 0, 0.05, g);
    face(g, 0, 0.2, 0.9, 0, 2.02, 1.5, sand, [{ x: -0.1, y: 0.55, w: 1.45, h: 0.78, panes: 3 }]);
    for (const s of [-1, 1]) face(g, s, 0.2, 0, q * s, 1.78, 1.5, plaster, s < 0 ? [{ x: 0.35, y: 0.55, w: 0.75, h: 0.78, panes: 2 }, { x: -0.45, y: 0.02, w: 0.52, h: 1.31, door: true }] : [{ x: 0.1, y: 0.55, w: 1.2, h: 0.78, panes: 2 }]);
    face(g, 0, 0.2, -0.9, Math.PI, 2, 1.5, plaster, [{ x: 0, y: 0.75, w: 0.8, h: 0.5 }]);
    box(1.55, 0.04, 0.26, wood, -0.1, 0.71, 0.98, g); box(2.8, 0.05, 2.7, metal, 0, 1.68, 0.15, g); box(2.76, 0.13, 2.66, plaster, 0, 1.73, 0.15, g); parapet(g, 0, 1.86, 0.15, 2.66, 2.56, 0.14); cooler(g, -0.6, 1.88, -0.5);
    box(1.6, 0.02, 0.06, lamp, -0.1, 1.66, 1.12, g); battens(g, -0.95, -0.65, 0.2, 1.3, 1.46); box(0.9, 0.24, 0.26, sand, 0.3, 0.2, 1.17, g); box(0.84, 0.18, 0.2, hedge, 0.3, 0.42, 1.17, g);

    // Stone piers on both sides of the opening
    for (const z of [7.95, 14.15]) {
      box(0.62, 0.14, 0.62, roof, 2, 0, z, root); box(0.5, 1.72, 0.5, sand, 2, 0.12, z, root); box(0.6, 0.06, 0.6, metal, 2, 1.84, z, root); box(0.2, 0.17, 0.2, lamp, 2, 1.9, z, root); box(0.28, 0.03, 0.28, metal, 2, 2.07, z, root);
    }
    // Barrier cabinet
    const B = 8.62; box(0.5, 0.06, 0.5, roof, 2.02, 0, B, root);
    box(0.3, 0.86, 0.34, orange, 2.02, 0.06, B, root); box(0.33, 0.05, 0.37, metal, 2.02, 0.92, B, root); box(0.012, 0.5, 0.22, metal, 1.865, 0.22, B, root); box(0.05, 0.05, 0.05, signal, 2.02, 0.97, B - 0.1, root);
    // Rest post for the end of the arm
    box(0.09, 0.84, 0.09, metal, 2, 0, 13.35, root); for (const x of [-0.075, 0.075]) box(0.02, 0.16, 0.08, metal, 2 + x, 0.84, 13.35, root); box(0.17, 0.02, 0.08, rubber, 2, 0.85, 13.35, root);
    // Card reader, bollards, cones
    box(0.08, 1.05, 0.08, metal, 0.5, 0, 9.02, root); const reader = box(0.2, 0.28, 0.1, white, 0.5, 0.98, 9.06, root); reader.rotation.x = -0.15; box(0.12, 0.08, 0.02, signal, 0.5, 1.12, 9.12, root);
    for (const [x, z] of [[-0.3, 9.02], [1.2, 9.02], [-0.3, 13.1], [1.2, 13.1], [2.9, 9.02], [2.9, 13.1]]) { drum(0.065, 0.065, 0.56, yellow, x, 0, z, root, 16); drum(0.067, 0.067, 0.09, rubber, x, 0.32, z, root, 16); drum(0.067, 0.03, 0.03, yellow, x, 0.56, z, root, 16); }
    for (const [x, z] of [[3.7, 9.1], [4.3, 9.05]]) { box(0.3, 0.025, 0.3, orange, x, 0, z, root); drum(0.12, 0.022, 0.42, orange, x, 0.02, z, root); drum(0.085, 0.062, 0.1, white, x, 0.17, z, root); }
    // Road: stop line and a rubber speed bump in two colours
    box(0.16, 0.012, 2.9, white, 0.75, 0.03, 11, root).castShadow = false;
    for (let i = 0; i < 12; i++) { const o = add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.268, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.3, 1), i % 2 ? yellow : rubber), -0.35, 0.028, 9.53 + i * 0.268, root); o.castShadow = false; }

    const arm = add(new THREE.Group(), 2.24, 0.78, B, root);
    add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 20).rotateZ(Math.PI / 2), metal), -0.03, 0, 0, arm);
    box(0.05, 0.2, 0.5, metal, 0, -0.1, -0.2, arm); box(0.09, 0.26, 0.2, metal, 0, -0.13, -0.46, arm);
    for (let i = 0; i < 9; i++) box(0.055, 0.11, 0.53, i % 2 ? red : white, 0, -0.055, 0.32 + i * 0.53, arm);
    for (let i = 0; i < 4; i++) box(0.062, 0.03, 0.08, signal, 0, 0.056, 0.9 + i * 1.15, arm);
    return arm;
  };

  /** Pole with two fixed cameras and a dome. The front camera looks at the trucks in the gate. */
  const cameras = (root: THREE.Object3D) => {
    const g = add(new THREE.Group(), 3.2, 0, 5.4, root);
    box(0.5, 0.12, 0.5, roof, 0, 0, 0, g); box(0.34, 0.025, 0.34, metal, 0, 0.12, 0, g); for (const x of [-0.13, 0.13]) for (const z of [-0.13, 0.13]) drum(0.018, 0.018, 0.05, steel, x, 0.145, z, g, 6);
    drum(0.085, 0.05, 4, metal, 0, 0.14, 0, g, 24); drum(0.056, 0.02, 0.05, metal, 0, 4.14, 0, g); for (const y of [1.35, 2.7]) drum(0.082 - y * 0.007, 0.082 - y * 0.007, 0.03, steel, 0, y, 0, g, 24);
    box(0.24, 0.34, 0.14, unit, 0, 1.5, 0.12, g); box(0.18, 0.012, 0.012, metal, 0, 1.66, 0.195, g); tube([[0.05, 1.84, 0.12], [0.08, 2.1, 0.09], [0.06, 2.6, 0.06]], 0.012, rubber, g, true, 10);
    box(0.06, 0.06, 1, metal, 0, 3.86, 0.2, g); box(0.9, 0.05, 0.05, metal, 0, 3.72, 0, g);
    const camera = (x: number, y: number, z: number, to: V3) => {
      const c = add(new THREE.Group(), x, y, z, g); c.rotation.order = 'YXZ'; const d = new THREE.Vector3(to[0] - 3.2 - x, to[1] - y, to[2] - 5.4 - z).normalize(); c.rotation.y = Math.atan2(d.x, d.z); c.rotation.x = -Math.asin(d.y);
      box(0.2, 0.18, 0.46, white, 0, -0.09, 0, c); box(0.245, 0.018, 0.58, unit, 0, 0.115, 0.05, c); for (const s of [-1, 1]) box(0.014, 0.1, 0.56, unit, s * 0.116, 0.02, 0.05, c);
      box(0.18, 0.16, 0.012, lens, 0, -0.08, 0.232, c); add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 24).rotateX(Math.PI / 2), metal), 0, 0.01, 0.245, c); add(mesh(new THREE.SphereGeometry(0.042, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.5), lens), 0, 0.01, 0.26, c);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; add(mesh(new THREE.SphereGeometry(0.008, 6, 5), red, false), Math.cos(a) * 0.07, 0.01 + Math.sin(a) * 0.066, 0.24, c); }
      box(0.022, 0.022, 0.012, signal, 0.07, -0.075, 0.236, c); tube([[0, -0.02, -0.23], [0, -0.06, -0.32], [0, -0.02, -0.38]], 0.014, rubber, c, true, 8);
      drum(0.03, 0.03, 0.14, metal, x, y - 0.2, z, g, 12);
    };
    camera(0, 4.12, 0.6, [0.6, 0.6, 11]); camera(0.42, 3.97, 0, [12, 0.6, 11]);
    drum(0.09, 0.11, 0.08, white, -0.4, 3.58, 0, g, 24); add(mesh(new THREE.SphereGeometry(0.095, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), dome), -0.4, 3.58, 0, g); drum(0.02, 0.02, 0.08, metal, -0.4, 3.66, 0, g, 10);
  };

  /** Showroom. Front is +z. */
  const showroom = (g: THREE.Object3D) => {
    const q = Math.PI / 2;
    box(9.2, 0.15, 6.8, paving, 0, 0, 0.1, g); box(6.2, 0.06, 3.6, roof, 0, 0.15, -1, g);
    face(g, 0, 0.2, 0.8, 0, 6.02, 1.86, sand, [{ x: -0.7, y: 0.04, w: 4.1, h: 1.56, panes: 6 }, { x: 2.15, y: 0.02, w: 1, h: 1.58, panes: 2 }]);
    for (const s of [-1, 1]) face(g, 3 * s, 0.2, -1, q * s, 3.58, 1.86, plaster, [{ x: 0.1 * s, y: 0.45, w: 2.2, h: 1.1, panes: 4 }]);
    face(g, 0, 0.2, -2.8, Math.PI, 6, 1.86, plaster, [{ x: 1.6, y: 0.02, w: 0.7, h: 1.4, door: true }, { x: -1, y: 0.9, w: 1.6, h: 0.6, panes: 3 }]);
    // Deep roof on slim steel posts, with a timber edge, skylights, solar panels and cooling units
    box(7.9, 0.04, 5.3, wood, 0, 2.06, -0.35, g); box(8, 0.16, 5.4, plaster, 0, 2.1, -0.35, g); parapet(g, 0, 2.26, -0.35, 7.9, 5.3, 0.16); box(8.06, 0.05, 5.46, metal, 0, 2.09, -0.35, g);
    for (const x of [-3.7, 0.95, 3.7]) { box(0.09, 1.92, 0.09, metal, x, 0.15, 2.05, g); box(0.22, 0.03, 0.22, metal, x, 0.15, 2.05, g); }
    for (const x of [-2.4, -0.9]) { box(1.1, 0.14, 0.9, metal, x, 2.29, 0.9, g); box(1, 0.02, 0.8, h.solar, x, 2.43, 0.9, g); }
    panels(g, -2.9, 2.29, -1.2, 6); panels(g, -2.9, 2.29, -0.25, 6); for (let i = 0; i < 3; i++) cooler(g, 1.6 + i * 0.75, 2.29, -2.1);
    box(4.2, 0.025, 0.07, lamp, -0.7, 2.03, 1.1, g);
    for (let i = 0; i < 22; i++) box(0.045, 0.34, 0.07, wood, -3.75 + i * 0.357, 1.72, 2.3, g); box(7.7, 0.04, 0.05, metal, 0, 1.72, 2.26, g);
    // Timber bench for the back row of pots, sacks of soil, a trolley and planters by the door
    for (let i = 0; i < 4; i++) box(7.2, 0.035, 0.13, wood, -0.1, 0.42, 1.93 + i * 0.145, g); for (const x of [-3.4, -1.7, 0, 1.7, 3.2]) box(0.07, 0.27, 0.5, metal, x, 0.15, 2.15, g);
    for (let i = 0; i < 9; i++) { const o = box(0.62, 0.13, 0.36, sack, 3.95 + (i % 2) * 0.03, 0.15 + Math.floor(i / 3) * 0.12, 0.6 + (i % 3) * 0.4 + Math.floor(i / 3) * 0.04, g); o.rotation.y = (i % 3) * 0.05 - 0.05; }
    for (const x of [1.35, 2.95]) { box(0.36, 0.34, 0.36, metal, x, 0.15, 1.12, g); box(0.31, 0.02, 0.31, soil, x, 0.48, 1.12, g); }
    const t = add(new THREE.Group(), -4.05, 0.15, 1.2, g); box(0.62, 0.04, 1.05, metal, 0, 0.24, 0, t); for (const x of [-0.27, 0.27]) { for (const z of [-0.42, 0.42]) add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 18).rotateZ(q), rubber), x, 0.1, z, t); tube([[x, 0.26, -0.5], [x, 0.95, -0.62]], 0.018, steel, t); } tube([[-0.27, 0.95, -0.62], [0.27, 0.95, -0.62]], 0.018, steel, t); for (const z of [-0.2, 0.2]) box(0.5, 0.14, 0.34, clay, 0, 0.28, z, t);
  };
  /** A clay pot with a rim and soil inside. */
  const pot = () => new THREE.LatheGeometry([[0, 0], [0.17, 0], [0.185, 0.02], [0.235, 0.32], [0.27, 0.325], [0.275, 0.4], [0.25, 0.405], [0.24, 0.36], [0, 0.35]].map(([x, y]) => new THREE.Vector2(x, y)), 24);

  // Plastic cover: clear when you look straight through it, milky at a low angle.
  const film = mat('#f7fbfa', { transparent: true, opacity: 0.3, side: THREE.DoubleSide, roughness: 0.22, depthWrite: false, envMap: env, envMapIntensity: 0.5 });
  film.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a = clamp(diffuseColor.a * mix(.62, 2.5, pow(1. - abs(dot(normal, normalize(vViewPosition))), 1.6)), 0., .85);\n#include <opaque_fragment>'); };
  /** One growing tunnel along z, centred on its group. */
  const tunnel = (g: THREE.Object3D) => {
    const R = 1.7, L = 9, bays = 8, bay = L / bays, A = 40, Z = bays * 6, v: number[] = [], ix: number[] = [];
    // The cover sags a little between the hoops and wrinkles near them.
    for (let j = 0; j <= Z; j++) for (let i = 0; i <= A; i++) { const a = (i / A) * Math.PI, t = (j / 6) % 1, r = R + 0.02 - 0.075 * Math.sin(t * Math.PI) ** 2 * Math.sin(a) ** 0.5 - 0.006 * Math.sin(a * 34 + j) * (1 - Math.sin(t * Math.PI)); v.push(Math.cos(a) * r, Math.sin(a) * r, (j / Z - 0.5) * L); if (i < A && j < Z) { const k = j * (A + 1) + i; ix.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); } }
    const c = new THREE.BufferGeometry(); c.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); c.setIndex(ix); c.computeVertexNormals(); c.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((v.length / 3) * 2), 2)); add(mesh(c, film, false), 0, 0, 0, g);
    for (let k = 0; k <= bays; k++) { add(mesh(new THREE.TorusGeometry(R, 0.026, 8, 40, Math.PI), steel), 0, 0, -L / 2 + k * bay, g); for (const s of [-1, 1]) drum(0.045, 0.045, 0.1, steel, s * R, 0, -L / 2 + k * bay, g, 10); }
    for (const a of [0.3, 0.7, 1.2, 1.571, 1.94, 2.44, 2.84]) tube([[Math.cos(a) * (R - 0.035), Math.sin(a) * (R - 0.035), -L / 2], [Math.cos(a) * (R - 0.035), Math.sin(a) * (R - 0.035), L / 2]], 0.013, steel, g);
    // Timber base boards, rolled-up side vents, and a framed end wall with a door
    for (const s of [-1, 1]) { box(0.05, 0.2, L, wood, s * (R + 0.03), 0, 0, g); tube([[s * (R - 0.02), 0.5, -L / 2 + 0.3], [s * (R - 0.02), 0.5, L / 2 - 0.3]], 0.05, white, g); }
    for (const e of [-1, 1]) {
      const z = (e * L) / 2, w = 0.5, wall = new THREE.Shape(); wall.absarc(0, 0, R, 0, Math.PI, false); if (e > 0) wall.holes.push(new THREE.Path([new THREE.Vector2(-w, 0.02), new THREE.Vector2(-w, 1.3), new THREE.Vector2(w, 1.3), new THREE.Vector2(w, 0.02)]));
      add(mesh(new THREE.ShapeGeometry(wall, 32), film, false), 0, 0, z, g);
      for (const x of [-w, w]) box(0.055, 1.58, 0.055, wood, x, 0, z, g); box(2.1, 0.05, 0.05, wood, 0, 1.3, z, g); if (e < 0) box(3.1, 0.05, 0.05, wood, 0, 0.62, z, g);
      if (e > 0) { const d = add(new THREE.Group(), w, 0, z, g); d.rotation.y = 1.05; for (const y of [0.05, 0.65, 1.22]) box(0.98, 0.05, 0.035, wood, -0.49, y, 0, d); for (const x of [-0.02, -0.96]) box(0.05, 1.22, 0.035, wood, x, 0.05, 0, d); box(0.92, 1.15, 0.008, film, -0.49, 0.08, 0, d).castShadow = false; }
    }
    // Two raised growing beds, a path, drip lines and an overhead mist line
    for (const s of [-1, 1]) { box(0.95, 0.16, 8.5, soil, s * 0.78, 0, 0, g); for (const k of [-1, 1]) box(0.035, 0.2, 8.55, wood, s * 0.78 + k * 0.49, 0, 0, g); for (const x of [-0.16, 0.16]) tube([[s * 0.78 + x, 0.175, -4.2], [s * 0.78 + x, 0.175, 4.2]], 0.014, rubber, g); }
    box(0.52, 0.03, 9.6, paving, 0, 0, 0.3, g);
    tube([[0, 1.5, -4.4], [0, 1.5, 4.4]], 0.018, rubber, g); for (let i = 0; i < 7; i++) { box(0.012, 0.16, 0.012, steel, 0, 1.51, -3.9 + i * 1.3, g); drum(0.03, 0.015, 0.05, orange, 0, 1.43, -3.9 + i * 1.3, g, 10); }
  };
  /** Water tank, pump and feed pipe for the tunnels. */
  const tank = (g: THREE.Object3D) => {
    box(1.9, 0.14, 1.9, roof, 0, 0, 0, g); drum(0.72, 0.72, 1.35, white, 0, 0.14, 0, g, 36); for (let i = 0; i < 5; i++) add(mesh(new THREE.TorusGeometry(0.72, 0.022, 6, 40).rotateX(q90), white), 0, 0.32 + i * 0.25, 0, g); drum(0.72, 0.24, 0.24, white, 0, 1.49, 0, g, 36); drum(0.25, 0.25, 0.07, metal, 0, 1.73, 0, g, 24);
    box(0.4, 0.3, 0.26, orange, -0.62, 0.14, 0.82, g); add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.32, 16).rotateZ(q90), metal), -0.95, 0.3, 0.82, g); tube([[-0.4, 0.3, 0.62], [-0.72, 0.3, 0.82]], 0.035, steel, g); tube([[-1.1, 0.3, 0.82], [-1.5, 0.12, 0.6], [-2, 0.06, 0.3]], 0.03, rubber, g, true, 12);
  };
  const q90 = Math.PI / 2;

  return {
    gate, cameras, showroom, tunnel, tank, pot, clay,
    glow: (night: number) => { signal.emissiveIntensity = 0.9 + night * 1.2; film.envMapIntensity = 0.5 - night * 0.45; steel.envMapIntensity = dome.envMapIntensity = 0.8 - night * 0.65; },
  };
}
