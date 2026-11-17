/* ==========================================================================
   ORIEL — Services page
   Self-drawing axonometric · sticky stacking cards · pricing toggle
   ========================================================================== */

const fmt = new Intl.NumberFormat('en-US');

export default function services(ctx) {
  const { gsap, ScrollTrigger } = window;
  const api = {};

  initPricing(ctx);
  if (!gsap || ctx.static) return api;

  /* ---- Hero: the axonometric draws itself, then the sun crosses the sky - */
  const axo = document.querySelector('.axo');
  if (axo) {
    const lines = axo.querySelectorAll('.axo__line, .axo__dim');
    const path = axo.querySelector('.axo__sun-path');
    const sun = axo.querySelector('.axo__sun');
    const extras = axo.querySelectorAll('.axo__label, .axo__north');
    gsap.set(lines, { drawSVG: '0%' });
    gsap.set(path, { drawSVG: '0%' });
    gsap.set([sun, ...extras], { autoAlpha: 0 });

    api.intro = () => {
      gsap.timeline({ delay: 0.25 })
        .to(lines, { drawSVG: '100%', duration: 1.6, ease: 'power2.inOut', stagger: 0.16 })
        .to(extras, { autoAlpha: 1, duration: 0.8, stagger: 0.1 }, '-=0.6')
        .to(path, { drawSVG: '100%', duration: 1.6, ease: 'power1.inOut' }, 0.8)
        .set(sun, { autoAlpha: 1 }, 0.9)
        .to(sun, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5], end: 0.42 }, duration: 2.6, ease: 'power2.inOut' }, 0.9);
      gsap.to(sun.querySelector('path'), { rotation: 360, svgOrigin: '0 0', duration: 14, repeat: -1, ease: 'none' });
    };

    // Scrolling away keeps the sun moving across its arc
    gsap.to(sun, {
      motionPath: { path, align: path, alignOrigin: [0.5, 0.5], start: 0.42, end: 0.95 },
      ease: 'none',
      immediateRender: false,
      scrollTrigger: { trigger: '.sv-hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
    });
  }

  /* ---- Stacking cards: each pins (CSS sticky) and settles back --------- */
  const cards = [...document.querySelectorAll('.svc')];
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1000px)', () => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    cards.forEach((svc, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const card = svc.querySelector('.svc__card');
      const shade = document.createElement('span');
      shade.className = 'svc__shade';
      shade.setAttribute('aria-hidden', 'true');
      card.appendChild(shade);
      const nextTop = () => parseFloat(getComputedStyle(next).top) || rem * 6;
      gsap.timeline({
        scrollTrigger: {
          trigger: next,
          start: 'top bottom',
          end: () => `top ${nextTop()}px`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
        .to(card, { scale: 0.92 + i * 0.012, ease: 'none' }, 0)
        .to(shade, { opacity: 0.32, ease: 'none' }, 0);
    });
    return () => document.querySelectorAll('.svc__shade').forEach((s) => s.remove());
  });

  cards.forEach((svc) => {
    gsap.from(svc.querySelectorAll('[data-draw] path'), {
      drawSVG: '0%', duration: 1.4, ease: 'power2.inOut', stagger: 0.12,
      scrollTrigger: { trigger: svc, start: 'top 75%', once: true },
    });
    gsap.from(svc.querySelectorAll('.svc__list li'), {
      autoAlpha: 0, x: -14, duration: 0.8, ease: 'oriel', stagger: 0.05,
      scrollTrigger: { trigger: svc, start: 'top 65%', once: true },
    });
  });

  return api;
}

function initPricing(ctx) {
  const { gsap } = window;
  const toggle = document.querySelector('[data-pricing-toggle]');
  if (!toggle) return;
  const pill = toggle.querySelector('.toggle__pill');
  const buttons = [...toggle.querySelectorAll('button')];
  const prices = [...document.querySelectorAll('[data-price]')];
  let mode = 'res';

  const placePill = () => {
    const active = buttons.find((b) => b.dataset.mode === mode);
    toggle.style.setProperty('--x', `${active.offsetLeft}px`);
    toggle.style.setProperty('--w', `${active.offsetWidth}px`);
  };

  const setMode = (next, focus = false) => {
    if (next === mode) return;
    mode = next;
    buttons.forEach((b) => {
      const on = b.dataset.mode === mode;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    placePill();
    prices.forEach((el) => {
      const to = parseFloat(el.dataset[mode]);
      const from = parseFloat(el.textContent.replace(/,/g, '')) || 0;
      if (!gsap || ctx.reduced) { el.textContent = fmt.format(to); return; }
      const o = { v: from };
      gsap.to(o, {
        v: to, duration: 0.9, ease: 'power3.out',
        onUpdate: () => { el.textContent = fmt.format(Math.round(o.v)); },
      });
      gsap.fromTo(el, { yPercent: 0 }, { yPercent: -8, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' });
    });
  };

  buttons.forEach((b) => {
    b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
    b.addEventListener('click', () => setMode(b.dataset.mode));
  });
  toggle.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    setMode(mode === 'res' ? 'com' : 'res', true);
  });
  placePill();
  window.addEventListener('resize', placePill);
  document.fonts?.ready.then(placePill);
}
