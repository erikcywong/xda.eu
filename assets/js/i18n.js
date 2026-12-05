/* ZEBIKE multilingual layer — EN / NL / DE / ES / ZH
   Dictionary-driven DOM translation. Works on static markup and on content
   injected later by app.js, catalog-app.js and network.js. */
(function () {
  'use strict';

  const LANG_KEY = 'zebike_language_v1';
  const LANGS = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'nl', label: 'Dutch', native: 'Nederlands' },
    { code: 'de', label: 'German', native: 'Deutsch' },
    { code: 'es', label: 'Spanish', native: 'Español' },
    { code: 'zh', label: 'Mandarin', native: '简体中文' }
  ];

  /* Dictionaries are loaded on demand from assets/js/i18n/<code>.json.
     English is the source language and needs no dictionary. This keeps the
     initial payload tiny (the old inline dictionary was ~248 KB). */
  const DICT = {};
  const DICT_BASE = 'assets/js/i18n/';
  const loaded = {};

  function dictUrl(code) {
    // Product pages live one level deeper.
    const base = window.location.pathname.indexOf('/products/') > -1 ? '../' : '';
    return base + DICT_BASE + code + '.json';
  }

  function loadDict(code) {
    if (code === 'en' || loaded[code]) return Promise.resolve();
    loaded[code] = fetch(dictUrl(code))
      .then(function (r) { if (!r.ok) throw new Error('i18n ' + code + ' ' + r.status); return r.json(); })
      .then(function (data) { DICT[code] = data; return data; })
      .catch(function (err) { delete loaded[code]; console.warn('[ZEBIKE i18n]', err.message); });
    return loaded[code];
  }

  /* ---------- translation engine ---------- */
  let current = localStorage.getItem(LANG_KEY) || 'en';
  // Validate against known languages; dictionaries load lazily in init().
  if (!LANGS.some(function (l) { return l.code === current; })) current = 'en';

  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'value'];
  const SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, SVG: 1 };

  function lookup(source) {
    if (!source) return source;
    const key = source.replace(/\s+/g, ' ').trim();
    if (!key) return source;
    if (current === 'en') return source;
    const table = DICT[current] || {};
    return Object.prototype.hasOwnProperty.call(table, key) ? table[key] : source;
  }

  function translateTextNode(node) {
    if (!node.__i18nSrc) node.__i18nSrc = node.nodeValue;
    const src = node.__i18nSrc;
    const out = lookup(src);
    if (node.nodeValue !== out) node.nodeValue = out;
  }

  function translateAttributes(el) {
    if (!el.__i18nAttrs) el.__i18nAttrs = {};
    ATTRS.forEach(function (attr) {
      if (!el.hasAttribute(attr)) return;
      const src = el.__i18nAttrs[attr] || el.getAttribute(attr);
      if (!el.__i18nAttrs[attr]) el.__i18nAttrs[attr] = src;
      const out = lookup(src);
      if (el.getAttribute(attr) !== out) el.setAttribute(attr, out);
    });
  }

  let applying = false;
  function apply(root) {
    if (applying) return;
    applying = true;
    try {
      const scope = root || document;
      const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          if (!node.nodeValue || !/\S/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (SKIP_TAGS[parent.tagName]) return NodeFilter.FILTER_REJECT;
          if (parent.closest('[data-i18n-ignore]')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(translateTextNode);

      const elements = [];
      if (scope.querySelectorAll) elements.push.apply(elements, scope.querySelectorAll('*'));
      if (scope.nodeType === 1) elements.unshift(scope);
      elements.forEach(function (el) {
        if (SKIP_TAGS[el.tagName]) return;
        if (el.closest && el.closest('[data-i18n-ignore]')) return;
        translateAttributes(el);
      });
    } finally {
      applying = false;
    }
  }

  function syncUI() {
    document.documentElement.setAttribute('lang', current);
    document.querySelectorAll('[data-lang]').forEach(function (el) {
      const on = el.getAttribute('data-lang') === current;
      el.classList.toggle('active', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const label = document.getElementById('langCurrentLabel');
    if (label) {
      const found = LANGS.find(function (l) { return l.code === current; });
      label.textContent = found ? found.native : 'English';
    }
  }

  let switchSeq = 0;
  function _applyLanguage(code) {
    current = code;
    localStorage.setItem(LANG_KEY, code);
    // Reset caches so text can be rebuilt from the original English source.
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (n.__i18nSrc) {
        n.nodeValue = n.__i18nSrc;
        delete n.__i18nSrc;
      }
    }
    document.querySelectorAll('*').forEach(function (el) {
      if (!el.__i18nAttrs) return;
      Object.keys(el.__i18nAttrs).forEach(function (attr) {
        el.setAttribute(attr, el.__i18nAttrs[attr]);
      });
      delete el.__i18nAttrs;
    });
    syncUI();
    apply();
    window.dispatchEvent(new CustomEvent('zebike:languagechange', { detail: { language: code } }));
  }

  function setLanguage(code) {
    if (!LANGS.some(function (l) { return l.code === code; })) return Promise.resolve();
    const seq = ++switchSeq;
    return loadDict(code).then(function () {
      if (seq !== switchSeq) return; // a newer selection won
      _applyLanguage(code);
    });
  }

  function t(source) { return lookup(source); }

  function buildSwitcher() {
    const host = document.getElementById('langSwitchMount');
    if (!host) return;
    const currentLang = LANGS.find(function (l) { return l.code === current; }) || LANGS[0];
    host.innerHTML =
      '<div class="lang-switch">' +
      '<button class="lang-btn" id="langBtn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="Select language">' +
      '<span class="lang-globe" aria-hidden="true">◎</span><span id="langCurrentLabel">' + currentLang.native + '</span><span class="caret">▼</span></button>' +
      '<div class="lang-menu" id="langMenu" role="menu">' +
      LANGS.map(function (l) {
        return '<button class="lang-option" type="button" role="menuitem" data-lang="' + l.code + '" aria-pressed="' + (l.code === current) + '">' +
          '<span class="lang-native">' + l.native + '</span><span class="lang-english">' + l.label + '</span></button>';
      }).join('') +
      '</div></div>';

    const btn = document.getElementById('langBtn');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      const menu = document.getElementById('langMenu');
      const open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  function closeLangMenus() {
    const menu = document.getElementById('langMenu');
    const btn = document.getElementById('langBtn');
    if (menu) menu.classList.remove('open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function init() {
    document.documentElement.setAttribute('lang', current);
    buildSwitcher();
    syncUI();
    apply();
    // If the saved language is not English, fetch its dictionary and re-apply.
    if (current !== 'en') loadDict(current).then(function () { apply(); });
    document.addEventListener('click', function (e) {
      const opt = e.target.closest('[data-lang]');
      if (opt) {
        const code = opt.getAttribute('data-lang');
        closeLangMenus();
        setLanguage(code).then(function () {
          if (window.ZEBIKE_I18N && window.ZEBIKE_I18N.toast) {
            window.ZEBIKE_I18N.toast(lookup('Language updated'));
          }
        });
        return;
      }
      if (!e.target.closest('.lang-switch')) closeLangMenus();
    });
    // Catch content rendered later by app.js / catalog-app.js / network.js.
    let timer = null;
    const observer = new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(function () { apply(); }, 40);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('zebike:rerender', function () { apply(); });
  }

  window.ZEBIKE_I18N = {
    languages: LANGS,
    current: function () { return current; },
    t: t,
    apply: apply,
    setLanguage: setLanguage,
    buildSwitcher: buildSwitcher,
    syncUI: syncUI,
    dict: DICT,
    init: init
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
