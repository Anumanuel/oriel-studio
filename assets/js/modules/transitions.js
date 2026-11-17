/* Page transitions: intercept internal links → kiln + ink wipe with the next page's
   name → navigate. The next page starts covered (html.is-entering, set inline in
   <head>) and wipes away. Plain links still work if any of this fails. */

const NAMES = {
  'index.html': 'Home',
  '': 'Home',
  'about.html': 'Studio',
  'services.html': 'Services',
  'work.html': 'Work',
  'contact.html': 'Contact',
};
const KEY = 'oriel:transition';

function pageName(url) {
  const file = url.pathname.split('/').pop();
  return NAMES[file] || 'Oriel';
}

export function initTransitions(ctx) {
  const { gsap } = window;
  const overlay = document.querySelector('.transition');
  if (!overlay || !gsap || ctx.static) return;

  const accent = overlay.querySelector('.transition__accent');
  const panel = overlay.querySelector('.transition__panel');
  const label = overlay.querySelector('.transition__label');
  let leaving = false;

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || leaving) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.dataset.noTransition !== undefined) return;

    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (!/(\.html|\/)$/.test(url.pathname)) return;
    const samePage = url.pathname === location.pathname;
    if (samePage && url.hash) return; // in-page anchor → smooth-scroll handles it
    e.preventDefault();

    if (samePage) {
      // Re-clicking the current page: close the menu and glide to the top.
      document.querySelector('.menu-toggle[aria-expanded="true"]')?.click();
      if (ctx.lenis) ctx.lenis.scrollTo(0, { duration: 1.4 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    leave(url.href, pageName(url));
  });

  function leave(href, name) {
    leaving = true;
    label.textContent = name;
    try { sessionStorage.setItem(KEY, name); } catch (err) { /* noop */ }
    ctx.lenis?.stop();
    const go = () => { window.location.href = href; };
    const failsafe = setTimeout(go, 1800);

    gsap.timeline({ onComplete: () => { clearTimeout(failsafe); go(); } })
      .set(overlay, { visibility: 'visible', pointerEvents: 'auto' })
      .fromTo(accent, { yPercent: 101 }, { yPercent: 0, duration: 0.75, ease: 'orielInOut' }, 0)
      .fromTo(panel, { yPercent: 101 }, { yPercent: 0, duration: 0.75, ease: 'orielInOut' }, 0.1)
      .fromTo(label, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: 'oriel' }, 0.45);
  }

  // Back/forward cache: never restore a covered page
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    leaving = false;
    gsap.set([accent, panel], { yPercent: 101 });
    gsap.set(overlay, { visibility: 'hidden', pointerEvents: 'none' });
    document.documentElement.classList.remove('is-entering');
    ctx.lenis?.start();
  });
}

export function playEnter(ctx) {
  const { gsap } = window;
  const html = document.documentElement;
  const overlay = document.querySelector('.transition');
  try { sessionStorage.removeItem(KEY); } catch (err) { /* noop */ }
  if (!overlay || !gsap) {
    html.classList.remove('is-entering');
    return Promise.resolve();
  }
  const accent = overlay.querySelector('.transition__accent');
  const panel = overlay.querySelector('.transition__panel');
  const label = overlay.querySelector('.transition__label');

  return new Promise((resolve) => {
    gsap.set(overlay, { visibility: 'visible' });
    gsap.set(panel, { yPercent: 0 });
    gsap.set(accent, { yPercent: 0 });
    html.classList.remove('is-entering');
    window.scrollTo(0, 0);

    gsap.timeline({
      onComplete: () => {
        gsap.set(overlay, { visibility: 'hidden' });
        gsap.set([panel, accent], { yPercent: 101 });
      },
    })
      .fromTo(label, { yPercent: 0 }, { yPercent: -110, duration: 0.55, ease: 'power2.in' }, 0.1)
      .to(panel, { yPercent: -101, duration: 1, ease: 'orielInOut' }, 0.4)
      .to(accent, { yPercent: -101, duration: 1, ease: 'orielInOut' }, 0.5)
      .add(() => { ctx.lenis?.start(); resolve(); }, 0.75);
  });
}
