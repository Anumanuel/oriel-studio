/* Custom cursor: dot + lagging ring (gsap.quickTo), difference blend,
   contextual labels via [data-cursor="View"]. Fine pointers only. */

export function initCursor(ctx) {
  const { gsap } = window;
  const el = document.querySelector('.cursor');
  if (!el || !gsap || !ctx.finePointer || ctx.reduced) return;

  document.documentElement.classList.add('has-cursor');
  const dot = el.querySelector('.cursor__dot');
  const ring = el.querySelector('.cursor__ring');
  const label = el.querySelector('.cursor__label');

  gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });
  const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3' });

  let visible = false;
  let state = '';

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!visible) {
      visible = true;
      gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
      gsap.to(el, { autoAlpha: 1, duration: 0.3 });
    }
    dotX(e.clientX); dotY(e.clientY);
    ringX(e.clientX); ringY(e.clientY);
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', () => {
    visible = false;
    gsap.to(el, { autoAlpha: 0, duration: 0.3 });
  });

  const setState = (next, text = '') => {
    if (next === state && label.textContent === text) return;
    el.classList.remove('is-hover', 'is-label', 'is-text');
    if (next) el.classList.add(next);
    label.textContent = text;
    state = next;
  };

  document.addEventListener('pointerover', (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    const labelled = t.closest('[data-cursor]');
    if (labelled) return setState('is-label', labelled.dataset.cursor);
    if (t.closest('input:not([type="range"]):not([type="checkbox"]):not([type="radio"]), textarea, select')) return setState('is-text');
    if (t.closest('a, button, [role="button"], label, input, [data-cursor-hover]')) return setState('is-hover');
    setState('');
  });

  window.addEventListener('pointerdown', () => el.classList.add('is-down'));
  window.addEventListener('pointerup', () => el.classList.remove('is-down'));
}
