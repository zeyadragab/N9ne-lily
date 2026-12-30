import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createHouses } from './houses';
import { createLife } from './life';
import { createLens, gradeColor, type Grade, type Mode } from './lens';
import { metreUV, surfaces } from './surfaces';
import { createYard } from './yard';

/** Stops of the working day, in scroll order. Index 0 is the opening view. */
export const STOPS = ['hero', 'crm', 'stock', 'camera', 'supply', 'crew', 'finance', 'care', 'ai', 'all'] as const;
type V3 = [number, number, number];
type Shot = { pos: V3; at: V3; sky: string; sun: string; power: number; dir: V3; fill: number };

const shots: Shot[] = [
  { pos: [2, 38, 82], at: [7, 9, 0], sky: '#d9e9f3', sun: '#ffecd0', power: 2.3, dir: [-38, 27, 18], fill: 1.36 },
  { pos: [10.6, 11.6, 13.7], at: [-6, 1.8, -9], sky: '#e3eef4', sun: '#ffe4c0', power: 2.20, dir: [-34, 20, 22], fill: 1.20 },
  { pos: [-10, 27, 35], at: [-15, 0, 1], sky: '#e4f0f2', sun: '#ffecd0', power: 2.28, dir: [-30, 28, 20], fill: 1.28 },
  { pos: [2.2, 19.6, 50.5], at: [1.9, 0.4, 11], sky: '#e2f0f5', sun: '#fff0d8', power: 2.28, dir: [-14, 34, 26], fill: 1.36 },
  { pos: [17, 40, 54], at: [22, 0, 3], sky: '#e0eff6', sun: '#ffffff', power: 2.36, dir: [6, 44, 22], fill: 1.36 },
  { pos: [48.6, 8.7, 7.6], at: [37.5, 0.6, -8.5], sky: '#e0eff6', sun: '#ffffff', power: 2.36, dir: [16, 42, 24], fill: 1.36 },
  { pos: [66, 25, 27], at: [39, 0, -8], sky: '#e2eff5', sun: '#fff7ea', power: 2.36, dir: [26, 36, 22], fill: 1.36 },
  { pos: [31, 13, 14], at: [42, 0, -11], sky: '#e8f0f2', sun: '#fff0d6', power: 2.28, dir: [38, 24, 22], fill: 1.28 },
  { pos: [-24, 12, 14], at: [-6, 2, -9], sky: '#e4ebf1', sun: '#ffdcb4', power: 2.3, dir: [38, 19, 22], fill: 1.24 },
  { pos: [6, 50, 80], at: [8, 6, 0], sky: '#0d1c17', sun: '#8fb7d8', power: 0.7, dir: [20, 40, -10], fill: 0.55 },
];

/** Colour grade and cloud cover for each stop: fresh morning, clean midday, soft evening, cool night. */
const dawn: Grade = { gain: [1.01, 1.005, 1], lift: [0.004, 0.005, 0.01], sat: 1.08, con: 1.08 }, day: Grade = { gain: [1.01, 1.01, 1], lift: [0, 0.003, 0.006], sat: 1.1, con: 1.12 }, dusk: Grade = { gain: [1.015, 1, 0.98], lift: [0.006, 0.005, 0.01], sat: 1.04, con: 1.1 }, dark: Grade = { gain: [0.94, 1, 1.05], lift: [0, 0.002, 0.004], sat: 1, con: 1.04 };
const grades = [dawn, dawn, dawn, day, day, day, day, dusk, dusk, dark];
const cover = [0.8, 0.6, 0, 0, 0.45, 0.6, 0.45, 0, 0.6, 0.9];

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const span = (n: number, a: number, b: number) => { const t = clamp((n - a) / (b - a)); return t * t * (3 - 2 * t); };

/** `eye` places the camera freely. Used only to shoot the pictures of the systems section (open the page with ?stats). */
export type Frame = { cam: number; acts: number[]; eye?: { pos: V3; at: V3; fov?: number } };
export type Mark = { x: number; y: number; w: number; h: number; on: boolean };
export type World = Awaited<ReturnType<typeof createWorld>>;

