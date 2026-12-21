/* Samir Arman site — small runtime.
   Two jobs: put the order form in place, and switch language.
   No framework, no build step. */

(function () {
  'use strict';

  /* ---------- 1. Request form ----------
     Our own form, posting into the Google Form behind it so the row lands in
     the same sheet. It reads in the visitor's language; the field names stay
     the Google entry ids. */
  var formEl = document.getElementById('request-form');
  var statusEl = document.getElementById('form-status');
  var sinkEl = document.getElementById('form-sink');
  var sendBtn = document.getElementById('form-send');
  var langInput = document.getElementById('f-language');
  var currentLang = 'en';

  function t(key, fallback) {
    var dict = (window.SITE_I18N || {})[currentLang] || {};
    return dict[key] || fallback;
  }

  function showStatus(kind, text) {
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.className = 'form-status ' + kind;
    statusEl.textContent = text;
  }

  if (formEl) {
    formEl.addEventListener('submit', function (event) {
      event.preventDefault();
      var trap = document.getElementById('f-company');
      if (trap && trap.value) { return; }
      if (!formEl.checkValidity()) { formEl.reportValidity(); return; }

      showStatus('', t('form.sending', 'Sending…'));
      if (sendBtn) sendBtn.disabled = true;

      var settled = false;
      function settle(ok) {
        if (settled) return;
        settled = true;
        if (sendBtn) sendBtn.disabled = false;
        if (ok) {
          showStatus('ok', t('form.ok', 'Thank you. Your request is in, and I will answer within one working day.'));
          formEl.reset();
          if (langInput) langInput.value = currentLang;
        } else {
          showStatus('err', t('form.err', 'That did not go through. Please try again, or message me on Telegram.'));
        }
      }

      if (sinkEl) sinkEl.onload = function () { settle(true); };
      setTimeout(function () { settle(false); }, 15000);
      formEl.submit();
    });
  }

  /* ---------- 3. Copy the Skrill address ----------
     One click, so nobody retypes an address where a typo costs money. */
  var copyBtn = document.getElementById('copy-skrill');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var value = copyBtn.getAttribute('data-copy') || '';
      function done() {
        copyBtn.textContent = t('contact.pay.copied', 'Copied');
        setTimeout(function () {
          copyBtn.textContent = t('contact.pay.copy', 'Copy');
        }, 2000);
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, fallback);
      } else {
        fallback();
      }
    });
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
    currentLang = code;
    if (langInput) langInput.value = code;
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
