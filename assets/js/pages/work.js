/* ==========================================================================
   ORIEL — Work page
   jQuery filter state + GSAP Flip re-layout · WebGL hover · case-study overlay
   (clip-path expand from the card, draggable gallery, before/after, Esc closes)
   ========================================================================== */

const img = (id, w, h) => `https://picsum.photos/id/${id}/${w}/${h}`;

/* Swap these for real project content and photography (see README). */
const PROJECTS = [
  {
    slug: 'casa-alva', title: 'Casa Alva', location: 'Comporta, Portugal', year: '2024', area: '420 m²', scope: 'Design & Build', category: 'Residential', img: 947,
    challenge: 'A family of five wanted a house that would disappear into the dunes of the Alentejo coast — on a protected site where nothing may rise above the umbrella pines, and where the afternoon sun bakes everything facing west.',
    solution: 'We set the house half a storey into the sand and wrapped it in thick lime-washed walls with deep, carved openings. A single domed lantern pulls cool air through the plan, and the pool falls into the shadow of the house by four o’clock.',
    results: [['−62%', 'cooling energy against the regional benchmark'], ['€11k', 'under the agreed contract price'], ['14', 'months from permit to keys']],
    gallery: [947, 305, 625, 954, 1068],
  },
  {
    slug: 'meridian-pavilion', title: 'Meridian Pavilion', location: 'Dubai, UAE', year: '2024', area: '2,800 m²', scope: 'Architecture & Build', category: 'Cultural', img: 942,
    challenge: 'A cultural foundation needed an exhibition pavilion that would stay comfortable at 48°C without leaning entirely on air-conditioning — designed and built in fourteen months.',
    solution: 'Monolithic white concrete walls, slotted like a sundial, cast deep shade across the galleries and admit a single blade of light that marks noon every day. A thermal-mass floor and night-flushed courtyards do the rest.',
    results: [['14', 'months from brief to opening night'], ['−48%', 'peak cooling load'], ['310k', 'visitors in the first year']],
    gallery: [942, 893, 682, 952, 621],
  },
  {
    slug: 'claustro-hotel', title: 'Claustro Hotel', location: 'Évora, Portugal', year: '2023', area: '5,600 m²', scope: 'Restoration & Interiors', category: 'Hospitality', img: 546,
    challenge: 'A sixteenth-century convent, empty for forty years, with failing vaults, no services and a heritage listing that protects every stone.',
    solution: 'We stabilised the vaults with lime and stainless ties, threaded new services through the monks’ old drainage channels and kept every intervention reversible. Forty-two rooms now open onto the cloister through the original windows.',
    results: [['42', 'guest rooms inside the original walls'], ['96%', 'of the historic fabric retained'], ['A+', 'energy rating on a listed building']],
    gallery: [546, 508, 616, 953, 1059],
  },
  {
    slug: 'terracos-do-tejo', title: 'Terraços do Tejo', location: 'Lisbon, Portugal', year: '2025', area: '7,900 m²', scope: 'Design & Build', category: 'Residential', img: 1081,
    challenge: 'Fifty-two apartments on a steep riverside plot, for a developer who wanted every home to feel like a house with a garden.',
    solution: 'Each floor steps back from the one below, giving every apartment a deep, curved terrace that shades the glass beneath it. Planters are cast into the balustrades and watered from harvested rain.',
    results: [['52', 'homes, each with a 30 m² terrace'], ['100%', 'sold before completion'], ['0', 'days over programme']],
    gallery: [1081, 887, 305, 625, 1068],
  },
  {
    slug: 'biblioteca-espiral', title: 'Biblioteca Espiral', location: 'Porto, Portugal', year: '2022', area: '3,400 m²', scope: 'Architecture', category: 'Cultural', img: 949,
    challenge: 'A municipal library on a tight block with almost no street frontage, and a brief that asked for “a room full of daylight” on every floor.',
    solution: 'A continuous ramp spirals around a central light well beneath a glazed oculus, so every reading desk sits within six metres of daylight. The books live on the outer walls; the light lives in the middle.',
    results: [['6 m', 'maximum distance from any desk to daylight'], ['+180%', 'visitors compared with the old library'], ['420 m', 'of continuous, step-free ramp']],
    gallery: [949, 679, 954, 240, 618],
  },
  {
    slug: 'holzwerk-campus', title: 'Holzwerk Campus', location: 'Basel, Switzerland', year: '2022', area: '9,200 m²', scope: 'Design & Build', category: 'Workplace', img: 1076,
    challenge: 'An engineering firm wanted to leave a sealed 1980s office block for a building that would make people want to come back to the office.',
    solution: 'A five-storey cross-laminated timber frame around a stepped atrium, with opening windows everywhere and a canteen in the roof garden. Prefabrication cut a third off the time on site.',
    results: [['−71%', 'embodied carbon against a concrete equivalent'], ['4.6/5', 'staff satisfaction, up from 2.9'], ['−33%', 'time on site through prefabrication']],
    gallery: [1076, 153, 378, 445, 1048],
  },
  {
    slug: 'kiln-house', title: 'Kiln House', location: 'Alentejo, Portugal', year: '2023', area: '260 m²', scope: 'Restoration & Reuse', category: 'Residential', img: 775,
    challenge: 'A ruined nineteenth-century brick kiln, a ceramicist client and a budget that could never stretch to rebuilding from scratch.',
    solution: 'We kept the chimney and vaulted firing chambers exactly as we found them, then slid a light timber house inside — a studio below, a bedroom floating above, lit through the old flue.',
    results: [['80%', 'of the original brick reused on site'], ['€1,950', 'per m², all-in'], ['2', 'firings a year in the restored kiln']],
    gallery: [775, 1054, 263, 311, 192],
  },
  {
    slug: 'mercado-da-luz', title: 'Mercado da Luz', location: 'Lisbon, Portugal', year: '2021', area: '4,100 m²', scope: 'Restoration & Build', category: 'Hospitality', img: 618,
    challenge: 'A shuttered 1920s market hall with a failing roof, in a neighbourhood that wanted it back — as a market, not a mall.',
    solution: 'A new glass-and-steel lattice roof floats above the restored walls, its diagrid echoing the original ironwork. Thirty-two stalls, a community kitchen and a roof terrace that fills every summer night.',
    results: [['32', 'independent food stalls'], ['1.2M', 'visits in the first year'], ['11', 'months from new roof to reopening']],
    gallery: [618, 616, 620, 1059, 834],
  },
  {
    slug: 'atlas-exchange', title: 'Atlas Exchange', location: 'Zürich, Switzerland', year: '2020', area: '12,500 m²', scope: 'Architecture & Interiors', category: 'Workplace', img: 1031,
    challenge: 'Re-skin and re-plan a dark 1970s office tower beside the Sihl without moving its eighty tenants out.',
    solution: 'A new double-skin façade was hung floor by floor from the existing frame while tenants stayed in place. Inside, a three-storey stair void turns a dead lift lobby into the building’s meeting place.',
    results: [['80', 'tenants stayed in during the works'], ['−58%', 'operational energy'], ['3', 'floors joined by a new stair void']],
    gallery: [1031, 972, 1048, 952, 378],
  },
];

