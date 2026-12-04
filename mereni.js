/* Měření návštěvnosti: (1) Cloudflare Web Analytics bez cookies, běží vždy; (2) Microsoft Clarity se souhlasem návštěvníka.
   Bez souhlasu se nic nenačte a nic neukládá (kromě volby v localStorage, bez níž by lišta vyskakovala pořád).
   Zapnutí: vložit ID projektu z Clarity do CLARITY_ID. Prázdné ID = nic se nespustí a lišta se neukáže. */
(function () {
  'use strict';
  var CLARITY_ID = 'ywost17q43';            // ID projektu z clarity.microsoft.com (např. 'abcd1234ef')
  var KLIC = 'dn-cookies';        // 'ano' | 'ne'
  var nacteno = false;

  function cti() { try { return localStorage.getItem(KLIC); } catch (e) { return null; } }
  function zapis(v) { try { localStorage.setItem(KLIC, v); } catch (e) { /* bez úložiště se lišta ukáže znovu */ } }
  function udalost(n) { if (nacteno && window.clarity) { try { window.clarity('event', n); } catch (e) { /* měření nesmí rozbít stránku */ } } }

  function nactiClarity() {
    if (nacteno || !CLARITY_ID) return;
    nacteno = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
    try { window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }); } catch (e) { /* starší verze */ }
    sledujUdalosti();
  }

  function smazCookies() {
    var jmena = ['_clck', '_clsk', 'CLID', 'ANONCHK', 'MR', 'MUID', 'SM'];
    var hostitele = [location.hostname, '.' + location.hostname.replace(/^www\./, ''), '.clarity.ms'];
    jmena.forEach(function (j) {
      hostitele.forEach(function (h) { document.cookie = j + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + h; });
      document.cookie = j + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    });
  }

  /* Události pro Clarity: kde se lidé na cestě zastavují */
  function sledujUdalosti() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('a,button') : null;
      if (!el) return;
      if (el.hasAttribute('data-otevrit')) udalost('formular_otevren');
      var t = (el.textContent || '').toLowerCase();
      if (el.tagName === 'A' && t.indexOf('domluvit konzultaci') !== -1) udalost('konzultace_klik');
    }, true);
    var f = document.getElementById('prihlaska');
    if (f) f.addEventListener('submit', function () { udalost('formular_odeslan'); });
    var v = document.querySelector('video');
    if (v) {
      var hotovo = {};
      v.addEventListener('play', function () { udalost('video_spusteno'); });
      v.addEventListener('timeupdate', function () {
        if (!v.duration) return;
        [25, 50, 75].forEach(function (p) {
          if (!hotovo[p] && v.currentTime / v.duration * 100 >= p) { hotovo[p] = 1; udalost('video_' + p + '_procent'); }
        });
      });
      v.addEventListener('ended', function () { udalost('video_dokoukano'); });
    }
  }

  var css = '#dn-cookies{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:720px;margin:0 auto;' +
    'background:#24323A;color:#ECE5D8;border-radius:14px;box-shadow:0 18px 48px rgba(0,0,0,.35);padding:20px 22px;' +
    'font:15px/1.55 Manrope,"Avenir Next",-apple-system,BlinkMacSystemFont,sans-serif}' +
    '#dn-cookies p{margin:0 0 14px}#dn-cookies a{color:#ECE5D8;text-decoration:underline}' +
    '#dn-cookies .tl{display:flex;gap:10px;flex-wrap:wrap}' +
    '#dn-cookies button{flex:1 1 140px;font:700 15px/1 Manrope,"Avenir Next",sans-serif;padding:14px 18px;border-radius:10px;cursor:pointer;' +
    'border:2px solid #9C6B4F;background:#9C6B4F;color:#fff}' +
    '#dn-cookies button.ne{background:transparent;color:#ECE5D8}' +
    '#dn-cookies button:focus-visible{outline:2px solid #fff;outline-offset:2px}';

  function ukazListu() {
    if (!CLARITY_ID || document.getElementById('dn-cookies')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var d = document.createElement('div');
    d.id = 'dn-cookies'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Souhlas s cookies');
    d.innerHTML = '<p>Na webu měřím návštěvnost nástrojem Microsoft Clarity. Vidím díky tomu, kde lidé na stránce váhají, a můžu ji zlepšit. ' +
      'Spustí se jen s vaším souhlasem. <a href="/ochrana-osobnich-udaju/#cookies">Více o cookies</a></p>' +
      '<div class="tl"><button type="button" class="ano">Souhlasím</button><button type="button" class="ne">Odmítnout</button></div>';
    document.body.appendChild(d);
    d.querySelector('.ano').addEventListener('click', function () { zapis('ano'); d.remove(); nactiClarity(); });
    d.querySelector('.ne').addEventListener('click', function () { zapis('ne'); d.remove(); smazCookies(); });
  }

  /* Základní měření návštěvnosti bez cookies a bez sledování jednotlivých lidí (Cloudflare Web Analytics).
     Souhlas nepotřebuje, proto běží vždy. Ukazuje počty zobrazení stránek a odkud lidé přicházejí. */
  function nactiBeacon() {
    if (window.__dnBeacon) return;
    window.__dnBeacon = true;
    var s = document.createElement('script');
    s.defer = true; s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', '{"token": "bc60aa1bda144e799d4370c043a810ff"}');
    document.head.appendChild(s);
  }

  function start() {
    nactiBeacon();
    var v = cti();
    if (v === 'ano') nactiClarity(); else if (v !== 'ne') ukazListu();
    /* odkaz „Cookies“ v patičce: změna rozhodnutí kdykoliv */
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-cookies-nastaveni]') : null;
      if (!a) return;
      e.preventDefault();
      try { localStorage.removeItem(KLIC); } catch (x) { /* nic */ }
      smazCookies();
      if (nacteno) { location.reload(); return; }
      ukazListu();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
