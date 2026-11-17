/* ==========================================================================
   ORIEL — WebGL hover distortion
   One shared renderer. On hover its canvas is moved into the card's media box,
   the image is drawn with a ripple from the pointer and an RGB shift driven by
   pointer velocity. On leave the effect eases to zero, matching the <img>
   pixel-for-pixel, then the canvas is detached.
   ========================================================================== */
import * as THREE from 'three';

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uHover;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uVel;
  uniform vec2 uPlane;
  uniform vec2 uImage;
  varying vec2 vUv;

  vec2 cover(vec2 uv) {
    float rp = uPlane.x / uPlane.y;
    float ri = uImage.x / uImage.y;
    vec2 scale = rp > ri ? vec2(1.0, ri / rp) : vec2(rp / ri, 1.0);
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 uv = vUv;
    uv = (uv - 0.5) * (1.0 - 0.05 * uHover) + 0.5;
    vec2 m = uMouse;
    vec2 aspect = vec2(uPlane.x / uPlane.y, 1.0);
    float d = distance(vUv * aspect, m * aspect);
    float wave = sin(d * 26.0 - uTime * 3.6) * 0.010 * uHover * smoothstep(0.75, 0.0, d);
    uv += normalize(vUv - m + 0.0001) * wave;
    vec2 shift = (uVel * 0.06 + vec2(0.0025, 0.0)) * uHover;
    float r = texture2D(uTex, cover(uv + shift)).r;
    vec2 g = texture2D(uTex, cover(uv)).ga;
    float b = texture2D(uTex, cover(uv - shift)).b;
    gl_FragColor = vec4(r, g.x, b, 1.0);
  }
`;

export function initImageDistort(ctx, selector = '[data-distort]') {
  const { gsap } = window;
  if (!gsap || !ctx.finePointer || ctx.reduced) return null;
  const cards = [...document.querySelectorAll(selector)];
  if (!cards.length) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'low-power' });
  } catch (err) {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const canvas = renderer.domElement;
  canvas.className = 'distort-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.documentElement.classList.add('has-distort');

  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  const uniforms = {
    uTex: { value: null },
    uHover: { value: 0 },
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uVel: { value: new THREE.Vector2(0, 0) },
    uPlane: { value: new THREE.Vector2(1, 1) },
    uImage: { value: new THREE.Vector2(1, 1) },
  };
  const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
  const geometry = new THREE.PlaneGeometry(1, 1);
  scene.add(new THREE.Mesh(geometry, material));

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const cache = new Map();
  const getTexture = (src) => {
    if (!cache.has(src)) {
      cache.set(src, new Promise((resolve) => {
        loader.load(src, (tex) => {
          // Keep raw sRGB values: the shader writes them straight out, so the
          // canvas matches the <img> exactly with no colour-space round trip.
          tex.minFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          resolve(tex);
        }, undefined, () => resolve(null));
      }));
    }
    return cache.get(src);
  };

  let active = null;
  let running = false;
  const mouse = { x: 0.5, y: 0.5, px: 0.5, py: 0.5 };

  const tick = (time) => {
    uniforms.uTime.value = time;
    const vx = mouse.x - mouse.px;
    const vy = mouse.y - mouse.py;
    uniforms.uVel.value.x += (vx * 4 - uniforms.uVel.value.x) * 0.12;
    uniforms.uVel.value.y += (vy * 4 - uniforms.uVel.value.y) * 0.12;
    mouse.px += (mouse.x - mouse.px) * 0.2;
    mouse.py += (mouse.y - mouse.py) * 0.2;
    uniforms.uMouse.value.x += (mouse.x - uniforms.uMouse.value.x) * 0.15;
    uniforms.uMouse.value.y += (mouse.y - uniforms.uMouse.value.y) * 0.15;
    renderer.render(scene, camera);
  };
  const start = () => { if (!running) { gsap.ticker.add(tick); running = true; } };
  const stop = () => { if (running) { gsap.ticker.remove(tick); running = false; } };

  cards.forEach((card) => {
    const media = card.querySelector('[data-distort-media]') || card;
    const img = media.querySelector('img');
    if (!img) return;

    card.addEventListener('pointerenter', async (e) => {
      if (e.pointerType !== 'mouse') return;
      active = card;
      const tex = await getTexture(img.currentSrc || img.src);
      if (!tex || active !== card) return;
      const r = media.getBoundingClientRect();
      renderer.setSize(r.width, r.height, false);
      uniforms.uPlane.value.set(r.width, r.height);
      uniforms.uImage.value.set(tex.image.naturalWidth || tex.image.width, tex.image.naturalHeight || tex.image.height);
      uniforms.uTex.value = tex;
      mouse.x = mouse.px = (e.clientX - r.left) / r.width;
      mouse.y = mouse.py = 1 - (e.clientY - r.top) / r.height;
      uniforms.uMouse.value.set(mouse.x, mouse.y);
      media.appendChild(canvas);
      start();
      gsap.to(uniforms.uHover, { value: 1, duration: 0.6, ease: 'power2.out', overwrite: true });
    });

    card.addEventListener('pointermove', (e) => {
      if (active !== card) return;
      const r = media.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) / r.width;
      mouse.y = 1 - (e.clientY - r.top) / r.height;
    });

    card.addEventListener('pointerleave', () => {
      if (active !== card) return;
      gsap.to(uniforms.uHover, {
        value: 0,
        duration: 0.55,
        ease: 'power2.out',
        overwrite: true,
        onComplete: () => {
          if (active === card) {
            active = null;
            stop();
            canvas.remove();
          }
        },
      });
    });
  });

  window.addEventListener('pagehide', (e) => {
    if (e.persisted) return;
    stop();
    cache.forEach((p) => p.then((t) => t && t.dispose()));
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  });

  return { renderer };
}
