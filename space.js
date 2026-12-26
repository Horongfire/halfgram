/* Halfgram: one space the camera drifts through. Four garments hang in it, each
   a relief lifted out of its photograph (depth and normals from the same
   picture), inside a ring of light. A bright bead runs round the ring and really
   lights the cloth and the stones as it passes. Behind each piece its weight is
   set huge; beside it floats a piece of granite of that weight, to scale. After
   the four, the camera flies through the photographs. */
import * as THREE from 'three';
import { weave } from './weave.js';
/* Slower machines trade a little sharpness, but only if that really makes the picture smoother: when the browser itself is holding the frame rate down, everything is put back. */
function fitter(lower, save, back) { fitter.less = 1; let T = null, hold = 0, best = null, calm = 0, tries = 0; const s = [], slow = (ms) => { if (ms > 200) return; s.push(ms); if (s.length < 45) return; const late = s.filter((x) => x > 21.5).length, mid = s.sort((a, b) => a - b)[22]; s.length = 0; if (T && mid < T.mid * 0.88) T = null; if (T && T.n >= 3) { back(T.was); T = null; hold = 160; return; } if (hold) { hold--; return; } if (late < 12) { T = null; calm = late < 3 ? calm + 1 : 0; if (best && calm > 8 && tries < 2) { tries++; calm = 0; back(best); best = null; } return; } calm = 0; T ??= { mid, was: save(), n: 0 }; best ??= T.was; T.n++; if (!lower()) { back(T.was); T = null; hold = 160; } }; const q = []; let round = 0, was = null, ref = 0, fell = 0;
  /* the first second: a weak graphics card goes straight to the size it can manage, instead of stepping down for half a minute */
  return (ms) => { if (round > 5) { slow(ms); return; } if (ms > 1500) { q.length = 0; return; } q.push(ms); if (q.length < 12) return; const mid = q.slice(2).sort((a, b) => a - b)[5]; q.length = 0; if (round && (mid > ref * 0.92 || mid < ref * 0.76 ** fell * 0.5)) { back(was); round = 9; return; } if (mid < 27) { round = 9; return; } was = save(); ref = mid; fell = 0; let n = Math.min(6, Math.ceil(Math.log(mid / 18) / 0.28)), any = false; while (n > 0 && lower()) { n--; fell++; any = true; } if (n > 0 && mid > 32 && fitter.less === 1) { fitter.less = 0.72; while (n > 0 && lower()) { n--; fell++; any = true; } } round = any ? round + 1 : 9; }; }

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const V3 = THREE.Vector3, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = matchMedia('(pointer: coarse)').matches;

/* ---------- the pieces: grams, ground colour, relief, picture size ---------- */
const PIECES = [
  { id: 'kite', g: 62, bg: '#2a3220', w: 1238, h: 1533, soft: 1.5 },
  { id: 'husk', g: 138, bg: '#36212c', w: 1232, h: 1177, soft: 0.7 },
  { id: 'sail', g: 164, bg: '#1f3348', w: 1232, h: 1220, soft: 1.2 },
  { id: 'moth', g: 148, bg: '#12363f', w: 1350, h: 1476, soft: 0.8 },
];
const GAP = 30, SCALE = 5.2 / 1500; // metres do not matter here: 5.2 units is about 75 cm of cloth
const granite = (g) => 2 * Math.cbrt((3 * g / 2.65) / (4 * Math.PI)) * (5.2 / 75); // diameter of g grams of granite, in units

const canvas = $('#air'), stage = $('.stage'), space = $('.space');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { fallback(); }
function fallback() { document.documentElement.classList.remove('js'); throw new Error('no WebGL: the page stands without the space'); }

let ratio = Math.min(devicePixelRatio || 1, coarse ? 1.6 : 1.75);
renderer.setPixelRatio(ratio); renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.1, 400);
const bg = new THREE.Color(PIECES[0].bg); scene.fog = new THREE.Fog(bg, 14, 62);

