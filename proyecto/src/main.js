// StickerAudio Promo — WebGL2 3D Studio + Bokeh DOF + Dual-Kawase Bloom + Sub-frame Motion Blur + GPU BT.709 YUV420p
import * as THREE from 'three';
import { FPS, DUR, TL, WORDS, WORDS_USER, darkAt } from './timeline.js';
import { E, clamp, lerp, prog, hash, sora, mixRGBA } from './lib.js';
import {
  IPHONE_DEF, ORBIT_BADGES_META, ORBIT_BADGES_USER, makeBadgeDef,
  CMD_BAR_DEF, DISCORD_WIN_DEF, LIFT_QR_DEF, LIFT_PAIR_DEF,
  USER_LINK_BAR_DEF, USER_LINK_WIN_DEF, LIFT_CLEAN_VIDEO_DEF, LIFT_LINK_STICKER_DEF,
  setSceneImages,
} from './scenes_3d.js';
import { drawMasterOverlay, setOverlayAssets } from './scenes_2d.js';

const Q = new URLSearchParams(location.search);
const VERT = Q.get('fmt') === 'v';
const USER_MODE = Q.get('mode') === 'user';
const W = VERT ? 1080 : 1920, H = VERT ? 1920 : 1080, PX = +(Q.get('scale') || 1), SUB = +(Q.get('sub') || 4);
const RW = Math.round(W * PX), RH = Math.round(H * PX);
THREE.ColorManagement.enabled = false;

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(RW, RH, false);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.domElement.style.cssText = 'width:100vw;height:auto;display:block';
document.body.appendChild(renderer.domElement);

const ANISO = renderer.capabilities.getMaxAnisotropy();
const scene = new THREE.Scene();
const BGC = new THREE.Color('#F5F5F7');
const camera = new THREE.PerspectiveCamera(30, RW / RH, 0.3, 400);

// ---------------------------------------------------------------- 3D Canvas Panel helper
class Panel {
  constructor(def, { pos = [0, 0, 0], rot = [0, 0, 0], dyn = [-99, 999], vis = [-99, 999], margin = 60 } = {}) {
    this.def = def; this.m = margin; this.dyn = dyn; this.vis = vis; this.last = null; this.opacity = 1;
    const s = def.tex || 2; this.s = s; this.cw = def.w + 2 * margin; this.ch = def.h + 2 * margin;
    this.canvas = document.createElement('canvas');
    this.canvas.width = Math.round(this.cw * s);
    this.canvas.height = Math.round(this.ch * s);
    this.ctx = this.canvas.getContext('2d');
    const tex = this.tex = new THREE.CanvasTexture(this.canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.anisotropy = ANISO;
    tex.premultiplyAlpha = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    this.mat = new THREE.MeshBasicMaterial({
      map: tex, transparent: true, depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    this.depthMat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.45, colorWrite: false });
    this.geo = new THREE.PlaneGeometry(this.cw / 100, this.ch / 100);
    this.group = new THREE.Group();
    this.mesh = new THREE.Mesh(this.geo, this.mat);
    this.dmesh = new THREE.Mesh(this.geo, this.depthMat);
    this.dmesh.renderOrder = -50;
    this.group.add(this.dmesh, this.mesh);
    this.group.position.set(...pos);
    this.group.rotation.set(...rot);
    scene.add(this.group);
  }
  local(x, y, z = 0) {
    return new THREE.Vector3((x + this.m - this.cw / 2) / 100, (this.ch / 2 - (y + this.m)) / 100, z).applyMatrix4(this.group.matrixWorld);
  }
  update(t) {
    if (t < this.vis[0] || t > this.vis[1]) return;
    const tt = clamp(t, this.dyn[0], this.dyn[1]);
    if (tt === this.last) return;
    this.last = tt;
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(this.s, 0, 0, this.s, this.m * this.s, this.m * this.s);
    c.save();
    this.def.draw(c, tt);
    c.restore();
    this.tex.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- Studio Floor & Reflections
const FY = -5.4;
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(400, 400),
  new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uA: { value: 1 } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vW; uniform float uA;
      void main(){ vec2 q = vW.xz - vec2(0., 0.4);
        float sh = exp(-(q.x*q.x)/85. - (q.y*q.y)/3.0) * 0.26 + exp(-(q.x*q.x)/26. - (q.y*q.y)/0.55) * 0.16;
        float horizon = smoothstep(60., 10., length(vW.xz)) * 0.032;
        gl_FragColor = vec4(vec3(0.), (sh + horizon) * uA); }`,
  })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = FY;
floor.renderOrder = -95;
scene.add(floor);

// Giant drifting background word in 3D space
const ACTIVE_WORDS = USER_MODE ? WORDS_USER : WORDS;
const bgWordDef = {
  w: 3800, h: 800, tex: 1,
  draw(ctx, t) {
    let k = 0;
    for (let i = 0; i < ACTIVE_WORDS.length; i++) if (t >= ACTIVE_WORDS[i][0]) k = i;
    const cur = ACTIVE_WORDS[k], prev = k > 0 ? ACTIVE_WORDS[k - 1] : null;
    const p = E.inOut(prog(t, cur[0], cur[0] + 0.55));
    const D = darkAt(t, USER_MODE);
    const paint = (s, a, dy) => {
      if (a <= 0) return;
      ctx.save();
      ctx.globalAlpha = a;
      sora(ctx, 500, 800);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const g = ctx.createLinearGradient(0, 120, 0, 700);
      g.addColorStop(0, mixRGBA('#0F172A', '#FFFFFF', D, lerp(0.055, 0.05, D)));
      g.addColorStop(1, mixRGBA('#0F172A', '#FFFFFF', D, lerp(0.012, 0.01, D)));
      ctx.fillStyle = g;
      ctx.fillText(s, 1900, 420 + dy);
      ctx.restore();
    };
    if (prev && p < 1) paint(prev[1], 1 - p, -p * 110);
    paint(cur[1], p, (1 - p) * 110);
  },
};
const wordP = new Panel(bgWordDef, { pos: [0, VERT ? 1.8 : 1.3, -22], margin: 0, dyn: [0, DUR], vis: [0, DUR] });
wordP.group.scale.setScalar(VERT ? 0.88 : 1.72);

// Act 2: 3D Titanium iPhone + 6 Orbiting Glass Badges
const phoneP = new Panel(IPHONE_DEF, { pos: [0, -1.2, 0], dyn: [4.55, 9.25], vis: [4.55, 9.25], margin: 50 });
const badgePanels = (USER_MODE ? ORBIT_BADGES_USER : ORBIT_BADGES_META).map(meta => {
  const p = new Panel(makeBadgeDef(meta), { pos: meta.pos, rot: meta.rot, dyn: [4.9, 5.2], vis: [4.95, 9.25], margin: 30 });
  p.meta = meta;
  return p;
});

// Act 3: Macro input bar, Full 3D Window + Floor Reflection, and 2 Pop-out 3D Cards
const cmdP = new Panel(USER_MODE ? USER_LINK_BAR_DEF : CMD_BAR_DEF, { pos: [0, 0.2, 1.5], dyn: [9.20, 10.55], vis: [9.20, 10.55], margin: 40 });
const discordP = new Panel(USER_MODE ? USER_LINK_WIN_DEF : DISCORD_WIN_DEF, { pos: [0, 0, 0], dyn: [10.20, 39.45], vis: [10.20, 39.45], margin: 90 });

const refl = new THREE.Mesh(
  discordP.geo,
  new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    uniforms: { map: { value: discordP.tex }, uA: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D map; uniform float uA; varying vec2 vUv;
      void main(){ float f = (1. - smoothstep(0.02, 0.38, vUv.y)) * 0.14 * uA; gl_FragColor = texture2D(map, vUv) * f; }`,
  })
);
refl.scale.y = -1;
refl.position.y = 2 * FY;
refl.renderOrder = -60;
scene.add(refl);

