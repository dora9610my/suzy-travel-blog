/* Scroll-triggered reveal: elements fade in (translateY 20px -> 0, opacity 0 -> 1)
   as they enter the viewport. Uses IntersectionObserver, no libraries.
   Elements that enter together are staggered so they appear one after another. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduce) return;   // content simply stays visible

  var STEP = 100;      // ms between elements revealed in the same batch
  var MAX_STEPS = 7;   // cap so a long batch never feels slow
  var DURATION = 800;  // ms, keep in sync with the CSS below

  // What to animate (works across the home, blog and about pages)
  var TARGETS = [
    '.hero-inner > *',            // home hero
    '.hero > :not(.hero-inner)',  // about hero (avatar, label, name, tagline)
    '.page-head > *',             // blog header
    '.section-head',              // home section titles
    '.filters', '.map-wrap',
    '.post',                      // blog cards (home + blog page)
    '.about-inner > *',           // home about strip
    '.section > h2', '.bio p',    // about page
    '.stat',
    '.join-inner > :not(.error):not(.success)'
  ].join(',');

  // Hide targets from the very first paint (script runs in <head>), but only when JS is on
  document.documentElement.classList.add('js');
  var style = document.createElement('style');
  style.textContent =
    '.js :is(' + TARGETS + '):not(.is-done){transition:opacity ' + DURATION + 'ms ease,transform ' + DURATION + 'ms cubic-bezier(.22,.61,.36,1)}' +
    '.js :is(' + TARGETS + '):not(.is-visible):not(.is-done){opacity:0;transform:translateY(20px)}';
  document.head.appendChild(style);

  function finish(el) {
    el.classList.add('is-done');          // hand the element back to its own styles (hover effects etc.)
    el.style.transitionDelay = '';
  }

  var io = new IntersectionObserver(function (entries) {
    var batch = entries.filter(function (e) { return e.isIntersecting; });
    batch.sort(function (a, b) {          // top-to-bottom, then left-to-right
      var A = a.boundingClientRect, B = b.boundingClientRect;
      return (Math.round(A.top / 10) - Math.round(B.top / 10)) || (A.left - B.left);
    });
    batch.forEach(function (entry, i) {
      var el = entry.target, delay = Math.min(i, MAX_STEPS) * STEP;
      io.unobserve(el);
      el.style.transitionDelay = delay + 'ms';
      // next frame so the hidden state is committed before we flip to visible
      requestAnimationFrame(function () { el.classList.add('is-visible'); });
      var done = false;
      function end() { if (!done) { done = true; finish(el); } }
      el.addEventListener('transitionend', function (ev) { if (ev.target === el && ev.propertyName === 'opacity') end(); });
      setTimeout(end, delay + DURATION + 400);   // fallback if transitionend never fires
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll(TARGETS).forEach(function (el) { io.observe(el); });
  });
})();