/* ---------- ground: the colour, a little lighter where the garment is ---------- */
const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false, uniforms: { c: { value: bg }, m: { value: new THREE.Vector2(0.62, 0.55) }, a: { value: 1.7 } },
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 1., 1.); }',
  fragmentShader: `varying vec2 u; uniform vec3 c; uniform vec2 m; uniform float a;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ float d = length((u - m) * vec2(a, 1.)); vec3 k = pow(c, vec3(1. / 2.2)); k *= mix(1.42, .62, smoothstep(0., 1.05, d)); k += (h(gl_FragCoord.xy) - .5) / 160.; gl_FragColor = vec4(k, 1.); }`,
}));
back.frustumCulled = false; back.renderOrder = -100; scene.add(back);

/* ---------- light: a soft key, and the bead on the ring ---------- */
const bead = new V3(0, 0, 4), beadLight = new THREE.PointLight('#ffe9c4', 90, 30, 1.7);
const key = new THREE.DirectionalLight('#fff6e6', 2.1); key.position.set(-6, 8, 7);
const hemi = new THREE.HemisphereLight('#ffffff', '#20180f', 0.5); scene.add(key, key.target, hemi, beadLight);

/* ---------- the ring ---------- */
const RR = 3.55, ring = new THREE.Group(); scene.add(ring);
const beadA = { value: 0 }, ringA = { value: 1 };
const ringMat = (halo) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: !halo, blending: halo ? THREE.AdditiveBlending : THREE.NormalBlending, side: halo ? THREE.FrontSide : THREE.DoubleSide,
  uniforms: { b: beadA, a: ringA },
  vertexShader: 'varying float t; varying vec3 n, v; void main(){ t = atan(position.y, position.x); n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
  fragmentShader: `uniform float b, a; varying float t; varying vec3 n, v;
    void main(){ float d = mod(b - t + 6.2831853, 6.2831853); float tail = exp(-d * .9) + exp(-(6.2831853 - d) * 9.);
      vec3 c = mix(vec3(.96, .86, .70), vec3(1., .97, .90), tail);
      ${halo ? 'float f = pow(max(dot(n, v), 0.), 3.2); gl_FragColor = vec4(c * f * (.05 + tail * .42) * a, 1.);' : 'gl_FragColor = vec4(c * (.42 + tail * 1.1), a * (.38 + tail));'} }`,
});
const core = new THREE.Mesh(new THREE.TorusGeometry(RR, 0.014, 8, 260), ringMat(false)), halo = new THREE.Mesh(new THREE.TorusGeometry(RR, 0.2, 18, 200), ringMat(true));
halo.renderOrder = 6; ring.add(core, halo);

/* ---------- pictures ---------- */
const loader = async (url, srgb = true) => {
  const im = await createImageBitmap(await (await fetch(url)).blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const t = new THREE.Texture(im); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); if (srgb) t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t;
};

