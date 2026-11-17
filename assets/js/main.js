/* ==========================================================================
   ORIEL — main.js
   Global boot: plugins → smooth scroll → UI modules → page module → entrance
   ========================================================================== */
import { initSmoothScroll } from './modules/smooth-scroll.js';
import { runPreloader } from './modules/preloader.js';
import { initTransitions, playEnter } from './modules/transitions.js';
import { initCursor } from './modules/cursor.js';
import { initMagnetic } from './modules/magnetic.js';
import { initNav } from './modules/nav.js';
import { initReveal } from './modules/reveal.js';
import { initMarquees } from './modules/marquee.js';
import { initFooter } from './modules/footer.js';
import { initAccordions } from './modules/accordion.js';

const html = document.documentElement;
const w = window;
const hasGSAP = !!(w.gsap && w.ScrollTrigger && w.SplitText);
const reduced = w.matchMedia('(prefers-reduced-motion: reduce)').matches;

const ctx = {
  page: document.body.dataset.page || 'home',
  reduced,
  hasGSAP,
  finePointer: w.matchMedia('(hover: hover) and (pointer: fine)').matches,
  isMobile: () => w.innerWidth < 768,
  static: !hasGSAP || reduced || html.classList.contains('is-static'),
  lenis: null,
  reveal: null,
};
w.__oriel = ctx;

if (ctx.static) {
  html.classList.add('is-static');
  html.classList.remove('is-preloading', 'is-entering');
  try { sessionStorage.setItem('oriel:visited', '1'); sessionStorage.removeItem('oriel:transition'); } catch (e) { /* storage blocked */ }
}
html.classList.add('is-ready');

function registerPlugins() {
  const { gsap } = w;
  const plugins = ['ScrollTrigger', 'SplitText', 'DrawSVGPlugin', 'MorphSVGPlugin', 'MotionPathPlugin', 'Flip', 'Draggable', 'InertiaPlugin', 'CustomEase']
    .map((name) => w[name])
    .filter(Boolean);
  gsap.registerPlugin(...plugins);
  if (w.CustomEase) {
    w.CustomEase.create('oriel', '0.16, 1, 0.3, 1');
    w.CustomEase.create('orielInOut', '0.76, 0, 0.24, 1');
  }
  gsap.defaults({ ease: 'power2.out', duration: 0.45 });
  w.ScrollTrigger.config({ ignoreMobileResize: true });
}

function fontsReady(timeout = 2500) {
  if (!document.fonts || !document.fonts.ready) return Promise.resolve();
  return Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, timeout))]);
}

async function loadPage() {
  try {
    const mod = await import(`./pages/${ctx.page}.js`);
    return (await mod.default(ctx)) || {};
  } catch (err) {
    console.error('[oriel] page module failed', err);
    return {};
  }
}

async function boot() {
  if (hasGSAP) registerPlugins();

  ctx.lenis = initSmoothScroll(ctx);
  initNav(ctx);
  initTransitions(ctx);
  initCursor(ctx);
  initMagnetic(ctx);
  initFooter(ctx);
  initAccordions(ctx);

  // Everything that must exist before the curtain lifts
  const ready = (async () => {
    await fontsReady();
    if (hasGSAP) ctx.reveal = initReveal(ctx);
    const pageApi = await loadPage();
    initMarquees(ctx);
    return pageApi;
  })();

  let pageApi = {};
  if (!ctx.static && html.classList.contains('is-preloading')) {
    await runPreloader(ctx, ready);
    pageApi = await ready;
  } else if (!ctx.static && html.classList.contains('is-entering')) {
    pageApi = await ready;
    await playEnter(ctx);
  } else {
    pageApi = await ready;
  }

  // Entrance choreography
  if (ctx.reveal) ctx.reveal.hero();
  if (pageApi.intro) pageApi.intro();
  if (ctx.reveal) ctx.reveal.scroll();

  if (hasGSAP) {
    const refresh = () => w.ScrollTrigger.refresh();
    if (document.readyState === 'complete') requestAnimationFrame(refresh);
    else w.addEventListener('load', refresh, { once: true });
    document.fonts?.ready.then(refresh);
  }
}

boot();
