/* ==========================================================================
   ORIEL — Contact page
   Interactive SVG map · jQuery live validation · animated success state
   ========================================================================== */

const BUDGETS = ['Under €250k', '€250k – €500k', '€500k – €1M', '€1M – €2.5M', '€2.5M – €5M', '€5M – €10M', '€10M+'];

export default function contact(ctx) {
  const api = {};
  initMap(ctx, api);
  initForm(ctx);
  initCards();
  return api;
}

/* ---- Map ----------------------------------------------------------------- */
function initMap(ctx, api) {
  const { gsap } = window;
  const map = document.querySelector('[data-map]');
  if (!map) return;
  const tip = map.querySelector('.ct-map__tip');
  const pins = [...map.querySelectorAll('.pin')];

  const show = (pin) => {
    const box = map.getBoundingClientRect();
    const r = pin.querySelector('.pin__dot').getBoundingClientRect();
    tip.querySelector('strong').textContent = pin.dataset.title;
    tip.querySelector('.ct-map__tip-kind').textContent = pin.dataset.kind;
    tip.querySelector('.ct-map__tip-text').textContent = pin.dataset.text;
    tip.style.left = `${r.left + r.width / 2 - box.left}px`;
    tip.style.top = `${r.top - box.top}px`;
    tip.classList.add('is-visible');
    pins.forEach((p) => p.classList.toggle('is-active', p === pin));
  };
  const hide = () => {
    tip.classList.remove('is-visible');
    pins.forEach((p) => p.classList.remove('is-active'));
  };
  pins.forEach((pin) => {
    pin.addEventListener('pointerenter', () => show(pin));
    pin.addEventListener('pointerleave', hide);
    pin.addEventListener('focus', () => show(pin));
    pin.addEventListener('blur', hide);
    pin.addEventListener('click', () => show(pin));
    pin.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(pin); }
      if (e.key === 'Escape') hide();
    });
  });

  if (!gsap || ctx.static) return;
  const dots = map.querySelector('.ct-map__dots');
  const arcs = map.querySelectorAll('.arc');
  const flow = map.querySelector('.ct-map__flow');
  gsap.set(dots, { clipPath: 'circle(0% at 11% 46%)' });
  gsap.set(arcs, { drawSVG: '0%' });
  gsap.set(flow, { autoAlpha: 0 });
  gsap.set(pins, { scale: 0, transformOrigin: '50% 50%' });

  api.intro = () => {
    gsap.timeline({ delay: 0.3 })
      .to(dots, { clipPath: 'circle(140% at 11% 46%)', duration: 2.2, ease: 'power2.inOut' })
      .to(pins, { scale: 1, duration: 0.8, ease: 'back.out(2.5)', stagger: 0.08 }, 0.6)
      .to(arcs, { drawSVG: '100%', duration: 1.6, ease: 'power2.inOut', stagger: 0.12 }, 0.9)
      .to(flow, { autoAlpha: 1, duration: 0.8 }, 2.4);
  };
}