/* ---------- a garment: a sheet pushed out by its own depth ---------- */
const clock = { value: 0 }, blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1), flat = new THREE.DataTexture(new Uint8Array([128, 128, 0, 255]), 1, 1); blank.needsUpdate = flat.needsUpdate = true;
function garment(p) {
  const w = p.w * SCALE, h = p.h * SCALE, geo = new THREE.PlaneGeometry(w, h, coarse ? 90 : 150, coarse ? 110 : 180);
  const mat = new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide,
    uniforms: { map: { value: blank }, nd: { value: flat }, t: clock, bead: { value: bead }, bg: { value: bg }, soft: { value: p.soft * (still ? 0 : 1) }, on: { value: 0 }, key: { value: key.position } },
    vertexShader: `uniform sampler2D nd; uniform float t, soft; varying vec2 u; varying vec3 W; varying mat3 M;
      void main(){ u = uv; vec3 p = position; float d = texture2D(nd, uv).b; p.z += (d - .5) * 1.15;
        // it breathes: the hem and the cuffs lift more than the shoulders
        float low = pow(1. - uv.y, 1.4), side = abs(uv.x - .5) * 2.;
        p.z += soft * (.05 + .16 * low) * sin(t * 1.1 + uv.x * 5. + uv.y * 3.4) * (.5 + side * .6);
        p.x += soft * .05 * low * sin(t * .8 + uv.y * 4.); p.y += soft * .035 * side * low * sin(t * .95 + uv.x * 3.);
        vec4 w = modelMatrix * vec4(p, 1.); W = w.xyz; M = mat3(modelMatrix); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D map, nd; uniform vec3 bead, bg, key; uniform float on, t; varying vec2 u; varying vec3 W; varying mat3 M;
      void main(){ vec4 c = texture2D(map, u); float a = c.a * on; if (a < .02) discard;
        vec3 q = texture2D(nd, u).rgb * 2. - 1.; vec3 N = normalize(M * vec3(q.x, q.y, sqrt(max(.05, 1. - q.x*q.x - q.y*q.y))));
        vec3 k = c.rgb * (.70 + .42 * max(dot(N, normalize(key)), 0.));
        vec3 l = bead - W; float r = length(l); l /= r; float at = 1. / (1. + r * r * .16);
        float front = max(dot(N, l), 0.), through = max(-l.z, 0.) * .55; // from behind, the light comes through the cloth
        k += c.rgb * vec3(1.35, 1.12, .82) * (front * 1.15 + through) * at;
        vec3 g = pow(bg, vec3(1./2.2)); k += g * pow(1. - abs(N.z), 2.) * .55; // the edges take the colour of the air
        k = mix(k, .8 + (1. - exp(-(k - .8) * 2.4)) * .2, step(.8, k)); gl_FragColor = vec4(k, a); }`,
  });
  const m = new THREE.Mesh(geo, mat); m.renderOrder = 3; p.mat = mat; p.mesh = m;
  const g = new THREE.Group(); g.add(m); scene.add(g); p.group = g;
}
PIECES.forEach(garment);
async function dress(p) {
  if (p.asked) return p.asked;
  p.asked = Promise.all([loader(`assets/${p.id}.webp`), loader(`assets/${p.id}-n.webp`)]).then(([a, b]) => { renderer.initTexture(a); renderer.initTexture(b); p.mat.uniforms.map.value = a; p.mat.uniforms.nd.value = b; p.in = performance.now(); });
  return p.asked;
}

/* ---------- weights, set huge and thin behind each piece ---------- */
await Promise.all(['200 400px Geologica'].map((f) => document.fonts.load(f, '0123456789 gmostlyair'))).catch(() => {});
function words(text, h, color) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), F = '200 560px Geologica, sans-serif'; g.font = F; g.letterSpacing = '-24px';
  c.width = Math.min(4096, Math.ceil(g.measureText(text).width) + 80); c.height = 700; g.font = F; g.letterSpacing = '-24px'; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(text, 40, 530);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  const m = new THREE.Mesh(new THREE.PlaneGeometry((h * c.width) / c.height, h), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: t }, a: { value: 1 }, c: { value: new THREE.Color(color) } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform sampler2D t; uniform float a; uniform vec3 c; varying vec2 u; void main(){ float k = texture2D(t, u).a; gl_FragColor = vec4(pow(c, vec3(1./2.2)), k * a); }' }));
  m.renderOrder = 1; scene.add(m); return m;
}
PIECES.forEach((p) => { p.word = words(`${p.g} g`, 9.2, '#f4f0e6'); });
const mostly = words('mostly air', 13, '#f4f0e6');

/* ---------- stones ---------- */
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
function rock(seed) {
  const g = new THREE.IcosahedronGeometry(1, coarse ? 12 : 22), p = g.attributes.position, v = new V3(), col = new Float32Array(p.count * 3);
  const cuts = Array.from({ length: 9 }, (_, i) => ({ n: new V3(hash(seed + i * 3.1) - 0.5, hash(seed + i * 5.7) - 0.5, hash(seed + i * 7.3) - 0.5).normalize(), d: 0.66 + hash(seed + i * 1.9) * 0.28 }));
  const nz = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, e = y - j, q = z - k, s = (t) => t * t * (3 - 2 * t), H = (a, b, c) => hash(a * 13.7 + b * 57.3 + c * 101.9 + seed); let r = 0; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) r += H(i + a, j + b, k + c) * (a ? s(f) : 1 - s(f)) * (b ? s(e) : 1 - s(e)) * (c ? s(q) : 1 - s(q)); return r; };
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize(); let r = 1; for (const c of cuts) { const k = v.dot(c.n); if (k > 0.05) r = Math.min(r, lerp(c.d / k, r, 0.12)); }
    const a = nz(v.x * 2.6 + 9, v.y * 2.6 + 9, v.z * 2.6 + 9), b = nz(v.x * 9 + 30, v.y * 9 + 30, v.z * 9 + 30), d = nz(v.x * 26 + 90, v.y * 26 + 90, v.z * 26 + 90);
    r *= 0.9 + a * 0.18 + b * 0.05 + d * 0.022; p.setXYZ(i, v.x * r * 1.08, v.y * r * 0.86, v.z * r);
    const m = 0.62 + a * 0.3 + (d - 0.5) * 0.5 + (hash(i + seed) > 0.93 ? -0.25 : 0); col[i * 3] = m; col[i * 3 + 1] = m * 0.97; col[i * 3 + 2] = m * 0.93;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
