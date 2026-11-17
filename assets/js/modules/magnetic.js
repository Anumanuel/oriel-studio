/* Magnetic elements: [data-magnetic="0.35"] pulls toward the pointer;
   an optional [data-magnetic-inner] child travels a little further for depth. */

export function initMagnetic(ctx, root = document) {
  const { gsap } = window;
  if (!gsap || !ctx.finePointer || ctx.reduced) return;

  root.querySelectorAll('[data-magnetic]').forEach((el) => {
    if (el.__magnetic) return;
    el.__magnetic = true;
    const strength = parseFloat(el.dataset.magnetic) || 0.3;
    const inner = el.querySelector('[data-magnetic-inner]');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3' });
    const ixTo = inner ? gsap.quickTo(inner, 'x', { duration: 0.7, ease: 'power3' }) : null;
    const iyTo = inner ? gsap.quickTo(inner, 'y', { duration: 0.7, ease: 'power3' }) : null;

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * strength);
      yTo(dy * strength);
      if (inner) { ixTo(dx * strength * 0.45); iyTo(dy * strength * 0.45); }
    });
    el.addEventListener('pointerleave', () => {
      xTo(0); yTo(0);
      if (inner) { ixTo(0); iyTo(0); }
    });
  });
}