const liftQrP = new Panel(USER_MODE ? LIFT_CLEAN_VIDEO_DEF : LIFT_QR_DEF, { dyn: [12.65, 15.95], vis: [12.65, 15.95], margin: 40 });
const liftPairP = new Panel(USER_MODE ? LIFT_LINK_STICKER_DEF : LIFT_PAIR_DEF, { dyn: [13.75, 15.95], vis: [13.75, 15.95], margin: 40 });

const PANELS = [wordP, phoneP, ...badgePanels, cmdP, discordP, liftQrP, liftPairP];

// ---------------------------------------------------------------- Volumetric Studio Lights & Ambient Sonic Dust
function glowTex(size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.52)');
  g.addColorStop(0.48, 'rgba(255,255,255,0.12)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t;
}
const GLOW = glowTex();
const LIGHTS = [
  [-9.5,  2.8, -7, 38, '#FFFFFF', 0.042],
  [10.2, -1.8, -7, 36, '#D4D4D8', 0.040],
  [ 0.0,  3.5, -9, 32, '#A1A1AA', 0.032],
].map(([x, y, z, s, col, o]) => {
  const m = new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, opacity: o, depthWrite: false });
  const sp = new THREE.Sprite(m);
  sp.scale.set(s, s, 1);
  sp.position.set(x, y, z);
  sp.renderOrder = -90;
  sp.base = o;
  scene.add(sp);
  return sp;
});

const NP = 1100, pp = new Float32Array(NP * 3), ps = new Float32Array(NP), pc = new Float32Array(NP);
for (let i = 0; i < NP; i++) {
  pp[i * 3]     = lerp(-34, 34, hash(i * 3.1));
  pp[i * 3 + 1] = lerp(-5, 16, hash(i * 7.7));
  pp[i * 3 + 2] = lerp(-30, 14, hash(i * 1.3));
  ps[i] = 0.35 + 1.45 * Math.pow(hash(i * 5.9), 3);
  pc[i] = hash(i * 9.1);
}
const pgeo = new THREE.BufferGeometry();
pgeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
pgeo.setAttribute('size', new THREE.BufferAttribute(ps, 1));
pgeo.setAttribute('seed', new THREE.BufferAttribute(pc, 1));
const pmat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uScale: { value: RH / 1080 }, uA: { value: 1 } },
  vertexShader: `attribute float size; attribute float seed; uniform float uTime, uScale; varying float vA; varying float vS;
    void main(){ vec3 p = position + vec3(sin(uTime*0.32+seed*40.)*0.6, sin(uTime*0.22+seed*17.)*0.5 + uTime*0.14*(seed-.3), 0.);
      vec4 mv = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * mv; gl_PointSize = size * uScale * 88. / -mv.z;
      vA = (0.35 + 0.65*seed) * smoothstep(0.5, 3., -mv.z); vS = seed; }`,
  fragmentShader: `uniform float uA; varying float vA; varying float vS;
    void main(){ float d = length(gl_PointCoord-.5)*2.; float a = smoothstep(1.,0.,d); a*=a;
      vec3 c = mix(vec3(.72, .72, .75), vec3(.96, .96, .98), vS);
      gl_FragColor = vec4(c*a*vA*0.42*uA, 1.); }`,
});
const points = new THREE.Points(pgeo, pmat);
points.renderOrder = -80;
points.frustumCulled = false;
scene.add(points);

