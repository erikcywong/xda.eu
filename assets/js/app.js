/* ZEBIKE storefront — shared chrome, catalogue rendering, cart and demo checkout */
(function () {
  'use strict';

  /* Bikes and rider accessories share one product pool so cart, currency
     conversion and productById work identically for both. */
  const PRODUCTS = (window.ZEBIKE_PRODUCTS || []).concat(window.ZEBIKE_ACCESSORIES || []);
  const IS_ACCESSORY = (p) => !!p && p.type === 'accessory';
  const CART_KEY = 'xdao_cart_v1';
  const CURRENCY_KEY = 'zebike_currency_v1';
  const CURRENCIES = {
    USD: { symbol: '$', locale: 'en-US', rate: 1 },
    EUR: { symbol: '€', locale: 'de-DE', rate: 0.93 },
    GBP: { symbol: '£', locale: 'en-GB', rate: 0.79 },
    AUD: { symbol: 'A$', locale: 'en-AU', rate: 1.52 },
    AED: { symbol: 'AED ', locale: 'en-US', rate: 3.67 }
  };
  let currency = localStorage.getItem(CURRENCY_KEY) || 'USD';
  if (!CURRENCIES[currency]) currency = 'USD';

  const WHATSAPP_NUMBER = '447936423002';
  const WHATSAPP_DISPLAY = '+44 7936 423002';

  function referralCode() {
    return window.ZEBIKE_ANALYTICS ? window.ZEBIKE_ANALYTICS.getRef() : '';
  }

  function whatsappUrl(message) {
    let text = message || ('Hi ZEBIKE, I am enquiring via ' + location.hostname + '.');
    const ref = referralCode();
    if (ref && text.indexOf('Referral: ' + ref) === -1) text += '\n\nReferral: ' + ref;
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
  }

  function whatsappMessage() {
    const h1 = document.querySelector('h1');
    const topic = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : document.title.split('|')[0].trim();
    return 'Hi ZEBIKE, I am visiting ' + location.hostname + ' and would like to know more about: ' + topic + '.';
  }

  const RIDERBANK_APPLY = 'https://www.riderbank.space/apply.html';
  function riderbankUrl(model) {
    const ref = referralCode();
    return RIDERBANK_APPLY + '?ref=zebike' + (model ? '&model=' + encodeURIComponent(model) : '') + (ref ? '&zebike_ref=' + encodeURIComponent(ref) : '');
  }

  const getBase = () => (window.location.pathname.indexOf('/products/') > -1 ? '../' : '');
  const tr = (s) => (window.ZEBIKE_I18N ? window.ZEBIKE_I18N.t(s) : s);

  function convert(usd) {
    const c = CURRENCIES[currency] || CURRENCIES.USD;
    return Number(usd) * c.rate;
  }

  function money(usd) {
    const c = CURRENCIES[currency] || CURRENCIES.USD;
    return c.symbol + Math.round(Number(usd)).toLocaleString(c.locale);
  }

  function priceOf(product) {
    return Math.round(convert(product.priceUSD));
  }

  function oldPriceOf(product) {
    return Math.round(convert(product.oldPriceUSD));
  }

  function productById(id) {
    return PRODUCTS.find(function (p) { return p.id === id; });
  }

  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; }
    catch (e) { return {}; }
  }

  function saveCart(cart) { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

  function cartLines() {
    const cart = getCart();
    return Object.keys(cart).map(function (key) {
      const item = cart[key];
      const product = productById(item.id);
      if (!product) return null;
      return Object.assign({}, item, { product: product, key: key });
    }).filter(Boolean);
  }

  function cartCount() {
    return cartLines().reduce(function (sum, line) { return sum + line.qty; }, 0);
  }

  function cartSubtotal() {
    return cartLines().reduce(function (sum, line) { return sum + priceOf(line.product) * line.qty; }, 0);
  }

  function findSelected(selector) {
    const el = document.querySelector(selector);
    return el ? el.textContent.trim() : '';
  }

  function addToCart(id, qty, size, colour) {
    const product = productById(id);
    if (!product) return;
    const amount = Math.max(1, parseInt(qty, 10) || 1);
    const cart = getCart();
    const key = [id, size || 'standard', colour || 'graphite'].join('|');
    if (cart[key]) cart[key].qty += amount;
    else cart[key] = { id: id, qty: amount, size: size || 'Standard', colour: colour || 'Graphite' };
    saveCart(cart);
    if (window.ZEBIKE_ANALYTICS) {
      window.ZEBIKE_ANALYTICS.track('add_to_cart', {
        item_id: product.id,
        item_name: product.name,
        price: product.priceUSD,
        currency: 'USD',
        quantity: amount,
        value: Math.round(convert(product.priceUSD) * amount),
        cart_currency: currency
      });
    }
    refresh();
    toast(product.short + ' added to your basket');
  }

  function toast(message) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove('show'); }, 2800);
  }
  if (window.ZEBIKE_I18N) window.ZEBIKE_I18N.toast = toast;

  /* ---------- shared chrome ---------- */
  function markActiveNav() {
    const path = window.location.pathname;
    let file = path.split('/').pop() || 'index.html';
    const hash = window.location.hash;
    if (path.indexOf('/products/') > -1) {
      const detailProduct = productById(file.replace(/\.html$/, ''));
      file = detailProduct && IS_ACCESSORY(detailProduct) ? 'accessories.html' : 'bikes.html';
    }
    if (file === 'cart.html' || file === 'checkout.html') file = 'bikes.html';
    if (file === 'catalog-model.html') file = 'catalog.html';
    document.querySelectorAll('.main-nav .nav-link').forEach(function (link) {
      const href = link.getAttribute('href') || '';
      const clean = href.replace(/^\.\//, '');
      const target = clean.split('#')[0].split('?')[0].split('/').pop() || 'index.html';
      const targetHash = clean.indexOf('#') > -1 ? clean.slice(clean.indexOf('#')) : '';
      const match = target === file && (hash ? targetHash === hash : !targetHash);
      link.classList.toggle('on', match);
    });
  }

  function renderChrome() {
    const base = getBase();
    const chrome = window.ZEBIKE_CHROME;
    const langs = window.ZEBIKE_I18N ? window.ZEBIKE_I18N.languages : [];
    const waHref = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(whatsappMessage());
    const ctx = { riderbankUrl: riderbankUrl, whatsappHref: waHref, whatsappDisplay: 'WhatsApp · ' + WHATSAPP_DISPLAY };

    const mount = document.getElementById('siteHeaderMount');
    if (mount && chrome) {
      mount.innerHTML = chrome.headerHTML(base);
      markActiveNav();
    }

    const foot = document.getElementById('siteFooterMount');
    if (foot && chrome) {
      foot.innerHTML = chrome.footerHTML(base, ctx);
      const year = document.getElementById('footerYear');
      if (year) year.textContent = new Date().getFullYear();
    }

    let panel = document.getElementById('mobilePanel');
    if (!panel && chrome) {
      panel = document.createElement('div');
      panel.className = 'mobile-panel';
      panel.id = 'mobilePanel';
      panel.innerHTML = chrome.mobileHTML(base, langs);
      document.body.appendChild(panel);
    }

    if (!document.getElementById('waFloat')) {
      const wa = document.createElement('a');
      wa.id = 'waFloat';
      wa.className = 'wa-float';
      wa.href = whatsappUrl(whatsappMessage());
      wa.target = '_blank';
      wa.rel = 'noopener noreferrer';
      wa.setAttribute('aria-label', 'Chat with ZEBIKE on WhatsApp · ' + WHATSAPP_DISPLAY);
      wa.setAttribute('data-label', 'Chat · ' + WHATSAPP_DISPLAY);
      wa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.5 2 2.05 6.45 2.05 11.99c0 1.97.49 3.83 1.35 5.47L2 22l4.7-1.23a10.1 10.1 0 0 0 5.34 1.53h.01c5.54 0 10.05-4.5 10.05-10.04C22.1 6.45 17.59 2 12.04 2Zm0 18.36c-1.59 0-3.15-.43-4.51-1.24l-.32-.19-3.54.93.95-3.44-.21-.35a8.45 8.45 0 0 1-1.3-4.5c0-4.67 3.8-8.47 8.47-8.47 2.26 0 4.39.88 5.99 2.48a8.4 8.4 0 0 1 2.48 5.99c0 4.67-3.8 8.47-8.48 8.47Zm4.65-6.33c-.25-.13-1.5-.74-1.73-.82-.23-.09-.4-.13-.57.13-.17.25-.66.82-.8.99-.14.17-.29.19-.55.06-.25-.13-1.07-.39-2.04-1.26-.75-.67-1.26-1.49-1.41-1.74-.15-.25-.02-.39.11-.52.11-.11.25-.29.38-.44.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.57-1.37-.78-1.87-.2-.49-.41-.42-.57-.43h-.49c-.17 0-.44.06-.67.31-.23.25-.89.86-.89 2.1s.91 2.44 1.04 2.61c.13.17 1.78 2.71 4.31 3.8.6.26 1.07.41 1.44.53.6.19 1.16.16 1.59.1.49-.08 1.5-.61 1.71-1.2.21-.59.21-1.09.15-1.2-.06-.11-.23-.17-.49-.3Z"/></svg>';
      document.body.appendChild(wa);
    }

    const toggle = document.getElementById('menuToggle');
    const close = document.getElementById('menuClose');
    if (toggle) toggle.addEventListener('click', function () { panel.classList.add('open'); document.body.classList.add('menu-open'); });
    if (close) close.addEventListener('click', function () { panel.classList.remove('open'); document.body.classList.remove('menu-open'); });
    panel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { panel.classList.remove('open'); document.body.classList.remove('menu-open'); });
    });
  }

  /* ---------- product rendering ---------- */
  function productCard(product) {
    const price = priceOf(product);
    const old = oldPriceOf(product);
    const acc = IS_ACCESSORY(product);
    // Bikes expose Motor / Battery / Range; accessories expose Load / Mount / Weight.
    const mini = acc
      ? '<div class="spec-mini"><div><span>Load</span><strong>' + product.specs[1][1].replace('Rated to ', '') + '</strong></div>' +
        '<div><span>Mount</span><strong>' + product.specs[3][1].split('·')[0].trim() + '</strong></div>' +
        '<div><span>Weight</span><strong>' + product.specs[5][1] + '</strong></div></div>'
      : '<div class="spec-mini"><div><span>Motor</span><strong>' + product.specs[0][1].split('·')[0].trim() + '</strong></div>' +
        '<div><span>Battery</span><strong>' + product.specs[1][1].split('·')[1].trim() + '</strong></div>' +
        '<div><span>Range</span><strong>' + product.specs[2][1].replace('Up to ', '') + '</strong></div></div>';
    return '<article class="product-card" data-product-id="' + product.id + '">' +
      '<div class="product-media"><img src="' + getBase() + (product.photo || product.image) + '" alt="' + product.name + '" loading="lazy"><span class="badge">' + product.badge + '</span></div>' +
      '<div class="product-body"><span class="product-kicker">' + product.series + ' · ' + product.categoryLabel + '</span>' +
      '<h3>' + product.name + '</h3><p>' + product.tagline + '</p>' + mini +
      '<div class="product-foot"><div><span class="price" data-price-id="' + product.id + '">' + money(price) + '</span>' +
      '<span class="price-old" data-oldprice-id="' + product.id + '">' + money(old) + '</span><span class="price-note">Indicative retail price</span></div>' +
      '<div class="flex gap-8"><a class="btn btn-sm" href="' + getBase() + 'products/' + product.id + '.html">View</a>' +
      '<button class="btn btn-primary btn-sm" data-add-to-cart data-product-id="' + product.id + '" data-qty="1">Add</button></div></div></div></article>';
  }

  function renderStaticGrids() {
    document.querySelectorAll('[data-product-grid]:not([data-filterable])').forEach(function (grid) {
      const limit = parseInt(grid.getAttribute('data-limit'), 10) || PRODUCTS.length;
      const category = grid.getAttribute('data-category');
      let list = PRODUCTS.slice();
      if (category && category !== 'all') list = list.filter(function (p) { return p.category === category; });
      const visible = list.slice(0, limit);
      grid.innerHTML = visible.map(productCard).join('');
      const impression = visible.map(function (p) { return p.id; }).join(',');
      if (window.ZEBIKE_ANALYTICS && visible.length && grid.__lastImpression !== impression) {
        grid.__lastImpression = impression;
        window.ZEBIKE_ANALYTICS.track('view_item_list', { item_ids: impression });
      }
    });
  }

  function initFilters() {
    const grid = document.querySelector('[data-product-grid][data-filterable]');
    if (!grid) return;
    const search = document.getElementById('productSearch');
    const sort = document.getElementById('productSort');
    const buttons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
    // Accessory grids only show accessories; bike grids only show bikes.
    const scope = grid.getAttribute('data-scope'); // 'accessory' | 'bike' | unset=all
    const pool = scope === 'accessory' ? PRODUCTS.filter(IS_ACCESSORY)
      : scope === 'bike' ? PRODUCTS.filter(function (p) { return !IS_ACCESSORY(p); })
      : PRODUCTS;
    const emptyMsg = scope === 'accessory' ? 'No accessories found' : 'No bikes found';
    let active = 'all';

    const params = new URLSearchParams(window.location.search);
    const initial = params.get('category');
    if (initial) active = initial;

    function render() {
      const term = (search && search.value || '').toLowerCase().trim();
      let list = pool.filter(function (p) {
        const categoryMatch = active === 'all' || p.category === active;
        const text = (p.name + ' ' + p.tagline + ' ' + p.categoryLabel + ' ' + p.highlights.join(' ')).toLowerCase();
        return categoryMatch && (!term || text.indexOf(term) > -1);
      });
      if (sort && sort.value === 'low') list.sort(function (a, b) { return priceOf(a) - priceOf(b); });
      if (sort && sort.value === 'high') list.sort(function (a, b) { return priceOf(b) - priceOf(a); });
      if (sort && sort.value === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name); });
      grid.innerHTML = list.length ? list.map(productCard).join('') :
        '<div class="empty-state" style="grid-column:1/-1"><h3>' + emptyMsg + '</h3><p>Try another category or search term.</p></div>';
      buttons.forEach(function (btn) { btn.classList.toggle('active', btn.getAttribute('data-category') === active); });
      const impression = list.map(function (p) { return p.id; }).join(',');
      if (window.ZEBIKE_ANALYTICS && list.length && grid.__lastImpression !== active + ':' + impression) {
        grid.__lastImpression = active + ':' + impression;
        window.ZEBIKE_ANALYTICS.track('view_item_list', { item_ids: impression, filter: active });
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () { active = btn.getAttribute('data-category'); render(); });
    });
    if (search) search.addEventListener('input', render);
    if (sort) sort.addEventListener('change', render);
    render();
  }

  function renderDetail() {
    const root = document.getElementById('productDetailRoot');
    if (!root) return;
    const product = productById(root.getAttribute('data-product-id'));
    if (!product) { root.innerHTML = '<div class="empty-state">Product not found.</div>'; return; }
    const acc = IS_ACCESSORY(product);

    const specs = product.specs.map(function (row) { return '<tr><th>' + row[0] + '</th><td>' + row[1] + '</td></tr>'; }).join('');
    const highlights = product.highlights.map(function (h) { return '<li>' + h + '</li>'; }).join('');
    const featureHtml = highlights.replace(/<li>/g, '<div class="feature-item"><span class="feature-icon">✓</span><div><strong>').replace(/<\/li>/g, '</strong></div></div>');

    // Accessories have no frame size / finish / financing — just quantity.
    const options = acc
      ? '<div class="option-group" data-product-id="' + product.id + '"><span>Quantity</span><div class="qty-row"><div class="qty-control">' +
        '<button type="button" data-qty-change="-1">−</button><input data-qty value="1" min="1" max="20"><button type="button" data-qty-change="1">+</button></div>' +
        '<span class="muted" style="font-size:12px">Ships worldwide via regional partners</span></div></div>'
      : '<div class="option-group" data-product-id="' + product.id + '"><span>Frame size</span><div class="option-row">' +
        '<button class="option-chip active" data-option="size">S</button><button class="option-chip" data-option="size">M</button><button class="option-chip" data-option="size">L</button></div></div>' +
        '<div class="option-group" data-product-id="' + product.id + '"><span>Finish</span><div class="option-row">' +
        '<button class="option-chip active" data-option="colour">Graphite</button><button class="option-chip" data-option="colour">Emerald</button><button class="option-chip" data-option="colour">Silver</button></div></div>' +
        '<div class="option-group" data-product-id="' + product.id + '"><span>Quantity</span><div class="qty-row"><div class="qty-control">' +
        '<button type="button" data-qty-change="-1">−</button><input data-qty value="1" min="1" max="20"><button type="button" data-qty-change="1">+</button></div>' +
        '<span class="muted" style="font-size:12px">Global delivery via regional partners</span></div></div>';

    const actions = acc
      ? '<div class="detail-actions"><button class="btn btn-primary btn-lg" data-add-to-cart data-product-id="' + product.id + '">' + tr('Add to basket · ') + money(priceOf(product)) + '</button>' +
        '<a class="btn btn-lg" href="' + getBase() + 'accessories.html">All accessories</a>' +
        '<a class="btn btn-lg" href="' + whatsappUrl('Hi ZEBIKE, I have a question about the ' + product.name + '.') + '" target="_blank" rel="noopener">Ask a question</a></div>' +
        '<div class="notice" style="margin-top:14px"><strong>Fit check?</strong> Message us on WhatsApp with your bike model and we will confirm compatibility before you order.</div>'
      : '<div class="detail-actions"><button class="btn btn-primary btn-lg" data-add-to-cart data-product-id="' + product.id + '">' + tr('Add to basket · ') + money(priceOf(product)) + '</button>' +
        '<a class="btn btn-lg" href="' + riderbankUrl(product.id) + '" target="_blank" rel="noopener">Apply loan as a rider</a>' +
        '<a class="btn btn-lg" href="' + getBase() + 'trade.html">Fleet pricing</a></div>' +
        '<div class="notice" style="margin-top:14px"><strong>Delivery rider?</strong> Finance this bike through RiderBank — rent-to-own for riders on local food-delivery platforms. Apply in 2 minutes; no UK credit history required.</div>';

    const assurance = acc
      ? '<div class="detail-assurance"><div><strong>1-year warranty</strong>Manufacturing defects</div><div><strong>30-day returns</strong>Unused, original packaging</div><div><strong>Universal fit</strong>Fit check via WhatsApp</div><div><strong>Fast shipping</strong>From regional warehouses</div></div>'
      : '<div class="detail-assurance"><div><strong>2-year warranty</strong>Frame, motor, battery & controller</div><div><strong>30-day returns</strong>Unused, original packaging</div><div><strong>Compliance-ready</strong>Configured for your market</div><div><strong>Assembly guide</strong>85% assembled on arrival</div></div>';

    const crumbCat = acc ? 'accessories.html">Accessories' : 'bikes.html">Bikes';
    const specHeading = acc ? 'Made to carry. Built to last.' : 'Built to the spec. No shortcuts.';
    const specNote = acc
      ? 'Designed for ' + product.bestFor.toLowerCase() + '. All figures are indicative launch specifications.'
      : 'Best for ' + product.bestFor.toLowerCase() + '. All figures taken from the ZEBIKE global specification sheet.';
    const whyHeading = acc ? 'Practical by design.' : 'China-manufactured. Globally calibrated.';
    const whyLead = acc
      ? 'Rider accessories are engineered around real carrying needs — quick-fit mounts, weather-proof materials and universal compatibility across the ZEBIKE range.'
      : 'Non-folding architectures, IP67 harnesses and region-specific charging come standard across the range.';
    const statA = acc ? '<div class="mini-stat"><strong>25 kg</strong><span>Max carry load</span></div>' : '<div class="mini-stat"><strong>0%</strong><span>Anti-dumping code 8100</span></div>';
    const statB = acc ? '<div class="mini-stat"><strong>IP</strong><span>All-weather ready</span></div>' : '<div class="mini-stat"><strong>IP67</strong><span>Waterproof harness</span></div>';

    root.innerHTML =
      '<div class="breadcrumb"><a href="' + getBase() + 'index.html">Home</a><span>/</span><a href="' + getBase() + crumbCat + '</a><span>/</span><span>' + product.short + '</span></div>' +
      '<div class="product-detail"><div><div class="detail-media"><img id="detailMainImage" src="' + getBase() + (product.photo || product.image) + '" alt="' + product.name + '"></div>' +
      '<div class="detail-thumbs"><button class="active" type="button" data-gallery-src="' + getBase() + (product.photo || product.image) + '">01 / ' + (acc ? 'Technical drawing' : 'Original photo') + '</button>' +
      '<button type="button" data-scroll-to="specSection">02 / Specifications</button></div></div>' +
      '<div class="detail-info"><span class="eyebrow">' + product.series + '</span><h1>' + product.name + '</h1><p class="lead">' + product.description + '</p>' +
      '<div class="detail-price"><span class="price" data-price-id="' + product.id + '">' + money(priceOf(product)) + '</span><span class="price-old" data-oldprice-id="' + product.id + '">' + money(oldPriceOf(product)) + '</span><span class="badge">' + product.stock + '</span></div>' +
      options + actions + assurance +
      '</div></div>' +
      '<div class="section" id="specSection"><div class="grid grid-2"><div><span class="eyebrow">Technical specification</span><h2 style="margin-top:14px">' + specHeading + '</h2><p style="margin-top:12px">' + specNote + '</p></div>' +
      '<div class="form-card"><table class="spec-table">' + specs + '</table></div></div></div>' +
      '<div class="section section-alt" id="techSection"><div class="split"><div><span class="eyebrow">Why ZEBIKE</span><h2 style="margin-top:14px">' + whyHeading + '</h2><p class="lead" style="margin-top:14px">' + whyLead + '</p><div class="feature-list">' + featureHtml + '</div></div>' +
      '<div class="visual-panel"><img src="' + getBase() + product.image + '" alt="' + product.name + ' technical view"><div class="visual-panel-grid">' + statA + statB + '</div></div></div></div>';
    if (window.ZEBIKE_ANALYTICS) window.ZEBIKE_ANALYTICS.viewItem(product, { product_type: acc ? 'accessory' : 'bike' });
  }

  /* ---------- cart, checkout ---------- */

  /* Payment boundary. Swap this object for a real provider (e.g. Stripe
     Checkout) at go-live: implement createOrder() to return a promise
     resolving { reference, status }. The rest of checkout is provider-agnostic. */
  const paymentProvider = {
    mode: 'demo',
    createOrder: function (payload) {
      return Promise.resolve({
        reference: 'ZEBIKE-ORD-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
        status: 'demo',
        payload: payload
      });
    }
  };
  window.ZEBIKE_PAYMENT = paymentProvider;

  function validateForm(form) {
    let ok = true;
    const fields = form.querySelectorAll('[required]');
    fields.forEach(function (field) {
      let invalid = !field.value || !field.value.trim();
      if (!invalid && field.type === 'email') {
        invalid = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
      }
      field.setAttribute('aria-invalid', invalid ? 'true' : 'false');
      let err = field.parentElement.querySelector('.field-error');
      if (invalid) {
        ok = false;
        if (!err) {
          err = document.createElement('span');
          err.className = 'field-error';
          field.parentElement.appendChild(err);
        }
        err.textContent = field.type === 'email' && field.value.trim() ? 'Enter a valid email address' : 'This field is required';
      } else if (err) {
        err.remove();
      }
    });
    return ok;
  }

  function renderCartPage() {
    const root = document.getElementById('cartRoot');
    if (!root) return;
    const lines = cartLines();
    if (!lines.length) {
      root.innerHTML = '<div class="empty-state"><h3>Your basket is empty</h3><p>Explore the four-model ZEBIKE global lineup and add your first bike.</p><a class="btn btn-primary" style="margin-top:20px" href="' + getBase() + 'bikes.html">Shop e-bikes</a></div>';
      return;
    }
    const items = lines.map(function (line) {
      return '<div class="cart-item"><img src="' + getBase() + line.product.image + '" alt="' + line.product.name + '"><div><h3>' + line.product.name + '</h3><p>' + line.size + ' · ' + line.colour + ' · ' + line.product.stock + '</p><button class="link-btn" data-remove-cart="' + line.key + '">Remove</button></div>' +
        '<div class="cart-item-actions"><div class="qty-control"><button type="button" data-cart-qty="' + line.key + '" data-delta="-1">−</button><input value="' + line.qty + '" readonly><button type="button" data-cart-qty="' + line.key + '" data-delta="1">+</button></div><strong class="accent">' + money(priceOf(line.product) * line.qty) + '</strong></div></div>';
    }).join('');

    root.innerHTML = '<div class="cart-layout"><div><div class="section-head"><div><span class="eyebrow">Your selection</span><h2 style="margin-top:12px">Basket</h2></div><span class="pill">' + cartCount() + ' item(s)</span></div><div class="cart-list">' + items + '</div><p class="form-note">Prices are indicative retail placeholders. Final order confirmation and payment are not enabled in this concept.</p></div>' +
      '<aside class="summary-card"><h3>Order summary</h3><div class="summary-row"><span>Subtotal</span><strong>' + money(cartSubtotal()) + '</strong></div><div class="summary-row"><span>UK mainland delivery</span><strong>Free</strong></div><div class="summary-row"><span>Assembly</span><strong>85% pre-assembled</strong></div><div class="summary-total"><span>Total</span><strong>' + money(cartSubtotal()) + '</strong></div><a class="btn btn-primary btn-block btn-lg" href="' + getBase() + 'checkout.html">Continue to checkout</a><a class="btn btn-ghost btn-block" href="' + getBase() + 'bikes.html">Continue shopping</a></aside></div>';
  }

  function renderCheckoutSummary() {
    const root = document.getElementById('checkoutSummary');
    if (!root) return;
    const lines = cartLines();
    if (!lines.length) {
      root.innerHTML = '<aside class="summary-card"><h3>Order summary</h3><p>Your basket is empty.</p><a class="btn btn-primary btn-block" href="' + getBase() + 'bikes.html">Shop bikes</a></aside>';
      return;
    }
    const rows = lines.map(function (line) {
      return '<div class="summary-row"><span>' + line.product.short + ' × ' + line.qty + '</span><strong>' + money(priceOf(line.product) * line.qty) + '</strong></div>';
    }).join('');
    root.innerHTML = '<aside class="summary-card"><h3>Order summary</h3>' + rows + '<div class="summary-row"><span>Delivery</span><strong>Free</strong></div><div class="summary-total"><span>Total</span><strong>' + money(cartSubtotal()) + '</strong></div><p class="form-note">Demo checkout only. No payment will be taken.</p></aside>';
  }

  function initCheckout() {
    const form = document.getElementById('checkoutForm');
    if (!form) return;
    if (cartCount()) {
      if (window.ZEBIKE_ANALYTICS) {
        window.ZEBIKE_ANALYTICS.track('begin_checkout', {
          item_count: cartCount(),
          value: cartSubtotal(),
          currency: currency
        });
      }
      if (window.ZEBIKE_RECALL) window.ZEBIKE_RECALL.markCheckoutStarted();
    }
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!cartCount()) { toast('Your basket is empty'); return; }
      if (!validateForm(form)) { toast('Please check the highlighted fields'); return; }
      const payload = {
        lines: cartLines().map(function (line) {
          return { id: line.product.id, qty: line.qty, unit: priceOf(line.product) };
        }),
        total: cartSubtotal(),
        currency: currency,
        customer: {
          firstName: form.elements.firstName && form.elements.firstName.value,
          lastName: form.elements.lastName && form.elements.lastName.value,
          email: form.elements.email && form.elements.email.value
        },
        payment: form.elements.payment && form.querySelector('[name="payment"]:checked') ? form.querySelector('[name="payment"]:checked').value : 'full',
        ref: referralCode() || undefined,
        source: 'zebike.space'
      };
      paymentProvider.createOrder(payload).then(function (order) {
        const modal = document.getElementById('confirmModal');
        const code = document.getElementById('confirmRef');
        if (code) code.textContent = order.reference;
        if (modal) modal.classList.remove('hidden');
        if (window.ZEBIKE_RECALL) window.ZEBIKE_RECALL.completeCheckout(order.reference);
        if (window.ZEBIKE_ANALYTICS) {
          window.ZEBIKE_ANALYTICS.track('demo_order_complete', {
            reference: order.reference,
            value: payload.total,
            currency: payload.currency,
            item_count: payload.lines.reduce(function (sum, line) { return sum + line.qty; }, 0)
          });
        }
        saveCart({});
        refresh();
        const root = document.getElementById('checkoutSummary');
        if (root) root.innerHTML = '<aside class="summary-card"><h3>Order summary</h3><p>Your basket is empty.</p></aside>';
      });
    });
    const close = document.getElementById('confirmClose');
    if (close) close.addEventListener('click', function () {
      const modal = document.getElementById('confirmModal');
      if (modal) modal.classList.add('hidden');
      window.location.href = getBase() + 'index.html';
    });
  }

  /* ---------- trade calculator & forms ---------- */
  function initTradeCalculator() {
    const root = document.getElementById('tradeCalc');
    if (!root) return;
    const inputs = Array.prototype.slice.call(root.querySelectorAll('[data-calc-id]'));
    const fob = document.getElementById('calcFob');
    const ddp = document.getElementById('calcDdp');
    const units = document.getElementById('calcUnits');
    const bar = document.getElementById('calcFillBar');
    const label = document.getElementById('calcFillLabel');

    function update() {
      let totalFob = 0, totalDdp = 0, totalUnits = 0, totalCbm = 0;
      inputs.forEach(function (input) {
        const product = productById(input.getAttribute('data-calc-id'));
        const qty = Math.max(0, parseInt(input.value, 10) || 0);
        if (!product) return;
        totalFob += qty * product.fobUSD;
        totalDdp += qty * (product.ddpUSD || Math.round(product.ddpGBP * 1.27));
        totalUnits += qty;
        totalCbm += qty * product.cbm;
      });
      if (fob) fob.textContent = '$' + totalFob.toLocaleString('en-US');
      if (ddp) ddp.textContent = money(totalDdp);
      if (units) units.textContent = totalUnits.toLocaleString('en-US') + ' units';
      const pct = Math.min(100, Math.round(totalCbm / 70 * 100));
      if (bar) bar.style.width = pct + '%';
      if (label) label.textContent = pct + '% of 40\' HQ · ' + totalCbm.toFixed(1) + ' CBM';
    }
    inputs.forEach(function (input) { input.addEventListener('input', update); });
    update();
  }

  function initFormsAndFAQ() {
    document.querySelectorAll('.faq-q').forEach(function (btn) {
      btn.addEventListener('click', function () { btn.parentElement.classList.toggle('open'); });
    });
    document.querySelectorAll('[data-demo-form]').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        form.reset();
        toast('Enquiry received — this is a demo form, no message was sent.');
      });
    });
  }

  /* ---------- events ---------- */
  function initInteractions() {
    document.addEventListener('click', function (event) {
      const add = event.target.closest('[data-add-to-cart]');
      if (add) {
        const scope = add.closest('.detail-info, .product-card') || document;
        const input = scope.querySelector('[data-qty]');
        const sizeEl = scope.querySelector('[data-option="size"].active');
        const colourEl = scope.querySelector('[data-option="colour"].active');
        addToCart(add.getAttribute('data-product-id'), input ? input.value : 1,
          sizeEl ? sizeEl.textContent.trim() : 'Standard',
          colourEl ? colourEl.textContent.trim() : 'Graphite');
        return;
      }
      const step = event.target.closest('[data-qty-change]');
      if (step) {
        const input = step.parentElement.querySelector('input');
        if (input) input.value = Math.max(1, (parseInt(input.value, 10) || 1) + parseInt(step.getAttribute('data-qty-change'), 10));
        return;
      }
      const chip = event.target.closest('.option-chip');
      if (chip) {
        chip.parentElement.querySelectorAll('.option-chip').forEach(function (el) { el.classList.remove('active'); });
        chip.classList.add('active');
        return;
      }
      const remove = event.target.closest('[data-remove-cart]');
      if (remove) {
        const cart = getCart();
        delete cart[remove.getAttribute('data-remove-cart')];
        saveCart(cart); refresh(); toast('Item removed from basket'); return;
      }
      const cartStep = event.target.closest('[data-cart-qty]');
      if (cartStep) {
        const cart = getCart();
        const key = cartStep.getAttribute('data-cart-qty');
        if (cart[key]) {
          cart[key].qty += parseInt(cartStep.getAttribute('data-delta'), 10);
          if (cart[key].qty < 1) delete cart[key];
          saveCart(cart); refresh();
        }
        return;
      }
      const galleryBtn = event.target.closest('[data-gallery-src]');
      if (galleryBtn) {
        const main = document.getElementById('detailMainImage');
        if (main) main.src = galleryBtn.getAttribute('data-gallery-src');
        galleryBtn.parentElement.querySelectorAll('[data-gallery-src]').forEach(function (btn) { btn.classList.toggle('active', btn === galleryBtn); });
        return;
      }
      const scrollBtn = event.target.closest('[data-scroll-to]');
      if (scrollBtn) {
        const target = document.getElementById(scrollBtn.getAttribute('data-scroll-to'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      const currBtn = event.target.closest('[data-currency]');
      if (currBtn) {
        currency = currBtn.getAttribute('data-currency');
        localStorage.setItem(CURRENCY_KEY, currency);
        refresh();
        toast('Prices shown in ' + currency + ' (indicative)');
      }
    });
  }

  function updateCartUI() {
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = cartCount(); });
    document.querySelectorAll('[data-currency]').forEach(function (el) {
      el.classList.toggle('active', el.getAttribute('data-currency') === currency);
    });
    document.querySelectorAll('[data-price-id]').forEach(function (el) {
      const product = productById(el.getAttribute('data-price-id'));
      if (product) el.textContent = money(priceOf(product));
    });
    document.querySelectorAll('[data-oldprice-id]').forEach(function (el) {
      const product = productById(el.getAttribute('data-oldprice-id'));
      if (product) el.textContent = money(oldPriceOf(product));
    });
    document.querySelectorAll('[data-add-to-cart]').forEach(function (el) {
      const product = productById(el.getAttribute('data-product-id'));
      if (product && el.classList.contains('btn-lg')) el.textContent = tr('Add to basket · ') + money(priceOf(product));
    });
  }

  function refresh() {
    updateCartUI();
    renderStaticGrids();
    renderDetail();
    renderCartPage();
    renderCheckoutSummary();
  }

  /* Small public surface used by the accessory finder and recall banner. */
  window.ZEBIKE_STOREFRONT = {
    products: PRODUCTS,
    productById: productById,
    addToCart: addToCart,
    money: money,
    priceOf: priceOf,
    whatsappUrl: whatsappUrl
  };

  function init() {
    renderChrome();
    if (window.ZEBIKE_I18N) {
      window.ZEBIKE_I18N.buildSwitcher();
      window.ZEBIKE_I18N.syncUI();
    }
    initInteractions();
    initFilters();
    initCheckout();
    initTradeCalculator();
    initFormsAndFAQ();
    refresh();
    if (window.ZEBIKE_RECALL) window.ZEBIKE_RECALL.init();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