/* ---- Form ---------------------------------------------------------------- */
function initForm(ctx) {
  const $ = window.jQuery;
  const { gsap } = window;
  const form = document.querySelector('[data-form]');
  if (!form || !$) return;
  const $form = $(form);
  const success = document.querySelector('[data-success]');
  const status = form.querySelector('[data-form-status]');
  const submit = form.querySelector('.form__submit');

  /* Budget slider */
  const range = form.querySelector('#f-budget');
  const out = form.querySelector('#f-budget-out');
  const syncRange = () => {
    const v = parseInt(range.value, 10);
    const label = BUDGETS[v];
    out.textContent = label;
    range.setAttribute('aria-valuetext', label.replace('–', 'to'));
    range.style.setProperty('--p', `${(v / (BUDGETS.length - 1)) * 100}%`);
  };
  $(range).on('input change', syncRange);
  syncRange();

  /* Preselect the service from ?service= (links on the Services page) */
  const service = new URLSearchParams(location.search).get('service');
  const select = form.querySelector('#f-service');
  if (service && select.querySelector(`option[value="${CSS.escape(service)}"]`)) select.value = service;

  /* Character counter */
  const msg = form.querySelector('#f-message');
  const counter = form.querySelector('[data-count-for="f-message"]');
  const syncCount = () => {
    const n = msg.value.trim().length;
    counter.textContent = n >= 20 ? `${n} characters` : `${n} / 20`;
    counter.classList.toggle('is-ok', n >= 20);
  };
  $(msg).on('input', syncCount);

  /* Rules — friendly, specific messages */
  const rules = {
    name: (v) => (!v ? 'Could you tell us your name?' : v.length < 2 ? 'That looks a little short — a first name is fine.' : ''),
    email: (v) => (!v ? 'We’ll need an email address to reply to.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? 'That email doesn’t look quite right — a typo, perhaps?' : ''),
    phone: (v) => (v && !/^[+()\d\s.-]{7,20}$/.test(v) ? 'Digits, spaces and a leading + only, please.' : ''),
    location: () => '',
    service: (v) => (!v ? 'Pick the closest match — “Not sure yet” is fine too.' : ''),
    message: (v) => (!v ? 'A sentence or two about the site helps us prepare.' : v.length < 20 ? `Just ${20 - v.length} more characters — what would you like to build?` : ''),
    consent: (v, el) => (!el.checked ? 'We need your OK to store these details so we can reply.' : ''),
  };

  const validate = (el, show = true) => {
    const rule = rules[el.name];
    if (!rule) return true;
    const value = el.type === 'checkbox' ? el.checked : String(el.value || '').trim();
    const error = rule(value, el);
    const $wrap = $(el).closest('.field, .consent');
    const $msg = $wrap.find('.field__msg');
    if (show) {
      $wrap.toggleClass('is-invalid', !!error);
      $wrap.toggleClass('is-valid', !error && el.type !== 'checkbox' && !!value);
      $msg.text(error);
      el.setAttribute('aria-invalid', error ? 'true' : 'false');
    }
    return !error;
  };

  const fields = form.querySelectorAll('input[name]:not([type="range"]):not([type="radio"]), select, textarea');
  $(fields)
    .on('blur', function () { this.dataset.touched = '1'; validate(this); })
    .on('input change', function () {
      $(this).closest('.field').toggleClass('is-filled', !!this.value);
      if (this.dataset.touched || this.type === 'checkbox') validate(this);
    });

  const endpoint = form.dataset.endpoint;
  const send = async () => {
    if (!endpoint) return new Promise((r) => setTimeout(r, 1600)); // demo mode
    const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  };

  $form.on('submit', async (e) => {
    e.preventDefault();
    let firstInvalid = null;
    fields.forEach((el) => {
      el.dataset.touched = '1';
      if (!validate(el) && !firstInvalid) firstInvalid = el;
    });
    if (firstInvalid) {
      const n = form.querySelectorAll('.is-invalid').length;
      status.textContent = `Almost there — ${n} ${n === 1 ? 'field needs' : 'fields need'} a quick look.`;
      firstInvalid.focus();
      form.classList.remove('is-shake');
      void form.offsetWidth;
      form.classList.add('is-shake');
      return;
    }

    submit.classList.add('is-loading');
    submit.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your enquiry…';
    try {
      await send();
    } catch (err) {
      submit.classList.remove('is-loading');
      submit.removeAttribute('aria-busy');
      status.textContent = 'Something went wrong sending that. Please try again, or email hello@oriel.studio.';
      return;
    }
    submit.classList.remove('is-loading');
    submit.removeAttribute('aria-busy');

    success.querySelector('[data-success-name]').textContent = form.querySelector('#f-name').value.trim().split(' ')[0];
    success.querySelector('[data-success-email]').textContent = form.querySelector('#f-email').value.trim();
    const reveal = () => {
      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      if (gsap && !ctx.static) {
        const tl = gsap.timeline();
        tl.from(success.querySelector('circle'), { drawSVG: '0%', duration: 0.9, ease: 'power2.inOut' })
          .from(success.querySelector('path'), { drawSVG: '0%', duration: 0.6, ease: 'power3.out' }, '-=0.2')
          .from(success.querySelectorAll('h3, p, button'), { y: 24, autoAlpha: 0, duration: 0.9, ease: 'oriel', stagger: 0.08 }, '-=0.4');
      }
      window.ScrollTrigger?.refresh();
    };
    if (gsap && !ctx.static) gsap.to(form, { autoAlpha: 0, y: -20, duration: 0.45, ease: 'power2.in', onComplete: () => { gsap.set(form, { clearProps: 'all' }); reveal(); } });
    else reveal();
  });

  $(success).on('click', '[data-reset]', () => {
    form.reset();
    $(form).find('.field, .consent').removeClass('is-invalid is-valid is-filled');
    $(form).find('.field__msg').text('');
    fields.forEach((el) => { delete el.dataset.touched; el.removeAttribute('aria-invalid'); });
    syncRange();
    syncCount();
    status.textContent = 'Fields marked * are required.';
    success.hidden = true;
    form.hidden = false;
    form.querySelector('#f-name').focus();
    window.ScrollTrigger?.refresh();
  });
}

/* ---- Cards: copy email, live studio hours ------------------------------- */
function initCards() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.querySelector('.roll > span');
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.classList.add('is-copied');
        label.textContent = 'Copied ✓';
        label.dataset.text = 'Copied ✓';
      } catch (err) {
        label.textContent = btn.dataset.copy;
      }
      setTimeout(() => {
        btn.classList.remove('is-copied');
        label.textContent = 'Copy address';
        label.dataset.text = 'Copy address';
      }, 2200);
    });
  });

  const rows = document.querySelectorAll('[data-hours] li');
  if (!rows.length) return;
  const update = () => {
    rows.forEach((li) => {
      const tz = li.dataset.tz;
      const now = new Date();
      const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
        .formatToParts(now).map((p) => [p.type, p.value]));
      const h = parseInt(parts.hour, 10) % 24 + parseInt(parts.minute, 10) / 60;
      const weekday = !['Sat', 'Sun'].includes(parts.weekday);
      const open = weekday && h >= parseFloat(li.dataset.open) && h < parseFloat(li.dataset.close);
      li.querySelector('.hours__time').textContent = `${parts.hour}:${parts.minute}`;
      li.querySelector('.hours__state').textContent = open ? 'Open now' : 'Closed';
      li.classList.toggle('is-open', open);
    });
  };
  update();
  setInterval(update, 30000);
}