const rocks = [rock(3), rock(17), rock(41)], stoneMat = new THREE.MeshStandardMaterial({ color: '#8f8a82', roughness: 0.92, vertexColors: true });
const stones = [];
PIECES.forEach((p, i) => {
  for (let k = 0; k < (coarse ? 5 : 9); k++) {
    const r = (n) => hash(i * 31 + k * 7.7 + n), a = r(1) * 6.283, d = 4.6 + r(2) * 5.5, m = new THREE.Mesh(rocks[(k + i) % 3], stoneMat);
    m.position.set(Math.cos(a) * d * 1.25, Math.sin(a) * d * 0.72, -i * GAP + 1.5 - r(3) * 12); m.scale.setScalar(0.1 + r(4) ** 2 * 0.42);
const q = m.position, far = 11.6 - (q.z + i * GAP), px = q.x / (far * 0.58), py = q.y / (far * 0.325);
    if (py < 0.4 && px < 0.1) q.y = Math.abs(q.y) + far * 0.14; else if (py < -0.1) q.y = -q.y; // low down belongs to the words and to the one stone that counts
    if (Math.abs(q.y / (far * 0.325)) > 0.8 && Math.abs(px) < 1.1) q.y = far * 0.325 * 0.62;
    m.userData = { p: m.position.clone(), s: 0.05 + r(7) * 0.12, f: r(8) * 6.283 }; scene.add(m); stones.push(m);
  }
  const m = new THREE.Mesh(rocks[i % 3], stoneMat); m.scale.setScalar(granite(p.g) / 1.9); m.userData = { true: true, s: 0.2, f: i }; scene.add(m); p.stone = m; // the one that weighs the same
});

/* ---------- photographs ---------- */
// name, x, y, z behind the last piece, width, crop [u0, v0, u1, v1]
const SHOTS = [
  ['kite', -6.0, -0.9, -20, 5.4, [0, 0, 1, 1]], ['moth', 5.4, -1.1, -27, 4.2, [0.05, 0.02, 0.8, 0.6]], ['husk', -6.2, -2.0, -36, 5.8, [0, 0.12, 1, 0.78]],
  ['sail', 4.9, 1.0, -42, 6.0, [0, 0, 1, 1]], ['kite', 8.6, -2.6, -50, 3.6, [0.3, 0.42, 0.78, 0.8]], ['moth', -4.4, 0.8, -58, 6.2, [0, 0, 1, 1]], ['sail', 1.6, -3.6, -52, 3.4, [0.2, 0.34, 0.66, 0.66]],
].map(([n, x, y, z, w, c]) => {
  const h = (w * (c[3] - c[1]) * 1600) / ((c[2] - c[0]) * 1200), geo = new THREE.PlaneGeometry(w, h, 24, 1), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, lerp(c[0], c[2], uv.getX(i)), lerp(c[1], c[3], uv.getY(i)));
  const mat = new THREE.ShaderMaterial({ transparent: true, uniforms: { map: { value: blank }, a: { value: 0 }, bend: { value: 0 }, w: { value: w } }, vertexShader: 'uniform float bend, w; varying vec2 u; void main(){ u = uv; vec3 p = position; p.z -= bend * (p.x * p.x) / w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.); }', fragmentShader: 'uniform sampler2D map; uniform float a; varying vec2 u; void main(){ gl_FragColor = vec4(texture2D(map, u).rgb, a); }' });
  const m = new THREE.Mesh(geo, mat); m.renderOrder = 2; m.position.set(x, y, -3 * GAP + z); m.userData = { n, x, y }; scene.add(m); return m;
});
let looksAsked = false, last_ = Promise.resolve();
function looks() { if (looksAsked) return; looksAsked = true; const T = {}; for (const n of new Set(SHOTS.map((s) => s.userData.n))) T[n] = (last_ = last_.then(() => loader(`assets/look-${n}.webp`)).then(async (t) => { renderer.initTexture(t); await breath(); return t; })); SHOTS.forEach((s) => T[s.userData.n].then((t) => { s.material.uniforms.map.value = t; s.userData.ok = true; })); }
mostly.position.set(0, 1.9, -3 * GAP - 47);

