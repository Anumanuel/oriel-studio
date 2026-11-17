/* First-visit preloader: logo draws itself, 0→100 counter, split-curtain reveal.
   Resolves as soon as the curtain starts opening so the hero can animate in sync. */

export function runPreloader(ctx, ready) {
  const { gsap } = window;
  const html = document.documentElement;
  const el = document.querySelector('.preloader');
  if (!el || !gsap) {
    html.classList.remove('is-preloading');
    return Promise.resolve();
  }

  const logo = el.querySelector('.preloader__logo');
  const paths = logo ? logo.querySelectorAll('path') : [];
  const count = el.querySelector('.preloader__count');
  const bar = el.querySelector('.preloader__progress');
  const content = el.querySelector('.preloader__content');
  const top = el.querySelector('.preloader__panel--top');
  const bottom = el.querySelector('.preloader__panel--bottom');
  const counter = { v: 0 };
  const render = () => { if (count) count.textContent = String(Math.round(counter.v)).padStart(3, '0'); };

  return new Promise((resolve) => {
    gsap.set(logo, { autoAlpha: 1 });
    // Phase 1 — draw + count to 82 while the page prepares
    const intro = gsap.timeline();
    intro
      .from(paths, { drawSVG: '0%', duration: 1.5, stagger: 0.09, ease: 'power2.inOut' }, 0)
      .to(counter, { v: 82, duration: 1.5, ease: 'power2.inOut', onUpdate: render }, 0)
      .to(bar, { scaleX: 0.82, duration: 1.5, ease: 'power2.inOut' }, 0);

    Promise.all([ready, new Promise((r) => intro.eventCallback('onComplete', r))]).then(() => {
      // Phase 2 — finish and split the curtain
      gsap.timeline({
        onComplete: () => {
          html.classList.remove('is-preloading');
          el.remove();
          window.ScrollTrigger?.refresh();
        },
      })
        .to(counter, { v: 100, duration: 0.55, ease: 'power2.out', onUpdate: render }, 0)
        .to(bar, { scaleX: 1, duration: 0.55, ease: 'power2.out' }, 0)
        .to(content, { autoAlpha: 0, y: -24, duration: 0.5, ease: 'power2.in' }, 0.55)
        .add(() => {
          try { sessionStorage.setItem('oriel:visited', '1'); } catch (e) { /* noop */ }
          ctx.lenis?.start();
          resolve();
        }, 0.95)
        .to(top, { yPercent: -100, duration: 1.25, ease: 'orielInOut' }, 0.85)
        .to(bottom, { yPercent: 100, duration: 1.25, ease: 'orielInOut' }, 0.85);
    });
  });
}
