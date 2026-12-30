import * as THREE from 'three';

/* Procedural PBR surfaces: one height field gives the colour, normal and roughness maps. No image files. */
const hash = (x: number, y: number, z = 0) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const mod = (a: number, n: number) => ((a % n) + n) % n;
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Tiling value noise. `u` and `v` run 0..1, `px` and `py` are the cells per tile. */
const noise = (u: number, v: number, px: number, py = px, seed = 0) => {
  const x = u * px, y = v * py, i = Math.floor(x), j = Math.floor(y), a = smooth(x - i), b = smooth(y - j);
  const n = (p: number, q: number) => hash(mod(p, px), mod(q, py), seed);
  return mix(mix(n(i, j), n(i + 1, j), a), mix(n(i, j + 1), n(i + 1, j + 1), a), b);
};
/** Tiling cell noise: distance to the nearest point, 0..1. */
const cells = (u: number, v: number, p: number, seed = 0) => {
  const x = u * p, y = v * p, i = Math.floor(x), j = Math.floor(y);
  let d = 9;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const q = mod(i + a, p), r = mod(j + b, p); d = Math.min(d, Math.hypot(i + a + hash(q, r, seed) - x, j + b + hash(r, q, seed + 7) - y)); }
  return Math.min(1, d);
};

/** Lets the page breathe between two heavy steps. */
const rest = () => new Promise<void>((r) => { setTimeout(r); });

/** Joints between stones: 0 in the joint, 1 on the stone. `step` shifts every second row. */
const joints = (u: number, v: number, nx: number, ny: number, step: number, gap: number) => {
  const y = v * ny, j = Math.floor(y), x = u * nx + (j % 2) * step, a = Math.min(x - Math.floor(x), 1 - x + Math.floor(x)) / nx, b = Math.min(y - j, 1 - y + j) / ny;
  return { on: smooth(Math.min(1, Math.min(a, b) / gap)), tone: hash(mod(Math.floor(x), nx), j, 11) };
};

export type Kind = 'grass' | 'soil' | 'concrete' | 'asphalt' | 'plaster' | 'foliage' | 'bark' | 'cladding' | 'paving' | 'timber' | 'ripple';
const fields: Record<Kind, { h: (u: number, v: number) => number; tone: number; bump: number; rough: [number, number]; scale: number }> = {
  grass: { h: (u, v) => 0.45 * noise(u, v, 90, 34) + 0.35 * noise(u, v, 40, 80, 3) + 0.2 * noise(u, v, 6, 6, 5), tone: 0.55, bump: 2.2, rough: [0.8, 1], scale: 0.5 },
  soil: { h: (u, v) => 0.1 * noise(u, v, 5) + 0.35 * noise(u, v, 44, 44, 2) + 0.2 * noise(u, v, 100, 100, 6) + 0.35 * (1 - cells(u, v, 30)), tone: 0.3, bump: 2.2, rough: [0.88, 1], scale: 0.42 },
  concrete: { h: (u, v) => 0.2 * noise(u, v, 5) + 0.3 * noise(u, v, 34, 34, 4) + 0.5 * noise(u, v, 110, 110, 9), tone: 0.17, bump: 0.7, rough: [0.72, 0.95], scale: 0.3 },
  asphalt: { h: (u, v) => 0.65 * noise(u, v, 120) + 0.35 * noise(u, v, 9, 9, 6), tone: 0.36, bump: 1.7, rough: [0.8, 1], scale: 0.4 },
  plaster: { h: (u, v) => 0.3 * noise(u, v, 40) + 0.7 * noise(u, v, 110, 110, 8), tone: 0.035, bump: 0.45, rough: [0.62, 0.8], scale: 0.4 },
  foliage: { h: (u, v) => 0.75 * (1 - cells(u, v, 17)) + 0.25 * noise(u, v, 60, 60, 3), tone: 0.75, bump: 3.4, rough: [0.6, 0.9], scale: 0.75 },
  bark: { h: (u, v) => 0.6 * noise(u, v, 26, 7) + 0.4 * noise(u, v, 70, 20, 2), tone: 0.5, bump: 2.4, rough: [0.85, 1], scale: 1.4 },
  cladding: { h: (u, v) => { const q = joints(u, v, 4, 10, 0.5, 0.004); return q.on * (0.52 + 0.24 * q.tone + 0.14 * noise(u, v, 12, 60, 3) + 0.1 * noise(u, v, 90, 90, 4)); }, tone: 0.5, bump: 1.5, rough: [0.7, 0.95], scale: 0.4 },
  paving: { h: (u, v) => { const q = joints(u, v, 5, 5, 0, 0.004); return q.on * (0.6 + 0.16 * q.tone + 0.24 * noise(u, v, 80, 80, 5)); }, tone: 0.42, bump: 1.2, rough: [0.7, 0.95], scale: 0.4 },
  timber: { h: (u, v) => 0.5 * noise(u, v, 44, 3) + 0.3 * noise(u, v, 120, 6, 2) + 0.2 * noise(u, v, 14, 2, 6), tone: 0.7, bump: 1.1, rough: [0.6, 0.9], scale: 0.6 },
  ripple: { h: (u, v) => 0.6 * noise(u, v, 9) + 0.4 * noise(u, v, 19, 19, 3), tone: 0.09, bump: 3.5, rough: [0.03, 0.08], scale: 0.5 },
};

