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
      setTimeout(function () { settle(false); }, 8000);
      formEl.submit();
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
  var phNodes = document.querySelectorAll('[data-i18n-ph]');
  var englishPh = {};
  Array.prototype.forEach.call(phNodes, function (el) {
    englishPh[el.getAttribute('data-i18n-ph')] = el.getAttribute('placeholder') || '';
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
    Array.prototype.forEach.call(phNodes, function (el) {
      var pk = el.getAttribute('data-i18n-ph');
      el.setAttribute('placeholder', dict[pk] || englishPh[pk] || '');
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

  /* ---------- 3. EA filter and name search ----------
     Indexes the cards already on the page; each one still links to its own
     page. Nothing is fetched and no card is created here. */
  var bar = document.getElementById('ea-filter');
  if (bar) {
    var cards = [].slice.call(document.querySelectorAll('.box-card'));
    var chips = [].slice.call(bar.querySelectorAll('.ea-chip'));
    var search = document.getElementById('ea-search');
    var count = document.getElementById('ea-count');
    var restHead = document.getElementById('eas-rest-head');
    var restNote = document.getElementById('eas-rest-note');
    var compact = document.querySelector('.box-grid.compact');
    var active = 'all';

    var refresh = function () {
      var q = (search && search.value || '').trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var tags = card.getAttribute('data-tags') || '';
        var nameEl = card.querySelector('.box-name');
        var name = nameEl ? nameEl.textContent.toLowerCase() : '';
        var ok = (active === 'all' || (' ' + tags + ' ').indexOf(' ' + active + ' ') > -1) &&
                 (!q || name.indexOf(q) > -1);
        card.classList.toggle('is-hidden', !ok);
        if (ok) shown++;
      });
      if (count) count.textContent = shown + ' / ' + cards.length;
      var restShown = true;
      if (compact) {
        restShown = [].slice.call(compact.querySelectorAll('.box-card')).some(function (card) {
          return !card.classList.contains('is-hidden');
        });
      }
      if (restHead) restHead.hidden = !restShown;
      if (restNote) restNote.hidden = !restShown;
    };

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        active = chip.getAttribute('data-filter') || 'all';
        chips.forEach(function (other) {
          var on = other === chip;
          other.classList.toggle('is-on', on);
          other.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        refresh();
      });
    });
    if (search) search.addEventListener('input', refresh);
    refresh();
  }

  /* ---------- 4. Floating Telegram button ----------
     Lift it above the cookie bar while that bar is open. */
  var fab = document.getElementById('tg-fab');
  var consentBar = document.getElementById('consent');
  if (fab && consentBar) {
    var lift = function () { fab.classList.toggle('is-raised', !consentBar.hidden); };
    lift();
    if (window.MutationObserver) {
      new MutationObserver(lift).observe(consentBar, {attributes: true, attributeFilter: ['hidden']});
    }
  }

  /* ---------- 5. Mobile sticky call to action ----------
     Under 768px a bar sits at the bottom and jumps to the form. It steps out
     of the way while the form is on screen, and while the consent bar is open. */
  var ctaBar = document.getElementById('sticky-cta');
  if (ctaBar) {
    var ctaForm = document.getElementById('request');
    var ctaMedia = window.matchMedia('(max-width: 767px)');
    var ctaFormSeen = false;
    var ctaRefresh = function () {
      var show = ctaMedia.matches && !ctaFormSeen && !(consentBar && !consentBar.hidden);
      ctaBar.hidden = !show;
      document.body.classList.toggle('has-sticky-cta', show);
    };
    if (ctaForm && window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        ctaFormSeen = entries[0].isIntersecting;
        ctaRefresh();
      }).observe(ctaForm);
    }
    if (consentBar && window.MutationObserver) {
      new MutationObserver(ctaRefresh).observe(consentBar, {attributes: true, attributeFilter: ['hidden']});
    }
    if (ctaMedia.addEventListener) {
      ctaMedia.addEventListener('change', ctaRefresh);
    } else if (ctaMedia.addListener) {
      ctaMedia.addListener(ctaRefresh);
    }
    ctaRefresh();
  }
})();
