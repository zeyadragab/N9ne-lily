import * as THREE from 'three';
import { metreUV, type Kind } from './surfaces';

type Params = THREE.MeshStandardMaterialParameters;
type Box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, p?: THREE.Object3D) => THREE.Mesh;
export type Kit = {
  box: Box;
  mesh: (g: THREE.BufferGeometry, m: THREE.Material, cast?: boolean) => THREE.Mesh;
  add: <T extends THREE.Object3D>(o: T, x?: number, y?: number, z?: number, p?: THREE.Object3D) => T;
  mat: (color: string, o?: Params) => THREE.MeshStandardMaterial;
  pbr: (color: string, kind: Kind, o?: Params) => THREE.MeshStandardMaterial;
  env: THREE.Texture;
};
/** A hole in a wall. `x` is its centre, `y` its bottom, both measured on the wall. */
type Hole = { x: number; y: number; w: number; h: number; panes?: number; door?: boolean };

/** Finished floors sit at FLOOR + n * STOREY. The rooms painted behind the glass use the same heights. */
const FLOOR = 0.2, STOREY = 1.7;
const T = 0.14;

/** Buildings with real openings, frames, slabs, screens and roof equipment. Everything is geometry; nothing is a photo. */
export function createHouses({ box, mesh, add, mat, pbr, env }: Kit) {
  const light = { day: { value: 1 }, night: { value: 0 } };
  const plaster = pbr('#fbf6ed', 'plaster', { normalScale: new THREE.Vector2(0.28, 0.28) }), sand = pbr('#d5cfc2', 'cladding'), grey = pbr('#b9b3a7', 'cladding'), wood = pbr('#94633d', 'timber', { roughness: 0.8 }), paving = pbr('#d3cbbb', 'paving'), roof = pbr('#bdb7aa', 'concrete'), hedge = pbr('#3f7a40', 'foliage');
  const metal = mat('#2a2b29', { roughness: 0.42, metalness: 0.55 }), unit = mat('#d9dbd8', { roughness: 0.55, metalness: 0.2 }), fabric = mat('#f3ecdd', { roughness: 0.95 });
  const solar = mat('#14233c', { roughness: 0.12, metalness: 0.4, envMap: env, envMapIntensity: 0.9 });
  const rail = mat('#cfe0de', { transparent: true, opacity: 0.26, roughness: 0.04, metalness: 0.1, depthWrite: false, envMap: env, envMapIntensity: 0.8 });
  const lamp = mat('#fff3da', { emissive: '#ffc77a', emissiveIntensity: 0 });
  const pool = pbr('#2f93a6', 'ripple', { metalness: 0.15, envMap: env, envMapIntensity: 0.9 });

  // Window glass: it reflects the sky, and behind it each window shows a room with walls, curtains and a sofa.
  const pane = mat('#53666a', { roughness: 0.05, metalness: 0.4, envMap: env, envMapIntensity: 0.75 });
  pane.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, light);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp, wn;').replace('#include <project_vertex>', '#include <project_vertex>\nwp = (modelMatrix * vec4(transformed, 1.)).xyz; wn = mat3(modelMatrix) * objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 wp, wn; uniform float day, night;
