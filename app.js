/* Samir Arman site — small runtime.
   Two jobs: put the order form in place, and switch language when a translation exists.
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
      /* hl=en keeps the form itself in English and left to right, whatever language the visitor's Google account is set to. */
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
     English is written into the HTML. Another language is a key/value map in
     i18n.js: window.SITE_I18N.ar = { 'hero.title': '...', ... }.
     Keys are the data-i18n attributes in this page. Add a map, and the switch
     appears by itself; nothing else has to change. */
  var translations = window.SITE_I18N || {};
  var LANGS = [{ code: 'en', label: 'English' }];
  Object.keys(translations).forEach(function (code) {
    var name = (translations[code] && translations[code].__name) || code.toUpperCase();
    LANGS.push({ code: code, label: name });
  });

  var nodes = document.querySelectorAll('[data-i18n]');
  var english = {};
  Array.prototype.forEach.call(nodes, function (el) {
    english[el.getAttribute('data-i18n')] = el.textContent;
  });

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
    document.title = dict['meta.title'] || english['meta.title'] || document.title;
  }

  function fromUrl() {
    var match = /[?&]lang=([a-zA-Z-]+)/.exec(window.location.search);
    return match ? match[1] : null;
  }

  var stored = null;
  try { stored = window.localStorage.getItem('site-lang'); } catch (e) {}
  var start = fromUrl() || stored || 'en';
  if (!translations[start]) start = 'en';
  if (start !== 'en') apply(start);

  /* The switch is only added once there is a second language to switch to. */
  if (LANGS.length > 1) {
    var nav = document.querySelector('.site-nav') || document.querySelector('.header-inner');
    var group = document.createElement('div');
    group.className = 'lang-switch';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Language');
    LANGS.forEach(function (lang) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = lang.label;
      b.className = 'lang-btn';
      if (lang.code === start) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () {
        apply(lang.code);
        try { window.localStorage.setItem('site-lang', lang.code); } catch (e) {}
        Array.prototype.forEach.call(group.children, function (c) { c.removeAttribute('aria-current'); });
        b.setAttribute('aria-current', 'true');
      });
      group.appendChild(b);
    });
    if (nav && nav.parentNode) nav.parentNode.insertBefore(group, nav.nextSibling);
  }
})();
