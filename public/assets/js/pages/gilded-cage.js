/* Gilded Cage: the hero screenshots crossfade through the game's three steps (water, eat, find the
   different one) every 2.2s while the hero is on screen, with the step bar following; a fourth beat
   rests on the empty (black) frame with the bar dimmed. Reduced motion: the third step, still. */
(function () {
  var hero = document.querySelector('[data-ref="hero"]');
  if (!hero) return;
  var frame = hero.querySelector('.gc-frame');
  var shots = frame ? Array.prototype.slice.call(frame.querySelectorAll('img')).slice(0, 3) : [];
  var steps = Array.prototype.slice.call(hero.querySelectorAll('[data-gc-step]'));
  function show(f) {
    shots.forEach(function (s, i) { s.style.opacity = f === i ? 1 : 0; });
    steps.forEach(function (s, i) {
      s.firstElementChild.style.background = f === 3 ? '#2a2824' : (i <= f ? (i === 2 ? '#b8232f' : '#8e7fc8') : '#2a2824');
      s.lastElementChild.style.color = f === 3 ? '#5a5751' : (i === f ? '#fff' : '#8b8880');
    });
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { show(2); return; }
  var f = 0, vis = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(hero);
  setInterval(function () { if (vis && !document.hidden) { f = (f + 1) % 4; show(f); } }, 2200);
})();

/* Phones: tap-to-open rows. [data-acc="open"] starts open, [data-acc] starts closed. The CSS that hides
   [data-closed] content is phone-only, so nothing is ever hidden on larger screens or without JS. */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('[data-acc]'), function (row) {
    var btn = row.querySelector('.gc-tg');
    if (!btn) return;
    function set(on) {
      if (on) row.removeAttribute('data-closed'); else row.setAttribute('data-closed', '');
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    }
    set(row.getAttribute('data-acc') === 'open');
    btn.addEventListener('click', function () { set(row.hasAttribute('data-closed')); });
  });
})();

/* Phones: the three game images are a swipe strip; the dots follow it. */
(function () {
  var strip = document.querySelector('[data-gc-strip]');
  var dots = document.querySelectorAll('.gc-dots i');
  if (!strip || !dots.length) return;
  var mq = window.matchMedia('(max-width: 767px)');
  function focusable() { if (mq.matches) strip.setAttribute('tabindex', '0'); else strip.removeAttribute('tabindex'); }
  focusable();
  if (mq.addEventListener) mq.addEventListener('change', focusable); else mq.addListener(focusable);
  strip.addEventListener('scroll', function () {
    var k = Math.round(strip.scrollLeft / Math.max(1, (strip.scrollWidth - strip.clientWidth) / (dots.length - 1)));
    Array.prototype.forEach.call(dots, function (d, n) { d.setAttribute('data-on', n === k ? 'true' : 'false'); });
  }, { passive: true });
})();

/* Phones and tablets: copy the link to the browser game. */
(function () {
  var btn = document.querySelector('[data-copy-game]');
  var msg = document.querySelector('.gc-copied');
  if (!btn || !msg) return;
  var url = 'https://tarekdesign.se/play/gilded-cage/';
  function ok() { msg.textContent = 'Link copied. Send it to yourself and open it on a computer.'; }
  function no() { msg.textContent = 'Copy this link: ' + url; }
  btn.addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, no); else no();
  });
})();

(function () {
  /* Phone section bar */
  var btn = document.querySelector('[data-sec-btn]');
  var list = document.getElementById('m-sec-list');
  if (!btn || !list) return;
  var cur = btn.querySelector('.m-sec-cur');
  var links = [].slice.call(list.querySelectorAll('a[href^="#"]'));
  var total = (links.length < 10 ? '0' : '') + links.length;
  var idx = -1;
  function mark(k) {
    if (k === idx) return;
    idx = k;
    links.forEach(function (a, n) { if (n === k) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    var t = links[k].textContent.trim(), m = t.match(/^(\d+)\s+(.*)$/);
    cur.textContent = m ? m[1] + ' / ' + total + ' · ' + m[2] : t;
  }
  function open(on, focusBtn) {
    list.hidden = !on;
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (focusBtn) btn.focus();
  }
  var ticking = false;
  function spy() {
    ticking = false;
    if (innerWidth >= 768) return;
    var hdr = document.querySelector('.cs-hd');
    var lim = (hdr ? hdr.getBoundingClientRect().bottom : 100) + 24;
    var k = 0;
    links.forEach(function (a, n) {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (el && el.getBoundingClientRect().top <= lim) k = n;
    });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = links.length - 1;
    mark(k);
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }
  btn.addEventListener('click', function () {
    var on = list.hidden;
    // One open panel at a time: close the site menu first.
    var mb = document.querySelector('[data-menu-btn][aria-expanded="true"]');
    if (on && mb) mb.click();
    open(on);
  });
  list.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !list.hidden) open(false, true); });
  document.addEventListener('click', function (e) { if (!list.hidden && !e.target.closest('.m-secbar')) open(false); });
  var mq = window.matchMedia('(min-width: 768px)');
  var onMq = function () { if (mq.matches) open(false); };
  if (mq.addEventListener) mq.addEventListener('change', onMq); else mq.addListener(onMq);
  window.addEventListener('pageshow', function () { open(false); });
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  window.addEventListener('hashchange', req);
  mark(0);
  req();
})();