float rnd(vec3 p){ return fract(sin(dot(p, vec3(12.7, 78.2, 37.7))) * 4375.5); }
vec3 room(vec3 n, vec3 d){
  vec3 side = abs(n.x) > .5 ? vec3(0., 0., 1.) : vec3(1., 0., 0.); const vec3 size = vec3(1.6, ${STOREY.toFixed(1)}, 1.9);
  vec2 cell = vec2(dot(wp, side) / size.x, (wp.y - ${FLOOR.toFixed(1)}) / size.y), id = floor(cell);
  vec3 q = vec3(fract(cell) * size.xy, 0.), r = vec3(dot(d, side), d.y, max(.06, -dot(d, n))); r.xy += step(abs(r.xy), vec2(1e-4)) * 2e-4;
  vec3 k = (step(0., r) * size - q) / r; float t = min(k.x, min(k.y, k.z)); vec3 h = q + r * t;
  float key = rnd(vec3(id, floor(dot(wp, n)))), deep = h.z / size.z;
  vec3 c = mix(vec3(.62, .57, .5), vec3(.72, .7, .66), key);
  if (t == k.y) c = r.y < 0. ? vec3(.42, .29, .18) : vec3(.8);
  if (h.y < .5 && h.z > 1.1 && abs(h.x - .8) < .55) c = mix(vec3(.3, .33, .32), vec3(.5, .42, .34), key);
  if (t == k.z && abs(h.y - 1.) < .22 && abs(h.x - .8) < .32) c = mix(vec3(.2, .34, .3), vec3(.55, .38, .22), key);
  float on = step(.42, key);
  c *= day * mix(.6, .16, deep) + night * on * vec3(1.5, 1.05, .6) * (1. - .35 * deep);
  float x = q.x + r.x / r.z * .1, w = .16 + .34 * fract(key * 7.); // Curtains
  if (min(x, size.x - x) < w) c = mix(c, vec3(.86, .82, .74) * (.78 + .22 * sin(x * 70.)) * (day * .5 + night * on * vec3(.75, .52, .3)), .86);
  return c;
}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ vec3 n = normalize(wn), d = normalize(wp - cameraPosition); if (abs(n.y) < .5) totalEmissiveRadiance += room(n, d) * (1. - .75 * pow(1. - abs(dot(n, d)), 3.)) * .62; }`);
  };

  // Distant buildings: rows of windows drawn on plain blocks.
  const city = pbr('#e2dccf', 'plaster');
  city.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, light);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp, wn;').replace('#include <project_vertex>', '#include <project_vertex>\nwp = (modelMatrix * vec4(transformed, 1.)).xyz; wn = mat3(modelMatrix) * objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp, wn; uniform float day, night;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
diffuseColor.rgb *= 1. - .6 * night;
if (abs(wn.y) < .5) { vec2 q = vec2(abs(wn.x) > .5 ? wp.z : wp.x, wp.y - .15) / vec2(.62, .8), f = fract(q), e = fwidth(q) + .01;
  float w = smoothstep(.22 - e.x, .22 + e.x, f.x) * smoothstep(.78 + e.x, .78 - e.x, f.x) * smoothstep(.25 - e.y, .25 + e.y, f.y) * smoothstep(.8 + e.y, .8 - e.y, f.y);
  float k = fract(sin(dot(floor(q), vec2(12.98, 78.23))) * 4375.5); diffuseColor.rgb *= 1. - .68 * w; totalEmissiveRadiance += w * night * step(.8, k) * vec3(1., .68, .36) * .22; }`);
  };

  /** One outside wall with its openings cut out, so windows sit back in a real reveal. */
  const face = (p: THREE.Object3D, x: number, y: number, z: number, turn: number, w: number, h: number, m: THREE.Material, holes: Hole[]) => {
    const g = add(new THREE.Group(), x, y, z, p); g.rotation.y = turn;
    const ring = (X: number, Y: number, W: number, H: number) => [new THREE.Vector2(X, Y), new THREE.Vector2(X + W, Y), new THREE.Vector2(X + W, Y + H), new THREE.Vector2(X, Y + H)];
    const s = new THREE.Shape(ring(-w / 2, 0, w, h)); s.holes.push(...holes.map((o) => new THREE.Path(ring(o.x - o.w / 2, o.y, o.w, o.h).reverse())));
    add(mesh(metreUV(new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false })), m), 0, 0, -T, g);
    for (const o of holes) {
      const b = 0.035;
      if (o.door) { box(o.w, o.h, 0.05, wood, o.x, o.y, -0.09, g); box(0.025, 0.42, 0.04, metal, o.x + o.w * 0.34, o.y + 0.42, -0.045, g); continue; }
      box(o.w, o.h, 0.02, pane, o.x, o.y, -0.11, g).castShadow = false;
      for (const k of [-1, 1]) box(b, o.h, 0.06, metal, o.x + k * (o.w - b) / 2, o.y, -0.085, g);
      box(o.w, b, 0.06, metal, o.x, o.y, -0.085, g); box(o.w, b, 0.06, metal, o.x, o.y + o.h - b, -0.085, g);
      const n = o.panes ?? 1; for (let i = 1; i < n; i++) box(0.028, o.h, 0.05, metal, o.x - o.w / 2 + (o.w * i) / n, o.y, -0.085, g);
      if (o.y > 0.1) box(o.w + 0.1, 0.035, T + 0.05, roof, o.x, o.y - 0.035, -T / 2 + 0.03, g);
    }
    return g;
  };
  /** Low wall around a flat roof, with a dark metal cap. */
  const parapet = (p: THREE.Object3D, x: number, y: number, z: number, w: number, d: number, h = 0.26) => {
    box(w - 0.1, 0.03, d - 0.1, roof, x, y, z, p);
    for (const k of [-1, 1]) { box(w, h, 0.1, plaster, x, y, z + k * (d - 0.1) / 2, p); box(0.1, h, d, plaster, x + k * (w - 0.1) / 2, y, z, p); box(w + 0.04, 0.025, 0.14, metal, x, y + h, z + k * (d - 0.1) / 2, p); box(0.14, 0.025, d + 0.04, metal, x + k * (w - 0.1) / 2, y + h, z, p); }
  };
  const cooler = (p: THREE.Object3D, x: number, y: number, z: number) => { box(0.46, 0.06, 0.3, metal, x, y, z, p); box(0.5, 0.42, 0.3, unit, x, y + 0.06, z, p); add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 20).rotateX(Math.PI / 2), metal), x - 0.06, y + 0.27, z + 0.155, p); };
  const panels = (p: THREE.Object3D, x: number, y: number, z: number, n: number) => { for (let i = 0; i < n; i++) { const o = box(0.52, 0.025, 0.85, solar, x + i * 0.56, y + 0.14, z, p); o.rotation.x = 0.32; const e = box(0.55, 0.018, 0.88, unit, x + i * 0.56, y + 0.128, z, p); e.rotation.x = 0.32; box(0.03, 0.26, 0.03, metal, x + i * 0.56, y, z - 0.3, p); } };
  const battens = (p: THREE.Object3D, x0: number, x1: number, y: number, z: number, h: number) => { const n = Math.round(Math.abs(x1 - x0) / 0.09); for (let i = 0; i <= n; i++) box(0.04, h, 0.06, wood, x0 + ((x1 - x0) * i) / n, y, z, p); };
  const balcony = (p: THREE.Object3D, x: number, y: number, z: number, w: number, d: number) => { box(w, 0.42, d, rail, x, y, z, p).castShadow = false; box(w + 0.02, 0.03, d + 0.03, metal, x, y + 0.42, z, p); };
  const lounger = (p: THREE.Object3D, x: number, y: number, z: number, m: number) => { box(0.72, 0.05, 0.3, wood, x, y + 0.1, z, p); box(0.52, 0.06, 0.27, fabric, x + 0.09 * m, y + 0.15, z, p); const b = box(0.32, 0.06, 0.27, fabric, x - 0.28 * m, y + 0.2, z, p); b.rotation.z = -0.7 * m; for (const k of [-0.3, 0.3]) box(0.04, 0.1, 0.26, metal, x + k, y, z, p); };

  /** Two storeys with an overhanging bedroom, roof terrace, pergola and pool. `m` = -1 mirrors the plan. Front is +z. */
  const villa = (g: THREE.Object3D, m: number, kind: number) => {
    const stoneFace = kind % 2 ? grey : sand, q = Math.PI / 2, up = FLOOR + STOREY;
    box(4.1, 0.1, 3.1, roof, -0.5 * m, 0.1, -1.1, g);
    // Ground floor: stone front, plaster sides
    face(g, -0.5 * m, FLOOR, 0.4, 0, 4.02, STOREY - 0.14, stoneFace, [{ x: 0.95 * m, y: 0.02, w: 1.75, h: 1.34, panes: 3 }, { x: -0.52 * m, y: 0.02, w: 0.56, h: 1.3, door: true }, { x: -1.42 * m, y: 0.36, w: 0.7, h: 0.98, panes: 2 }]);
    face(g, 1.5 * m, FLOOR, -1.1, q * m, 2.98, STOREY - 0.14, plaster, [{ x: -0.55 * m, y: 0.02, w: 1.3, h: 1.34, panes: 2 }, { x: 0.9 * m, y: 0.5, w: 0.5, h: 0.8 }]);
    face(g, -2.5 * m, FLOOR, -1.1, -q * m, 2.98, STOREY - 0.14, plaster, [{ x: -0.7, y: 0.45, w: 0.9, h: 0.85, panes: 2 }, { x: 0.7, y: 0.45, w: 0.9, h: 0.85, panes: 2 }]);
    face(g, -0.5 * m, FLOOR, -2.6, Math.PI, 4, STOREY - 0.14, plaster, [{ x: -1, y: 0.4, w: 1.1, h: 0.9, panes: 2 }, { x: 0.9, y: 0.4, w: 0.8, h: 0.9, panes: 2 }]);
    box(4.16, 0.15, 3.16, plaster, -0.5 * m, up - 0.15, -1.1, g); box(3.14, 0.15, 0.5, plaster, -1 * m, up - 0.15, 0.6, g);
    battens(g, -2.3 * m, 0.4 * m, up - 0.2, 0.62, 0.05); box(2.2, 0.02, 0.05, lamp, -1 * m, up - 0.17, 0.48, g);
    // Upper floor: bedroom box in plaster, one window behind a timber screen
    face(g, -1 * m, up, 0.8, 0, 3.02, 1.52, plaster, [{ x: -0.62 * m, y: 0.12, w: 1.35, h: 1.16, panes: 2 }, { x: 0.78 * m, y: 0.12, w: 0.95, h: 1.16, panes: 2 }]);
    battens(g, -0.72 * m, 0.36 * m, up + 0.04, 0.85, 1.4); for (const y of [up + 0.05, up + 1.38]) box(1.16, 0.04, 0.03, metal, -0.18 * m, y, 0.82, g);
    face(g, 0.5 * m, up, -0.9, q * m, 3.38, 1.52, plaster, [{ x: 0.35 * m, y: 0.02, w: 1.5, h: 1.28, panes: 2 }]);
    face(g, -2.5 * m, up, -0.9, -q * m, 3.38, 1.52, plaster, [{ x: 0.7 * m, y: 0.3, w: 0.8, h: 0.9 }, { x: -0.8 * m, y: 0.3, w: 0.8, h: 0.9 }]);
    face(g, -1 * m, up, -2.6, Math.PI, 3, 1.52, plaster, [{ x: 0, y: 0.35, w: 1.5, h: 0.85, panes: 3 }]);
    box(3.24, 0.12, 3.64, plaster, -1 * m, up + 1.52, -0.9, g); parapet(g, -1 * m, up + 1.64, -0.9, 3.1, 3.5, 0.2);
    cooler(g, -2 * m, up + 1.66, -2); cooler(g, -1.35 * m, up + 1.66, -2); panels(g, kind % 3 ? -1.7 * m - (m < 0 ? 1.4 : 0) : -1.9 * m - (m < 0 ? 1.7 : 0), up + 1.66, -0.5, kind % 3 ? 3 : 4);
    // Roof terrace over the living room
    box(1.02, 0.03, 3, wood, 1 * m, up, -1.1, g); balcony(g, 1 * m, up, 0.36, 1, 0.02); balcony(g, 1.47 * m, up, -1.1, 0.02, 2.96); box(0.62, 0.18, 0.24, stoneFace, 0.95 * m, up + 0.03, -2.4, g); box(0.58, 0.16, 0.2, hedge, 0.95 * m, up + 0.2, -2.4, g);
    // Terrace and pool, with a real step down to the water
    box(3.3, 0.1, 0.72, paving, 1.4 * m, 0.1, 0.76, g); box(3.3, 0.1, 0.36, paving, 1.4 * m, 0.1, 2.48, g); box(0.42, 0.1, 1.2, paving, -0.04 * m, 0.1, 1.71, g); box(0.42, 0.1, 1.2, paving, 2.84 * m, 0.1, 1.71, g);
    box(2.48, 0.03, 1.2, pool, 1.4 * m, 0.1, 1.71, g).castShadow = false;
    lounger(g, 0.75 * m, 0.2, 0.95, m); lounger(g, 1.75 * m, 0.2, 0.95, m);
    for (let i = 0; i < 4; i++) box(0.72, 0.05, 0.4, paving, -1.02 * m, 0.1, 0.85 + i * 0.6, g);
    // Pergola beside the living room
    box(1.4, 0.1, 2, paving, 2.24 * m, 0.1, -1.3, g);
    for (const x of [1.7, 2.8]) for (const z of [-2.15, -0.45]) box(0.07, 1.45, 0.07, metal, x * m, 0.2, z, g);
    for (const x of [1.7, 2.8]) box(0.07, 0.1, 1.95, metal, x * m, 1.62, -1.3, g);
    for (let i = 0; i < 11; i++) box(1.35, 0.09, 0.045, wood, 2.25 * m, 1.72, -2.2 + i * 0.18, g);
    box(0.85, 0.04, 0.5, wood, 2.25 * m, 0.56, -1.3, g); box(0.1, 0.36, 0.1, metal, 2.25 * m, 0.2, -1.3, g); for (const z of [-1.75, -0.85]) box(0.7, 0.05, 0.2, fabric, 2.25 * m, 0.42, z, g);
    // Garden edges
    for (const x of [-3.2, 3.2]) box(0.2, 0.46, 5.9, hedge, x, 0.08, -0.2, g);
    box(6.5, 0.8, 0.1, plaster, 0, 0.05, -3.14, g); box(6.54, 0.035, 0.15, roof, 0, 0.85, -3.14, g);
    box(1.1, 0.22, 0.3, hedge, -2.15 * m, 0.1, 0.62, g);
    for (const x of [-0.7, -1.4]) box(0.05, 0.13, 0.05, lamp, x * m, 1.25, 0.43, g);
  };

  /** Head office. Front is +z. */
  const office = (g: THREE.Object3D) => {
    const q = Math.PI / 2, up = FLOOR + STOREY;
    box(8, 0.2, 7, paving, 0, 0, 0, g);
    face(g, 0, FLOOR, 2.3, 0, 6.42, STOREY - 0.12, sand, [{ x: -1.05, y: 0.06, w: 3.9, h: 1.36, panes: 6 }, { x: 2.1, y: 0.02, w: 1.2, h: 1.38, panes: 2 }]);
    for (const s of [-1, 1]) face(g, 3.2 * s, FLOOR, 0, q * s, 4.58, STOREY - 0.12, plaster, [-1.45, 0, 1.45].map((x) => ({ x, y: 0.35, w: 1.05, h: 1, panes: 2 })));
    face(g, 0, FLOOR, -2.3, Math.PI, 6.4, STOREY - 0.12, plaster, [-2.2, -0.75, 0.75, 2.2].map((x) => ({ x, y: 0.4, w: 1, h: 0.9, panes: 2 })));
    box(7.2, 0.2, 5.5, plaster, 0.3, up - 0.12, 0.15, g); box(7.24, 0.05, 5.54, metal, 0.3, up - 0.14, 0.15, g);
    for (let i = 0; i < 12; i++) box(0.06, STOREY - 0.14, 0.2, wood, -3.05 + i * 0.36, FLOOR, 2.62, g);
    for (const x of [1.35, 3.6]) box(0.1, STOREY - 0.14, 0.1, metal, x, FLOOR, 2.65, g);
    box(5, 0.02, 0.06, lamp, -0.6, up - 0.16, 2.5, g);
    const y = up + 0.08;
    face(g, -0.9, y, 1.8, 0, 4.42, 1.6, plaster, [{ x: 0, y: 0.22, w: 3.7, h: 1.08, panes: 6 }]);
    for (const s of [-1, 1]) face(g, -0.9 + 2.2 * s, y, -0.2, q * s, 3.98, 1.6, plaster, [-0.95, 0.95].map((x) => ({ x, y: 0.22, w: 1.5, h: 1.08, panes: 3 })));
    face(g, -0.9, y, -2.2, Math.PI, 4.4, 1.6, plaster, [-1.1, 1.1].map((x) => ({ x, y: 0.3, w: 1.4, h: 0.95, panes: 2 })));
    for (let i = 0; i < 5; i++) box(3.9, 0.035, 0.16, wood, -0.9, y + 0.98 + i * 0.09, 1.92, g);
    box(5, 0.14, 4.6, plaster, -0.9, y + 1.6, -0.2, g); parapet(g, -0.9, y + 1.74, -0.2, 4.8, 4.4, 0.2);
    for (let i = 0; i < 3; i++) cooler(g, -2.5 + i * 0.7, y + 1.77, -1.8); panels(g, -2.4, y + 1.77, 0.2, 6); panels(g, -2.4, y + 1.77, 1.15, 6);
    balcony(g, 2.55, y, 2.78, 2.6, 0.02); balcony(g, 3.8, y, 0.2, 0.02, 5.1); cooler(g, 2.4, y, -1.9);
    box(1.4, 0.1, 1.4, paving, 2.1, 0, 3.9, g); box(1.5, 0.3, 0.5, sand, -1.6, 0.2, 3.15, g); box(1.42, 0.24, 0.42, hedge, -1.6, 0.48, 3.15, g);
  };

  return {
    villa, office, city, metal, paving, plaster, sand, wood, roof, unit, lamp, hedge, solar, pool, face, parapet, cooler, panels, battens,
    /** Rooms by day, lamps by night. */
    glow: (evening: number, night: number) => { light.day.value = 1 - night; light.night.value = Math.min(1, evening * 0.3 + night); lamp.emissiveIntensity = evening * 0.5 + night * 1.6; pane.envMapIntensity = 0.75 - night * 0.62; rail.envMapIntensity = solar.envMapIntensity = pool.envMapIntensity = 0.85 - night * 0.7; },
  };
}
