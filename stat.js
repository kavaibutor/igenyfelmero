/* Kávai Bútor – névtelen látogatásstatisztika.
   Oldalanként egy rövid jelzés a saját Apps Script-szerverünkre: melyik oldal, honnan jött, mobil vagy gép.
   Nincs süti, azonosító vagy IP-cím. Tesztelők: egyszer nyisd meg a kavaibutor.hu/?teszter=1 címet,
   és az a böngésző többé nem számít bele (?teszter=0 visszakapcsolja). */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbwfoR2eUKlQ-pNWAeW1QBKNI4Ont7lauovWO8NcNynlkMWENnDaR4ONkSVFbCoczCPoyg/exec';
  var KEY = 'kb_teszter', q = location.search, tester = false;
  try {
    if (/[?&]teszter=1(&|$)/.test(q)) localStorage.setItem(KEY, '1');
    if (/[?&]teszter=0(&|$)/.test(q)) localStorage.removeItem(KEY);
    tester = localStorage.getItem(KEY) === '1';
  } catch (e) {}

  var live = /(^|\.)kavaibutor\.hu$/.test(location.hostname);
  var bot = navigator.webdriver || /bot|crawl|spider|slurp|headless|lighthouse|preview/i.test(navigator.userAgent || '');
  var m = q.match(/[?&](?:src|utm_source)=([^&#]+)/), src = '';
  try { src = m ? decodeURIComponent(m[1]).toLowerCase().slice(0, 40) : ''; } catch (e) {}
  var ref = '';
  try { var r = document.referrer ? new URL(document.referrer).hostname : ''; if (r && !/(^|\.)kavaibutor\.hu$/.test(r)) ref = r; } catch (e) {}
  var path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/(.)\/$/, '$1') || '/';
  var dev = window.matchMedia && matchMedia('(max-width: 760px)').matches ? 'mobil' : 'gép';

  function send(ev, sid) {
    if (!live || tester || bot) return;
    var body = JSON.stringify({ action: 'pv', p: path, ev: ev || 'megtekintés', src: src, ref: ref, d: dev, sid: sid || '' });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([body], { type: 'text/plain' }))) return;
    } catch (e) {}
    try { fetch(API, { method: 'POST', mode: 'no-cors', keepalive: true, body: body }); } catch (e) {}
  }

  window.KB_STAT = { tester: tester, src: src, ev: send };

  // A forrás jelölése továbbmegy az igényfelmérőre mutató linkekre, hogy a kitöltést is a forráshoz köthessük.
  var carry = src || (!ref ? '' : /(^|\.)google\./.test(ref) ? 'google' : /facebook|fb\.(com|me)$/.test(ref) ? 'facebook'
    : /instagram\.com$/.test(ref) ? 'instagram' : /(^|\.)bing\.com$/.test(ref) ? 'bing' : 'link');
  document.addEventListener('DOMContentLoaded', function () {
    if (carry) {
      var links = document.querySelectorAll('a[href^="igenyfelmero"], a[href^="/igenyfelmero"]');
      for (var i = 0; i < links.length; i++) {
        var h = links[i].getAttribute('href');
        if (!/[?&]src=/.test(h)) links[i].setAttribute('href', h + (h.indexOf('?') < 0 ? '?' : '&') + 'src=' + encodeURIComponent(carry));
      }
    }
    if (tester) {
      var b = document.createElement('div');
      b.textContent = 'Tesztelő mód: ez a böngésző nem számít bele a statisztikába';
      b.setAttribute('style', 'position:fixed;left:8px;bottom:8px;z-index:99999;background:#e7e9ec;color:#1b1a1b;font:600 12px/1.3 Archivo,Arial,sans-serif;padding:6px 10px;pointer-events:none;opacity:.9');
      document.body.appendChild(b);
    }
  });
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (a) send('email-gomb');
  }, true);

  send('megtekintés');
})();