export default function work(ctx) {
  const { gsap, Flip } = window;
  const $ = window.jQuery;
  const anim = !!gsap && !ctx.static;

  if (gsap) import('../webgl/image-distort.js').then((m) => m.initImageDistort(ctx)).catch(() => {});

  /* ---- Filter (jQuery state) + Flip re-layout -------------------------- */
  const grid = document.querySelector('[data-grid]');
  const cards = [...grid.querySelectorAll('.wk-card')];
  const status = document.querySelector('[data-filter-status]');
  let current = 'all';

  const applyFeatures = () => {
    const visible = cards.filter((c) => !c.classList.contains('is-hidden'));
    visible.forEach((c) => c.classList.remove('is-feature'));
    const n = visible.length;
    const f = (3 - (n % 3)) % 3;
    let idx = [];
    if (f === 1) idx = [0];
    else if (f === 2) idx = [0, n - 1];
    else if (n >= 6) idx = [0, n - 3, n - 2];
    idx.forEach((i) => visible[i]?.classList.add('is-feature'));
  };
  applyFeatures();

  const setFilter = (cat) => {
    if (cat === current) return;
    current = cat;
    const state = anim && Flip ? Flip.getState(cards) : null;
    cards.forEach((c) => c.classList.toggle('is-hidden', !(cat === 'all' || c.dataset.category === cat)));
    applyFeatures();
    const n = cards.filter((c) => !c.classList.contains('is-hidden')).length;
    if (status) status.textContent = `Showing ${n} ${n === 1 ? 'project' : 'projects'}`;
    if (!state) { window.ScrollTrigger?.refresh(); return; }
    Flip.from(state, {
      duration: 0.9,
      ease: 'power3.inOut',
      absolute: true,
      stagger: 0.025,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.7, delay: 0.25, ease: 'oriel' }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.4, ease: 'power2.in' }),
      onComplete: () => window.ScrollTrigger?.refresh(),
    });
  };

  if ($) {
    const $filters = $('.filter');
    $filters.on('click', function () {
      const cat = $(this).data('filter');
      $filters.removeClass('is-active').attr('aria-pressed', 'false');
      $(this).addClass('is-active').attr('aria-pressed', 'true');
      setFilter(String(cat));
    });
  }

  if (anim) {
    gsap.from(cards, {
      y: 60, autoAlpha: 0, duration: 1.2, ease: 'oriel', stagger: { each: 0.08, grid: 'auto' },
      scrollTrigger: { trigger: grid, start: 'top 85%', once: true },
    });
    const teaser = document.querySelector('.wk-next__media img');
    if (teaser) {
      gsap.fromTo(teaser, { yPercent: -8 }, {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: '.wk-next__media', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
  }

  /* ---- Case study overlay --------------------------------------------- */
  const caseStudy = initCase(ctx, cards);
  const api = {};
  const fromHash = (delay) => {
    const slug = location.hash.slice(1);
    if (slug && PROJECTS.some((p) => p.slug === slug)) setTimeout(() => caseStudy.open(slug), delay);
  };
  api.intro = () => fromHash(500);
  window.addEventListener('hashchange', () => fromHash(0));
  if (!gsap) api.intro();
  return api;
}

function initCase(ctx, cards) {
  const { gsap, Draggable } = window;
  const html = document.documentElement;
  const el = document.getElementById('case');
  const scroller = el.querySelector('.case__scroll');
  const closeBtn = el.querySelector('.case__close');
  const nextLink = el.querySelector('[data-case-next]');
  const q = (key) => el.querySelector(`[data-case="${key}"]`);
  const viewport = el.querySelector('.case__gallery-viewport');
  const track = q('gallery');
  const compare = el.querySelector('[data-compare]');
  const range = compare.querySelector('.compare__range');
  const anim = !!gsap && !ctx.static;
  let active = null;
  let lastFocus = null;
  let drag = null;

  const setPos = (v) => compare.style.setProperty('--pos', `${v}%`);
  range.addEventListener('input', () => setPos(range.value));

  const fill = (p) => {
    active = p;
    const i = PROJECTS.indexOf(p);
    const next = PROJECTS[(i + 1) % PROJECTS.length];
    q('kicker').textContent = `${p.category} · ${p.scope}`;
    q('title').textContent = p.title;
    q('location').textContent = p.location;
    q('year').textContent = p.year;
    q('area').textContent = p.area;
    q('scope').textContent = p.scope;
    q('challenge').textContent = p.challenge;
    q('solution').textContent = p.solution;
    const hero = el.querySelector('.case__hero-img');
    hero.src = img(p.img, 1800, 1100);
    hero.alt = `${p.title}, ${p.location}`;
    q('results').innerHTML = p.results.map(([v, l]) => `<li><strong>${v}</strong><span>${l}</span></li>`).join('');
    track.innerHTML = p.gallery.map((id, k) => {
      const tall = k % 2 === 1;
      return `<figure><img src="${img(id, tall ? 820 : 1400, tall ? 1020 : 960)}" alt="${p.title} — view ${k + 1} of ${p.gallery.length}" width="${tall ? 820 : 1400}" height="${tall ? 1020 : 960}" draggable="false"></figure>`;
    }).join('');
    q('after').src = img(p.img, 1600, 900);
    q('after').alt = `${p.title} as built`;
    q('before').src = img(p.img, 1600, 900);
    q('before').alt = `${p.title} concept drawing`;
    range.value = 50;
    setPos(50);
    q('nextTitle').textContent = next.title;
    q('nextMeta').textContent = `${next.location} · ${next.category} · ${next.year}`;
    q('nextImg').src = img(next.img, 900, 600);
    q('nextImg').alt = '';
    nextLink.setAttribute('href', `#${next.slug}`);
    nextLink.dataset.slug = next.slug;
  };

  const initGallery = () => {
    drag?.kill();
    if (gsap) gsap.set(track, { x: 0 });
    if (!Draggable || !gsap) { viewport.style.overflowX = 'auto'; return; }
    [drag] = Draggable.create(track, { type: 'x', bounds: viewport, inertia: true, edgeResistance: 0.85, allowContextMenu: true });
  };
  viewport.addEventListener('keydown', (e) => {
    if (!drag || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const min = Math.min(0, viewport.clientWidth - track.scrollWidth - 2 * parseFloat(getComputedStyle(viewport).paddingLeft));
    const x = Math.max(min, Math.min(0, gsap.getProperty(track, 'x') + (e.key === 'ArrowLeft' ? 420 : -420)));
    gsap.to(track, { x, duration: 0.7, ease: 'oriel', onComplete: () => drag.update() });
  });

  const intro = () => {
    if (!anim) return;
    gsap.fromTo(el.querySelector('.case__hero-img'), { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'oriel' });
    gsap.fromTo(el.querySelectorAll('.case__kicker, .case__title, .case__facts > div'), { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, ease: 'oriel', stagger: 0.06, delay: 0.45 });
    // A short sweep hints that the comparison is interactive
    const o = { v: 50 };
    gsap.timeline({ delay: 1.6 })
      .to(o, { v: 32, duration: 0.8, ease: 'power2.inOut', onUpdate: () => setPos(o.v) })
      .to(o, { v: 50, duration: 0.9, ease: 'power2.inOut', onUpdate: () => setPos(o.v) });
  };

  const rectClip = (r, radius = 24) => `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px round ${radius}px)`;
  const fullClip = 'inset(0px 0px 0px 0px round 0px)';

  function open(slug, fromEl = null) {
    const p = PROJECTS.find((x) => x.slug === slug);
    if (!p) return;
    fill(p);
    lastFocus = document.activeElement;
    el.hidden = false;
    scroller.scrollTop = 0;
    html.classList.add('case-open');
    ctx.lenis?.stop();
    history.replaceState(null, '', `#${slug}`);
    initGallery();
    if (anim) {
      const from = fromEl ? rectClip(fromEl.getBoundingClientRect()) : `inset(${window.innerHeight}px 0px 0px 0px round 0px)`;
      gsap.fromTo(el, { clipPath: from }, { clipPath: fullClip, duration: 1.1, ease: 'orielInOut', onComplete: () => gsap.set(el, { clipPath: 'none' }) });
      intro();
    }
    closeBtn.focus({ preventScroll: true });
  }

  function close() {
    if (el.hidden) return;
    const card = cards.find((c) => c.dataset.slug === active?.slug && !c.classList.contains('is-hidden'));
    const media = card?.querySelector('.wk-card__media');
    const r = media?.getBoundingClientRect();
    const onScreen = r && r.bottom > 0 && r.top < window.innerHeight;
    const done = () => {
      el.hidden = true;
      html.classList.remove('case-open');
      ctx.lenis?.start();
      drag?.kill();
      drag = null;
      if (gsap) gsap.set(el, { clearProps: 'clipPath' });
      (card?.querySelector('a') || lastFocus)?.focus({ preventScroll: true });
    };
    history.replaceState(null, '', location.pathname + location.search);
    if (!anim) return done();
    gsap.fromTo(el, { clipPath: fullClip }, {
      clipPath: onScreen ? rectClip(r) : `inset(0px 0px ${window.innerHeight}px 0px round 0px)`,
      duration: 0.9,
      ease: 'orielInOut',
      onComplete: done,
    });
  }

  function goNext(e) {
    e.preventDefault();
    const slug = nextLink.dataset.slug;
    const p = PROJECTS.find((x) => x.slug === slug);
    if (!p) return;
    history.replaceState(null, '', `#${slug}`);
    if (!anim) { fill(p); scroller.scrollTop = 0; initGallery(); closeBtn.focus(); return; }
    gsap.to(scroller, {
      autoAlpha: 0, y: -30, duration: 0.45, ease: 'power2.in',
      onComplete: () => {
        fill(p);
        scroller.scrollTop = 0;
        initGallery();
        gsap.fromTo(scroller, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'oriel' });
        intro();
        closeBtn.focus({ preventScroll: true });
      },
    });
  }

  cards.forEach((card) => {
    card.querySelector('.wk-card__link').addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      open(card.dataset.slug, card.querySelector('.wk-card__media'));
    });
  });
  closeBtn.addEventListener('click', close);
  nextLink.addEventListener('click', goNext);

  document.addEventListener('keydown', (e) => {
    if (el.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...el.querySelectorAll('button, a[href], input, [tabindex="0"]')].filter((n) => n.offsetParent !== null || n === closeBtn);
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  return { open, close };
}