// ---------------------------------------------------------------- Camera Keyframes (Hermite spline)
const KW = (t, [lx, ly, lz], dist, yaw = 0, pitch = 2, ap = 5.5, fov = 30) => {
  const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180;
  return {
    t,
    l: [lx, ly, lz],
    p: [lx + dist * Math.sin(a) * Math.cos(b), ly + dist * Math.sin(b), lz + dist * Math.cos(a) * Math.cos(b)],
    fov, ap,
  };
};

const KEYS = VERT ? [
  // Vertical 9:16 (1080x1920) Native Camera Choreography
  KW(0.00,  [0, 0, 0],     34,   0,  1, 3.0),
  KW(4.50,  [0, 0, 0],     30,  -3,  2, 3.5),
  // Act 2: Hero 3D iPhone + 6 Vertically-Framed Badges
  KW(4.95,  [0, -0.8, 0],  28.5, -5,  2, 7.5),
  KW(6.80,  [0, -0.8, 0],  27.2,  5, -1, 8.0),
  KW(9.05,  [0, -0.7, 0],  28.2,  2,  2, 6.5),
  // Act 3: /setuppanel bar -> 3D Discord Window + Vertically-Stacked 4K QR & Pairing Code
  KW(9.40,  [0, 0.2, 1.5], 34.5, -4,  2, 4.5, 33),
  KW(10.20, [0, 0.2, 1.5], 33.0,  3,  2, 4.5, 33),
  KW(10.95, [1.5, 0.1, 0], 34.5,  6,  3, 5.5, 34),
  KW(12.40, [1.6, -0.4, 0],32.5, -4,  2, 5.5, 34),
  KW(13.55, [0, 0.1, 2.5], 28.5, -3,  2, 6.5, 32),
  KW(14.85, [0, 0.0, 2.5], 28.0,  3,  2, 6.5, 32),
  KW(15.85, [0, 0, 0],     31.0,  0,  2, 5.0, 32),
  // Act 4–10: Studio backdrop
  KW(16.50, [0, 0, 0],     30.0, -2,  1, 3.5),
  KW(27.80, [0, 0, 0],     30.0,  2,  1, 3.5),
  KW(36.50, [0, 0, 0],     30.0, -2,  1, 3.5),
  KW(39.30, [0, 0, 0],     31.0,  2,  1, 3.5),
  KW(40.00, [0, 0, 0],     32.0,  0,  2, 3.5),
  KW(DUR,   [0, 0, 0],     36.0,  0,  2, 3.0),
] : [
  // Act 1: Hook
  KW(0.00,  [0, 0, 0],     34,   0,  1, 3.0),
  KW(4.50,  [0, 0, 0],     30,  -3,  2, 3.5),
  // Act 2: Hero 3D iPhone + Orbiting Badges (real optical bokeh, framed cleanly below top header!)
  KW(4.95,  [0, -1.1, 0],  23.2, -7,  2, 8.0),
  KW(6.80,  [0, -1.0, 0],  21.8,  7, -1, 8.5),
  KW(9.05,  [0, -0.9, 0],  22.8,  2,  2, 6.5),
  // Act 3: Macro /setuppanel bar -> Full 3D Discord Window + Pop-out Cards
  KW(9.40,  [0, 0.2, 1.5], 15.0, -5,  3, 4.5),
  KW(10.20, [0, 0.2, 1.5], 14.2,  3,  2, 4.5),
  KW(10.95, [0, 0.1, 0],   20.5,  8,  4, 6.0),
  KW(12.40, [1.2, -0.6, 0],15.8, -6,  2, 5.5),
  KW(13.55, [-0.6, -0.2, 1],16.8,-4,  2, 6.5),
  KW(14.85, [0.5, -0.2, 1],16.4,  5,  2, 6.5),
  KW(15.85, [0, 0, 0],     21.0,  0,  2, 5.0),
  // Act 4–8: Studio backdrop glides gently behind 2D user-facing acts
  KW(16.50, [0, 0, 0],     28.0, -3,  1, 3.5),
  KW(27.80, [0, 0, 0],     28.0,  3,  1, 3.5),
  KW(36.50, [0, 0, 0],     28.0, -2,  1, 3.5),
  KW(39.30, [0, 0, 0],     29.0,  2,  1, 3.5),
  // Act 9–10: Specs & Obsidian CTA
  KW(40.00, [0, 0, 0],     32.0,  0,  2, 3.5),
  KW(DUR,   [0, 0, 0],     38.0,  0,  2, 3.0),
];

function herm(keys, t, f) {
  const n = keys.length;
  if (t <= keys[0].t) return f(keys[0]);
  if (t >= keys[n - 1].t) return f(keys[n - 1]);
  let i = 0;
  while (keys[i + 1].t <= t) i++;
  const k0 = keys[i], k1 = keys[i + 1], dt = k1.t - k0.t, u = (t - k0.t) / dt;
  const tan = j => {
    const a = keys[Math.max(0, j - 1)], b = keys[Math.min(n - 1, j + 1)];
    const va = f(a), vb = f(b);
    return va.map((_, c) => (vb[c] - va[c]) / Math.max(1e-4, b.t - a.t) * 0.8);
  };
  const p0 = f(k0), p1 = f(k1), m0 = tan(i), m1 = tan(i + 1);
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
  return p0.map((_, c) => h00 * p0[c] + h10 * dt * m0[c] + h01 * p1[c] + h11 * dt * m1[c]);
}

