/* ZEBIKE accessory finder — a 10-second, rule-based fit guide for riders and
   families. Recommendations are indicative; WhatsApp remains the final fit check. */
(function () {
  'use strict';

  const BIKE_LABELS = {
    'metro-one': 'Metro One',
    'strada-pro': 'Strada Pro',
    'horizon-x': 'Horizon X',
    'carrier-lt': 'Carrier LT',
    'other': 'Another bike / universal rack'
  };

  const USE_CASES = {
    'food-box': { ids: ['delivery-platform', 'box-lock-bracket'], label: 'Insulated food box' },
    'shopping': { ids: ['basket-hook', 'hook-rail'], label: 'Shopping basket / bags' },
    'helmet': { ids: ['hook-rail'], label: 'Helmet + delivery bag' },
    'phone': { ids: ['phone-tray'], label: 'Phone, keys & receipts' },
    'child-seat': { ids: ['childseat-hook', 'basket-hook'], label: 'Child-seat school bag' }
  };

  function store() { return window.ZEBIKE_STOREFRONT || null; }

  function track(name, data) {
    if (window.ZEBIKE_ANALYTICS) window.ZEBIKE_ANALYTICS.track(name, data || {});
  }

  function getProduct(id) {
    const api = store();
    if (!api) return null;
    return api.products.find(function (product) { return product.id === id; }) || null;
  }

  function selection(form) {
    return {
      bike: form.elements.bikeModel.value,
      rack: form.elements.rackTube.value,
      useCase: form.elements.useCase.value,
      boxSize: form.elements.boxSize.value
    };
  }

  function recommend(state) {
    const use = USE_CASES[state.useCase] || USE_CASES['food-box'];
    let ids = use.ids.slice();
    if (state.useCase === 'food-box' && state.boxSize === 'small') ids = ['delivery-platform'];
    if (state.useCase === 'shopping' && state.bike === 'carrier-lt') ids = ['hook-rail', 'basket-hook'];

    const uncertain = state.bike === 'other' || state.rack === 'not-sure';
    const note = uncertain
      ? 'Your setup needs a quick fit check. These parts cover most 25–40 mm racks; send your bike model and a rack photo on WhatsApp before ordering.'
      : state.useCase === 'food-box'
        ? 'The platform spreads the load across the rear rack; the BoxLock bracket keeps the insulated box fixed during stop-start riding.'
        : 'These accessories clamp to standard rack tubes and lift off when you do not need them. No drilling or permanent modification.';
    return { ids: ids, note: note, uncertain: uncertain };
  }

  function resultHTML(state, recommendation) {
    const api = store();
    if (!api) return '<div class="empty-state"><h3>Finder is loading.</h3><p>Please refresh in a moment.</p></div>';
    const items = recommendation.ids.map(getProduct).filter(Boolean);
    const cards = items.map(function (product) {
      return '<article class="finder-result-item" data-finder-product="' + product.id + '">' +
        '<img src="' + (window.location.pathname.indexOf('/products/') > -1 ? '../' : '') + product.image + '" alt="' + product.name + '">' +
        '<div><span class="product-kicker">' + product.categoryLabel + '</span><h4>' + product.short + '</h4>' +
        '<p>' + product.tagline + '</p><strong class="accent">' + api.money(product.priceUSD) + '</strong></div>' +
        '<button class="btn btn-sm" type="button" data-finder-add="' + product.id + '">Add</button></article>';
    }).join('');
    const bundle = items.length > 1
      ? '<button class="btn btn-primary btn-lg" type="button" data-finder-bundle="' + recommendation.ids.join(',') + '">Add recommended set · ' + api.money(items.reduce(function (sum, product) { return sum + product.priceUSD; }, 0)) + '</button>'
      : '<button class="btn btn-primary btn-lg" type="button" data-finder-add="' + items[0].id + '">Add recommendation · ' + api.money(items[0].priceUSD) + '</button>';
    const waText = 'Hi ZEBIKE, please check this accessory setup for my ' + BIKE_LABELS[state.bike] + '. Rack tube: ' + state.rack + '. Carry: ' + USE_CASES[state.useCase].label + '. Recommended: ' + items.map(function (product) { return product.short; }).join(' + ') + '.';
    return '<div class="finder-result-head"><div><span class="eyebrow">Your recommended setup</span><h3>Ready in about 10 seconds.</h3></div><span class="pill">' + items.length + ' item(s)</span></div>' +
      '<div class="finder-result-list">' + cards + '</div>' +
      '<p class="finder-note">' + recommendation.note + '</p>' +
      '<div class="finder-actions">' + bundle +
      '<a class="btn btn-lg" href="' + api.whatsappUrl(waText) + '" target="_blank" rel="noopener">Confirm fit on WhatsApp</a></div>';
  }

  function render(form, root, announce) {
    const state = selection(form);
    const recommendation = recommend(state);
    root.innerHTML = resultHTML(state, recommendation);
    root.classList.remove('hidden');
    if (announce) {
      track('accessory_finder_result', {
        bike: state.bike,
        rack: state.rack,
        use_case: state.useCase,
        box_size: state.boxSize,
        recommended_ids: recommendation.ids.join(','),
        fit_check: recommendation.uncertain
      });
    }
  }

  function init() {
    const form = document.getElementById('accessoryFinderForm');
    const root = document.getElementById('accessoryFinderResult');
    if (!form || !root) return;

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      render(form, root, true);
      track('accessory_finder_use', selection(form));
    });
    form.addEventListener('change', function () { render(form, root, false); });

    root.addEventListener('click', function (event) {
      const add = event.target.closest('[data-finder-add]');
      if (add && store()) {
        store().addToCart(add.getAttribute('data-finder-add'), 1, 'Standard', 'Graphite');
        track('accessory_finder_add', { item_id: add.getAttribute('data-finder-add'), bundle: false });
        return;
      }
      const bundle = event.target.closest('[data-finder-bundle]');
      if (bundle && store()) {
        const ids = (bundle.getAttribute('data-finder-bundle') || '').split(',').filter(Boolean);
        ids.forEach(function (id) { store().addToCart(id, 1, 'Standard', 'Graphite'); });
        track('accessory_finder_add', { item_id: ids.join(','), bundle: true });
      }
    });

    render(form, root, false);
    track('accessory_finder_view');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