/* ---------- scrolling ---------- */
const CENTER = [1.35, 2.85, 4.25, 5.65], AIR = 6.25, SCREENS = 9; // in screens of scrolling
let W = 1, H = 1, pos = 0, place = 0;
/* after resting in front of each piece the camera goes on, up to the cloth, in between its threads and out at the back */
const PUSH = 1.15, IN = 4.4, REST = 0.3, OUT = [0.7, 0.7, 0.7, 1.25], legs = []; let TOTAL = 0;
{ let a = 0; CENTER.forEach((c, i) => { legs.push({ at: TOTAL, len: c + REST - a, p0: a, p1: c + REST, m: -1 }); TOTAL += c + REST - a; legs.push({ at: TOTAL, len: PUSH + IN, p0: c + REST, p1: c + OUT[i], m: i }); TOTAL += PUSH + IN; a = c + OUT[i]; }); legs.push({ at: TOTAL, len: SCREENS - a, p0: a, p1: SCREENS, m: -1 }); TOTAL += SCREENS - a; space.style.height = `calc(${(TOTAL + 1).toFixed(2)} * 100svh)`; }
const leg = (s) => legs.find((l) => s < l.at + l.len) || legs[legs.length - 1], sOf = (p) => { const l = legs.find((q) => q.m < 0 && p <= q.p1) || legs[legs.length - 1]; return l.at + Math.max(p - l.p0, 0); };
const goal = () => clamp((-space.getBoundingClientRect().top / (space.offsetHeight - H)) * TOTAL, 0, TOTAL);
const micro = weave(renderer, coarse); window.halfgram = { micro, renderer };
const near_ = { push: 0, k: 0, u: 0, m: -1 };
const wide = () => W / H > 0.95;
function where(p) { // 0 to 3: which piece; it rests at each
  if (p <= CENTER[0]) return 0; for (let i = 0; i < 3; i++) if (p < CENTER[i + 1]) { const t = clamp((p - CENTER[i] - 0.32) / (CENTER[i + 1] - CENTER[i] - 0.64)); return i + t * t * t * (t * (6 * t - 15) + 10); } return 3;
}
function size() {
  W = stage.clientWidth; H = stage.clientHeight; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); micro.size(Math.round(W * ratio), Math.round(H * ratio)); back.material.uniforms.a.value = W / H;
}
new ResizeObserver(size).observe(stage); size();

const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', (e) => { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
if (coarse && !still) addEventListener('deviceorientation', (e) => { if (e.gamma != null) { mouse.x = clamp(e.gamma / 30, -1, 1); mouse.y = clamp((e.beta - 45) / 35, -1, 1); } });

const cues = $$('.cue'), rail = $$('.rail-btn'), tag = $('#stoneTag'), root = document.documentElement, metaTheme = $('meta[name="theme-color"]');
const travel = (y) => (window.lenis ? window.lenis.scrollTo(y, { duration: 2 }) : scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' }));
document.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (!b) return; const at = b.dataset.go === 'air' ? 7.1 : CENTER[+b.dataset.go]; travel(space.getBoundingClientRect().top + scrollY + (sOf(at) / TOTAL) * (space.offsetHeight - H)); });

