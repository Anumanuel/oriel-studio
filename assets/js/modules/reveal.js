/* Reveal system — one motion language for the whole site.
   [data-split]           SplitText line reveal (or "chars" / "words")
   [data-reveal]          fade + rise, batched with stagger
   [data-reveal-img]      clip-path mask reveal, inner image scales 1.2 → 1
   [data-reveal-line]     hairline draws left → right
   [data-speed]           parallax (shared utility, 1 = normal speed)
   Elements inside [data-hero-scope] play immediately on entrance via hero(). */

const EASE = 'oriel';

export function initReveal(ctx) {
  const { gsap, ScrollTrigger, SplitText } = window;
  const noop = { hero() {}, scroll() {}, split: () => null, animateSplit: () => null };
  if (ctx.static || !gsap || !SplitText) return noop;

  const splitMap = new WeakMap();

  function prepareSplit(el) {
    if (splitMap.has(el)) return splitMap.get(el);
    const type = el.dataset.split || 'lines';
    // ARIA: aria-label is only valid on headings/links/buttons. For a split <span> or <p>
    // inside a heading, label the heading itself and hide the fragments; for plain
    // paragraphs leave the text as-is (lines/words still read naturally).
    const isLabelable = el.matches('h1, h2, h3, h4, h5, h6, a, button');
    const heading = isLabelable ? null : el.closest('h1, h2, h3, h4, h5, h6');
    if (heading && !heading.hasAttribute('aria-label')) heading.setAttribute('aria-label', heading.textContent.replace(/\s+/g, ' ').trim());
    const aria = isLabelable ? 'auto' : heading ? 'hidden' : 'none';
    let split;
    if (type === 'chars') split = SplitText.create(el, { type: 'lines,chars', mask: 'lines', linesClass: 'split-line', charsClass: 'split-char', aria });
    else if (type === 'words') split = SplitText.create(el, { type: 'lines,words', mask: 'lines', linesClass: 'split-line', aria });
    else split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line', aria });
    const targets = type === 'chars' ? split.chars : type === 'words' ? split.words : split.lines;
    gsap.set(targets, { yPercent: 118 });
    gsap.set(el, { visibility: 'visible' });
    const data = { split, targets, type };
    splitMap.set(el, data);
    return data;
  }

  function animateSplit(el, opts = {}) {
    const data = prepareSplit(el);
    const { split, targets, type } = data;
    return gsap.to(targets, {
      yPercent: 0,
      duration: type === 'chars' ? 1.3 : 1.2,
      ease: EASE,
      stagger: type === 'chars' ? 0.032 : type === 'words' ? 0.04 : 0.08,
      delay: opts.delay || 0,
      onComplete: () => { if (!opts.keep) split.revert(); },
    });
  }

  function revealImg(el, delay = 0) {
    const img = el.querySelector('img, canvas, .media__inner');
    const tl = gsap.timeline({ delay });
    // End on an explicit 'none' (clearing would fall back to the CSS hidden state)
    tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 1.35, ease: EASE,
      onComplete: () => gsap.set(el, { clipPath: 'none' }),
    });
    if (img) tl.fromTo(img, { scale: 1.2 }, { scale: 1, duration: 1.7, ease: EASE, clearProps: 'scale' }, 0);
    return tl;
  }

  // Prepare all splits up-front (fonts are loaded by now)
  document.querySelectorAll('[data-split]').forEach(prepareSplit);
  gsap.set('[data-reveal], [data-hero-fade]', { autoAlpha: 0, y: 34 });

  const inHero = (el) => !!el.closest('[data-hero-scope]');

  function hero() {
    const scope = document.querySelector('[data-hero-scope]');
    if (!scope) return;
    const tl = gsap.timeline({ delay: 0.05 });
    scope.querySelectorAll('[data-split]').forEach((el, i) => tl.add(animateSplit(el), 0.08 + i * 0.12));
    scope.querySelectorAll('[data-reveal-img]').forEach((el, i) => tl.add(revealImg(el), 0.15 + i * 0.1));
    tl.to(scope.querySelectorAll('[data-hero-fade], [data-reveal]'), {
      autoAlpha: 1, y: 0, duration: 1.15, ease: EASE, stagger: 0.07,
    }, 0.45);
    scope.querySelectorAll('[data-reveal-line]').forEach((el) => tl.to(el, { scaleX: 1, duration: 1.4, ease: EASE }, 0.3));
  }

  function scroll() {
    document.querySelectorAll('[data-split]').forEach((el) => {
      if (inHero(el)) return;
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => animateSplit(el) });
    });

    const fades = gsap.utils.toArray('[data-reveal]').filter((el) => !inHero(el));
    ScrollTrigger.batch(fades, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, ease: EASE, stagger: 0.07, overwrite: true }),
    });

    document.querySelectorAll('[data-reveal-img]').forEach((el) => {
      if (inHero(el)) return;
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => revealImg(el) });
    });

    document.querySelectorAll('[data-reveal-line]').forEach((el) => {
      if (inHero(el)) return;
      gsap.to(el, { scaleX: 1, duration: 1.4, ease: EASE, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });

    initParallax();
  }

  function initParallax() {
    gsap.utils.toArray('[data-speed]').forEach((el) => {
      const speed = parseFloat(el.dataset.speed);
      if (Number.isNaN(speed) || speed === 1) return;
      const amt = () => (1 - speed) * (window.innerHeight + el.offsetHeight) * 0.5;
      gsap.fromTo(el, { y: () => -amt() }, {
        y: () => amt(),
        ease: 'none',
        scrollTrigger: { trigger: el.dataset.speedTrigger ? el.closest(el.dataset.speedTrigger) : el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
      });
    });
  }

  return { hero, scroll, animateSplit, revealImg, split: prepareSplit };
}
