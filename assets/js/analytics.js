/* ZEBIKE growth instrumentation — privacy-friendly local event log, referral
   attribution and optional GA4 / Meta Pixel forwarding.

   This file is deliberately dependency-free. It can be loaded before the
   storefront scripts and safely records events even when no analytics vendor
   has been connected yet. No customer names, emails, phone numbers or addresses
   are ever sent to the local event log. */
(function () {
  'use strict';

  const EVENT_KEY = 'zebike_events_v1';
  const REF_KEY = 'zebike_ref_v1';
  const REF_TTL = 30 * 24 * 60 * 60 * 1000;
  const MAX_EVENTS = 250;
  const viewed = new Set();
  let pageViewTracked = false;

  const config = window.ZEBIKE_ANALYTICS_CONFIG || {};

  function safeParse(value, fallback) {
    try { return JSON.parse(value) || fallback; }
    catch (e) { return fallback; }
  }

  function readEvents() {
    const events = safeParse(localStorage.getItem(EVENT_KEY), []);
    return Array.isArray(events) ? events : [];
  }

  function writeEvents(events) {
    try { localStorage.setItem(EVENT_KEY, JSON.stringify(events.slice(-MAX_EVENTS))); }
    catch (e) { /* Storage may be unavailable in private mode. */ }
  }

  function cleanData(data) {
    const out = {};
    Object.keys(data || {}).forEach(function (key) {
      const value = data[key];
      if (value === undefined || value === null) return;
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') out[key] = value;
      else if (Array.isArray(value)) out[key] = value.slice(0, 30);
      else if (typeof value === 'object') {
        try { out[key] = JSON.parse(JSON.stringify(value)); }
        catch (e) { /* Ignore non-serialisable values. */ }
      }
    });
    return out;
  }

  function track(name, data) {
    if (!name) return null;
    const event = {
      event: String(name),
      ts: new Date().toISOString(),
      page: window.location.pathname + window.location.search + window.location.hash,
      ref: getRef() || '',
      data: cleanData(data)
    };
    const events = readEvents();
    events.push(event);
    writeEvents(events);

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(event);

    if (config.ga4Id && typeof window.gtag === 'function') {
      window.gtag('event', event.event, Object.assign({ page_path: event.page }, event.data));
    }
    if (config.metaPixelId && typeof window.fbq === 'function') {
      window.fbq('track', event.event, event.data);
    }
    window.dispatchEvent(new CustomEvent('zebike:analytics', { detail: event }));
    return event;
  }

  function getEvents() { return readEvents(); }

  function clearEvents() {
    try { localStorage.removeItem(EVENT_KEY); } catch (e) { /* no-op */ }
  }

  function validRef(code) {
    return /^[A-Za-z0-9_-]{2,32}$/.test(code || '');
  }

  function getRef() {
    const saved = safeParse(localStorage.getItem(REF_KEY), null);
    if (!saved || !validRef(saved.code)) return '';
    if (!saved.at || Date.now() - Number(saved.at) > REF_TTL) {
      try { localStorage.removeItem(REF_KEY); } catch (e) { /* no-op */ }
      return '';
    }
    return saved.code;
  }

  function setRef(code, landing) {
    if (!validRef(code)) return '';
    const clean = code.trim();
    try {
      localStorage.setItem(REF_KEY, JSON.stringify({
        code: clean,
        at: Date.now(),
        landing: landing || window.location.pathname
      }));
    } catch (e) { /* no-op */ }
    return clean;
  }

  function clearRef() {
    try { localStorage.removeItem(REF_KEY); } catch (e) { /* no-op */ }
  }

  function appendRefToUrl(rawUrl) {
    const ref = getRef();
    if (!ref || !rawUrl) return rawUrl;
    try {
      const url = new URL(rawUrl, window.location.href);
      if (url.origin !== window.location.origin) return rawUrl;
      if (url.searchParams.has('ref')) return rawUrl;
      url.searchParams.set('ref', ref);
      return url.pathname + url.search + url.hash;
    } catch (e) { return rawUrl; }
  }

  function appendRefToWhatsApp(anchor) {
    const ref = getRef();
    if (!ref) return;
    try {
      const url = new URL(anchor.href);
      const text = url.searchParams.get('text') || '';
      if (text.indexOf('Referral: ' + ref) === -1) {
        url.searchParams.set('text', text + (text ? '\n\n' : '') + 'Referral: ' + ref);
        anchor.href = url.toString();
      }
    } catch (e) { /* no-op */ }
  }

  function captureReferral() {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (!validRef(ref)) return;
    const previous = getRef();
    const saved = setRef(ref, window.location.pathname);
    if (saved && saved !== previous) {
      track('ref_visit', { ref: saved, landing: window.location.pathname });
    }
  }

  function trackPageView() {
    if (pageViewTracked) return;
    pageViewTracked = true;
    track('page_view', { title: document.title });
  }

  function viewItem(product, extra) {
    if (!product || !product.id || viewed.has(product.id)) return;
    viewed.add(product.id);
    track('view_item', Object.assign({
      item_id: product.id,
      item_name: product.name,
      price: product.priceUSD,
      currency: 'USD',
      item_category: product.categoryLabel || product.category || ''
    }, extra || {}));
  }

  function initLinkTracking() {
    document.addEventListener('click', function (event) {
      const anchor = event.target.closest ? event.target.closest('a[href]') : null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#') return;

      if (/^https?:\/\/(www\.)?wa\.me\//i.test(anchor.href)) {
        appendRefToWhatsApp(anchor);
        const card = anchor.closest('[data-product-id]');
        track('whatsapp_click', {
          product_id: card ? card.getAttribute('data-product-id') : '',
          label: (anchor.textContent || anchor.getAttribute('aria-label') || 'WhatsApp').trim().slice(0, 80)
        });
        return;
      }

      if (/^(mailto:|tel:)/i.test(href)) return;
      const next = appendRefToUrl(href);
      if (next !== href) anchor.setAttribute('href', next);
    }, true);
  }

  function init() {
    captureReferral();
    trackPageView();
    initLinkTracking();
  }

  window.ZEBIKE_ANALYTICS = {
    track: track,
    getEvents: getEvents,
    clearEvents: clearEvents,
    getRef: getRef,
    setRef: setRef,
    clearRef: clearRef,
    appendRefToUrl: appendRefToUrl,
    viewItem: viewItem,
    init: init
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