export async function createWorld(canvas: HTMLCanvasElement) {
  const phone = innerWidth < 861;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
  const soft = /swiftshader|llvmpipe|basic render/i.test(info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '');
  // Quality while moving steps down by itself when frames are slow: 4 every pixel of the screen up to 4K, 3 full, 2 lower resolution, 1 also no motion blur, 0 (no graphics chip) no clouds.
  // At rest every level above 0 shows one sharp picture, up to 4K.
  const floor = soft ? 0 : 1;
  let level = soft ? 0 : phone || (navigator.hardwareConcurrency || 8) <= 4 ? 2 : devicePixelRatio > 1.3 || innerWidth > 2000 ? 4 : 3;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NoToneMapping;
  const lens = await createLens(renderer, soft ? 0 : 2);
  const skin = await surfaces(phone || soft ? 128 : 256, Math.min(8, renderer.capabilities.getMaxAnisotropy()), phone || soft ? 1 : 2);
  const scene = new THREE.Scene();
  const sky = new THREE.Color(shots[0].sky);
  scene.background = sky;
  const fog = new THREE.Fog(sky, 60, 160);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 400);
  const sun = new THREE.DirectionalLight('#fff', 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone || soft ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 42, bottom: -42, near: 1, far: 160 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 2.2;
  const fill = new THREE.HemisphereLight('#ffffff', '#cdd9bf', 1.6);
  scene.add(sun, sun.target, fill);

  // Image-based light: a small painted sky, so glass, water and paint have something to reflect.
  const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n = normalize(d); vec3 c = mix(vec3(1., .96, .9), vec3(.5, .68, .9), smoothstep(0., .7, n.y)); c = mix(c, vec3(.3, .37, .23), smoothstep(.04, -.12, n.y)); c += vec3(5., 4.3, 3.4) * pow(max(0., dot(n, normalize(vec3(-.5, .5, .4)))), 60.); gl_FragColor = vec4(c, 1.); }' }));
  const pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromScene(new THREE.Scene().add(dome));
  scene.environment = env.texture; pmrem.dispose(); dome.geometry.dispose(); dome.material.dispose();

  /* Materials: an architect's model. Card white, planted green, dark glass. */
  const mat = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, ...o });
  const pbr = (color: string, kind: Parameters<typeof skin.get>[0], o: THREE.MeshStandardMaterialParameters = {}) => mat(color, { ...skin.get(kind), roughness: 1, ...o });
  const card2 = pbr('#e4e0d5', 'plaster'), stone = pbr('#cbc5b7', 'concrete'), soil = pbr('#80634a', 'soil'), trunk = pbr('#8a6d4f', 'bark'), road = pbr('#8d8b85', 'asphalt');
  const line = mat('#f2f0e8', { roughness: 0.8 });
  const live = new THREE.MeshBasicMaterial({ color: '#1f9d4d', toneMapped: false });

  const root = new THREE.Group();
  scene.add(root);
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0, p: THREE.Object3D = root) => { o.position.set(x, y, z); p.add(o); return o; };
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
  // Soft edges catch the light. Thin parts stay simple.
  const block = (w: number, h: number, d: number) => { const t = Math.min(w, h, d); return t < 0.12 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, Math.min(0.05, t * 0.2)); };
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, p?: THREE.Object3D) => add(mesh(metreUV(block(w, h, d)), m), x, y + h / 2, z, p);
  /** Joins the still parts of a group into one mesh per material, so hundreds of boxes cost a few draw calls. */
  const bake = (group: THREE.Object3D, moving: Set<THREE.Object3D> = new Set(), world = false) => {
    group.updateMatrixWorld(true);
    const inv = group.matrixWorld.clone().invert(), sets = new Map<string, { m: THREE.Material; cast: boolean; list: THREE.Mesh[] }>();
    const walk = (o: THREE.Object3D) => { for (const c of o.children) { if (moving.has(c)) continue; if (c instanceof THREE.Mesh && !(c instanceof THREE.InstancedMesh)) { const m = c.material as THREE.Material, k = m.uuid + c.castShadow; if (!sets.has(k)) sets.set(k, { m, cast: c.castShadow, list: [] }); sets.get(k)!.list.push(c); } walk(c); } };
    walk(group);
    sets.forEach(({ m, cast, list }) => {
      const parts = list.map((o) => { let g = (o.geometry as THREE.BufferGeometry).clone(); if (g.index) g = g.toNonIndexed(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', m.vertexColors ? 'color' : ''].includes(k)) g.deleteAttribute(k); g.applyMatrix4(o.matrixWorld.clone().premultiply(inv)); return world || !g.attributes.uv ? metreUV(g) : g; });
      const one = mesh(mergeGeometries(parts), m, cast);
      list.forEach((o) => { o.geometry.dispose(); o.removeFromParent(); }); parts.forEach((g) => g.dispose()); group.add(one);
    });
  };

  const kit = { box, mesh, add, mat, pbr, env: env.texture }, houses = createHouses(kit), life = createLife(kit, phone || soft), yard = createYard(kit, houses);

  const groundMat = pbr('#ffffff', 'grass', { normalScale: new THREE.Vector2(0.3, 0.3) });
  // The estate lawn: two scales of the same grass, one turned, slow patches, and soft mowing stripes that fade with distance.
  groundMat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec3 ga = texture2D(map, vMapUv).rgb, gb = texture2D(map, mat2(.8, -.6, .6, .8) * vMapUv * .43).rgb, gc = texture2D(map, mat2(.6, .8, -.8, .6) * vMapUv * .021).rgb; diffuseColor.rgb *= mix(ga, gb, .5) * (1. + (gc.g - .81) * .35); vec2 gm = vMapUv * 2.; float gs = (gm.x * .82 + gm.y * .57) / 2.6, gw = fwidth(gs); diffuseColor.rgb *= 1. + .06 * clamp(sin(gs * 3.14159) * 4., -1., 1.) * (1. - smoothstep(.1, .5, gw)); diffuseColor.rgb *= mix(vec3(1.02, 1., .95), vec3(.98, 1., 1.), smoothstep(.76, .87, gc.g));'); };
  root.add(mesh(metreUV(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2)), groundMat, false));

  /* Planting, instanced */
  const at = (list: { x: number; z: number; s?: number; y?: number; r?: number }[], g: THREE.BufferGeometry, m: THREE.Material, cast = true) => {
    const o = new THREE.InstancedMesh(metreUV(g), m, list.length), d = new THREE.Object3D(), tint = new THREE.Color();
    list.forEach(({ x, z, s = 1, y = 0, r }, i) => { d.position.set(x, y, z); d.rotation.y = r ?? (x * 12.9 + z * 7.3) % 6.28; d.scale.setScalar(s); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (m.vertexColors && !m.userData.plain) o.setColorAt(i, tint.setHSL(0.24 + ((x * 3.1 + z) % 1) * 0.05, 0.25, 0.8 + ((x * 7.7 + z * 3.3) % 1) * 0.13)); });
    o.castShadow = cast; o.receiveShadow = true;
    root.add(o);
  };
  const { shrub, blossom, leaf, flower } = life;
  const palms = (l: { x: number; z: number; s?: number }[]) => { at(l, life.palm.stem.clone(), trunk); at(l, life.palm.top.clone(), leaf); };
  const trees = (l: { x: number; z: number; s?: number }[]) => { at(l, life.tree.stem.clone(), trunk); at(l, life.tree.top.clone(), leaf); };

  /* Real blades of grass. Each patch shares one tuft and takes the colour of its own bed or lawn */
  const tuft = (() => {
    const v: number[] = [], c: number[] = [];
    for (let k = 0; k < 5; k++) { const a = k * 1.26 + 0.3, x = Math.cos(a), z = Math.sin(a), q = 0.035 + k * 0.012, w = 0.024, h = 0.13 + (k % 3) * 0.035; v.push(x * q - z * w, 0, z * q + x * w, x * q + z * w, 0, z * q - x * w, x * q * 2.4, h, z * q * 2.4); c.push(0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 1.2, 1.22, 1.05); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(v.map((_, i) => +(i % 3 === 1)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(30), 2));
    return g;
  })();
  const thick = phone || soft ? 0.4 : 1, blades: { o: THREE.InstancedMesh; full: number }[] = [], fields = new Map<string, THREE.InstancedBufferAttribute>();
  const grass = (w: number, d: number, m: THREE.Material, p: THREE.Object3D, y: number, bare: (x: number, z: number) => boolean = () => false, plan = '') => {
    const key = w + 'x' + d + plan, spots: [number, number, number][] = [];
    for (let i = 0, all = Math.round(w * d * 64 * thick); i < all; i++) { const x = (((i * 0.7548777) % 1) - 0.5) * w, z = (((i * 0.5698403) % 1) - 0.5) * d; if (!bare(x, z)) spots.push([x, z, i]); }
    const n = spots.length;
    const o = new THREE.InstancedMesh(tuft, m, n);
    if (!fields.has(key)) { const e = new THREE.Object3D(); spots.forEach(([x, z, i], k) => { e.position.set(x, 0, z); e.rotation.y = i * 2.4; e.scale.setScalar(0.75 + ((i * 0.381) % 1) * 0.6); e.updateMatrix(); o.setMatrixAt(k, e.matrix); }); fields.set(key, o.instanceMatrix); } else o.instanceMatrix = fields.get(key)!;
    o.receiveShadow = true; o.position.y = y; p.add(o); blades.push({ o, full: n });
    return o;
  };
  const white = (o: THREE.Mesh) => { o.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count * 3).fill(0.82), 3)); return o; };

  /* Ground finishes, laid flat on the lawn */
  const loam = pbr('#5f4a38', 'soil'), gravel = pbr('#c3c3bb', 'concrete');
  const pad = (w: number, d: number, m: THREE.Material, x: number, z: number, h = 0.05) => { const o = add(mesh(metreUV(new THREE.BoxGeometry(w, h, d)), m, false), x, h / 2, z); return o; };
  const ribbon = (c: THREE.Curve<THREE.Vector3>, half: number, y: number, m: THREE.Material, n: number) => {
    const v: number[] = [], ix: number[] = [];
    for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n); v.push(p.x + t.z * half, y, p.z - t.x * half, p.x - t.z * half, y, p.z + t.x * half); if (i < n) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
    root.add(mesh(metreUV(g), m, false));
  };

  /* Nursery: 30 turf beds, the last 8 are reserved for order 1047 */
  const beds: { m: THREE.MeshStandardMaterial; o: THREE.Mesh }[] = [];
  const turf = new THREE.Color('#5c9f4e'), held = new THREE.Color('#d9a02f');
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
    const x = -23 + c * 3.1, z = -3.4 + r * 2.35;
    box(2.7, 0.16, 1.9, soil, x, 0, z);
    const m = pbr('#4f9a55', 'grass', { vertexColors: true }), o = white(box(2.5, 0.22, 1.7, m, x, 0.14, z));
    grass(2.4, 1.6, m, o, 0.1); beds.push({ m, o });
  }
  // Dark growing soil under the beds, pale gravel under the tunnels, stone paths between them.
  pad(19.6, 12.6, loam, -15.25, 1.3); pad(13.6, 11, gravel, -19.1, -12.4);
  pad(20.2, 1.1, houses.paving, -15.2, -5.75, 0.07); pad(1.5, 14, houses.paving, -4.5, 2.2, 0.07); pad(19.6, 0.9, houses.paving, -15.25, 8.05, 0.07);
  for (let i = 0; i < 3; i++) yard.tunnel(add(new THREE.Group(), -23.4 + i * 4.3, 0, -12.5));
  yard.tank(add(new THREE.Group(), -11.6, 0, -15.4));
  at(Array.from({ length: 60 }, (_, i) => ({ x: -24.18 + Math.floor(i / 20) * 4.3 + (i % 2) * 1.56, z: -16.2 + Math.floor((i % 20) / 2) * 0.82, s: 0.8, y: 0.12 })), shrub, leaf);
  palms(Array.from({ length: 9 }, (_, i) => ({ x: -25 + i * 2.7, z: 16.2, s: 0.9 + (i % 3) * 0.1 })));
  trees([[-29, -14], [-29, -6], [-29, 3], [-28.5, 10], [-12, -19], [-5, -18], [1, -17], [-1.5, -3]].map(([x, z], i) => ({ x, z, s: 1 + (i % 3) * 0.18 })));

  /* Head office and store building */
  const office = add(new THREE.Group(), -6, 0, -9);
  houses.office(office);
  at([[-9.4, -5.1], [-8.5, -5], [-7.6, -5.1], [-2, -10], [-2, -8.8], [-2, -11.2]].map(([x, z]) => ({ x, z })), shrub, leaf);

  /* Fence, gate and gate camera. The road passes at z = 11 */
  const posts: { x: number; z: number }[] = [];
  for (let z = -21; z <= 20; z += 1.5) if (Math.abs(z - 11) > 3) posts.push({ x: 2, z });
  for (let x = -31; x < 2; x += 1.5) posts.push({ x, z: -21 }, { x, z: 20 });
  at(posts, new THREE.BoxGeometry(0.1, 1.2, 0.1).translate(0, 0.6, 0), card2);
  const rail = (w: number, d: number, x: number, z: number) => [0.45, 1].forEach((y) => box(w, 0.05, d, card2, x, y, z));
  rail(0.05, 29, 2, -6.5); rail(0.05, 6, 2, 17); rail(33, 0.05, -14.5, -21); rail(33, 0.05, -14.5, 20);
  const arm = yard.gate(root);
  yard.cameras(root);

  /* Road */
  const curve = new THREE.CatmullRomCurve3([[-27, 11], [-14, 11], [2, 11], [13, 11], [22, 7.5], [29, 0], [37, -3.4], [54, -3.6]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const length = curve.getLength();
  ribbon(curve, 1.7, 0.03, road, 160);
  for (const side of [-1, 1]) { const pts = Array.from({ length: 61 }, (_, i) => { const q = curve.getPointAt(i / 60), t = curve.getTangentAt(i / 60); return new THREE.Vector3(q.x + t.z * 1.78 * side, 0.03, q.z - t.x * 1.78 * side); }); root.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.09, 5), stone, false)); }
  for (let i = 1; i < 44; i++) { const u = i / 44, p = curve.getPointAt(u), t = curve.getTangentAt(u), d = box(0.85, 0.02, 0.07, line, p.x, 0.035, p.z); d.castShadow = false; d.rotation.y = Math.atan2(-t.z, t.x); }
  trees([[8, 6.5], [12, 6.6], [16, 5.6], [26, 8.5], [30, 5.4], [22, 1.5]].map(([x, z], i) => ({ x, z, s: 0.9 + (i % 2) * 0.2 })));

  /* The estate: planted roadsides, a park with a lake between the nursery and the homes, and trees all around */
  type Spot = { x: number; z: number; s: number };
  const green: Spot[] = [], pink: Spot[] = [], violet: Spot[] = [];
  for (const side of [-1, 1]) for (let d = 1.5, k = 0; d < length - 1; d += 0.72, k++) {
    const p = curve.getPointAt(d / length), t = curve.getTangentAt(d / length), x = p.x + t.z * 2.5 * side, z = p.z - t.x * 2.5 * side;
    // Keep the gate, the showroom path and the pavement of the homes clear.
    if ((x > -1.6 && x < 5) || (z > 11 && x > 8.4 && x < 11.6) || (x < -3.4 && x > -5.6 && z < 11) || x > 31.5) continue;
    (k % 14 < 4 ? pink : k % 14 > 6 && k % 14 < 11 ? violet : green).push({ x, z, s: 0.62 + ((k * 7) % 5) * 0.05 });
  }
  const bed = (x: number, z: number, r: number, inner: Spot[], outer: Spot[]) => {
    add(mesh(metreUV(new THREE.CylinderGeometry(r, r, 0.08, 40)), loam, false), x, 0.04, z);
    for (let k = 0, n = Math.round(r * 7); k < n; k++) { const a = (k / n) * 6.283; outer.push({ x: x + Math.cos(a) * (r - 0.35), z: z + Math.sin(a) * (r - 0.35), s: 0.55 }); }
    for (let k = 0, n = Math.round(r * r * 3); k < n; k++) { const a = k * 2.4, q = Math.sqrt((k + 0.5) / n) * (r - 0.85); inner.push({ x: x + Math.cos(a) * q, z: z + Math.sin(a) * q, s: 0.72 }); }
  };
  bed(8.6, -3.4, 1.7, pink, green); bed(21.4, -13.2, 1.9, violet, pink); bed(6.4, -14.6, 1.6, violet, green); bed(19.6, 13.6, 1.8, pink, violet); bed(-9.5, 23.4, 1.7, violet, pink); bed(15.4, 27, 1.7, pink, green);
  const walk = (l: [number, number][]) => ribbon(new THREE.CatmullRomCurve3(l.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'), 0.62, 0.045, houses.paving, 70);
  walk([[6.2, 8.9], [6, 3], [6.2, -3], [9.4, -7.6], [15, -9.4], [21, -8.6], [26, -6.5], [31.8, -6.05]]); walk([[8.6, -7], [7.6, -12], [9.2, -18.6], [14.6, -20.6], [20, -18.6], [22.6, -11.4], [22, -8.4]]); pad(2.2, 3.1, houses.paving, 10, 14.2, 0.07);
  // The lake: water inside a rim of pale stone
  const shore = new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * 6.283, r = 1 + 0.16 * Math.sin(a * 2 + 0.6) + 0.07 * Math.sin(a * 3); return new THREE.Vector3(14.6 + Math.cos(a) * 4.3 * r, 0.05, -14.4 + Math.sin(a) * 3 * r); }), true);
  const lake = new THREE.ShapeGeometry(new THREE.Shape(shore.getSpacedPoints(90).map((q) => new THREE.Vector2(q.x, -q.z)))).rotateX(-Math.PI / 2);
  add(mesh(metreUV(lake), houses.pool, false), 0, 0.06, 0); root.add(mesh(new THREE.TubeGeometry(shore, 120, 0.14, 7, true), stone, false));
  for (let k = 0; k < 16; k++) { const q = shore.getPointAt(((k * 0.618) % 1) * 0.98); green.push({ x: q.x + (q.x - 14.6) * 0.13, z: q.z + (q.z + 14.4) * 0.16, s: 0.6 + (k % 3) * 0.12 }); }
  at(green, life.clump, leaf, false); at(pink, life.pinks, flower, false); at(violet, life.violets, flower, false);
  const wood: Spot[] = ([[10.5, -11.4], [20.4, -21.6], [8.2, -21.4], [13.6, -23.4], [4.6, -9.6], [4.8, -18.8], [24.4, -16.6], [25, -21.6], [17.8, -5.4], [12.2, -4.6], [23.6, -3.2],
    [-34, -17], [-37, -8], [-34, 0], [-39, 5], [-35, 12], [-42, -14], [-44, -3], [-33, 22], [-39, 20],
    [-33, -26], [-27, -25], [-20, -27], [-14, -24.6], [-8, -27], [-2, -25], [3, -28], [-24, -32], [-11, -33], [0, -34], [-36, -33],
    [-26, 25], [-19, 27], [-13, 24.6], [-30, 31], [22, 21], [27, 17.4], [31, 22], [36, 16.6], [26, 27], [40, 22], [46, 18], [52, 22], [25.4, 12.4],
    [59, -20], [61, -12], [59.6, -4], [62, 4], [58.6, 10], [66, -8], [67, -18]] as [number, number][]).map(([x, z], i) => ({ x, z, s: 0.92 + ((i * 7) % 6) * 0.1 }));
  for (let k = 0; k < 13; k++) wood.push({ x: 6 + k * 4.9, z: -26.4 - (k % 2) * 0.9, s: 0.95 + (k % 3) * 0.12 });
  at(wood, life.tree.stem.clone(), trunk); at(wood, life.tree.far, leaf);
  // Pavements along the homes
  pad(24.4, 1.4, houses.paving, 43.6, -6.05, 0.07); pad(27.6, 1.7, houses.paving, 40.8, -14.25, 0.07); pad(22, 1.5, houses.paving, 45, -0.72, 0.07);

  /* The developer's compound. Lawns turn green as the order is delivered */
  const lawns: { m: THREE.MeshStandardMaterial; o: THREE.InstancedMesh }[] = [];
  const bare = new THREE.Color('#8a6e52');
  // Grass stays off the house, the terrace, the path and the pergola.
  const built = (m: number) => (x: number, z: number) => { const a = x * m; return (a > -2.6 && a < 1.6 && z < 0.55) || (a > -0.3 && a < 3.1 && z > 0.35 && z < 2.72) || (a > 1.5 && a < 3 && z > -2.35 && z < -0.25) || (a > -1.45 && a < -0.6 && z > 0.5 && z < 2.95) || (a < -1.5 && a > -2.75 && z < 0.8); };
  const villa = (x: number, z: number, f: number, m: number, kind: number) => {
    const g = add(new THREE.Group(), x, 0, z); g.rotation.y = f < 0 ? Math.PI : 0;
    const l = pbr('#8a6e52', 'grass', { vertexColors: true }), base = white(box(6.6, 0.1, 6.4, l, 0, 0, 0, g)); lawns.push({ m: l, o: grass(6.2, 6, l, base, 0.04, built(m), `m${m}`) });
    houses.villa(g, m, kind);
  };
  const plots = [29.5, 37, 44.5, 52], hand = (i: number) => (i % 2 ? -1 : 1);
  plots.forEach((x, i) => { villa(x, -10, 1, hand(i), i); villa(x, -18.5, 1, -hand(i), i + 1); if (i) villa(x, 3.6, -1, hand(i), i + 2); });
  palms([[33.2, -7.2], [40.7, -7.2], [48.2, -7.2], [33.2, -15], [40.7, -15], [48.2, -15], [40.7, 1], [48.3, 1]].map(([x, z]) => ({ x, z, s: 0.85 })));
  at([[27, -7.4], [35, -7.3], [42.4, -7.4], [50, -7.3], [34.6, -8], [42, -8.1], [49.5, -8]].map(([x, z]) => ({ x, z, s: 0.9 })), shrub, leaf);
  at(plots.flatMap((x, i) => [-10, -18.5, ...(i ? [3.6] : [])].flatMap((z) => [-3.2, 3.2].map((k) => ({ x: x + k, z: z + (z > 0 ? 0.2 : -0.2), r: 0 })))), life.hedge(), leaf);
  // Quiet blocks further away, so the compound sits in a city.
  for (let i = 0; i < 26; i++) { const x = 8 + ((i * 37) % 60), z = -30 - ((i * 23) % 22); box(3 + (i % 3), 1.5 + ((i * 7) % 5), 3 + (i % 2) * 2, houses.city, x, 0, z); }

  /* Crews on site, and the irrigation network under the lawns */
  const people: { x: number; z: number }[] = [[33.6, -6.6], [35.2, -6.2], [36.4, -7], [38.6, -6.4], [39.4, -7.2], [41.6, -6.5], [31.4, -6.3], [43.4, -6.8], [34.2, 0.4], [44, 0.6]].map(([x, z]) => ({ x, z }));
  // Most dig or lay turf, two supervise. Each one turns its own way.
  const job = [0, 1, 2, 0, 1, 0, 1, 0, 1, 2];
  life.people.forEach((g, k) => at(people.map((q, i) => ({ ...q, y: q.z < -6.8 || q.z > 0.4 ? 0.1 : 0.01, r: [2.6, 3.5, 0.6, 2.9, 3.3, -2.4, 2.2, 3.9, 0.4, 2.4][i], job: job[i] })).filter((q) => q.job === k), g, life.cloth));
  const water = new THREE.MeshBasicMaterial({ color: '#3d9fd0', transparent: true, opacity: 0, toneMapped: false });
  const spray = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const pipe = (w: number, d: number, x: number, z: number) => { const o = add(new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), water), x, 0.2, z); o.renderOrder = 1; };
  pipe(27, 0.07, 40.7, -6.95); pipe(27, 0.07, 40.7, -14.3);
  const heads: THREE.Object3D[] = [];
  for (const [i, x] of plots.entries()) for (const z of [-10, -18.5]) {
    const m = hand(i) * (z < -15 ? -1 : 1);
    pipe(0.07, 5.2, x + 2.98 * m, z + 0.6);
    const h = add(new THREE.Group(), x - 2.1 * m, 0.15, z + 1.9); heads.push(h);
    for (let k = 0; k < 7; k++) { const j = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(0.75, 1.5, 0), new THREE.Vector3(1.6, 0, 0)), 14, 0.022, 5), spray); j.rotation.y = (k / 7) * Math.PI * 2; h.add(j); }
  }

  /* Showroom */
  const shop = add(new THREE.Group(), 10, 0, 19);
  yard.showroom(shop);
  const pots = Array.from({ length: 12 }, (_, i) => ({ x: 6.8 + (i % 6) * 1.25, z: 21.15 + Math.floor(i / 6) * 0.85, s: 0.75, y: i < 6 ? 0.76 : 0.45 }));
  at(pots.map((p) => ({ ...p, s: 1, y: p.y - 0.3 })), yard.pot(), yard.clay);
  at([1.35, 2.95].map((x) => ({ x: x + 10, z: 20.12, s: 0.6, y: 0.45 })), shrub.clone(), leaf);
  at(pots, shrub, leaf); at(pots.filter((_, i) => i % 3 === 0).map((p) => ({ ...p, y: p.y + 0.17, s: 0.72 })), blossom, flower);

  /* Trucks: four for order 1047, and one with no permit */
  // One truck is modelled and joined into a few meshes; the other four share its geometry.
  const pattern = new THREE.Group(), load = new THREE.Group(), axles = life.truck(pattern, load);
  pattern.add(load); bake(pattern, new Set<THREE.Object3D>([load, ...axles])); bake(load); axles.forEach((a) => bake(a));
  load.name = 'load'; axles.forEach((a) => { a.name = 'axle'; });
  const makeTruck = () => { const g = pattern.clone(); root.add(g); return { g, cargo: g.getObjectByName('load')!, wheels: g.children.filter((o) => o.name === 'axle') }; };
  const trucks = Array.from({ length: 5 }, makeTruck);

  /* Data links from every department to the head office */
  const hub = new THREE.Vector3(-6.9, 4, -9.2);
  const links = ([[2, [-15, 0.5, 1.3]], [3, [2, 1, 8.2]], [4, [28, 0.4, 0.6]], [5, [37, 1, -7]], [7, [45, 2.6, -11]]] as [number, V3][]).map(([stop, e]) => {
    const end = new THREE.Vector3(...e), mid = hub.clone().lerp(end, 0.5); mid.y = 4 + hub.distanceTo(end) * 0.2;
    const c = new THREE.QuadraticBezierCurve3(end, mid, hub), o = new THREE.Mesh(new THREE.TubeGeometry(c, 70, 0.038, 6), live), dot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 14), live);
    root.add(o, dot);
    return { stop, c, o, dot, n: o.geometry.index!.count };
  });

  const moving = new Set<THREE.Object3D>([arm, ...heads, ...beds.map((b) => b.o), ...lawns.map((l) => l.o), ...trucks.map((k) => k.g), ...links.flatMap((l) => [l.o, l.dot])]);
  bake(root, moving, true);

  let W = 1, H = 1, ratio = 1, native = 1, still = false, sized = false, clock = 0;
  const resize = (w: number, h: number) => {
    W = w; H = h;
    still = sized = false;
    native = Math.min(devicePixelRatio, w < 861 ? 3 : 3840 / w);
    ratio = level > 3 ? native : Math.min(devicePixelRatio, w < 861 ? 1.75 : 1.3) * [0.6, 0.72, 0.85, 1][level];
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    lens.resize(Math.round(w * ratio), Math.round(h * ratio), level > 2 ? 0.36 : 0.3);
    blades.forEach(({ o, full }) => { o.count = Math.round(full * [0.35, 0.55, 0.8, 1, 1][level]); });
    camera.aspect = w / h;
    // Phones keep the model in the upper part of the screen; the text and the panel sit below it.
    if (w < 861) { camera.fov = 40; } else { camera.fov = 26; camera.clearViewOffset(); }
    camera.updateProjectionMatrix();
  };

  const a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), look = new THREE.Vector3(), col = new THREE.Color();
  const marks: Mark[] = [{ x: 0, y: 0, w: 0, h: 0, on: false }, { x: 0, y: 0, w: 0, h: 0, on: false }];
  const bounds = new THREE.Box3(), sunDir = new THREE.Vector3(), gain = new THREE.Vector3(), lift = new THREE.Vector3(), graded = new THREE.Color();
  let tock = false, slow = 0, seen = 0, last = 0;
  /** Watches real frame times while the page moves, and lowers the quality one step if they stay long. */
  const pace = (now: number, moved: boolean) => {
    const d = now - last; last = now;
    if (!moved || d > 120) return;
    slow += (d - slow) * 0.06; seen++;
    if (seen > 50 && slow > 21 && level > floor) { level--; seen = 0; slow = 12; resize(W, H); }
  };

  /** Up to 3840 pixels wide, and never more than twice the screen in each direction, because nobody could see the rest. */
  const sharpen = () => {
    if (!sized) {
      const max = renderer.capabilities.maxTextureSize, s = Math.min(W < 861 ? native : native * 2, 3840 / Math.min(W, 3840), Math.sqrt(9.3e6 / (W * H)), max / W, max / H);
      lens.fine(Math.round(W * s), Math.round(H * s), s > native * 1.55); sized = true;
    }
    renderer.setPixelRatio(native); renderer.setSize(W, H, false);
  };

  const render = (f: Frame, now: number, moved = true, lean = 0, sharp = false) => {
    pace(now, moved);
    let mode: Mode = 'live';
    if (sharp && level > 0) { sharpen(); still = true; mode = 'still'; } else if (still && !moved) mode = 'hold';
    else if (still) { still = false; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); }
    if (mode !== 'hold') clock = now;
    const i = Math.min(shots.length - 2, Math.floor(f.cam)), t = f.cam - i, A = shots[i], B = shots[i + 1];
    camera.position.copy(a3.set(...A.pos)).lerp(b3.set(...B.pos), t);
    // Lift the camera between stops so it flies over the model and never through it.
    camera.position.y += Math.sin(t * Math.PI) * Math.min(14, a3.distanceTo(b3) * 0.22);
    look.copy(a3.set(...A.at)).lerp(b3.set(...B.at), t);
    const hold = f.acts[Math.round(f.cam)] ?? 0;
    camera.position.sub(look).applyAxisAngle(THREE.Object3D.DEFAULT_UP, (hold - 0.5) * 0.12 + lean).add(look);
    if (W < 861) camera.position.sub(look).multiplyScalar(f.cam < 0.5 || f.cam > 8.5 ? 1.35 : 1.12).add(look);
    // The supply stop follows the convoy from the gate to the site.
    const follow = (1 - Math.min(1, Math.abs(f.cam - 4))) * span(f.acts[4], 0, 0.75);
    a3.set(15 * follow, 0, -8 * follow); camera.position.add(a3); look.add(a3);
    if (f.eye) { camera.position.set(...f.eye.pos); look.set(...f.eye.at); camera.fov = f.eye.fov ?? 26; camera.updateProjectionMatrix(); }
    camera.lookAt(look);
    if (W < 861) { const o = f.cam < 1 ? -0.2 + 0.47 * f.cam : f.cam > 8 ? 0.27 - 0.2 * (f.cam - 8) : 0.27; camera.setViewOffset(W, H, 0, H * o, W, H); }

    sky.set(A.sky).lerp(col.set(B.sky), t);
    fog.color.copy(sky);
    const dist = camera.position.distanceTo(look);
    fog.near = dist * (f.eye ? 1.6 : 1.05); fog.far = dist * (f.eye ? 9 : 2.3);
    sun.color.set(A.sun).lerp(col.set(B.sun), t);
    const night = span(f.cam, 8.25, 9);
    sun.intensity = (A.power + (B.power - A.power) * t) * 1.42;
    fill.intensity = (A.fill + (B.fill - A.fill) * t) * (0.34 + night * 0.3);
    scene.environmentIntensity = 0.38 - night * 0.27;
    sunDir.copy(a3.set(...A.dir)).lerp(b3.set(...B.dir), t).normalize();
    // The shadow map covers only what the camera sees, so its texels stay small and the edges clean.
    const reach = Math.min(58, Math.max(20, dist * 0.62)), box4 = sun.shadow.camera;
    if (Math.abs(box4.right - reach) > 0.5) { box4.left = -reach; box4.right = reach; box4.top = reach; box4.bottom = -reach; box4.updateProjectionMatrix(); }
    sun.target.position.set(look.x, 0, look.z - reach * 0.1); sun.position.copy(sunDir).multiplyScalar(80).add(sun.target.position);
    renderer.shadowMap.needsUpdate = mode === 'still' || (moved && (level > 2 || (tock = !tock)));
    groundMat.color.set('#84ab5b').lerp(sky, 0.06).lerp(col.set('#16352a'), night);
    houses.glow(span(f.cam, 7.6, 8.2) * (1 - night), night); life.glow(night); yard.glow(night);
    live.color.set('#1f9d4d').lerp(col.set('#5df09a'), night);

    const pick = f.acts[2];
    beds.forEach(({ m, o }, k) => { const h = k < 22 ? 0 : span(pick, 0.15 + (k - 22) * 0.05, 0.35 + (k - 22) * 0.05); m.color.copy(turf).lerp(held, h); o.position.y = 0.25 + h * 0.4 * (1 - span(f.acts[3], 0, 0.3)); });

    const c = f.acts[3], s = f.acts[4];
    trucks.forEach(({ g, cargo, wheels }, k) => {
      const rogue = k === 4, start = 24 - 5 * k;
      let d = start + 23 * span(c, 0.05, 0.62);
      if (rogue) d = start + 21.9 * span(c, 0.2, 0.75);
      else d += (length - 9 - 5 * k - d) * span(s, 0.02 + k * 0.03, 0.72 + k * 0.05);
      const u = clamp(d / length), p = curve.getPointAt(u), v = curve.getTangentAt(u);
      wheels.forEach((o) => { o.rotation.z = -(u * length) / life.R; });
      g.position.set(p.x, 0.03, p.z + 0); g.rotation.y = Math.atan2(-v.z, v.x);
      cargo.scale.setScalar(rogue ? 1 : Math.max(0.001, 1 - span(f.acts[5], 0, 0.2)));
    });
    arm.rotation.x = -1.25 * (span(c, 0.02, 0.12) - span(c, 0.6, 0.7));
    lawns.forEach(({ m, o }, k) => { const g = span(s, 0.62 + (k % 5) * 0.05, 0.78 + (k % 5) * 0.05); m.color.copy(bare).lerp(turf, g); o.scale.y = Math.max(0.01, g); o.visible = g > 0.02; });

    const wet = span(f.acts[7], 0.1, 0.4) * (1 - span(f.acts[8], 0, 0.4));
    water.opacity = wet; spray.opacity = wet * 0.85; heads.forEach((h, k) => { h.visible = wet > 0.01; h.rotation.y = f.acts[7] * 5 + k; });

    links.forEach(({ stop, c: path, o, dot, n }, k) => {
      const g = f.eye ? 0 : span(f.acts[stop], 0.4, 0.9);
      o.visible = g > 0.01; o.geometry.setDrawRange(0, Math.floor((g * n) / 36) * 36);
      dot.visible = g > 0.01; dot.position.copy(path.getPointAt(night > 0.5 ? (clock * 0.00022 + k * 0.2) % 1 : g));
    });

    const ga = grades[i], gb = grades[i + 1], m = (x: number, y: number) => x + (y - x) * t;
    gain.set(...ga.gain).lerp(b3.set(...gb.gain), t); lift.set(...ga.lift).lerp(b3.set(...gb.lift), t);
    const sat = m(ga.sat, gb.sat), con = m(ga.con, gb.con);
    lens.draw(scene, camera, { gain, lift, sat, con, night, clouds: level > 0 ? m(cover[i], cover[i + 1]) : 0, sunDir, sunCol: sun.color, sky, fog, time: now * 0.001, blur: level > 1 && moved ? 0.55 : 0, deep: level > 0 ? 1 : 0 }, mode);
    gradeColor(graded.copy(sky), gain, lift, sat, con);

    const near = 1 - Math.min(1, Math.abs(f.cam - 3) * 6);
    [trucks[3], trucks[4]].forEach(({ g }, k) => {
      const mk = marks[k]; mk.on = near > 0.3 && c > (k ? 0.72 : 0.38);
      if (!mk.on) return;
      bounds.setFromObject(g);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let q = 0; q < 8; q++) { a3.set(q & 1 ? bounds.max.x : bounds.min.x, q & 2 ? bounds.max.y : bounds.min.y, q & 4 ? bounds.max.z : bounds.min.z).project(camera); const x = (a3.x + 1) * W / 2, y = (1 - a3.y) * H / 2; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      Object.assign(mk, { x: x0 - 6, y: y0 - 6, w: x1 - x0 + 12, h: y1 - y0 + 12 });
    });
    return { sky: `#${graded.getHexString()}`, night: night > 0.5, marks };
  };

  const dispose = () => {
    scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); ([] as THREE.Material[]).concat(o.material).forEach((m) => m.dispose()); } });
    lens.dispose(); skin.dispose(); env.dispose(); renderer.dispose();
  };
  return {
    render, resize, dispose,
    /** Compiles every shader before the first frame, without freezing the page. */
    warm: async (alive: () => boolean) => {
      renderer.setRenderTarget(lens.target);
      await renderer.compileAsync(scene, camera);
      renderer.setRenderTarget(null);
      // Draw every stop once while the canvas is still hidden, so nothing has to load during the scroll.
      for (let i = shots.length - 1; i >= 0; i--) { if (!alive()) return; render({ cam: i, acts: shots.map((_, k) => (k <= i ? 1 : 0)) }, performance.now()); await new Promise((r) => { setTimeout(r, 8); }); }
      // Time a few real frames on this machine and start at a quality it can hold.
      const px = new Uint8Array(4), cost = () => { const t = performance.now(); for (let k = 0; k < 3; k++) { render({ cam: 5, acts: shots.map((_, q) => (q < 5 ? 1 : k * 0.1)) }, t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } return (performance.now() - t) / 3; };
      cost();
      while (level > floor && cost() > 13) { level--; resize(W, H); await new Promise((r) => { setTimeout(r, 8); }); if (!alive()) return; }
      seen = 0; slow = 0; tock = false; lens.cut();
    },
    /** Clouds and night lights keep moving when the page is still. */
    drifts: (cam: number) => level > 1 && cover[Math.round(cam)] > 0.5,
    force: (n: number) => { level = n; seen = -1e9; resize(W, H); },
    stats: () => ({ level, ratio, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, frame: slow, still, size: renderer.domElement.width, fine: lens.sharpWidth(), triangles: renderer.info.render.triangles }),
  };
}
