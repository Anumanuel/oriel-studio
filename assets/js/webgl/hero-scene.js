/* ==========================================================================
   ORIEL — "You are the sun"
   A cantilevered villa assembled from ~26k particles. Every particle carries the
   normal of the surface it belongs to, so the pointer acts as the sun and light
   rakes across the façades. Scroll dissolves the house into rising embers.
   ========================================================================== */
import * as THREE from 'three';

const VERT = /* glsl */ `
  uniform float uTime;
  uniform float uBuild;
  uniform float uScatter;
  uniform float uSize;
  uniform float uPR;
  uniform vec3 uSun;
  uniform vec3 cDim;
  uniform vec3 cSand;
  uniform vec3 cBone;
  uniform vec3 cKiln;

  attribute vec3 aScatter;
  attribute vec3 aNormal;
  attribute float aRand;
  attribute float aKind; // 0 face · 1 edge · 2 water · 3 interior light · 4 dust · 5 glass

  varying vec3 vColor;
  varying float vAlpha;

  mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

  void main() {
    vec3 target = position;
    float isDust = step(3.5, aKind) * (1.0 - step(4.5, aKind));
    float isWater = step(1.5, aKind) * (1.0 - step(2.5, aKind));
    float isLight = step(2.5, aKind) * (1.0 - step(3.5, aKind));
    float isEdge = step(0.5, aKind) * (1.0 - step(1.5, aKind));
    float isGlass = step(4.5, aKind);

    // Build from the ground up, spiralling in from a disc of dust
    float delay = clamp(target.y / 3.2, 0.0, 1.0) * 0.55 + aRand * 0.3;
    float t = clamp(uBuild * 1.85 - delay, 0.0, 1.0);
    t = 1.0 - pow(1.0 - t, 3.0);

    vec3 sc = aScatter;
    sc.xz = rot((1.0 - t) * 2.6 + uTime * 0.04) * sc.xz;
    vec3 p = mix(sc, target, t);

    // Ambient dust drifts forever
    vec3 dust = aScatter + vec3(
      sin(uTime * 0.21 + aRand * 40.0) * 0.7,
      sin(uTime * 0.17 + aRand * 23.0) * 0.45,
      cos(uTime * 0.19 + aRand * 31.0) * 0.7);
    p = mix(p, dust, isDust);

    // Water shimmer
    p.y += isWater * (sin(p.x * 4.0 + uTime * 1.6) * 0.022 + cos(p.z * 5.0 - uTime * 1.2) * 0.016);
    // Breathing
    p += aNormal * sin(uTime * 0.8 + aRand * 12.0) * 0.01;

    // Scroll: dissolve into rising embers
    float s = uScatter * uScatter;
    vec3 drift = vec3(sin(aRand * 91.0 + uTime * 0.4), 0.7 + aRand * 1.6, cos(aRand * 57.0 + uTime * 0.35));
    p += (aNormal * 0.8 + drift) * s * (1.6 + aRand * 4.5);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // Sun lighting
    float lit = max(dot(normalize(aNormal), normalize(uSun)), 0.0);
    float graze = smoothstep(0.02, 0.22, lit) * (1.0 - smoothstep(0.22, 0.55, lit));
    vec3 col = mix(cDim, cSand, lit);
    col = mix(col, cBone, pow(lit, 3.0));
    col += cKiln * graze * 0.55;
    col *= 1.0 + isEdge * 0.35;

    float sparkle = pow(max(sin(uTime * 2.2 + aRand * 60.0), 0.0), 18.0);
    col = mix(col, mix(cDim * 1.4, cSand, 0.35 + lit * 0.4) + cBone * sparkle * 0.8, isWater);
    col = mix(col, cKiln * 1.25 + vec3(0.18, 0.1, 0.02) * aRand, isLight);
    col = mix(col, cSand * 0.55, isDust);
    col = mix(col, mix(cDim, cSand, lit * 0.8) * 0.85 + cBone * pow(lit, 6.0) * 0.6, isGlass);
    vColor = col;

    float alpha = (0.18 + 0.82 * t) * (1.0 - uScatter * 0.82);
    alpha *= 1.0 - isGlass * 0.35;
    alpha = mix(alpha, 0.5 * (1.0 - uScatter * 0.5), isDust);
    vAlpha = alpha * (0.85 + 0.15 * sin(uTime * 1.3 + aRand * 20.0) * isLight);

    float size = uSize * (0.55 + aRand * 0.75);
    size *= 1.0 + isEdge * 0.3 + isLight * 0.9 + isDust * 0.2;
    gl_PointSize = size * uPR / -mv.z;
  }
`;

