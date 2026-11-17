/* FAQ accordion (jQuery): smooth height animation with a custom ease,
   rotating plus icon (CSS on aria-expanded), one panel open at a time.
   Answers are visible in the HTML — they only collapse once this runs. */

export function initAccordions() {
  const $ = window.jQuery;
  if (!$) return;
  if (!$.easing.orielOut) $.easing.orielOut = (p) => 1 - Math.pow(1 - p, 4);

  $('[data-accordion]').each(function () {
    const $acc = $(this);

    $acc.find('.faq__item').each(function () {
      const $item = $(this);
      const open = $item.is('[data-open]');
      $item.find('.faq__btn').attr('aria-expanded', String(open));
      if (!open) $item.find('.faq__a').hide();
    });

    $acc.on('click', '.faq__btn', function () {
      const $btn = $(this);
      const $panel = $btn.closest('.faq__item').find('.faq__a');
      const isOpen = $btn.attr('aria-expanded') === 'true';
      const refresh = () => window.ScrollTrigger && window.ScrollTrigger.refresh();

      $acc.find('.faq__btn[aria-expanded="true"]').not($btn).each(function () {
        $(this).attr('aria-expanded', 'false').closest('.faq__item').find('.faq__a').stop(true).slideUp(420, 'orielOut');
      });

      $btn.attr('aria-expanded', String(!isOpen));
      if (isOpen) $panel.stop(true).slideUp(420, 'orielOut', refresh);
      else $panel.stop(true).slideDown(560, 'orielOut', refresh);
    });
  });
}
