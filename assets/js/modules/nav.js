/* Header (hide on scroll down / glass after hero), scroll progress bar,
   fullscreen overlay menu with staggered links, image preview, focus trap. */

export function initNav(ctx) {
  const html = document.documentElement;
  const header = document.querySelector('[data-header]');
  if (!header) return;
  const hero = document.querySelector('[data-hero-scope]');
  const bar = document.querySelector('.progress__bar');
  let lastY = window.scrollY;
  let ticking = false;

  function update() {
    ticking = false;
    const y = window.scrollY;
    const heroBottom = hero ? hero.getBoundingClientRect().bottom : -1;
    header.classList.toggle('is-glass', heroBottom < 72);
    if (!html.classList.contains('menu-open')) {
      if (y > 180 && y > lastY + 3) header.classList.add('is-hidden');
      else if (y < lastY - 3 || y <= 180) header.classList.remove('is-hidden');
    }
    lastY = y;
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    }
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  update();

  initMenu(ctx, header);
}

function initMenu(ctx, header) {
  const { gsap } = window;
  const html = document.documentElement;
  const toggle = header.querySelector('.menu-toggle');
  const menu = document.getElementById('menu');
  if (!toggle || !menu) return;

  const label = toggle.querySelector('.menu-toggle__label');
  const links = [...menu.querySelectorAll('.menu__link')];
  const imgs = [...menu.querySelectorAll('.menu__preview img')];
  const cap = menu.querySelector('.menu__preview-cap');
  let open = false;
  let tl = null;

  if (gsap && !ctx.static) {
    tl = gsap.timeline({ paused: true, onReverseComplete: () => gsap.set(menu, { visibility: 'hidden' }) })
      .set(menu, { visibility: 'visible' })
      .fromTo(menu.querySelector('.menu__bg'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.85, ease: 'orielInOut' })
      .fromTo(menu.querySelectorAll('.menu__text'), { yPercent: 110 }, { yPercent: 0, duration: 1.05, ease: 'oriel', stagger: 0.06 }, 0.38)
      .fromTo(menu.querySelectorAll('.menu__index, .menu__preview, .menu__meta'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'oriel', stagger: 0.05 }, 0.5);
  }

  const setPreview = (i) => {
    imgs.forEach((img, k) => img.classList.toggle('is-active', k === i));
    if (cap && links[i]) cap.textContent = links[i].dataset.caption || '';
  };
  const current = Math.max(0, links.findIndex((l) => l.getAttribute('aria-current') === 'page'));
  setPreview(current);
  links.forEach((l, i) => {
    l.addEventListener('mouseenter', () => setPreview(i));
    l.addEventListener('focus', () => setPreview(i));
  });
  menu.querySelector('.menu__list')?.addEventListener('mouseleave', () => setPreview(current));

  function setOpen(state) {
    open = state;
    toggle.setAttribute('aria-expanded', String(state));
    toggle.setAttribute('aria-label', state ? 'Close menu' : 'Open menu');
    if (label) label.textContent = state ? 'Close' : 'Menu';
    html.classList.toggle('menu-open', state);
    if (state) {
      // Preview images are only fetched the first time the menu opens
      imgs.forEach((img) => { if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); } });
      ctx.lenis?.stop();
      header.classList.remove('is-hidden');
      if (tl) tl.timeScale(1).play();
      else menu.style.visibility = 'visible';
      setTimeout(() => links[0]?.focus({ preventScroll: true }), tl ? 450 : 0);
    } else {
      ctx.lenis?.start();
      if (tl) tl.timeScale(1.6).reverse();
      else menu.style.visibility = 'hidden';
    }
  }

  toggle.addEventListener('click', () => setOpen(!open));

  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') { setOpen(false); toggle.focus(); return; }
    if (e.key !== 'Tab') return;
    const focusables = [
      ...header.querySelectorAll('.header__logo, .menu-toggle'),
      ...menu.querySelectorAll('a[href], button'),
    ].filter((n) => n.offsetParent !== null || n === toggle);
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}