const after = (t, a, k) => t < a ? 0 : Math.exp(-(t - a) * k);
const kick = t =>
  0.95 * after(t, TL.hook.bam, 10) +
  0.45 * after(t, TL.ready.switchFlip, 9) +
  0.40 * after(t, TL.convert.tapClick, 9) +
  0.50 * after(t, TL.specs.slam0, 10) +
  0.50 * after(t, TL.specs.slam1, 10) +
  0.50 * after(t, TL.specs.slam2, 10);

const camNoise = (t, s) => Math.sin(t * 1.2 + s) * 0.6 + Math.sin(t * 2.5 + s * 2.1) * 0.3;
let FOCUS = 20, APER = 5.5;

function setCamera(t) {
  const p = herm(KEYS, t, k => k.p), l = herm(KEYS, t, k => k.l), [fov, ap] = herm(KEYS, t, k => [k.fov, k.ap]);
  const sh = 0.02 + 0.15 * kick(t);
  camera.position.set(p[0] + camNoise(t, 1) * sh, p[1] + camNoise(t, 2) * sh, p[2]);
  camera.lookAt(l[0] + camNoise(t, 3) * sh * 1.4, l[1] + camNoise(t, 4) * sh * 1.4, l[2]);
  camera.fov = fov;
  camera.updateProjectionMatrix();
  FOCUS = Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  APER = ap;
}

// ---------------------------------------------------------------- Per-subframe 3D World Choreography
function animate(t) {
  const D = darkAt(t, USER_MODE);

  // Giant word visibility (hidden during full-bleed Day/Night desk so room wall stays clean)
  const hideWord = (t >= 27.9 && t <= 31.45) || t < 3.25 || t >= 42.5;
  wordP.opacity = hideWord ? 0 : 0.9;

  // Act 2: Hero 3D iPhone + 6 Orbiting Badges
  const phIn = E.outBack(prog(t, 4.65, 5.45), 1.25);
  const phOut = E.inOut(prog(t, 8.75, 9.20));
  phoneP.opacity = clamp(phIn * 1.4) * (1 - phOut);
  phoneP.group.scale.setScalar(VERT ? 0.69 : 0.84);
  phoneP.group.position.set(0, lerp(-8.5, VERT ? -0.88 : -2.05, phIn) + phOut * 2.5, (1 - phIn) * -3);
  phoneP.group.rotation.set((1 - phIn) * 0.22 - 0.03, Math.sin(t * 0.85) * 0.14, Math.cos(t * 0.6) * 0.02);

  const VERT_BADGE_POS = [
    [-1.85,  3.12, 1.2],
    [ 1.85,  3.12, 1.1],
    [-1.85, -4.82, 1.4],
    [ 1.85, -4.82, 1.3],
    [-1.85, -6.18, 0.9],
    [ 1.85, -6.18, 0.9],
  ];
  badgePanels.forEach((bp, i) => {
    const bi = E.outBack(prog(t, 5.05 + i * 0.09, 5.65 + i * 0.09), 1.45);
    bp.opacity = clamp(bi * 1.4) * (1 - phOut);
    const [bx, by, bz] = VERT ? VERT_BADGE_POS[i] : bp.meta.pos;
    bp.group.position.set(
      lerp(0, bx, bi) + Math.sin(t * 1.3 + i * 1.7) * 0.14,
      lerp(-1.5, by, bi) + Math.cos(t * 1.5 + i * 1.1) * 0.16,
      lerp(-1.0, bz, bi)
    );
    const bScale = VERT ? 0.74 : 1.0;
    bp.group.scale.setScalar((0.65 + 0.35 * bi) * bScale);
  });

  // Act 3 Intro: Macro /setuppanel slash bar (hidden in USER_MODE where crisp 2D Apple White Chat Modal is used)
  const cIn = E.outBack(prog(t, 9.24, 9.65), 1.3);
  const cOut = E.inOut(prog(t, 10.22, 10.52));
  cmdP.opacity = USER_MODE ? 0 : clamp(cIn * 1.4) * (1 - cOut);
  cmdP.group.position.set(0, 0.25, 1.5 + cOut * 3.2);
  cmdP.group.rotation.set((1 - cIn) * -0.45, (1 - cIn) * -0.18, 0);
  cmdP.group.scale.setScalar(0.88 + 0.12 * cIn);

  // Act 3 & Act 8B: 3D Discord Window
  const d1In = E.outExpo(prog(t, 10.28, 10.92));
  const d1Out = E.inOut(prog(t, 15.55, 16.00));
  const winAct3 = USER_MODE ? 0 : d1In * (1 - d1Out);
  const winVis = winAct3;

  discordP.opacity = winVis;
  discordP.group.position.set(0, 0.15, (1 - d1In) * -5.5 - d1Out * 4.0);
  discordP.group.rotation.set((1 - d1In) * 0.22, (1 - d1In) * -0.28 + d1Out * 0.18, 0);

  scene.updateMatrixWorld();

  // Act 3: 3D Pop-out 4K QR & Pairing Code containers lifting out of Discord window!
  if (USER_MODE) {
    liftQrP.opacity = 0;
    liftPairP.opacity = 0;
  } else {
    const uQr = E.outBack(prog(t, 12.72, 13.22), 1.38) * (1 - E.inOut(prog(t, 15.48, 15.90)));
    if (VERT) {
      liftQrP.group.position.set(-0.08 * uQr, lerp(0.5, 2.65, uQr), lerp(0.2, 4.6, uQr));
      liftQrP.group.rotation.set(-0.03 * uQr, 0.06 * uQr + Math.sin(t * 1.1) * 0.02, 0);
      liftQrP.group.scale.setScalar(0.75 + 0.17 * uQr);
    } else {
      const baseQr = discordP.local(510, 490, 0.04 + 2.15 * uQr);
      liftQrP.group.position.set(baseQr.x - 1.55 * uQr, baseQr.y + 0.15 * uQr, baseQr.z);
      liftQrP.group.rotation.set(-0.04 * uQr, 0.12 * uQr + Math.sin(t * 1.1) * 0.03, 0);
      liftQrP.group.scale.setScalar(0.85 + 0.18 * uQr);
    }
    liftQrP.opacity = clamp(uQr * 2.5) * (1 - d1Out);

    const uPr = E.outBack(prog(t, 13.82, 14.32), 1.38) * (1 - E.inOut(prog(t, 15.48, 15.90)));
    if (VERT) {
      liftPairP.group.position.set(0.08 * uPr, lerp(-0.5, -2.35, uPr), lerp(0.2, 4.8, uPr));
      liftPairP.group.rotation.set(-0.02 * uPr, -0.06 * uPr + Math.cos(t * 1.2) * 0.02, 0);
      liftPairP.group.scale.setScalar(0.75 + 0.17 * uPr);
    } else {
      const basePr = discordP.local(1040, 510, 0.04 + 2.35 * uPr);
      liftPairP.group.position.set(basePr.x + 1.15 * uPr, basePr.y - 0.1 * uPr, basePr.z);
      liftPairP.group.rotation.set(-0.03 * uPr, -0.13 * uPr + Math.cos(t * 1.2) * 0.03, 0);
      liftPairP.group.scale.setScalar(0.85 + 0.18 * uPr);
    }
    liftPairP.opacity = clamp(uPr * 2.5) * (1 - d1Out);
  }

  // Reflections, floor & ambient lights
  const has3D = Math.max(winVis, phoneP.opacity);
  refl.material.uniforms.uA.value = winVis * (1 + 0.95 * D);
  floor.material.uniforms.uA.value = has3D * (0.45 + 0.65 * D);
  pmat.uniforms.uA.value = D * (t >= 28 && t <= 31.4 ? 0 : 0.85);
  pmat.uniforms.uTime.value = t;
  LIGHTS.forEach((s, i) => {
    s.material.opacity = s.base * lerp(0.35, 3.2, D) * (0.9 + 0.14 * Math.sin(t * 1.8 + i * 2.1));
  });
}

