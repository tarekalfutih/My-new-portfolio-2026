/* Smart Fishing.
   - Desktop (>= 1025px): the hero fits one screen. --k scales the hero type down (binary search,
     then fine steps) until the hero's content fits the section's height.
   - The hero waves (SMIL) stand still with reduced motion.
   - Phones (< 768px): the section bar under the header shows the current section ("06 / 09 · Develop")
     and opens the 01–09 list. The current one is marked; a tap jumps there and closes the list;
     Escape closes it. --hdr (site.js) keeps the jump target just below the sticky header. */
(function () {
  var sec = document.getElementById('overview');
  function fitHero() {
    if (!sec) return;
    // Header height on the hero itself (as in the design file), measured at every fit.
    var hdr = document.querySelector('.cs-hd');
    if (hdr) sec.style.setProperty('--hdr', Math.round(hdr.getBoundingClientRect().height / (window.__z || 1)) + 'px');
    if (innerWidth < 1025) { sec.style.removeProperty('--k'); return; }
    var top = sec.querySelector('.wl-top');
    var need = function () { var t = 0; for (var i = 0; i < sec.children.length; i++) t += sec.children[i].getBoundingClientRect().height; return t / (window.__z || 1); };
    var fits = function () { return need() <= sec.clientHeight - 12; };
    if (top) top.style.setProperty('flex', 'none', 'important');
    var lo = .55, hi = 1;
    sec.style.setProperty('--k', 1);
    if (!fits()) {
      for (var i = 0; i < 10; i++) { var m = (lo + hi) / 2; sec.style.setProperty('--k', m); if (fits()) lo = m; else hi = m; }
      sec.style.setProperty('--k', lo);
    }
    if (top) {
      top.style.removeProperty('flex');
      var k = parseFloat(sec.style.getPropertyValue('--k')) || 1;
      while (top.scrollHeight > top.clientHeight + 1 && k > .55) { k -= .02; sec.style.setProperty('--k', k); }
    }
  }
  fitHero();
  setTimeout(fitHero, 300);
  setTimeout(fitHero, 1200);
  if (document.fonts) document.fonts.ready.then(fitHero);
  window.addEventListener('resize', fitHero);

  var waves = document.querySelector('[data-ref="waves"]');
  if (waves && waves.pauseAnimations && window.matchMedia('(prefers-reduced-motion: reduce)').matches) waves.pauseAnimations();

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
