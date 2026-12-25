/* Light, dark or automatic theme, one choice for every page (dash:theme).
 * Load it in <head>, before the styles, so the page never flashes the wrong theme.
 * It works any button with id="themeBtn". A page that draws its own colours can
 * listen for the "themechange" event on document. */
(function () {
  'use strict';
  var KEY = 'dash:theme', ORDER = ['auto', 'light', 'dark'];
  var NAMES = {
    es: { t: 'Tema', auto: 'automático', light: 'claro', dark: 'oscuro' },
    en: { t: 'Theme', auto: 'automatic', light: 'light', dark: 'dark' },
    gl: { t: 'Tema', auto: 'automático', light: 'claro', dark: 'escuro' }
  };
  var ICONS = {
    auto: '<circle cx="8" cy="8" r="5.5"/><path d="M8 2.5a5.5 5.5 0 010 11z" fill="currentColor"/>',
    light: '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M12.6 3.4l-1 1M4.4 11.6l-1 1"/>',
    dark: '<path d="M13.2 9.8A5.6 5.6 0 016.2 2.8a5.6 5.6 0 107 7z"/>'
  };
  function get() {
    var t = null;
    try { t = localStorage.getItem(KEY); } catch (e) { }
    return ORDER.indexOf(t) < 0 ? 'auto' : t;
  }
  function apply(t) {
    if (t === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
  }
  function label() {
    var b = document.getElementById('themeBtn'); if (!b) return;
    var t = get(), n = NAMES[document.documentElement.lang] || NAMES.es, s = n.t + ': ' + n[t];
    b.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[t] + '</svg>';
    b.title = s; b.setAttribute('aria-label', s);
  }
  apply(get());
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.getElementById('themeBtn'); if (!b) return;
    label();
    /* the app can change language while open */
    new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    b.addEventListener('click', function () {
      var t = ORDER[(ORDER.indexOf(get()) + 1) % ORDER.length];
      try { localStorage.setItem(KEY, t); } catch (e) { }
      apply(t); label();
      document.dispatchEvent(new Event('themechange'));
    });
  });
})();
