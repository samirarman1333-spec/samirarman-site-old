/* Samir Arman site — small runtime.
   Two jobs: put the order form in place, and switch language.
   No framework, no build step. */

(function () {
  'use strict';

  /* ---------- 1. Order form ----------
     The Google Form embed URL lives on the iframe's data-form-src attribute.
     While it is still the placeholder below, the form is not wired yet. */
  var iframe = document.getElementById('order-form');
  var direct = document.getElementById('form-direct');
  var PLACEHOLDER = 'FORM_EMBED_URL';

  if (iframe) {
    var src = iframe.getAttribute('data-form-src') || '';
    if (src && src !== PLACEHOLDER) {
      /* hl=en keeps the form itself in English and left to right, whatever
         language the visitor's Google account is set to. */
      var langSrc = src + (src.indexOf('?') > -1 ? '&' : '?') + 'hl=en';
      iframe.setAttribute('src', langSrc);
      if (direct) {
        // The public form link is the embed URL without the embedded flag.
        direct.setAttribute('href', src.replace('?embedded=true', '') + '?hl=en');
        direct.removeAttribute('id');
      }
    } else {
      iframe.setAttribute('src', 'about:blank');
      iframe.style.display = 'none';
      if (direct) {
        direct.textContent = 'The form is not connected yet.';
        direct.removeAttribute('href');
      }
    }
  }

  /* ---------- 2. Language ----------
     English is written into the HTML. Every other language is a map in i18n.js.
     Keys are the data-i18n attributes on this page. */
  var translations = window.SITE_I18N || {};
  var ORDER = ['en', 'ar', 'ru', 'es', 'zh', 'pt'];
  var NAMES = {en: 'English', ar: 'العربية', ru: 'Русский', es: 'Español', zh: '中文', pt: 'Português'};

  var LANGS = ORDER.filter(function (code) {
    return code === 'en' || !!translations[code];
  });

  var nodes = document.querySelectorAll('[data-i18n]');
  var english = {};
  Array.prototype.forEach.call(nodes, function (el) {
    english[el.getAttribute('data-i18n')] = el.textContent;
  });
  var englishTitle = document.title;
  var descEl = document.querySelector('meta[name="description"]');
  var englishDesc = descEl ? descEl.getAttribute('content') : '';

  function apply(code) {
    var dict = translations[code] || {};
    Array.prototype.forEach.call(nodes, function (el) {
      var key = el.getAttribute('data-i18n');
      var value = dict[key];
      if (typeof value === 'string' && value) {
        el.textContent = value;
      } else if (english[key] !== undefined) {
        el.textContent = english[key];
      }
    });
    var rtl = !!(dict && dict.__rtl);
    document.documentElement.lang = code;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    document.title = dict['meta.title'] || englishTitle;
    if (descEl) descEl.setAttribute('content', dict['meta.description'] || englishDesc);
  }

  function fromUrl() {
    var match = /[?&]lang=([a-zA-Z-]+)/.exec(window.location.search);
    return match ? match[1].toLowerCase() : null;
  }

  function stored() {
    try { return window.localStorage.getItem('site-lang'); } catch (e) { return null; }
  }

  function fromBrowser() {
    var list = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var base = String(list[i]).toLowerCase().split('-')[0];
      if (LANGS.indexOf(base) > -1) return base;
    }
    return 'en';
  }

  var start = fromUrl();
  if (!start || LANGS.indexOf(start) === -1) start = stored();
  if (!start || LANGS.indexOf(start) === -1) start = fromBrowser();
  if (LANGS.indexOf(start) === -1) start = 'en';

  apply(start);

  /* The switch shows the language you are reading, and changes the page in place. */
  if (LANGS.length > 1) {
    var host = document.querySelector('.header-inner') || document.querySelector('.site-header');
    var nav = document.querySelector('.site-nav');
    var wrap = document.createElement('div');
    wrap.className = 'lang-switch';

    var select = document.createElement('select');
    select.className = 'lang-select';
    select.setAttribute('aria-label', 'Language');
    LANGS.forEach(function (code) {
      var opt = document.createElement('option');
      opt.value = code;
      opt.textContent = NAMES[code] || code.toUpperCase();
      if (code === start) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener('change', function () {
      var code = select.value;
      apply(code);
      try { window.localStorage.setItem('site-lang', code); } catch (e) {}
      try {
        var url = window.location.pathname + window.location.search.replace(/([?&])lang=[^&]*&?/, '$1').replace(/[?&]$/, '') + window.location.hash;
        window.history.replaceState(null, '', url);
      } catch (e) {}
    });

    wrap.appendChild(select);
    if (nav && nav.parentNode) {
      nav.parentNode.insertBefore(wrap, nav.nextSibling);
    } else if (host) {
      host.appendChild(wrap);
    }
  }
})();
