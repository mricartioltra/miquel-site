/* Miquel Ricart — site behaviour, shared by every page.
   1. Light/dark switch (remembers the choice, otherwise follows the device)
   2. Badge flip (front ↔ back)
   3. Footer year
   The <head> of each page also has a 1-line script that sets the theme
   before the page paints, so there is no white flash in dark mode. */
(function () {
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function stored() { try { return localStorage.getItem('theme'); } catch (e) { return null; } }
  function store(t) { try { localStorage.setItem('theme', t); } catch (e) {} }

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    var dark = theme === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      var label = dark ? 'Switch to light mode' : 'Switch to dark mode';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      btn.setAttribute('aria-pressed', String(dark));
    });
  }

  // 1 · theme
  apply(root.getAttribute('data-theme') || (media && media.matches ? 'dark' : 'light'));
  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      store(next);
      apply(next);
    });
  });
  if (media && media.addEventListener) {
    media.addEventListener('change', function (e) {
      if (!stored()) apply(e.matches ? 'dark' : 'light');   // follow the device until the visitor picks
    });
  }

  // 2 · badge flip
  document.querySelectorAll('[data-badge]').forEach(function (badge) {
    var front = badge.querySelector('.badge-front');
    var back = badge.querySelector('.badge-back');
    if (back) back.inert = true;
    badge.querySelectorAll('[data-flip]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var flipped = badge.classList.toggle('is-flipped');
        if (front) front.inert = flipped;
        if (back) back.inert = !flipped;
        var target = (flipped ? back : front).querySelector('[data-flip]');
        if (target) target.focus({ preventScroll: true });
      });
    });
  });

  // 3 · footer year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
