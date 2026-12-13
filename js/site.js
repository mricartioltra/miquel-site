/* ===== EDIT ME: the "Currently" line on the home page =====================
   Change the text between the quotes and save. Any page can show one of
   these with <span data-now="building"></span> (or "training", "reading").
   Leave a value empty ('') to hide that item. */
var NOW = {
  building: 'Agentinc Workflow',
  training: 'Front Lever Pull-ups',
  reading:  'C++ Software Design'
};

/* ===== EDIT ME: the hidden message in the badge barcode ===================
   The barcode on the badge is a real Code 128 barcode: scan it with a phone
   and this text comes out. Keep it short (about 20 characters) so the bars
   stay thick enough to scan, and stick to plain ASCII: letters, digits,
   spaces and punctuation, no accents or emoji. */
var BARCODE = 'Hello, curious mind';

/* Miquel Ricart — site behaviour, shared by every page.
   1. Light/dark switch (remembers the choice, otherwise follows the device)
   2. Menu button on small screens (opens/closes the page links)
   3. Badge flip (front ↔ back)
   4. Footer year
   5. "Currently" values from NOW above
   6. Badge barcode drawn from BARCODE above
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

  // 2 · menu (small screens)
  var navToggle = document.querySelector('[data-nav-toggle]');
  var navLinks = navToggle && document.getElementById(navToggle.getAttribute('aria-controls'));
  if (navLinks) {
    var nav = navToggle.closest('.nav');
    var isOpen = function () { return navToggle.getAttribute('aria-expanded') === 'true'; };
    var setOpen = function (open) {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      navLinks.classList.toggle('is-open', open);
    };
    navToggle.addEventListener('click', function () { setOpen(!isOpen()); });
    document.addEventListener('click', function (e) {
      if (isOpen() && !nav.contains(e.target)) setOpen(false);   // click outside closes it
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) { setOpen(false); navToggle.focus(); }
    });
    var wide = window.matchMedia ? window.matchMedia('(min-width: 900px)') : null;
    if (wide && wide.addEventListener) {
      wide.addEventListener('change', function (e) { if (e.matches) setOpen(false); });
    }
  }

  // 3 · badge flip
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

  // 4 · footer year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // 5 · "Currently" values
  document.querySelectorAll('[data-now]').forEach(function (el) {
    var value = NOW[el.getAttribute('data-now')] || '';
    el.textContent = value;
    if (!value && el.parentElement) el.parentElement.hidden = true;   // hide "reading" etc. when empty
  });

  // 6 · badge barcode (Code 128, character set B)
  // Bar/space widths for symbol values 0–106; 104 is Start B, 106 is Stop.
  var CODE128 = (
    '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 ' +
    '221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 ' +
    '221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 ' +
    '212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 ' +
    '231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 ' +
    '231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 ' +
    '314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 ' +
    '112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 ' +
    '111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 ' +
    '214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 ' +
    '114131 311141 411131 211412 211214 211232 2331112'
  ).split(' ');

  document.querySelectorAll('[data-barcode]').forEach(function (el) {
    var text = String(BARCODE);
    if (text.length > 25) console.warn('BARCODE is ' + text.length + ' characters; above ~20 it may get too thin to scan.');
    var codes = [104];
    for (var i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      if (c < 32 || c > 126) { console.warn('BARCODE: "' + text[i] + '" is not plain ASCII; it becomes "?".'); c = 63; }
      codes.push(c - 32);
    }
    var sum = codes[0];
    for (i = 1; i < codes.length; i++) sum += codes[i] * i;
    codes.push(sum % 103, 106);   // checksum, then Stop

    var x = 0, bars = '';
    codes.forEach(function (code) {
      var widths = CODE128[code];
      for (var j = 0; j < widths.length; j++) {
        var w = +widths[j];
        if (j % 2 === 0) bars += '<rect x="' + x + '" width="' + w + '" height="1"/>';   // even = bar, odd = space
        x += w;
      }
    });
    el.innerHTML = '<svg viewBox="0 0 ' + x + ' 1" preserveAspectRatio="none">' + bars + '</svg>';
    el.classList.add('has-code');
  });
})();