// ---------------------------------------------------------------- High-DPI 2D Overlay Canvas
const ov = document.createElement('canvas');
ov.width = RW; ov.height = RH;
const octx = ov.getContext('2d');
const ovTex = new THREE.CanvasTexture(ov);
ovTex.colorSpace = THREE.NoColorSpace;
ovTex.premultiplyAlpha = true;
ovTex.generateMipmaps = false;
ovTex.minFilter = THREE.LinearFilter;

function drawOverlay(t) {
  octx.setTransform(1, 0, 0, 1, 0, 0);
  octx.clearRect(0, 0, RW, RH);
  octx.setTransform(PX, 0, 0, PX, 0, 0);
  octx.save();
  const k = kick(t) * 6.5;
  if (k > 0.05) octx.translate(Math.sin(t * 92) * k, Math.cos(t * 78) * k * 0.7);
  drawMasterOverlay(octx, t, VERT, USER_MODE);
  octx.restore();
  ovTex.needsUpdate = true;
}

// ---------------------------------------------------------------- Post-Processing Shaders (DOF + Dual-Kawase Bloom + Grade + YUV420p)
const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const mkPass = (frag, uniforms, extra = {}) => {
  const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, ...extra });
  const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, m));
  return { m, s, u: m.uniforms };
};
const run = (p, target) => { renderer.setRenderTarget(target); renderer.render(p.s, fsCam); };
const RT = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });

const rtScene = RT(RW, RH, { depthBuffer: true, depthTexture: new THREE.DepthTexture(RW, RH, THREE.FloatType) });
const rtHalf = RT(RW / 2, RH / 2), rtQ = RT(RW / 4, RH / 4), rtDof = RT(RW / 4, RH / 4);
const rtFinal = RT(RW, RH, { type: THREE.UnsignedByteType }), rtAcc = RT(RW, RH);
const BL = [];
for (let i = 1; i <= 6; i++) BL.push({ d: RT(Math.max(1, RW >> i), Math.max(1, RH >> i)), u: RT(Math.max(1, RW >> i), Math.max(1, RH >> i)) });

const copyP = mkPass(
  `uniform sampler2D tSrc; uniform vec2 uTx; varying vec2 vUv;
   void main(){ vec4 c = texture2D(tSrc, vUv + vec2(-uTx.x,-uTx.y)*.5) + texture2D(tSrc, vUv + vec2(uTx.x,-uTx.y)*.5)
                       + texture2D(tSrc, vUv + vec2(-uTx.x, uTx.y)*.5) + texture2D(tSrc, vUv + vec2(uTx.x, uTx.y)*.5);
                gl_FragColor = c * .25; }`,
  { tSrc: { value: null }, uTx: { value: new THREE.Vector2() } }
);

