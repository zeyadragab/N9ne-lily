import * as THREE from 'three';
import { cloudNoise } from './surfaces';

/** One hour's colour grade. */
export type Grade = { gain: [number, number, number]; lift: [number, number, number]; sat: number; con: number };
const PIVOT = 0.42, KNEE = 0.82;

/** Same maths as `grade()` in the shader, so the page background always equals the graded sky. */
export function gradeColor(c: THREE.Color, gain: THREE.Vector3, lift: THREE.Vector3, sat: number, con: number) {
  const v = [c.r * gain.x + lift.x * (1 - c.r), c.g * gain.y + lift.y * (1 - c.g), c.b * gain.z + lift.z * (1 - c.b)], l = v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722;
  const f = (x: number) => { const y = PIVOT * Math.pow(Math.max(0, l + (x - l) * sat) / PIVOT, con); return y < KNEE ? y : KNEE + (1 - KNEE) * (1 - Math.exp(-(y - KNEE) / (1 - KNEE))); };
  return c.setRGB(f(v[0]), f(v[1]), f(v[2]));
}

const vert = 'out vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const common = `precision highp float; precision highp sampler3D; in vec2 v; out vec4 o;
uniform sampler2D tDepth; uniform mat4 inv; uniform vec3 eye, sunDir, skyCol; uniform sampler3D tNoise; uniform float time, amount; uniform vec2 fog;
vec3 place(vec2 q, float d){ vec4 p = inv * vec4(vec3(q, d) * 2. - 1., 1.); return p.xyz / p.w; }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }`;

const cloudFrag = `${common}
uniform vec3 sunCol; uniform float night;
// A bank of cloud around the edges of the site. The middle, where the work happens, stays clear.
float density(vec3 p, bool fine){
  float h = (p.y - 2.) / 19.;
  float edge = smoothstep(1., 1.45, length((p.xz - vec2(12., -1.)) / vec2(47., 30.)));
  float body = edge * smoothstep(0., .22, h) * smoothstep(1., .5, h);
  if (body < .02) return 0.;
  vec3 q = p * vec3(.0125, .024, .0125) + vec3(time * .0035, 0., time * .001);
  float n = texture(tNoise, q).r;
  if (fine) n -= texture(tNoise, q * 3.7 + time * .004).g * .2;
  return clamp((n - mix(.95, .2, body)) * 3.6, 0., 1.);
}
void main(){
  float depth = texture(tDepth, v).r; vec3 far = place(v, depth) - eye; float stop = length(far); vec3 dir = far / stop;
  float a = (2. - eye.y) / dir.y, b = (21. - eye.y) / dir.y, t0 = max(0., min(a, b)), t1 = min(min(max(a, b), stop), fog.y * 1.15);
  if (amount < .01 || t1 <= t0) { o = vec4(0., 0., 0., 1.); return; }
  float dt = (t1 - t0) / float(STEPS), t = t0 + dt * ign(gl_FragCoord.xy), T = 1.; vec3 sum = vec3(0.);
  float phase = .72 + .5 * pow(max(0., dot(dir, sunDir)), 5.);
  for (int i = 0; i < STEPS; i++, t += dt) {
    vec3 p = eye + dir * t; float d = density(p, true);
    if (d < .01) continue;
    float shade = density(p + sunDir * 2.2, false) + density(p + sunDir * 5.5, false);
    float lit = exp(-shade * 1.5) * (1. - exp(-d * 5.)) * .35 + exp(-shade * 1.5) * .65;
    vec3 c = mix(skyCol * mix(vec3(.5, .56, .64), vec3(.86, .88, .92), clamp((p.y - 2.) / 14., 0., 1.)), mix(sunCol, vec3(1.), .55) * phase * mix(2.1, .16, night), lit * .85);
    c = mix(c, skyCol, .5 * smoothstep(fog.x * 1.15, fog.y * 1.15, t));
    float k = exp(-d * dt * .34 * amount); sum += c * T * (1. - k); T *= k;
    if (T < .02) break;
  }
  o = vec4(sum, T);
}`;

// Soft contact shade where surfaces meet: under slabs, in window reveals, around plants.
const shadeFrag = `${common}
uniform vec2 reach;
void main(){
  float depth = texture(tDepth, v).r; vec3 p = place(v, depth); float far = length(p - eye);
  vec3 n = normalize(cross(dFdx(p), dFdy(p))); n *= sign(dot(n, eye - p));
  float sum = 0., a = ign(gl_FragCoord.xy) * 6.283; vec2 r = reach / far;
  for (int i = 0; i < 12; i++, a += 2.4) { float k = (float(i) + .6) / 12.; vec2 q = v + vec2(cos(a), sin(a)) * r * k * k; vec3 d = place(q, texture(tDepth, q).r) - p; float l = length(d); sum += max(0., dot(n, d) / max(l, .001) - .14) * (1. - smoothstep(.45, 1.3, l)); }
  o = vec4(depth < 1. ? 1. - min(.8, sum * .19) * (1. - smoothstep(fog.x, fog.y, far)) : 1.);
}`;

const lensFrag = `${common}
uniform sampler2D tShade; uniform vec2 qx, sx; uniform float up, deep; uniform sampler2D tScene, tCloud; uniform mat4 prev; uniform vec3 gain, lift; uniform vec2 px; uniform float sat, con, night, blur, shadow;
vec3 grade(vec3 c){
  c = c * gain + lift * (1. - c); c = max(vec3(0.), mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, sat));
  c = ${PIVOT.toFixed(2)} * pow(c / ${PIVOT.toFixed(2)}, vec3(con));
  return mix(c, ${KNEE.toFixed(2)} + ${(1 - KNEE).toFixed(2)} * (1. - exp(-(c - ${KNEE.toFixed(2)}) / ${(1 - KNEE).toFixed(2)})), step(${KNEE.toFixed(2)}, c));
}
void main(){
  float depth = texture(tDepth, v).r; vec3 p = place(v, depth); float dist = length(p - eye);
  vec3 c = up > .01 ? .25 * (textureLod(tScene, v + sx, 0.).rgb + textureLod(tScene, v - sx, 0.).rgb + textureLod(tScene, v + vec2(sx.x, -sx.y), 0.).rgb + textureLod(tScene, v + vec2(-sx.x, sx.y), 0.).rgb) : texture(tScene, v).rgb;
  if (blur > 0.) { // Camera motion blur: where was this point one frame ago?
    vec4 q = prev * vec4(p, 1.); vec2 vel = (v - (q.xy / q.w * .5 + .5)) * blur; float l = length(vel);
    vel *= min(1., .022 / max(l, 1e-5));
    if (l > .0007) { float j = ign(gl_FragCoord.xy) - .5; for (int i = 1; i < TAPS; i++) c += texture(tScene, v - vel * ((float(i) + j) / float(TAPS) - .5)).rgb; c /= float(TAPS); }
  }
  if (deep > 0.) c *= mix(1., .25 * (texture(tShade, v + qx).r + texture(tShade, v - qx).r + texture(tShade, v + vec2(qx.x, -qx.y)).r + texture(tShade, v + vec2(-qx.x, qx.y)).r), deep);
  if (depth < 1.) { // Shadows of passing clouds on the ground
    vec2 g = p.xz + sunDir.xz / max(.25, sunDir.y) * (14. - p.y);
    float s = smoothstep(.5, .74, texture(tNoise, vec3(g * .011 + time * .003, .35).xzy).r);
    c *= 1. - s * shadow * (1. - smoothstep(fog.x, fog.y, dist));
  }
  if (amount > .01) { vec4 k = .25 * (texture(tCloud, v + px * vec2(.5, .5)) + texture(tCloud, v + px * vec2(-.5, .5)) + texture(tCloud, v + px * vec2(.5, -.5)) + texture(tCloud, v - px * .5)); c = c * k.a + k.rgb; }
  if (night > .01) { vec3 b = vec3(0.); for (float m = 3.; m < 6.; m++) b += max(vec3(0.), textureLod(tScene, v, m + up).rgb - .03); c += b * night * .22; }
  c = grade(c);
  c = mix(12.92 * c, 1.055 * pow(max(c, vec3(.0031308)), vec3(1. / 2.4)) - .055, step(.0031308, c));
  o = vec4(c + (ign(gl_FragCoord.xy + 3.) - .5) / 255., 1.);
}`;

export type LensState = { gain: THREE.Vector3; lift: THREE.Vector3; sat: number; con: number; night: number; clouds: number; sunDir: THREE.Vector3; sunCol: THREE.Color; sky: THREE.Color; fog: THREE.Fog; time: number; blur: number; deep: number };

type Buffers = { scene: THREE.WebGLRenderTarget; cloud: THREE.WebGLRenderTarget; shade: THREE.WebGLRenderTarget };
/** `live` draws a moving frame. `still` draws the scene once at up to 4K, and `hold` keeps that picture and only moves the clouds over it. */
export type Mode = 'live' | 'still' | 'hold';

/** Renders the scene in HDR, then contact shade and clouds at low resolution, then one final pass: motion blur, cloud shadows, glow and grade. */
export async function createLens(renderer: THREE.WebGLRenderer, samples: number) {
  const half = { type: THREE.HalfFloatType, depthBuffer: false };
  const buffers = (n: number): Buffers => ({
    scene: new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: n, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthTexture: new THREE.DepthTexture(4, 4) }),
    cloud: new THREE.WebGLRenderTarget(4, 4, half), shade: new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }),
  });
  const drop = (b: Buffers) => { b.scene.depthTexture?.dispose(); b.scene.dispose(); b.cloud.dispose(); b.shade.dispose(); };
  const live = buffers(samples); let sharp: Buffers | undefined;
  const noise = await cloudNoise(), shared = { tDepth: { value: live.scene.depthTexture }, inv: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, sunDir: { value: new THREE.Vector3() }, skyCol: { value: new THREE.Color() }, tNoise: { value: noise }, time: { value: 0 }, amount: { value: 0 }, fog: { value: new THREE.Vector2() }, night: { value: 0 } };
  const pass = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>, defines: Record<string, number>) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vert, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false });
  const u = { tScene: { value: live.scene.texture }, tCloud: { value: live.cloud.texture }, tShade: { value: live.shade.texture }, prev: { value: new THREE.Matrix4() }, gain: { value: new THREE.Vector3() }, lift: { value: new THREE.Vector3() }, px: { value: new THREE.Vector2() }, qx: { value: new THREE.Vector2() }, sx: { value: new THREE.Vector2() }, up: { value: 0 }, deep: { value: 0 }, sat: { value: 1 }, con: { value: 1 }, blur: { value: 0 }, shadow: { value: 0 } };
  const sunCol = { value: new THREE.Color() }, reach = { value: new THREE.Vector2() };
  const clouds = pass(cloudFrag, { ...shared, sunCol }, { STEPS: 20 }), shade = pass(shadeFrag, { ...shared, reach }, {}), final = pass(lensFrag, { ...shared, ...u }, { TAPS: 8 });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), final), stage = new THREE.Scene().add(quad), flat = new THREE.OrthographicCamera();
  quad.frustumCulled = false;
  const vp = new THREE.Matrix4(), out = new THREE.Vector2(); let first = true;
  const run = (m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(stage, flat); };
  return {
    resize(w: number, h: number, share: number) { live.scene.setSize(w, h); live.cloud.setSize(Math.ceil(w * share), Math.ceil(h * share)); live.shade.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); first = true; },
    /** Size of the sharp picture used at rest. When it is much larger than the screen it needs no extra edge samples. */
    fine(w: number, h: number, spare: boolean) {
      const n = spare ? 0 : samples;
      if (sharp && sharp.scene.samples !== n) { drop(sharp); sharp = undefined; }
      sharp ??= buffers(n);
      sharp.scene.setSize(w, h); sharp.cloud.setSize(live.cloud.width, live.cloud.height); sharp.shade.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    },
    target: live.scene, sharpWidth: () => sharp?.scene.width ?? 0,
    /** The next frame is a cut, not a camera move, so it gets no motion blur. */
    cut() { first = true; },
    draw(scene: THREE.Scene, camera: THREE.PerspectiveCamera, s: LensState, mode: Mode = 'live') {
      const b = mode === 'live' || !sharp ? live : sharp;
      if (mode !== 'hold') { renderer.setRenderTarget(b.scene); renderer.render(scene, camera); }
      shared.tDepth.value = b.scene.depthTexture; u.tScene.value = b.scene.texture; u.tCloud.value = b.cloud.texture; u.tShade.value = b.shade.texture;
      u.px.value.set(1 / b.cloud.width, 1 / b.cloud.height); u.qx.value.set(0.75 / b.shade.width, 0.75 / b.shade.height);
      renderer.getDrawingBufferSize(out); u.sx.value.set(0.25 / out.x, 0.25 / out.y); u.up.value = b === live ? 0 : Math.max(0.02, Math.log2(b.scene.width / live.scene.width));
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      u.prev.value.copy(first ? vp : u.prev.value); first = false;
      shared.inv.value.copy(vp).invert(); shared.eye.value.copy(camera.position); shared.sunDir.value.copy(s.sunDir); shared.skyCol.value.copy(s.sky); shared.time.value = s.time; shared.amount.value = s.clouds; shared.night.value = s.night; shared.fog.value.set(s.fog.near, s.fog.far);
      u.gain.value.copy(s.gain); u.lift.value.copy(s.lift); u.sat.value = s.sat; u.con.value = s.con; u.blur.value = s.blur; u.deep.value = s.deep; u.shadow.value = 0.2 * (1 - s.night); sunCol.value.copy(s.sunCol);
      reach.value.set(camera.projectionMatrix.elements[0], camera.projectionMatrix.elements[5]).multiplyScalar(0.5 * 0.9);
      if (s.deep > 0 && mode !== 'hold') run(shade, b.shade);
      if (s.clouds > 0.01) run(clouds, b.cloud);
      run(final, null);
      u.prev.value.copy(vp);
    },
    dispose() { drop(live); if (sharp) drop(sharp); noise.dispose(); clouds.dispose(); shade.dispose(); final.dispose(); quad.geometry.dispose(); },
  };
}
