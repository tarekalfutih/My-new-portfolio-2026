/* Work index: filter chips (and, on phones, the "Show" field) show one group (or all).
   The filter bar is pinned under the header (CSS sticky); .is-stuck marks it once pinned, and picking a
   filter while pinned scrolls the first shown group to just below the bar. */
(function () {
  var chips = document.querySelectorAll('[data-filter]');
  var groups = document.querySelectorAll('[data-group]');
  var fsel = document.querySelector('[data-fsel]');
  var btn = fsel && fsel.querySelector('.f-sel-btn');
  var list = fsel && fsel.querySelector('.f-sel-list');
  var shade = fsel && fsel.querySelector('.f-sel-shade');
  var cur = fsel && fsel.querySelector('.f-sel-cur');
  var opts = list ? Array.prototype.slice.call(list.querySelectorAll('[role="option"]')) : [];
  function apply(f) {
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-filter') === f)); });
    opts.forEach(function (o) {
      var on = o.getAttribute('data-value') === f;
      o.setAttribute('aria-selected', String(on));
      if (on && cur) cur.textContent = o.textContent;
    });
    groups.forEach(function (g) {
      var show = f === 'all' || g.getAttribute('data-group') === f;
      g.hidden = !show;
      // newly shown sections should not wait for a scroll to reveal
      if (show) g.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
    });
  }
  var bar = document.querySelector('.filters');
  var root = document.documentElement;
  // A zero-height mark just before the bar keeps its place in the page, wherever the bar is pinned.
  var mark = null;
  if (bar) { mark = document.createElement('div'); mark.setAttribute('aria-hidden', 'true'); bar.parentNode.insertBefore(mark, bar); }
  function z() { return window.__z || 1; }
  function hdr() { return parseFloat(getComputedStyle(root).getPropertyValue('--hdr')) || 0; }
  function pins() { return bar && getComputedStyle(bar).position === 'sticky'; }
  function isStuck() { return pins() && mark.getBoundingClientRect().top / z() < hdr(); }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (!bar) return;
      bar.classList.toggle('is-stuck', isStuck());
      root.style.setProperty('--fh', Math.round(bar.getBoundingClientRect().height / z()) + 'px');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  // After a filter is picked while the bar is pinned, bring the first shown group up under the bar:
  // never higher than the point where the bar just pins, so the page above it never peeks out.
  function toResults() {
    if (!isStuck()) return;
    var first = null;
    groups.forEach(function (g) { if (!first && !g.hidden) first = g; });
    if (!first) return;
    var k = z(), y = window.scrollY;
    var pinAt = y + mark.getBoundingClientRect().top - hdr() * k + 1;
    var stuckH = bar.getBoundingClientRect().height;
    var groupAt = y + first.getBoundingClientRect().top - hdr() * k - stuckH;
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(pinAt, groupAt), behavior: calm ? 'auto' : 'smooth' });
  }
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { apply(chip.getAttribute('data-filter')); toResults(); });
  });
  if (!btn || !list) return;

  // Phone "Show" field: a button with a listbox hanging below it. Tapping outside (the
  // transparent full-screen shade) or Escape closes it.
  function setOpen(open, refocus) {
    btn.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
    if (shade) shade.hidden = !open;
    if (open) {
      var sel = list.querySelector('[aria-selected="true"]') || opts[0];
      if (sel) sel.focus({ preventScroll: true });
    } else if (refocus) {
      btn.focus({ preventScroll: true });
    }
  }
  btn.addEventListener('click', function () { setOpen(list.hidden); });
  if (shade) shade.addEventListener('click', function () { setOpen(false); });
  opts.forEach(function (o, i) {
    o.addEventListener('click', function () { apply(o.getAttribute('data-value')); setOpen(false, true); toResults(); });
    o.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        opts[(i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus({ preventScroll: true });
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        opts[e.key === 'Home' ? 0 : opts.length - 1].focus({ preventScroll: true });
      }
    });
  });
  fsel.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !list.hidden) { e.preventDefault(); setOpen(false, true); }
  });
  // Tabbing out of the open list closes it.
  list.addEventListener('focusout', function (e) {
    if (!list.hidden && e.relatedTarget && !fsel.contains(e.relatedTarget)) setOpen(false);
  });
})();
