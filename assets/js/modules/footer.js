/* Footer: auto year, live Lisbon time, back-to-top, newsletter, giant wordmark reveal. */

export function initFooter(ctx) {
  const { gsap } = window;

  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 1000);
  }

  document.querySelectorAll('[data-to-top]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (ctx.lenis) ctx.lenis.scrollTo(0, { duration: 1.8 });
      else window.scrollTo({ top: 0, behavior: ctx.reduced ? 'auto' : 'smooth' });
      document.querySelector('.header__logo')?.focus({ preventScroll: true });
    });
  });

  document.querySelectorAll('[data-newsletter]').forEach((form) => {
    const input = form.querySelector('input[type="email"]');
    const msg = form.querySelector('.newsletter__msg');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = input.value.trim();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      msg.classList.toggle('is-error', !ok);
      msg.classList.toggle('is-ok', ok);
      if (!ok) {
        msg.textContent = value ? 'That email looks incomplete — mind checking it?' : 'Add your email and we’ll send the next letter.';
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      msg.textContent = 'Thank you — the next Daylight Letter is on its way to you.';
      form.reset();
    });
  });

  const chars = document.querySelectorAll('.footer__char');
  if (gsap && chars.length && !ctx.static) {
    gsap.from(chars, {
      yPercent: 105,
      duration: 1.4,
      ease: 'oriel',
      stagger: 0.07,
      scrollTrigger: { trigger: '.footer__wordmark', start: 'top 95%', once: true },
    });
  }
}