const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.08, d) * vAlpha;
    gl_FragColor = vec4(vColor, a);
  }
`;

const GRID_VERT = /* glsl */ `
  uniform float uBuild;
  uniform float uScatter;
  uniform float uPR;
  attribute float aRand;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float r = length(position.xz - vec2(0.4, 0.4));
    float reveal = smoothstep(r / 14.0 - 0.1, r / 14.0 + 0.1, uBuild * 1.2);
    vAlpha = 0.42 * (1.0 - smoothstep(3.5, 13.0, r)) * reveal * (1.0 - uScatter);
    gl_PointSize = (9.0 + aRand * 4.0) * uPR / -mv.z;
  }
`;
const GRID_FRAG = /* glsl */ `
  uniform vec3 cSand;
  varying float vAlpha;
  void main() {
    if (length(gl_PointCoord - 0.5) > 0.5) discard;
    gl_FragColor = vec4(cSand, vAlpha);
  }
`;

/* ---- Architecture → points ---------------------------------------------- */
function buildVilla(COUNT) {
  const pos = new Float32Array(COUNT * 3);
  const nrm = new Float32Array(COUNT * 3);
  const sca = new Float32Array(COUNT * 3);
  const rnd = new Float32Array(COUNT);
  const kind = new Float32Array(COUNT);
  let i = 0;
  const R = Math.random;

  const push = (x, y, z, nx, ny, nz, k = 0) => {
    if (i >= COUNT) return;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    nrm[i * 3] = nx; nrm[i * 3 + 1] = ny; nrm[i * 3 + 2] = nz;
    const a = R() * Math.PI * 2;
    const r = 4.5 + Math.sqrt(R()) * 9.5;
    sca[i * 3] = Math.cos(a) * r;
    sca[i * 3 + 1] = -0.6 + R() * 0.7;
    sca[i * 3 + 2] = Math.sin(a) * r;
    rnd[i] = R();
    kind[i] = k;
    i++;
  };

  // A face is origin + u*a + v*b with a normal; `skip(a,b)` punches openings
  const face = (n, o, u, v, nn, k = 0, skip = null) => {
    let made = 0, guard = 0;
    while (made < n && guard++ < n * 4) {
      const a = R(), b = R();
      if (skip && skip(a, b)) continue;
      push(o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b, nn[0], nn[1], nn[2], k);
      made++;
    }
  };
  const edge = (n, p0, p1, nn, k = 1) => {
    for (let j = 0; j < n; j++) {
      const t = R();
      const jx = (R() - 0.5) * 0.02, jy = (R() - 0.5) * 0.02, jz = (R() - 0.5) * 0.02;
      push(p0[0] + (p1[0] - p0[0]) * t + jx, p0[1] + (p1[1] - p0[1]) * t + jy, p0[2] + (p1[2] - p0[2]) * t + jz, nn[0], nn[1], nn[2], k);
    }
  };
  // Box helpers: faces listed by key, edges sampled on the visible silhouette
  const box = (min, max, faces, total, k = 0, skips = {}) => {
    const [x0, y0, z0] = min, [x1, y1, z1] = max;
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const defs = {
      px: { o: [x1, y0, z0], u: [0, dy, 0], v: [0, 0, dz], n: [1, 0, 0], area: dy * dz },
      nx: { o: [x0, y0, z0], u: [0, dy, 0], v: [0, 0, dz], n: [-1, 0, 0], area: dy * dz },
      py: { o: [x0, y1, z0], u: [dx, 0, 0], v: [0, 0, dz], n: [0, 1, 0], area: dx * dz },
      ny: { o: [x0, y0, z0], u: [dx, 0, 0], v: [0, 0, dz], n: [0, -1, 0], area: dx * dz },
      pz: { o: [x0, y0, z1], u: [dx, 0, 0], v: [0, dy, 0], n: [0, 0, 1], area: dx * dy },
      nz: { o: [x0, y0, z0], u: [dx, 0, 0], v: [0, dy, 0], n: [0, 0, -1], area: dx * dy },
    };
    const area = faces.reduce((s, f) => s + defs[f].area, 0);
    faces.forEach((f) => {
      const d = defs[f];
      face(Math.round(total * (d.area / area)), d.o, d.u, d.v, d.n, k, skips[f] || null);
    });
  };
  const boxEdges = (min, max, total) => {
    const [x0, y0, z0] = min, [x1, y1, z1] = max;
    const E = [
      [[x0, y1, z1], [x1, y1, z1], [0, 0.7, 0.7]], [[x0, y0, z1], [x1, y0, z1], [0, -0.3, 1]],
      [[x1, y0, z1], [x1, y1, z1], [0.7, 0, 0.7]], [[x0, y0, z1], [x0, y1, z1], [-0.7, 0, 0.7]],
      [[x1, y1, z0], [x1, y1, z1], [0.7, 0.7, 0]], [[x1, y0, z0], [x1, y0, z1], [0.7, -0.3, 0]],
      [[x1, y0, z0], [x1, y1, z0], [0.7, 0, -0.7]], [[x0, y1, z0], [x1, y1, z0], [0, 0.7, -0.7]],
      [[x0, y1, z0], [x0, y1, z1], [-0.7, 0.7, 0]],
    ];
    const lens = E.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
    const sum = lens.reduce((s, l) => s + l, 0);
    E.forEach(([a, b, n], j) => edge(Math.round(total * (lens[j] / sum)), a, b, n));
  };

  const parts = [];
  const add = (w, fn) => parts.push({ w, fn });

  // Plinth / terrace
  add(0.10, (n) => box([-4.6, 0, -2.2], [4.6, 0.18, 3.0], ['py', 'pz', 'px'], n));
  add(0.018, (n) => boxEdges([-4.6, 0, -2.2], [4.6, 0.18, 3.0], n));
  // Steps
  add(0.014, (n) => {
    box([-3.9, -0.12, 3.0], [-2.3, 0.06, 3.35], ['py', 'pz'], n * 0.5);
    box([-3.9, -0.24, 3.35], [-2.3, -0.06, 3.7], ['py', 'pz'], n * 0.5);
  });
  // Ground floor — glazed pavilion
  const g0 = [-3.0, 0.18, -1.6], g1 = [1.4, 1.68, 1.2];
  add(0.05, (n) => boxEdges(g0, g1, n));
  add(0.03, (n) => {
    const cols = 9;
    for (let c = 0; c <= cols; c++) {
      const x = g0[0] + ((g1[0] - g0[0]) * c) / cols;
      edge(Math.round(n / (cols + 1)), [x, g0[1], g1[2]], [x, g1[1], g1[2]], [0, 0, 1], 5);
    }
  });
  add(0.03, (n) => box(g0, g1, ['pz', 'px'], n, 5));
  // Warm interior lamps
  add(0.028, (n) => {
    for (let j = 0; j < n; j++) {
      const lamp = j % 3;
      const cx = [-2.2, -0.6, 0.8][lamp];
      push(cx + (R() - 0.5) * 0.9, 0.5 + R() * 0.9, -0.2 + (R() - 0.5) * 1.6, 0, 0, 1, 3);
    }
  });
  // Upper volume — solid, cantilevered, with a ribbon window
  const u0 = [-2.2, 1.68, -1.8], u1 = [4.2, 2.9, 1.4];
  const ribbon = (a, b) => a > 0.09 && a < 0.9 && b > 0.25 && b < 0.75;
  add(0.30, (n) => box(u0, u1, ['pz', 'px', 'ny', 'nx'], n, 0, {
    pz: ribbon,
    ny: (a) => a < 0.56, // only the cantilevered underside is exposed
  }));
  add(0.045, (n) => boxEdges(u0, u1, n));
  add(0.02, (n) => {
    const x0 = u0[0] + (u1[0] - u0[0]) * 0.09, x1 = u0[0] + (u1[0] - u0[0]) * 0.9;
    const y0 = u0[1] + (u1[1] - u0[1]) * 0.25, y1 = u0[1] + (u1[1] - u0[1]) * 0.75;
    const z = u1[2];
    edge(n * 0.35, [x0, y0, z], [x1, y0, z], [0, 0.4, 1]);
    edge(n * 0.35, [x0, y1, z], [x1, y1, z], [0, -0.4, 1]);
    edge(n * 0.15, [x0, y0, z], [x0, y1, z], [0.4, 0, 1]);
    edge(n * 0.15, [x1, y0, z], [x1, y1, z], [-0.4, 0, 1]);
  });
  // Roof slab
  const r0 = [-2.5, 2.9, -2.1], r1 = [4.5, 3.02, 1.75];
  add(0.06, (n) => box(r0, r1, ['py', 'pz', 'px'], n));
  add(0.02, (n) => boxEdges(r0, r1, n));
  // Blade wall
  const w0 = [-4.4, 0.18, -2.0], w1 = [-4.2, 1.95, 1.7];
  add(0.03, (n) => box(w0, w1, ['px', 'pz', 'py'], n));
  add(0.012, (n) => boxEdges(w0, w1, n));
  // Pool
  add(0.06, (n) => face(n, [1.3, 0.16, 1.65], [3.1, 0, 0], [0, 0, 1.15], [0, 1, 0], 2));
  add(0.01, (n) => {
    edge(n * 0.35, [1.3, 0.18, 1.65], [4.4, 0.18, 1.65], [0, 1, 0]);
    edge(n * 0.35, [1.3, 0.18, 2.8], [4.4, 0.18, 2.8], [0, 1, 0.5]);
    edge(n * 0.15, [1.3, 0.18, 1.65], [1.3, 0.18, 2.8], [0, 1, 0]);
    edge(n * 0.15, [4.4, 0.18, 1.65], [4.4, 0.18, 2.8], [0.5, 1, 0]);
  });

  const budget = COUNT * 0.92;
  const sumW = parts.reduce((s, p) => s + p.w, 0);
  parts.forEach((p) => p.fn(Math.round((p.w / sumW) * budget)));

  // Remaining → ambient dust in a wide volume
  while (i < COUNT) {
    const a = R() * Math.PI * 2;
    const r = 2 + R() * 11;
    const start = i;
    push(0, 0, 0, 0, 1, 0, 4);
    sca[start * 3] = Math.cos(a) * r;
    sca[start * 3 + 1] = R() * 7 - 0.5;
    sca[start * 3 + 2] = Math.sin(a) * r;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aNormal', new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute('aScatter', new THREE.BufferAttribute(sca, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
  geo.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
  return geo;
}

function buildGrid(mobile) {
  const step = mobile ? 0.7 : 0.5;
  const pts = [], rnd = [];
  for (let x = -14; x <= 14; x += step) {
    for (let z = -11; z <= 12; z += step) {
      pts.push(x, -0.02, z);
      rnd.push(Math.random());
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  geo.setAttribute('aRand', new THREE.Float32BufferAttribute(rnd, 1));
  return geo;
}

/* ---- Scene ---------------------------------------------------------------- */
export function createHeroScene({ canvas, container, sun = null, ctx }) {
  const { gsap, ScrollTrigger } = window;
  const mobile = window.innerWidth < 768 || !ctx.finePointer;
  const COUNT = mobile ? 11000 : 26000;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    return null;
  }
  if (!renderer.getContext()) return null;

  const PR = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
  renderer.setPixelRatio(PR);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);
  const group = new THREE.Group();
  scene.add(group);

  // Raw sRGB triplets (THREE.Color would linearise them; this shader writes colour out directly)
  const col = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  };
  const uniforms = {
    uTime: { value: 0 },
    uBuild: { value: 0 },
    uScatter: { value: 0 },
    uSize: { value: mobile ? 34 : 30 },
    uPR: { value: PR },
    uSun: { value: new THREE.Vector3(0.6, 0.55, 0.6) },
    cDim: { value: col('#2a2520') },
    cSand: { value: col('#c9bba5') },
    cBone: { value: col('#efece6') },
    cKiln: { value: col('#d4532a') },
  };

  const villaGeo = buildVilla(COUNT);
  const villaMat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, uniforms,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const villa = new THREE.Points(villaGeo, villaMat);
  villa.frustumCulled = false;
  group.add(villa);

  const gridGeo = buildGrid(mobile);
  const gridMat = new THREE.ShaderMaterial({
    vertexShader: GRID_VERT, fragmentShader: GRID_FRAG,
    uniforms: { uBuild: uniforms.uBuild, uScatter: uniforms.uScatter, uPR: uniforms.uPR, cSand: uniforms.cSand },
    transparent: true, depthWrite: false,
  });
  const grid = new THREE.Points(gridGeo, gridMat);
  grid.frustumCulled = false;
  group.add(grid);

  /* Framing */
  const base = new THREE.Vector3();
  const look = new THREE.Vector3();
  const size = { w: 1, h: 1 };
  function frame() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    size.w = w;
    size.h = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (camera.aspect < 0.85) {
      camera.fov = 44;
      base.set(11.5, 8.6, 19);
      look.set(0.9, -3.4, 0.4);
    } else if (camera.aspect < 1.35) {
      camera.fov = 36;
      base.set(10.5, 5.6, 14);
      look.set(-0.6, 0.4, 0.3);
    } else {
      camera.fov = 30;
      base.set(13.4, 5.3, 15.4);
      look.set(-3.4, 1.15, 0.2);
    }
    camera.updateProjectionMatrix();
  }
  frame();

  /* Pointer = sun */
  const st = { mx: 0.25, my: -0.1, tmx: 0.25, tmy: -0.1, scroll: 0 };
  const onMove = (e) => {
    const r = container.getBoundingClientRect();
    st.tmx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    st.tmy = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
  };
  if (ctx.finePointer) window.addEventListener('pointermove', onMove, { passive: true });

  function render(time = 0) {
    uniforms.uTime.value = time;
    if (!ctx.finePointer) {
      st.tmx = Math.sin(time * 0.18) * 0.7;
      st.tmy = -0.2 + Math.cos(time * 0.13) * 0.25;
    }
    st.mx += (st.tmx - st.mx) * 0.045;
    st.my += (st.tmy - st.my) * 0.045;

    const az = 0.25 + st.mx * 1.35;
    const el = 0.5 - st.my * 0.35;
    uniforms.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));

    camera.position.set(
      base.x + st.mx * 0.9 - st.scroll * 2.5,
      base.y - st.my * 0.5 + st.scroll * 2.2,
      base.z - st.scroll * 3.5,
    );
    camera.lookAt(look.x, look.y + st.scroll * 1.2, look.z);
    group.rotation.y = Math.sin(time * 0.11) * 0.05 + st.scroll * 0.45;
    renderer.render(scene, camera);
    // The CSS glow is the visible "sun" — it follows the same smoothed pointer
    if (sun) sun.style.transform = `translate3d(${(st.mx * 0.5 + 0.5) * size.w}px, ${(st.my * 0.5 + 0.5) * size.h}px, 0)`;
  }

  /* Loop: shared gsap.ticker, paused off-screen or in a hidden tab */
  let inView = true;
  let running = false;
  const tick = (time) => render(time);
  const setRunning = (on) => {
    if (ctx.reduced) return;
    if (on && !running) { gsap.ticker.add(tick); running = true; }
    if (!on && running) { gsap.ticker.remove(tick); running = false; }
  };
  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    setRunning(inView && !document.hidden);
  });
  io.observe(container);
  const onVis = () => setRunning(inView && !document.hidden);
  document.addEventListener('visibilitychange', onVis);

  let resizeT;
  const onResize = () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { frame(); if (!running) render(uniforms.uTime.value); }, 150);
  };
  window.addEventListener('resize', onResize);

  let trigger = null;
  if (ScrollTrigger && !ctx.reduced) {
    trigger = ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        st.scroll = self.progress;
        uniforms.uScatter.value = self.progress;
      },
    });
  }

  if (ctx.reduced) {
    uniforms.uBuild.value = 1;
    render(4);
  } else {
    render(0);
    setRunning(true);
  }

  function build(delay = 0) {
    if (ctx.reduced) return;
    gsap.to(uniforms.uBuild, { value: 1, duration: 3.4, delay, ease: 'power2.inOut' });
  }

  function destroy() {
    setRunning(false);
    io.disconnect();
    trigger?.kill();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('visibilitychange', onVis);
    villaGeo.dispose(); villaMat.dispose();
    gridGeo.dispose(); gridMat.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  // bfcache keeps the page alive → just pause; a real unload frees the GPU
  window.addEventListener('pagehide', (e) => { if (e.persisted) setRunning(false); else destroy(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) setRunning(inView); });

  return { build, destroy };
}
