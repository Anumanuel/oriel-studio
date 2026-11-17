/* ==========================================================================
   ORIEL — Home page
   ========================================================================== */

export default async function home(ctx) {
  const { gsap, ScrollTrigger, SplitText } = window;
  const anim = !!gsap && !ctx.static;
  const api = {};

  /* ---- WebGL hero ------------------------------------------------------- */
  const hero = document.querySelector('.hero');
  let scene = null;
  let wantBuild = false;
  if (hero && gsap) {
    import('../webgl/hero-scene.js')
      .then((m) => {
        scene = m.createHeroScene({
          canvas: hero.querySelector('.hero__canvas'),
          container: hero,
          sun: hero.querySelector('.hero__sun'),
          ctx,
        });
        if (!scene) hero.classList.add('no-webgl');
        else if (wantBuild) scene.build(0);
      })
      .catch(() => hero.classList.add('no-webgl'));
  } else if (hero) {
    hero.classList.add('no-webgl');
  }
  api.intro = () => {
    wantBuild = true;
    scene?.build(0.05);
  };

  /* ---- WebGL hover distortion on featured work ------------------------- */
  if (gsap) import('../webgl/image-distort.js').then((m) => m.initImageDistort(ctx)).catch(() => {});

  /* ---- Testimonial slider works with or without motion ------------------ */
  initSlider(ctx);

  if (!anim) return api;

  /* ---- Intro: words light up as you read ------------------------------- */
  const statement = document.querySelector('[data-words-light]');
  if (statement && SplitText) {
    const split = SplitText.create(statement, { type: 'words', wordsClass: 'lit-word', aria: 'none' });
    gsap.set(split.words, { opacity: 0.14 });
    gsap.to(split.words, {
      opacity: 1,
      stagger: 0.1,
      ease: 'none',
      scrollTrigger: { trigger: statement, start: 'top 80%', end: 'bottom 48%', scrub: true },
    });
    gsap.from(statement.querySelectorAll('.pill-img'), {
      width: 0,
      duration: 1.3,
      ease: 'oriel',
      stagger: 0.2,
      scrollTrigger: { trigger: statement, start: 'top 78%', once: true },
    });
  }
  gsap.to('.intro__sun svg', {
    rotate: 200,
    ease: 'none',
    scrollTrigger: { trigger: '.intro', start: 'top bottom', end: 'bottom top', scrub: true },
  });

  /* ---- Disciplines: pinned horizontal scroll (desktop) ----------------- */
  const disc = document.querySelector('.disciplines');
  const track = disc?.querySelector('.disciplines__track');
  if (disc && track) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const frame = () => parseFloat(getComputedStyle(disc).marginLeft) || 0;
      const distance = () => Math.max(0, track.scrollWidth - disc.clientWidth);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: disc,
          start: () => `top top+=${frame()}`,
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      disc.querySelectorAll('.disc-card').forEach((card) => {
        gsap.from(card.querySelectorAll('[data-draw] path'), {
          drawSVG: '0%',
          duration: 1.4,
          ease: 'power2.inOut',
          stagger: 0.12,
          scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 88%', toggleActions: 'play none none none' },
        });
        const img = card.querySelector('img');
        if (img) {
          gsap.fromTo(img, { xPercent: -7, scale: 1.18 }, {
            xPercent: 7,
            ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
          });
        }
      });
    });
    mm.add('(max-width: 899px)', () => {
      disc.querySelectorAll('.disc-card').forEach((card) => {
        gsap.from(card.querySelectorAll('[data-draw] path'), {
          drawSVG: '0%', duration: 1.4, ease: 'power2.inOut', stagger: 0.12,
          scrollTrigger: { trigger: card, start: 'top 80%', once: true },
        });
      });
    });
  }

  /* ---- Stats: counters, rings, dimension lines ------------------------- */
  document.querySelectorAll('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count);
    const obj = { v: 0 };
    el.textContent = '0';
    gsap.to(obj, {
      v: end,
      duration: 2.2,
      ease: 'power3.out',
      onUpdate: () => { el.textContent = String(Math.round(obj.v)); },
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
  document.querySelectorAll('[data-ring]').forEach((c) => {
    gsap.fromTo(c, { drawSVG: '0%' }, {
      drawSVG: `0% ${parseFloat(c.dataset.ring) * 100}%`,
      duration: 2.2,
      ease: 'power3.out',
      scrollTrigger: { trigger: c, start: 'top 88%', once: true },
    });
  });
  document.querySelectorAll('.stat__dim').forEach((svg) => {
    gsap.from(svg.querySelectorAll('path, line'), {
      drawSVG: '0%', duration: 1.6, ease: 'power2.inOut', stagger: 0.1,
      scrollTrigger: { trigger: svg, start: 'top 88%', once: true },
    });
    const text = svg.querySelector('text');
    if (text) gsap.from(text, { opacity: 0, y: 6, duration: 1, delay: 0.6, scrollTrigger: { trigger: svg, start: 'top 88%', once: true } });
  });

  /* ---- Process: path draws, the sun travels along it ------------------- */
  initProcess();

  /* ---- CTA: gradient mesh follows the pointer -------------------------- */
  initMesh(ctx);

  return api;
}

/* ------------------------------------------------------------------------ */
function offsetWithin(el, ancestor) {
  let x = 0, y = 0, n = el;
  while (n && n !== ancestor) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent;
  }
  return { x, y };
}

function initProcess() {
  const { gsap, ScrollTrigger } = window;
  const proc = document.querySelector('[data-process]');
  if (!proc) return;
  const svg = proc.querySelector('.process__svg');
  const path = proc.querySelector('.process__path');
  const bg = proc.querySelector('.process__path-bg');
  const sun = proc.querySelector('.process__sun');
  const dots = [...proc.querySelectorAll('.step__dot')];

  const build = () => {
    const w = proc.offsetWidth;
    const h = proc.offsetHeight;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const pts = dots.map((dot) => {
      const o = offsetWithin(dot, proc);
      return [o.x + dot.offsetWidth / 2, o.y + dot.offsetHeight / 2];
    });
    if (!pts.length) return;
    let d = `M${pts[0][0]} ${Math.max(pts[0][1] - 140, 0)} L${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const ym = (y0 + y1) / 2;
      d += ` C${x0} ${ym} ${x1} ${ym} ${x1} ${y1}`;
    }
    const last = pts[pts.length - 1];
    d += ` L${last[0]} ${Math.min(last[1] + 120, h)}`;
    path.setAttribute('d', d);
    bg.setAttribute('d', d);
  };
  build();
  ScrollTrigger.addEventListener('refreshInit', build);

  gsap.timeline({
    scrollTrigger: { trigger: proc, start: 'top 70%', end: 'bottom 60%', scrub: 0.6, invalidateOnRefresh: true },
  })
    .fromTo(path, { drawSVG: '0%' }, { drawSVG: '100%', ease: 'none' }, 0)
    .fromTo(sun, { opacity: 0 }, { opacity: 1, duration: 0.04, ease: 'none' }, 0)
    .to(sun, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5] }, ease: 'none', duration: 1 }, 0);

  gsap.to(sun.querySelector('.process__sun-rays'), { rotate: 360, transformOrigin: '50% 50%', repeat: -1, duration: 12, ease: 'none' });

  dots.forEach((dot) => {
    const step = dot.closest('.step');
    ScrollTrigger.create({
      trigger: step,
      start: 'top 62%',
      onEnter: () => step.classList.add('is-lit'),
      onLeaveBack: () => step.classList.remove('is-lit'),
    });
  });
}

function initSlider(ctx) {
  const { gsap, Draggable } = window;
  const slider = document.querySelector('[data-slider]');
  if (!slider || !gsap || !Draggable) return;
  const viewport = slider.querySelector('.voices__viewport');
  const track = slider.querySelector('.voices__track');
  const slides = [...track.children];
  const prev = slider.querySelector('[data-prev]');
  const next = slider.querySelector('[data-next]');
  const current = slider.querySelector('[data-current]');
  const bar = slider.querySelector('.voices__bar span');
  slider.classList.add('is-draggable');

  let points = [];
  let minX = 0;
  let index = 0;

  const measure = () => {
    const pad = parseFloat(getComputedStyle(viewport).paddingLeft) || 0;
    const visible = viewport.clientWidth - pad * 2;
    minX = Math.min(0, -(track.scrollWidth - visible));
    const first = slides[0].offsetLeft;
    points = slides.map((s) => Math.max(minX, -(s.offsetLeft - first)));
  };

  const nearest = (x) => {
    let best = 0;
    points.forEach((p, i) => { if (Math.abs(p - x) < Math.abs(points[best] - x)) best = i; });
    return best;
  };

  const render = () => {
    const x = gsap.getProperty(track, 'x');
    const i = nearest(x);
    if (i !== index) index = i;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === index));
    if (current) current.textContent = String(index + 1).padStart(2, '0');
    if (bar) gsap.set(bar, { scaleX: minX ? 0.12 + 0.88 * (x / minX) : 1 });
    prev.disabled = x >= -1;
    next.disabled = x <= minX + 1;
  };

  measure();
  const [drag] = Draggable.create(track, {
    type: 'x',
    inertia: true,
    edgeResistance: 0.82,
    bounds: { minX, maxX: 0 },
    snap: { x: (v) => points[nearest(v)] },
    onDrag: render,
    onThrowUpdate: render,
    onThrowComplete: render,
    onRelease: render,
  });

  const goTo = (i, instant = false) => {
    index = Math.max(0, Math.min(slides.length - 1, i));
    const x = points[index];
    if (instant || ctx.reduced) gsap.set(track, { x });
    else gsap.to(track, { x, duration: 0.9, ease: 'oriel', onUpdate: render, onComplete: () => drag.update() });
    render();
  };
  prev.addEventListener('click', () => goTo(index - 1));
  next.addEventListener('click', () => goTo(index + 1));
  slider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
  });

  let t;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      measure();
      drag.applyBounds({ minX, maxX: 0 });
      goTo(Math.min(index, slides.length - 1), true);
    }, 180);
  });
  render();
}

function initMesh(ctx) {
  const { gsap } = window;
  const cta = document.querySelector('[data-cta]');
  if (!cta) return;
  const blobs = [...cta.querySelectorAll('.cta__blob')];
  const mk = (el, d) => ({ x: gsap.quickTo(el, 'x', { duration: d, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: d, ease: 'power3' }) });
  const [A, B, C] = [mk(blobs[0], 1.4), mk(blobs[1], 2.4), mk(blobs[2], 1.9)];
  const place = (px, py) => {
    const w = cta.offsetWidth, h = cta.offsetHeight;
    A.x(px); A.y(py);
    B.x(w - px * 0.8); B.y(h - py * 0.7);
    C.x(w * 0.5 + (px - w * 0.5) * 0.45); C.y(h * 0.78 + (py - h * 0.5) * 0.2);
  };
  gsap.set(blobs, { x: cta.offsetWidth * 0.5, y: cta.offsetHeight * 0.5 });
  place(cta.offsetWidth * 0.3, cta.offsetHeight * 0.35);

  if (ctx.finePointer) {
    cta.addEventListener('pointermove', (e) => {
      const r = cta.getBoundingClientRect();
      place(e.clientX - r.left, e.clientY - r.top);
    });
  } else {
    const o = { t: 0 };
    gsap.to(o, {
      t: Math.PI * 2, duration: 14, repeat: -1, ease: 'none',
      onUpdate: () => place(cta.offsetWidth * (0.5 + Math.cos(o.t) * 0.3), cta.offsetHeight * (0.5 + Math.sin(o.t) * 0.3)),
    });
  }
}