let theme = -1, cueNow = '';
const cA = new THREE.Color(), cB = new THREE.Color(), tmp = new V3(), end = new THREE.Color('#14160f');
function dressPage(p, k) {
  const now = near_.m >= 0 ? (near_.u > 0.05 && near_.u < 0.86 ? 'in' + near_.m : '') : p < 0.72 ? 'intro' : p > AIR + 0.12 ? 'air' : p <= AIR ? String(CENTER.findIndex((c) => Math.abs(p - c) < 0.52)) : '';
  if (now !== cueNow) { cueNow = now; cues.forEach((c) => c.classList.toggle('on', c.dataset.at === now)); stage.classList.toggle('flying', now === 'air'); stage.classList.toggle('close', near_.m >= 0); }
  const i = Math.round(k); if (i !== theme) { theme = i; rail.forEach((b, j) => b.setAttribute('aria-current', j === i)); }
  const a = Math.floor(k), f = k - a; cA.set(PIECES[a].bg); cB.set(PIECES[Math.min(a + 1, 3)].bg); bg.copy(cA).lerp(cB, ss(0.2, 0.8, f)); bg.lerp(end, ss(SCREENS - 1.1, SCREENS, p) * 0.9);
  scene.fog.color.copy(bg);
}

/* ---------- the frame ---------- */
let last = performance.now(), seen = true, live = false;
new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = performance.now(); }).observe(stage);
const pace = fitter(() => { if (ratio <= 0.7 * fitter.less) return false; ratio = Math.max(0.7 * fitter.less, ratio * 0.86); renderer.setPixelRatio(ratio); size(); return true; }, () => ratio, (r) => { ratio = r; renderer.setPixelRatio(ratio); size(); });
function frame(now) {
  requestAnimationFrame(frame);
  if (!seen) return;
  const ms = now - last, dt = Math.min(ms / 1000, 0.05); last = now;
  const t = still ? 2 : now / 1000; clock.value = t;
  const g = goal(); place = still ? g : place + (g - place) * (1 - Math.exp(-dt * 7)); if (Math.abs(g - place) < 0.0004) place = g;
  // which leg of the way: in the open, or up to and through the cloth
  const L = leg(place), into = place - L.at; near_.m = -1; near_.push = near_.k = near_.u = 0;
  if (L.m < 0) pos = L.p0 + into; else { const m = into - PUSH + 0.35; near_.m = into > 0.04 ? L.m : -1; near_.push = ss(0, PUSH, into); near_.u = clamp(m / (IN + 0.35)); near_.k = ss(0, 0.35, m) * (1 - ss(IN + 0.35 - 0.55, IN + 0.35, m)); pos = m < IN * 0.6 ? L.p0 : L.p1; }
  const k = where(pos), i0 = Math.floor(k), wd = wide();
  mouse.sx += (mouse.x - mouse.sx) * 0.045; mouse.sy += (mouse.y - mouse.sy) * 0.045;
  dressPage(pos, k);

  // the camera: forward from piece to piece, then on through the photographs
  const fly = clamp((pos - AIR) / (SCREENS - AIR)), z = 11.6 - k * GAP - (fly > 0 ? (fly * fly * (3 - 2 * fly) * 0.35 + fly * 0.65) * 66 : 0), arc = Math.sin((k - i0) * Math.PI);
  camera.position.set(mouse.sx * 0.55 + arc * 1.6 * (i0 % 2 ? -1 : 1), -mouse.sy * 0.35 + arc * 0.7, z + (wd ? 0 : 4.6));
  camera.rotation.set(mouse.sy * -0.012, mouse.sx * -0.022 - arc * 0.05 * (i0 % 2 ? -1 : 1), arc * 0.05 * (i0 % 2 ? -1 : 1));

  if (near_.push > 0 && pos === L.p0) { const e = near_.push, x = wd ? Math.min(2.35, 1.1 * camera.aspect) : 0, y = (wd ? 0.1 : 1.95) + 0.25; camera.position.x = lerp(camera.position.x, x, ss(0, 0.8, e)); camera.position.y = lerp(camera.position.y, y, ss(0, 0.8, e)); camera.position.z = -L.m * GAP + lerp(11.6 + (wd ? 0 : 4.6), 1.9, e); }

  const intro = 1 - ss(0.55, 1.05, pos), ox = wd ? Math.min(2.35, 1.1 * camera.aspect) : 0, oy = wd ? 0.1 : 1.95;
  PIECES.forEach((p, i) => {
    const d = k - i + (i === 3 ? fly * 1.6 : 0), v = Math.abs(d) < 1.35; p.group.visible = p.word.visible = p.stone.visible = v; if (Math.abs(d) < 1.6) dress(p); if (!v) return;
    const born = p.in ? ss(0, 1100, now - p.in) : 0;
    // let go of: it rises and turns away as the camera moves under it
    const go = Math.max(d, 0), come = Math.max(-d, 0), bob = still ? 0 : Math.sin(t * 0.7 + i) * 0.11;
    p.group.position.set(ox + go * 3.2, oy + bob + go * go * 9 - come * 1.5 + (1 - born) * -0.6, -i * GAP + go * 3);
    p.group.rotation.set(mouse.sy * 0.2 + go * 0.9 + Math.sin(t * 0.5 + i) * 0.03, mouse.sx * 0.42 + Math.sin(t * 0.37 + i * 2) * 0.09 - (wd ? 0.08 : 0) - go * 0.7 + come * 0.9, go * 0.55 - come * 0.5 + Math.sin(t * 0.43 + i) * 0.025);
    p.group.scale.setScalar((p.id === 'kite' || p.id === 'moth' ? 1 : 1.12) * (1 + intro * (i ? 0 : 0.08)));
    p.mat.uniforms.on.value = born * (1 - ss(0.72, 0.97, Math.abs(d)));
    // the weight passes behind, right to left
    p.word.scale.setScalar(wd ? 1 : 0.62); p.word.position.set(ox * 0.2 - d * (wd ? 26 : 16) + (1 - ss(0.4, 1.2, i === 0 ? pos : 9)) * 22, oy + 0.3, -i * GAP - 5.2); p.word.material.uniforms.a.value = 0.2 * (1 - ss(0.3, 0.75, Math.abs(d))) * (1 - ss(0.2, 0.7, near_.push)); if (near_.push > 0.35 && pos === L.p0) p.stone.visible = false;
    const sx = wd ? ox + 2.72 : 1.9, sy = wd ? -1.9 : -0.6; p.stone.position.set(sx + go * 2, sy + go * go * 7 - bob * 0.8, -i * GAP + 1.2); p.stone.rotation.set(t * 0.12 + i, t * 0.2, 0.3);
  });
  // the ring follows the piece in front; the bead runs round it
  const near = Math.round(Math.min(k, 3)), P0 = PIECES[near], dn = k - near;
  ring.position.set(ox + dn * 2, oy, -near * GAP); ringA.value = (1 - ss(0.22, 0.48, Math.abs(dn))) * (1 - ss(0, 0.07, fly)) * (1 - ss(0.1, 0.6, near_.push)); ring.visible = ringA.value > 0.01;
  ring.rotation.set(1.18 + Math.sin(t * 0.21) * 0.24 + mouse.sy * 0.16, 0.34 + Math.sin(t * 0.17) * 0.3 + mouse.sx * 0.2, 0); ring.scale.setScalar((wd ? 1 : 0.9) * (1 + dn * dn * 1.4));
  beadA.value = still ? 5 : (t * 0.62) % 6.2831853 - 3.1415927;
  ring.updateMatrixWorld(); bead.set(Math.cos(beadA.value) * RR, Math.sin(beadA.value) * RR, 0).applyMatrix4(ring.matrixWorld);
  if (!ring.visible) bead.set(ox, 40, 0); beadLight.position.copy(bead); beadLight.intensity = 34 * ringA.value;
  key.position.set(camera.position.x - 6, 8, z - 3); key.target.position.set(camera.position.x, 0, z - 12); key.target.updateMatrixWorld();
  PIECES.forEach((p) => p.mat.uniforms.key.value.set(-6, 8, 7));

  stones.forEach((m) => { const u = m.userData, dz = m.position.z - camera.position.z; m.visible = dz < 1 && dz > -58; if (!m.visible) return; m.position.y = u.p.y + (still ? 0 : Math.sin(t * u.s * 3 + u.f) * 0.35); m.rotation.x += u.s * dt; m.rotation.y += u.s * dt * 0.7; });

  // the photographs turn to face you a little, and bend with the speed
  if (pos > AIR - 1.6) looks();
  const rush = clamp((g - place) * 1.6, -1, 1);
  SHOTS.forEach((m) => { const dz = camera.position.z - m.position.z, u = m.userData, near2 = ss(1.2, 5, dz); m.visible = dz > 0.6 && dz < 62; if (!m.visible) return; m.scale.setScalar(wd ? 1 : 0.62); m.position.x = u.x * (wd ? 1 : 0.34) + mouse.sx * -0.25; m.position.y = u.y * (wd ? 1 : 1.9) + (still ? 0 : Math.sin(t * 0.5 + u.x) * 0.12); m.rotation.set(mouse.sy * 0.1, -m.position.x * 0.03 + mouse.sx * 0.16, u.x * -0.006); m.material.uniforms.bend.value = rush * 0.5; m.material.uniforms.a.value += ((u.ok ? near2 * (1 - ss(34, 58, dz)) * ss(AIR - 0.4, AIR + 0.05, pos) : 0) - m.material.uniforms.a.value) * 0.12; });
  mostly.visible = fly > 0; mostly.scale.setScalar(wd ? 1 : 0.6); mostly.position.x = (4 - fly * 26) * (wd ? 1 : 0.7); mostly.material.uniforms.a.value = 0.9 * ss(0.02, 0.2, fly) * (1 - ss(0.72, 0.86, fly));

  if (near_.k < 0.999) renderer.render(scene, camera); if (near_.k > 0.001) micro.draw(micro.ids[near_.m < 0 ? L.m : near_.m], near_.u, near_.k, t, mouse.sx, mouse.sy); if (live) pace(ms);
  if (!live && PIECES[0].in) { live = true; root.classList.add('live'); }

  // the label sits by the stone wherever it floats
  const show = wd && near_.m < 0 && pos < AIR && Math.abs(k - near) < 0.06 && pos > 0.02 && live;
  tag.style.opacity = show ? 1 : 0;
  if (show) { tmp.copy(P0.stone.position).project(camera); const r = granite(P0.g) * 0.62; const px = (tmp.x * 0.5 + 0.5) * W, py = (0.5 - tmp.y * 0.5) * H, off = (r / 10.4) * H * 1.5; if (tag.dataset.g !== String(P0.g)) { tag.dataset.g = P0.g; tag.textContent = `${P0.g} g of granite, to scale`; } const tw = tag.offsetWidth; tag.style.transform = px + off + tw > W - 12 ? `translate(${Math.min(px - tw / 2, W - tw - 12)}px, ${py + off}px)` : `translate(${px + off}px, ${py - 11}px)`; }
}
addEventListener('scroll', () => { if (metaTheme) metaTheme.content = `#${bg.getHexString()}`; }, { passive: true });
await dress(PIECES[0]).catch((e) => { console.warn(e); fallback(); });
/* everything the scroll will need is made ready before it is needed: every shader
   is compiled off the main thread while the still picture is up, every texture goes to
   the card on its own quiet frame, so the first pass is as smooth as the second */
const breath = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 40)));
/* a real draw of everything into a postage stamp: drivers finish shaders, buffers and mipmaps at first use, not at upload */
const stamp = new THREE.WebGLRenderTarget(16, 16);
function warm() { const was = []; scene.traverse((o) => { was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); renderer.setRenderTarget(stamp); renderer.render(scene, camera); renderer.setRenderTarget(null); was.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; }); }
scene.traverse((o) => { o.userData.v = o.visible; o.visible = true; });
await Promise.race([renderer.compileAsync(scene, camera), new Promise((r) => setTimeout(r, 4000))]); scene.traverse((o) => { o.visible = o.userData.v; }); warm();
[...PIECES.map((p) => p.word), mostly].forEach((m) => renderer.initTexture(m.material.uniforms.t.value));
place = goal(); requestAnimationFrame(frame);
(async () => { for (const p of PIECES.slice(1)) { await dress(p).catch(() => 0); await breath(); warm(); } for (const id of micro.ids) for (const u of [0.2, 0.7]) { micro.draw(id, u, 0, 1); await breath(); } looks(); await last_; await breath(); warm(); window.ready = true; })();
