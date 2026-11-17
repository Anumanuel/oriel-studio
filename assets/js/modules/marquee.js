/* Infinite marquee. Base speed via [data-marquee="80"] (px/s); speed boosts with
   scroll velocity and direction flips with scroll direction. */

export function initMarquees(ctx) {
  const { gsap, ScrollTrigger } = window;

  document.querySelectorAll('[data-marquee]').forEach((m) => {
    const track = m.querySelector('.marquee__track');
    const group = track?.querySelector('.marquee__group');
    if (!group) return;

    const fill = () => {
      const need = m.offsetWidth * 2 + group.offsetWidth;
      let guard = 0;
      while (track.scrollWidth < need && guard++ < 12) {
        const clone = group.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a, button').forEach((n) => n.setAttribute('tabindex', '-1'));
        track.appendChild(clone);
      }
    };
    fill();
    if (!gsap || ctx.static) return;

    const base = parseFloat(m.dataset.marquee) || 70;
    const initialDir = m.dataset.direction === 'right' ? 1 : -1;
    let dir = initialDir;
    let x = 0;
    let boost = 0;
    let target = 0;
    let visible = true;
    let width = group.offsetWidth;
    const setX = gsap.quickSetter(track, 'x', 'px');

    gsap.ticker.add((time, dt) => {
      if (!visible) return;
      boost += (target - boost) * 0.1;
      target *= 0.9;
      x += base * (1 + boost) * dir * (Math.min(dt, 64) / 1000);
      x = gsap.utils.wrap(-width, 0, x);
      setX(x);
    });

    ScrollTrigger.create({
      trigger: m,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => { visible = self.isActive; },
      onUpdate: (self) => {
        target = Math.min(Math.abs(self.getVelocity()) / 220, 9);
        dir = initialDir * self.direction;
      },
    });

    let t;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => { fill(); width = group.offsetWidth; }, 200);
    });
  });
}