const DEPTH = `uniform float uNear, uFar; float linZ(float d){ return (uNear*uFar)/(uFar - d*(uFar-uNear)); }`;
const dofP = mkPass(
  `uniform sampler2D tColor, tDepth; uniform vec2 uTx; uniform float uFocus, uAp, uMax; varying vec2 vUv; ${DEPTH}
   float coc(float z){ return min(uMax, uAp * abs(z - uFocus) / z); }
   void main(){ float zc = linZ(texture2D(tDepth, vUv).x); float cc = coc(zc);
     vec3 col = texture2D(tColor, vUv).rgb; float tot = 1.; float r = .7; float ang = 0.;
     for (int i = 0; i < 64; i++){ if (r >= uMax) break; ang += 2.39996; vec2 tc = vUv + vec2(cos(ang), sin(ang)) * uTx * r;
       vec3 sc = texture2D(tColor, tc).rgb; float zs = linZ(texture2D(tDepth, tc).x); float sz = coc(zs); if (zs > zc) sz = clamp(sz, 0., cc*2.);
       float m = smoothstep(r - .5, r + .5, sz); col += mix(col/tot, sc, m); tot += 1.; r += 1.25 / r; }
     gl_FragColor = vec4(col / tot, 1.); }`,
  { tColor: { value: null }, tDepth: { value: rtScene.depthTexture }, uTx: { value: new THREE.Vector2(4 / RW, 4 / RH) }, uFocus: { value: 16 }, uAp: { value: 6 }, uMax: { value: 11 }, uNear: { value: 0.3 }, uFar: { value: 400 } }
);

const brightP = mkPass(
  `uniform sampler2D tSrc; uniform vec2 uTx; uniform float uTh; varying vec2 vUv;
   void main(){ vec3 c = vec3(0.); for(int i=0;i<4;i++){ vec2 o = vec2(i==1||i==3?1.:-1., i>=2?1.:-1.)*uTx; c += texture2D(tSrc, vUv+o).rgb; } c *= .25;
     float l = dot(c, vec3(.2126, .7152, .0722)); gl_FragColor = vec4(c * smoothstep(uTh, uTh + .3, max(l, max(c.g, c.b)*.75)), 1.); }`,
  { tSrc: { value: null }, uTx: { value: new THREE.Vector2() }, uTh: { value: 0.92 } }
);

const downP = mkPass(
  `uniform sampler2D tSrc; uniform vec2 uTx; varying vec2 vUv;
   void main(){ vec3 c = texture2D(tSrc, vUv).rgb*.25;
     c += (texture2D(tSrc, vUv+vec2(-1,-1)*uTx).rgb + texture2D(tSrc, vUv+vec2(1,-1)*uTx).rgb + texture2D(tSrc, vUv+vec2(-1,1)*uTx).rgb + texture2D(tSrc, vUv+vec2(1,1)*uTx).rgb)*.1875;
     gl_FragColor = vec4(c, 1.); }`,
  { tSrc: { value: null }, uTx: { value: new THREE.Vector2() } }
);

const upP = mkPass(
  `uniform sampler2D tSrc, tAdd; uniform vec2 uTx; varying vec2 vUv;
   void main(){ vec3 c = vec3(0.);
     c += texture2D(tSrc, vUv+vec2(-1,-1)*uTx).rgb + texture2D(tSrc, vUv+vec2(1,-1)*uTx).rgb + texture2D(tSrc, vUv+vec2(-1,1)*uTx).rgb + texture2D(tSrc, vUv+vec2(1,1)*uTx).rgb;
     c += 2.*(texture2D(tSrc, vUv+vec2(0,-1)*uTx).rgb + texture2D(tSrc, vUv+vec2(0,1)*uTx).rgb + texture2D(tSrc, vUv+vec2(-1,0)*uTx).rgb + texture2D(tSrc, vUv+vec2(1,0)*uTx).rgb) + 4.*texture2D(tSrc, vUv).rgb;
     gl_FragColor = vec4(c/16. + texture2D(tAdd, vUv).rgb, 1.); }`,
  { tSrc: { value: null }, tAdd: { value: null }, uTx: { value: new THREE.Vector2() } }
);

// Studio sweep backdrop: Pure Apple alabaster white ↔ Pure neutral charcoal/obsidian with subtle silver horizon
const bgP = mkPass(
  `uniform float uDark; uniform vec2 uRes; varying vec2 vUv;
   void main(){ vec2 p = vUv - vec2(.5, .58); p.x *= uRes.x / uRes.y; float r = length(p);
     vec3 w = mix(vec3(1.), vec3(.938, .938, .948), smoothstep(.10, 1.15, r));
     vec3 d = mix(vec3(.135, .135, .148), vec3(.027, .027, .033), smoothstep(.02, 1.05, r));
     d += vec3(.042, .042, .046) * exp(-pow(vUv.y * 3.2, 2.)) * smoothstep(1.3, .1, abs(vUv.x - .5) * 2.);
     gl_FragColor = vec4(mix(w, d, uDark), 1.); }`,
  { uDark: { value: 0 }, uRes: { value: new THREE.Vector2(RW, RH) } }
);

