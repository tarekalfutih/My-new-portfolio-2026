/* Smart Fishing.
   - Desktop (>= 1025px): the hero fits one screen. --k scales the hero type down (binary search,
     then fine steps) until the hero's content fits the section's height. If it cannot fit even at the
     smallest type (very short windows), data-grow lets the hero grow and scroll instead of overlapping.
   - iPad widths (768–1024px): same --k scaling (data-fit), only when the hero would not fit the screen.
   - The hero waves (SMIL) stand still with reduced motion.
   - Phones (< 768px): the section bar under the header shows the current section ("06 / 09 · Develop")
     and opens the 01–09 list. The current one is marked; a tap jumps there and closes the list;
     Escape closes it. --hdr (site.js) keeps the jump target just below the sticky header. */
(function () {
  var sec = document.getElementById('overview');
  function fitHero() {
    if (!sec) return;
    var z = window.__z || 1;
    // Header height on the hero itself (as in the design file), measured at every fit.
    var hdr = document.querySelector('.cs-hd');
    var hh = hdr ? hdr.getBoundingClientRect().height / z : 0;
    if (hdr) sec.style.setProperty('--hdr', Math.round(hh) + 'px');
    sec.removeAttribute('data-grow');
    var wide = innerWidth >= 1025, tab = innerWidth >= 768 && !wide;
    // Phones keep their natural-height hero. iPad widths only scale when the hero does not already
    // fit (a desktop window made narrow and short); real iPads fit and keep the approved sizes.
    if (!wide && !tab) { sec.style.removeProperty('--k'); sec.removeAttribute('data-fit'); return; }
    var top = sec.querySelector('.wl-top');
    var need = function () { var t = 0; for (var i = 0; i < sec.children.length; i++) t += sec.children[i].getBoundingClientRect().height; return t / z; };
    // Desktop: the hero is one screen tall, so add up its parts. iPad widths: the hero has a min-height
    // and grows with its content, so it fits when it is no taller than the space under the header.
    var fits = wide
      ? function () { return need() <= sec.clientHeight - 12; }
      : function () { return sec.getBoundingClientRect().height / z <= innerHeight / z - hh; };
    if (top && wide) top.style.setProperty('flex', 'none', 'important');
    var lo = .55, hi = 1;
    sec.removeAttribute('data-fit');
    sec.style.setProperty('--k', 1);
    if (!fits()) {
      if (tab) sec.setAttribute('data-fit', '');
      for (var i = 0; i < 10; i++) { var m = (lo + hi) / 2; sec.style.setProperty('--k', m); if (fits()) lo = m; else hi = m; }
      sec.style.setProperty('--k', lo);
    } else if (tab) { sec.style.removeProperty('--k'); }
    var floor = .55, still = !fits();
    if (top) {
      top.style.removeProperty('flex');
      if (wide) {
        var k = parseFloat(sec.style.getPropertyValue('--k')) || 1;
        while (top.scrollHeight > top.clientHeight + 1 && k > floor) { k -= .02; sec.style.setProperty('--k', k); }
        if (top.scrollHeight > top.clientHeight + 1) still = true;
      }
    }
    // Too short even at the smallest type (e.g. a desktop window 400–500px tall): the hero grows and
    // scrolls instead of letting the facts band overlap the text and the phone.
    if (still && wide) sec.setAttribute('data-grow', '');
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
