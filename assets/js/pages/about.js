/* ==========================================================================
   ORIEL — Studio page
   Depth-layer hero · drawn timeline · tilt cards · team · morphing promises
   ========================================================================== */

const SHAPES = {
  circle: 'M100 20a80 80 0 1 1 0 160a80 80 0 1 1 0-160z',
  square: 'M24 24h152v152H24z',
  triangle: 'M100 18l86 158H14z',
  arch: 'M28 180V98a72 72 0 0 1 144 0v82z',
};

export default function about(ctx) {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || ctx.static) return {};

  /* ---- Hero: 4 depth layers react to scroll + pointer ------------------ */
  const hero = document.querySelector('.ab-hero');
  const layers = [...document.querySelectorAll('.ab-hero [data-depth]')];
  layers.forEach((layer) => {
    const d = parseFloat(layer.dataset.depth);
    gsap.to(layer, {
      yPercent: -d * 38,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
    layer._mx = gsap.quickTo(layer, 'x', { duration: 1.1, ease: 'power3' });
    layer._my = gsap.quickTo(layer, 'y', { duration: 1.1, ease: 'power3' });
  });
  gsap.to('.ab-hero__content', {
    yPercent: -12, opacity: 0.2, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
  });
  if (ctx.finePointer) {
    window.addEventListener('pointermove', (e) => {
      if (window.scrollY > window.innerHeight) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      layers.forEach((layer) => {
        const d = parseFloat(layer.dataset.depth);
        layer._mx(-nx * 90 * d);
        layer._my(-ny * 60 * d);
      });
    }, { passive: true });
  }
  gsap.to('.ab-hero__sun', { scale: 1.12, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  /* ---- Founders' signature --------------------------------------------- */
  gsap.from('[data-draw-sign] path', {
    drawSVG: '0%', duration: 2.2, ease: 'power2.inOut', stagger: 0.35,
    scrollTrigger: { trigger: '[data-draw-sign]', start: 'top 88%', once: true },
  });

  /* ---- Timeline --------------------------------------------------------- */
  const tl = document.querySelector('[data-timeline]');
  if (tl) {
    gsap.to(tl.querySelector('.timeline__progress'), {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: tl, start: 'top 60%', end: 'bottom 60%', scrub: 0.5 },
    });
    const mm = gsap.matchMedia();
    tl.querySelectorAll('.milestone').forEach((m, i) => {
      const card = m.querySelector('.milestone__card');
      const year = m.querySelector('[data-year]');
      mm.add({ desktop: '(min-width: 761px)', mobile: '(max-width: 760px)' }, (c) => {
        const fromX = c.conditions.mobile ? 40 : (i % 2 === 0 ? -70 : 70);
        gsap.from(card, {
          x: fromX, autoAlpha: 0, duration: 1.2, ease: 'oriel',
          scrollTrigger: { trigger: m, start: 'top 82%', once: true },
        });
      });
      ScrollTrigger.create({
        trigger: m,
        start: 'top 60%',
        onEnter: () => m.classList.add('is-active'),
        onLeaveBack: () => m.classList.remove('is-active'),
      });
      if (year) {
        const end = parseInt(year.dataset.year, 10);
        const o = { v: end - 9 };
        year.textContent = String(o.v);
        gsap.to(o, {
          v: end, duration: 1.6, ease: 'power3.out',
          onUpdate: () => { year.textContent = String(Math.round(o.v)); },
          scrollTrigger: { trigger: m, start: 'top 82%', once: true },
        });
      }
    });
  }

  /* ---- Values: 3D tilt + glare + living illustrations ------------------ */
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    if (ctx.finePointer) {
      gsap.set(card, { transformPerspective: 1100 });
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.7, ease: 'power3' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.7, ease: 'power3' });
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * 14);
        rx((0.5 - py) * 12);
        card.style.setProperty('--gx', `${px * 100}%`);
        card.style.setProperty('--gy', `${py * 100}%`);
      });
      card.addEventListener('pointerleave', () => { rx(0); ry(0); });
    }
  });
  gsap.from('.value-card', {
    y: 60, autoAlpha: 0, duration: 1.2, ease: 'oriel', stagger: 0.1,
    scrollTrigger: { trigger: '.values__grid', start: 'top 85%', once: true },
  });

  const loops = [];
  const sunrise = document.querySelector('[data-art="sunrise"]');
  if (sunrise) {
    loops.push(gsap.fromTo(sunrise.querySelector('.art-sun'), { y: 26 }, { y: -4, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }));
    loops.push(gsap.to(sunrise.querySelector('.art-rays'), { rotation: 360, svgOrigin: '100 92', duration: 16, ease: 'none', repeat: -1, paused: true }));
  }
  const sunpath = document.querySelector('[data-art="sunpath"]');
  if (sunpath) {
    const p = sunpath.querySelector('.art-path');
    loops.push(gsap.to(sunpath.querySelector('.art-dot'), {
      motionPath: { path: p, align: p, alignOrigin: [0.5, 0.5] },
      duration: 5, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true,
    }));
  }
  const blocks = document.querySelector('[data-art="blocks"]');
  if (blocks) {
    const b = blocks.querySelectorAll('.art-block');
    const t = gsap.timeline({ repeat: -1, repeatDelay: 0.6, paused: true });
    t.from(b, { y: -40, opacity: 0, duration: 0.7, ease: 'bounce.out', stagger: 0.35 })
      .to(b, { opacity: 0, duration: 0.5, delay: 1.4, stagger: 0.05 });
    loops.push(t);
  }
  ScrollTrigger.create({
    trigger: '.values',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => loops.forEach((l) => (self.isActive ? l.play() : l.pause())),
  });

  /* ---- Team: image drifts with the pointer ----------------------------- */
  if (ctx.finePointer) {
    document.querySelectorAll('.member').forEach((m) => {
      const img = m.querySelector('img');
      const x = gsap.quickTo(img, 'x', { duration: 0.8, ease: 'power3' });
      const y = gsap.quickTo(img, 'y', { duration: 0.8, ease: 'power3' });
      m.addEventListener('pointermove', (e) => {
        const r = m.querySelector('.member__media').getBoundingClientRect();
        x(((e.clientX - r.left) / r.width - 0.5) * 22);
        y(((e.clientY - r.top) / r.height - 0.5) * 22);
      });
      m.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  }

  /* ---- Why: each promise morphs the shape ------------------------------ */
  const morph = document.querySelector('.why__morph');
  const counter = document.querySelector('[data-why-current]');
  const items = [...document.querySelectorAll('.why__item')];
  if (morph && window.MorphSVGPlugin) {
    const activate = (i) => {
      items.forEach((it, k) => it.classList.toggle('is-active', k === i));
      if (counter) counter.textContent = String(i + 1).padStart(2, '0');
      gsap.to(morph, { morphSVG: SHAPES[items[i].dataset.shape], duration: 1.1, ease: 'oriel', overwrite: true });
      gsap.fromTo('.why__shape', { rotation: -8 }, { rotation: 0, duration: 1.2, ease: 'oriel', transformOrigin: '50% 50%', overwrite: true });
    };
    items.forEach((it, i) => {
      ScrollTrigger.create({
        trigger: it,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => { if (self.isActive) activate(i); },
      });
      it.addEventListener('pointerenter', () => activate(i));
    });
  }

  return {};
}
