/* Lenis smooth scrolling, driven by the shared gsap.ticker and synced to ScrollTrigger */

export function initSmoothScroll(ctx) {
  const { gsap, ScrollTrigger, Lenis } = window;
  const html = document.documentElement;

  if (ctx.static || !Lenis || !gsap) {
    bindAnchors(null, ctx);
    return null;
  }

  const lenis = new Lenis({
    lerp: 0.09,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
    syncTouch: false,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Hold scroll while an overlay owns the screen
  if (html.classList.contains('is-preloading') || html.classList.contains('is-entering')) lenis.stop();

  bindAnchors(lenis, ctx);
  return lenis;
}

function bindAnchors(lenis, ctx) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('skip-link')) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    let target = null;
    try { target = document.querySelector(id); } catch (err) { return; }
    if (!target) return;
    e.preventDefault();
    const offset = -(parseFloat(getComputedStyle(document.documentElement).fontSize) * 6);
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
    else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: ctx.reduced ? 'auto' : 'smooth' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
}
