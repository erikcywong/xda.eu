/* ZEBIKE abandoned-checkout recall — local-only, non-intrusive recovery banner.
   Stores cart metadata only (never customer PII), expires after 7 days and is
   suppressed when the current basket is empty. */
(function () {
  'use strict';

  const KEY = 'zebike_checkout_recall_v1';
  const TTL = 7 * 24 * 60 * 60 * 1000;
  let banner = null;

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || null; }
    catch (e) { return null; }
  }

  function write(state) {
    try {
      if (state) localStorage.setItem(KEY, JSON.stringify(state));
      else localStorage.removeItem(KEY);
    } catch (e) { /* no-op */ }
  }

  function cartCount() {
    try {
      const cart = JSON.parse(localStorage.getItem('xdao_cart_v1')) || {};
      return Object.keys(cart).reduce(function (sum, key) {
        return sum + (parseInt(cart[key] && cart[key].qty, 10) || 0);
      }, 0);
    } catch (e) { return 0; }
  }

  function isCheckoutPage() {
    return /\/checkout\.html(?:[?#]|$)/.test(window.location.pathname);
  }

  function track(name, data) {
    if (window.ZEBIKE_ANALYTICS) window.ZEBIKE_ANALYTICS.track(name, data || {});
  }

  function markCheckoutStarted() {
    const count = cartCount();
    if (!count) return;
    const previous = read();
    write({
      status: 'started',
      startedAt: previous && previous.startedAt ? previous.startedAt : Date.now(),
      updatedAt: Date.now(),
      itemCount: count
    });
    track('checkout_started', { item_count: count });
  }

  function completeCheckout(reference) {
    write({
      status: 'completed',
      startedAt: Date.now(),
      updatedAt: Date.now(),
      itemCount: 0,
      reference: reference || ''
    });
    track('checkout_complete', { reference: reference || '' });
  }

  function markAbandoned() {
    if (!isCheckoutPage()) return;
    const state = read();
    if (!state || state.status !== 'started') return;
    state.status = 'abandoned';
    state.updatedAt = Date.now();
    state.itemCount = cartCount();
    write(state);
    track('checkout_abandoned', { item_count: state.itemCount });
  }

  function dismiss() {
    const state = read();
    if (state) {
      state.status = 'dismissed';
      state.updatedAt = Date.now();
      write(state);
    }
    if (banner) banner.remove();
    banner = null;
    track('recall_dismiss');
  }

  function recallMessage() {
    const ref = window.ZEBIKE_ANALYTICS ? window.ZEBIKE_ANALYTICS.getRef() : '';
    return 'Hi ZEBIKE, I left items in my ZEBIKE basket and would like to continue.' + (ref ? '\n\nReferral: ' + ref : '');
  }

  function recallUrl() {
    if (window.ZEBIKE_STOREFRONT && window.ZEBIKE_STOREFRONT.whatsappUrl) {
      return window.ZEBIKE_STOREFRONT.whatsappUrl(recallMessage());
    }
    return 'https://wa.me/447936423002?text=' + encodeURIComponent(recallMessage());
  }

  function showBanner() {
    if (banner || isCheckoutPage()) return;
    const state = read();
    if (!state || state.status !== 'abandoned') return;
    if (!state.updatedAt || Date.now() - Number(state.updatedAt) > TTL) { write(null); return; }
    if (!cartCount()) { write(null); return; }

    banner = document.createElement('aside');
    banner.className = 'recall-banner';
    banner.setAttribute('aria-label', 'Continue your ZEBIKE basket');
    banner.innerHTML =
      '<div class="recall-copy"><strong>Your ZEBIKE basket is still here.</strong>' +
      '<span>Pick up where you left off, or send us your setup on WhatsApp.</span></div>' +
      '<div class="recall-actions">' +
      '<a class="btn btn-primary btn-sm" data-recall-continue href="checkout.html">Continue checkout</a>' +
      '<a class="btn btn-sm" data-recall-whatsapp href="' + recallUrl() + '" target="_blank" rel="noopener">Continue on WhatsApp</a>' +
      '<button class="link-btn" type="button" data-recall-dismiss aria-label="Dismiss basket reminder">Dismiss</button>' +
      '</div>';
    document.body.appendChild(banner);

    banner.querySelector('[data-recall-dismiss]').addEventListener('click', dismiss);
    banner.querySelector('[data-recall-continue]').addEventListener('click', function () {
      track('recall_click', { channel: 'checkout' });
    });
    banner.querySelector('[data-recall-whatsapp]').addEventListener('click', function () {
      track('recall_click', { channel: 'whatsapp' });
    });
    track('recall_view', { item_count: state.itemCount || cartCount() });
  }

  function init() { showBanner(); }

  window.ZEBIKE_RECALL = {
    markCheckoutStarted: markCheckoutStarted,
    completeCheckout: completeCheckout,
    markAbandoned: markAbandoned,
    init: init
  };

  window.addEventListener('pagehide', markAbandoned);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