export type Surface = { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture };
export async function surfaces(size: number, anisotropy: number, fine: number) {
  const made: THREE.Texture[] = [];
  const cache = new Map<Kind, Surface>();
  const get = (kind: Kind): Surface => {
    const known = cache.get(kind); if (known) return known;
    const { h, tone, bump, rough, scale } = fields[kind], n = kind === 'cladding' || kind === 'timber' || kind === 'plaster' ? size * fine : size, f = new Float32Array(n * n);
    let sum = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) sum += f[y * n + x] = h(x / n, y / n);
    const mean = sum / (n * n), c = new Uint8Array(n * n * 4), nm = new Uint8Array(n * n * 4), r = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, v = f[i], dx = (f[y * n + ((x + 1) % n)] - f[y * n + ((x + n - 1) % n)]) * bump, dy = (f[((y + 1) % n) * n + x] - f[((y + n - 1) % n) * n + x]) * bump, l = Math.hypot(dx, dy, 1), o = i * 4;
      const t = Math.min(255, Math.max(0, 232 * (1 + (v - mean) * tone * 1.6)));
      c[o] = c[o + 1] = c[o + 2] = t; nm[o] = 127.5 - 127.5 * dx / l; nm[o + 1] = 127.5 - 127.5 * dy / l; nm[o + 2] = 127.5 + 127.5 / l;
      r[o] = r[o + 2] = 0; r[o + 1] = 255 * mix(rough[1], rough[0], v); c[o + 3] = nm[o + 3] = r[o + 3] = 255;
    }
    const tex = (d: Uint8Array, color = false) => {
      const q = new THREE.DataTexture(d, n, n);
      q.wrapS = q.wrapT = THREE.RepeatWrapping; q.magFilter = THREE.LinearFilter; q.minFilter = THREE.LinearMipmapLinearFilter; q.generateMipmaps = true; q.anisotropy = anisotropy;
      if (color) q.colorSpace = THREE.SRGBColorSpace;
      q.repeat.setScalar(scale); q.needsUpdate = true; made.push(q); return q;
    };
    const s = { map: tex(c, true), normalMap: tex(nm), roughnessMap: tex(r) };
    cache.set(kind, s); return s;
  };
  for (const kind of Object.keys(fields) as Kind[]) { get(kind); await rest(); }
  return { get, dispose: () => made.forEach((t) => t.dispose()) };
}

/** UVs in metres, projected from the side each triangle faces, so every size of box shares one texture scale. */
export function metreUV(src: THREE.BufferGeometry) {
  const g = src.index ? src.toNonIndexed() : src, p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c);
    const x = Math.abs(b.x), y = Math.abs(b.y), z = Math.abs(b.z);
    for (let k = i; k < i + 3; k++) { uv[k * 2] = x > y && x > z ? p.getZ(k) : p.getX(k); uv[k * 2 + 1] = y >= x && y >= z ? p.getZ(k) : p.getY(k); }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

/** A small tiling 3D noise for the clouds: soft billows in red, fine detail in green. */
export async function cloudNoise(n = 36) {
  const d = new Uint8Array(n * n * n * 2), pts = (p: number, s: number) => (x: number, y: number, z: number) => {
    const i = Math.floor(x * p), j = Math.floor(y * p), k = Math.floor(z * p); let m = 9;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const q = mod(i + a, p) + mod(k + c, p) * 31, r = mod(j + b, p); m = Math.min(m, (i + a + hash(q, r, s) - x * p) ** 2 + (j + b + hash(r, q, s + 1) - y * p) ** 2 + (k + c + hash(q, r, s + 2) - z * p) ** 2); }
    return 1 - Math.min(1, Math.sqrt(m));
  };
  const big = pts(4, 1), mid = pts(8, 5), fine = pts(13, 9);
  for (let z = 0, o = 0; z < n; z++) { if (z % 6 === 0) await rest(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const m = mid(x / n, y / n, z / n); d[o++] = 255 * (0.68 * big(x / n, y / n, z / n) + 0.32 * m); d[o++] = 255 * (0.4 * m + 0.6 * fine(x / n, y / n, z / n)); } }
  const t = new THREE.Data3DTexture(d, n, n, n);
  t.format = THREE.RGFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}