const finalP = mkPass(
  `uniform sampler2D tScene, tDof, tDepth, tBloom, tOv;
   uniform float uFocus, uAp, uMax, uBloom, uCA, uSeed, uVig, uFade; uniform vec3 uFadeC; varying vec2 vUv; ${DEPTH}
   float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
   vec3 img(vec2 uv){ float z = linZ(texture2D(tDepth, uv).x); float cc = min(uMax, uAp * abs(z - uFocus) / z);
     return mix(texture2D(tScene, uv).rgb, texture2D(tDof, uv).rgb, smoothstep(.3, 1.1, cc)); }
   void main(){ vec2 d = vUv - .5; float r2 = dot(d, d);
     vec3 c = vec3(img(vUv - d*uCA*r2).r, img(vUv).g, img(vUv + d*uCA*r2).b);
     c += texture2D(tBloom, vUv).rgb * uBloom; c = clamp(c, 0., 1.);
     c = mix(c, c*c*(3. - 2.*c), .10);
     c *= mix(1., smoothstep(1.08, .25, length(d*vec2(1.25, 1.))), uVig);
     vec4 o = texture2D(tOv, vUv); c = c*(1. - o.a) + o.rgb;
     c += (h(vUv*1000.) - .5) * .010;
     c = mix(uFadeC, c, uFade);
     gl_FragColor = vec4(c, 1.); }`,
  {
    tScene: { value: rtScene.texture }, tDof: { value: rtDof.texture }, tDepth: { value: rtScene.depthTexture },
    tBloom: { value: BL[0].u.texture }, tOv: { value: ovTex },
    uFocus: { value: 16 }, uAp: { value: 6 }, uMax: { value: 11 }, uBloom: { value: 0.14 }, uCA: { value: 0.0035 },
    uSeed: { value: 0 }, uVig: { value: 0.08 }, uFade: { value: 1 }, uFadeC: { value: new THREE.Vector3(0.965, 0.969, 0.984) },
    uNear: { value: 0.3 }, uFar: { value: 400 },
  }
);

const accP = mkPass(
  `uniform sampler2D tSrc; uniform float uW; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tSrc, vUv).rgb * uW, 1.); }`,
  { tSrc: { value: rtFinal.texture }, uW: { value: 1 } },
  { transparent: true, blending: THREE.AdditiveBlending }
);
const outP = mkPass(`uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tSrc, vUv).rgb, 1.); }`, { tSrc: { value: rtAcc.texture } });

