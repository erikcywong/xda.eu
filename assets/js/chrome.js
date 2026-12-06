/* ZEBIKE shared chrome — navigation config + header / footer / mobile templates.
   Kept separate from app.js so navigation lives in one place and the storefront
   logic stays focused on products, cart and checkout. Paths use `base` because
   product pages live one directory deeper. */
(function () {
  'use strict';

  /* Single source of truth for navigation. `ext` marks off-site links.
     Dropdown / footer / mobile items share the same simple shape. */
  const NAV = {
    primary: [
      { label: 'Bikes', href: 'bikes.html', dropdown: [
        { label: 'Metro One', note: 'Urban commuter · 504 Wh', href: 'products/metro-one.html' },
        { label: 'Strada Pro', note: 'City performance · torque sensing', href: 'products/strada-pro.html' },
        { label: 'Horizon X', note: 'Trekking · all-road range', href: 'products/horizon-x.html' },
        { label: 'Carrier LT', note: 'Cargo longtail · 180 kg', href: 'products/carrier-lt.html' },
        { label: 'View all models', note: 'Compare the full global lineup', href: 'bikes.html' }
      ] },
      { label: 'Accessories', href: 'accessories.html', dropdown: [
        { label: 'All accessories', note: 'Carry solutions for riders & family', href: 'accessories.html' },
        { label: 'Delivery Platform', note: 'Food-box cargo deck · 25 kg', href: 'products/delivery-platform.html' },
        { label: 'HookRail', note: '6 swivel hooks · 15 kg', href: 'products/hook-rail.html' },
        { label: 'Caddy Tray', note: 'Phone, keys & receipts', href: 'products/phone-tray.html' },
        { label: 'Family & errands', note: 'Basket hooks & child-seat gear', href: 'accessories.html?category=family' }
      ] },
      { label: 'Catalogue', href: 'catalog.html', dropdown: [
        { label: 'All 48 models', note: 'Complete 2026 factory catalogue', href: 'catalog.html' },
        { label: 'Motorcycles', note: '4 models', href: 'catalog.html?category=motorcycle' },
        { label: 'Scooters', note: '28 models', href: 'catalog.html?category=scooter' },
        { label: 'Tricycles', note: '8 models', href: 'catalog.html?category=tricycle' },
        { label: 'Bicycles', note: '8 models', href: 'catalog.html?category=bicycle' }
      ] },
      { label: 'Technology', href: 'support.html#technology', dropdown: [
        { label: 'Technology overview', note: 'Engineering and platform', href: 'support.html#technology' },
        { label: 'Regional compliance', note: 'UK EAPC · EU EN15194 · US Class 1', href: 'support.html#eapc' },
        { label: 'Battery & range', note: 'Care and charging', href: 'support.html#battery' },
        { label: 'Service & warranty', note: 'Global partner network', href: 'support.html#service' }
      ] },
      { label: 'Trade & fleet', href: 'trade.html' },
      { label: 'Global network', href: 'network.html', dropdown: [
        { label: 'Stock console', note: 'Live partner inventory', href: 'https://zebike-stock.app.workbuddy.host/stock/?sharecode=36ZKOIJW4J', ext: true },
        { label: 'Partner directory', note: 'Find retailers and agents', href: 'network.html#directory' },
        { label: 'Service desk', note: 'Claims, parts and tickets', href: 'network.html#service' },
        { label: 'Resource hub', note: 'Catalogue and guides', href: 'network.html#resources' },
        { label: 'Become a partner', note: 'Application and onboarding', href: 'network.html#apply' }
      ] },
      { label: 'Support', href: 'support.html' }
    ],
    footer: [
      { title: 'Shop', links: [
        { label: 'All e-bikes', href: 'bikes.html' },
        { label: 'Rider accessories', href: 'accessories.html' },
        { label: 'Catalogue', href: 'catalog.html' },
        { label: 'Motorcycles', href: 'catalog.html?category=motorcycle' },
        { label: 'Scooters', href: 'catalog.html?category=scooter' },
        { label: 'Tricycles', href: 'catalog.html?category=tricycle' },
        { label: 'Bicycles', href: 'catalog.html?category=bicycle' },
        { label: 'Your basket', href: 'cart.html' }
      ] },
      { title: 'Company', links: [
        { label: 'Trade & distribution', href: 'trade.html' },
        { label: 'Global network', href: 'network.html' },
        { label: 'Rider finance · RiderBank', href: '#riderbank', dynamic: 'riderbank' },
        { label: 'Technology', href: 'support.html#technology' },
        { label: 'Warranty & service', href: 'support.html#service' }
      ] },
      { title: 'Support', links: [
        { label: '#whatsapp', href: '#whatsapp', dynamic: 'whatsapp' },
        { label: 'Delivery & assembly', href: 'support.html#delivery' },
        { label: 'Legal requirements', href: 'support.html#eapc' },
        { label: 'FAQ', href: 'support.html#faq' },
        { label: 'Checkout demo', href: 'checkout.html' }
      ] }
    ],
    mobile: [
      { label: 'Home', href: 'index.html' },
      { label: 'All e-bikes', href: 'bikes.html' },
      { label: 'Rider accessories', href: 'accessories.html' },
      { label: 'Catalogue', href: 'catalog.html' },
      { label: 'Motorcycles', href: 'catalog.html?category=motorcycle' },
      { label: 'Scooters', href: 'catalog.html?category=scooter' },
      { label: 'Tricycles', href: 'catalog.html?category=tricycle' },
      { label: 'Bicycles', href: 'catalog.html?category=bicycle' },
      { label: 'Urban', href: 'bikes.html?category=urban' },
      { label: 'Trekking', href: 'bikes.html?category=trekking' },
      { label: 'Cargo', href: 'bikes.html?category=cargo' },
      { label: 'Trade & fleet', href: 'trade.html' },
      { label: 'Global network', href: 'network.html' },
      { label: 'Partner directory', href: 'network.html#directory' },
      { label: 'Service desk', href: 'network.html#service' },
      { label: 'Support', href: 'support.html' },
      { label: 'Basket', href: 'cart.html' }
    ]
  };

  function url(base, item) {
    if (item.dynamic) return item.href;
    return base + item.href;
  }

  function externalAttrs(item) {
    return item.ext || item.dynamic ? ' target="_blank" rel="noopener"' : '';
  }

  function brand(base) {
    return '<a class="brand" href="' + base + 'index.html" aria-label="ZEBIKE home">' +
      '<span class="brand-mark">z</span><span class="brand-name">ZEBIKE</span></a>';
  }

  function primaryNav(base) {
    return NAV.primary.map(function (item) {
      let out = '<div class="nav-item"><a class="nav-link" href="' + base + item.href + '">' +
        item.label + (item.dropdown ? ' <span class="caret">▼</span>' : '') + '</a>';
      if (item.dropdown) {
        out += '<div class="dropdown">' + item.dropdown.map(function (d) {
          return '<a href="' + url(base, d) + '"' + externalAttrs(d) + '>' +
            '<strong>' + d.label + '</strong><span>' + d.note + '</span></a>';
        }).join('') + '</div>';
      }
      return out + '</div>';
    }).join('');
  }

  function headerHTML(base) {
    return '<header class="site-header"><div class="nav-wrap">' +
      brand(base) +
      '<nav class="main-nav" aria-label="Main navigation">' + primaryNav(base) + '</nav>' +
      '<div class="header-actions">' +
      '<div id="langSwitchMount"></div>' +
      '<div class="currency-switch" aria-label="Currency selector">' +
      '<button class="currency-btn" data-currency="USD">$ USD</button>' +
      '<button class="currency-btn" data-currency="EUR">€ EUR</button>' +
      '<button class="currency-btn" data-currency="GBP">£ GBP</button>' +
      '<button class="currency-btn" data-currency="AUD">A$ AUD</button>' +
      '<button class="currency-btn" data-currency="AED">AED</button></div>' +
      '<a class="cart-btn" href="' + base + 'cart.html">Basket <span class="cart-count" data-cart-count>0</span></a>' +
      '<a class="btn btn-primary btn-sm" href="' + base + 'bikes.html">Shop bikes</a>' +
      '<button class="menu-toggle" id="menuToggle" aria-label="Open menu">☰</button>' +
      '</div></div></header>';
  }

  function footerColumn(base, col, ctx) {
    const links = col.links.map(function (link) {
      let href = url(base, link);
      let label = link.label;
      let attrs = externalAttrs(link);
      if (link.dynamic === 'riderbank') href = ctx.riderbankUrl();
      if (link.dynamic === 'whatsapp') { href = ctx.whatsappHref; label = ctx.whatsappDisplay; }
      return '<a href="' + href + '"' + attrs + '>' + label + '</a>';
    }).join('');
    return '<div class="footer-col"><h4>' + col.title + '</h4>' + links + '</div>';
  }

  function footerHTML(base, ctx) {
    return '<footer class="site-footer"><div class="container"><div class="footer-grid">' +
      '<div class="footer-brand">' + brand(base) +
      '<p>Manufactured in China. Engineered for global roads. Built for the next chapter of clean mobility worldwide.</p>' +
      '<span class="badge badge-neutral">Compliance-ready · UK · EU · US · GCC · ANZ</span></div>' +
      NAV.footer.map(function (col) { return footerColumn(base, col, ctx); }).join('') +
      '</div><div class="footer-bottom">' +
      '<span>© <span id="footerYear"></span> ZEBIKE Mobility. All rights reserved.</span>' +
      '<span>Indicative storefront concept · no live payments are processed.</span>' +
      '</div></div></footer>';
  }

  function mobileHTML(base, langs) {
    const langButtons = (langs || []).map(function (l) {
      return '<button type="button" class="mobile-lang-btn" data-lang="' + l.code + '">' + l.native + '</button>';
    }).join('');
    const links = NAV.mobile.map(function (item) {
      return '<a href="' + base + item.href + '">' + item.label + '</a>';
    }).join('');
    return '<div class="mobile-panel-head"><span class="brand-name">ZEBIKE</span>' +
      '<button class="menu-toggle" id="menuClose" aria-label="Close menu">✕</button></div>' +
      '<div class="mobile-lang-row" aria-label="Language selector">' + langButtons + '</div>' +
      links + '<a class="btn btn-primary btn-block" href="' + base + 'bikes.html">Shop bikes</a>';
  }

  window.ZEBIKE_CHROME = {
    NAV: NAV,
    headerHTML: headerHTML,
    footerHTML: footerHTML,
    mobileHTML: mobileHTML
  };
})();