// GPU planar YUV 4:2:0 BT.709 (TV range) encoder readout
const rtYUV = new THREE.WebGLRenderTarget(RW / 4, RH * 3 / 2, { type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
const yuvP = mkPass(
  `precision highp float; uniform sampler2D tSrc; uniform vec2 uRes; varying vec2 vUv;
   vec3 px(float x, float y) { return clamp(texture2D(tSrc, vec2((x + .5) / uRes.x, 1. - (y + .5) / uRes.y)).rgb, 0., 1.); }
   float Yv(vec3 c) { return (16. + 219. * dot(c, vec3(.2126, .7152, .0722))) / 255.; }
   float Cv(vec3 c, bool v) { return (128. + 224. * (v ? dot(c, vec3(.5, -.454153, -.045847)) : dot(c, vec3(-.114572, -.385428, .5)))) / 255.; }
   float chroma(float k, bool v) { float hw = uRes.x * .5, cy = floor(k / hw), cx = k - cy * hw, X = cx * 2., Y = cy * 2.;
     return Cv((px(X, Y) + px(X + 1., Y) + px(X, Y + 1.) + px(X + 1., Y + 1.)) * .25, v); }
   void main() {
     float row = floor(gl_FragCoord.y), col = floor(gl_FragCoord.x), H = uRes.y; vec4 o;
     if (row < H) { float x = col * 4.; o = vec4(Yv(px(x, row)), Yv(px(x + 1., row)), Yv(px(x + 2., row)), Yv(px(x + 3., row))); }
     else { float r = row - H; bool v = r >= H * .25; if (v) r -= H * .25; float k = r * uRes.x + col * 4.;
       o = vec4(chroma(k, v), chroma(k + 1., v), chroma(k + 2., v), chroma(k + 3., v)); }
     gl_FragColor = o; }`,
  { tSrc: { value: rtAcc.texture }, uRes: { value: new THREE.Vector2(RW, RH) } }
);

function renderSub(t, jx, jy, seed) {
  for (const p of PANELS) p.group.visible = true;
  setCamera(t);
  camera.setViewOffset(RW, RH, jx, jy, RW, RH);
  animate(t);
  scene.updateMatrixWorld();
  for (const p of PANELS) {
    p.group.visible = t >= p.vis[0] && t <= p.vis[1] && p.opacity > 0.002;
    if (p.group.visible) {
      p.mat.color.setScalar(p.opacity);
      p.mat.opacity = p.opacity;
      p.dmesh.visible = p.opacity > 0.5;
    }
  }
  const D = darkAt(t, USER_MODE);
  bgP.u.uDark.value = D;
  renderer.setRenderTarget(rtScene);
  renderer.clear();
  renderer.autoClear = false;
  renderer.render(bgP.s, fsCam);
  renderer.render(scene, camera);
  renderer.autoClear = true;

  copyP.u.tSrc.value = rtScene.texture; copyP.u.uTx.value.set(1 / RW, 1 / RH); run(copyP, rtHalf);
  copyP.u.tSrc.value = rtHalf.texture; copyP.u.uTx.value.set(2 / RW, 2 / RH); run(copyP, rtQ);

  const apQ = APER * (RH / 4) / 1080, maxQ = 11 * (RH / 4) / 540;
  dofP.u.uFocus.value = FOCUS; dofP.u.uAp.value = apQ; dofP.u.uMax.value = maxQ; dofP.u.tColor.value = rtQ.texture; run(dofP, rtDof);

  brightP.u.tSrc.value = rtHalf.texture; brightP.u.uTx.value.set(2 / RW, 2 / RH); brightP.u.uTh.value = lerp(0.95, 0.92, D); run(brightP, BL[0].d);
  for (let i = 1; i < BL.length; i++) { downP.u.tSrc.value = BL[i - 1].d.texture; downP.u.uTx.value.set(1 / BL[i - 1].d.width, 1 / BL[i - 1].d.height); run(downP, BL[i].d); }
  for (let i = BL.length - 2; i >= 0; i--) { upP.u.tSrc.value = (i === BL.length - 2 ? BL[i + 1].d : BL[i + 1].u).texture; upP.u.tAdd.value = BL[i].d.texture; upP.u.uTx.value.set(1 / BL[i + 1].d.width, 1 / BL[i + 1].d.height); run(upP, BL[i].u); }

  finalP.u.uFocus.value = FOCUS; finalP.u.uAp.value = apQ; finalP.u.uMax.value = maxQ; finalP.u.uSeed.value = seed;
  finalP.u.uCA.value = 0.0008 + 0.003 * kick(t);
  finalP.u.uBloom.value = lerp(0.06, 0.11, D);
  finalP.u.uVig.value = lerp(0.08, 0.32, D);
  if (t < 2.0) finalP.u.uFadeC.value.set(0.965, 0.969, 0.984);
  else finalP.u.uFadeC.value.set(0.020, 0.024, 0.039);
  finalP.u.uFade.value = E.inOut(prog(t, 0, 0.35)) * (1 - E.inOut(prog(t, DUR - 0.85, DUR - 0.04)));

  run(finalP, rtFinal);
  accP.u.uW.value = 1 / SUB;
  renderer.setRenderTarget(rtAcc);
  renderer.autoClear = false;
  renderer.render(accP.s, fsCam);
  renderer.autoClear = true;
}

const JIT = [[0.125, 0.375], [0.375, -0.125], [-0.125, -0.375], [-0.375, 0.125], [0, 0], [0.25, 0.25], [-0.25, 0.25], [0.25, -0.25]];
function renderFrame(fi) {
  const t0 = fi / FPS;
  for (const p of PANELS) p.update(t0);
  drawOverlay(t0);
  renderer.setRenderTarget(rtAcc);
  renderer.setClearColor(0x000000, 1);
  renderer.clear();
  renderer.setClearColor(BGC, 1);
  for (let s = 0; s < SUB; s++) {
    const ts = t0 + (s / SUB) * 0.5 / FPS;
    const j = JIT[s % JIT.length];
    renderSub(ts, j[0] * PX * 0.5, j[1] * PX * 0.5, fi * 7.13 + s);
  }
  run(outP, null);
}

window.renderAt = fi => renderFrame(fi);
const YUV = new Uint8Array(RW * RH * 3 / 2);
window.grabYUV = fi => {
  renderFrame(fi);
  run(yuvP, rtYUV);
  renderer.readRenderTargetPixels(rtYUV, 0, 0, RW / 4, RH * 3 / 2, YUV);
  if (YUV.toBase64) return YUV.toBase64();
  let s = '';
  const CHK = 0x8000;
  for (let i = 0; i < YUV.length; i += CHK) s += String.fromCharCode.apply(null, YUV.subarray(i, i + CHK));
  return btoa(s);
};
window.FRAMES = Math.round(DUR * FPS);

// ---------------------------------------------------------------- Boot & Asset Preload
async function decodeGif(buf) {
  const dec = new ImageDecoder({ data: buf, type: 'image/gif' });
  await dec.tracks.ready;
  const n = dec.tracks.selectedTrack.frameCount;
  const frames = [], delays = [];
  for (let i = 0; i < n; i++) {
    const { image } = await dec.decode({ frameIndex: i });
    const d = Math.max(30, (image.duration || 80000) / 1000);
    const w = Math.min(960, image.displayWidth), h = Math.round(w * image.displayHeight / image.displayWidth);
    frames.push(await createImageBitmap(image, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }));
    delays.push(d);
    image.close();
  }
  dec.close();
  return { frames, delays, total: delays.reduce((a, b) => a + b, 0) };
}

(async () => {
  for (const w of [500, 600, 700, 800]) await document.fonts.load(`${w} 40px MAN`);
  for (const w of [600, 700, 800]) await document.fonts.load(`${w} 40px SORA`);
  await document.fonts.load('700 40px JBM');
  try { await document.fonts.load('700 40px OUTFIT'); } catch {}

  const loadImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  const [nexoLogo, shhhSheet] = await Promise.all([
    loadImg('assets/nexoauth2-logo.png'),
    loadImg('assets/shhh_sheet.jpg'),
  ]);

  let bannerGif = null;
  try {
    const r = await fetch('assets/nobody.gif');
    if (r.ok && 'ImageDecoder' in window) bannerGif = await decodeGif(await r.arrayBuffer());
  } catch (e) {
    console.warn('nobody.gif:', e.message);
  }
  setOverlayAssets({ nexoLogo, shhhSheet });
  setSceneImages({ bannerGif, nexoLogo, shhhSheet });

  // Interactive browser preview support when opened directly
  if (!location.search.includes('sub=')) renderFrame(0);
  window.READY = true;
})();
