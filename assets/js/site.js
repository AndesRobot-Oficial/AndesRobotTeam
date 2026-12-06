// AndesRobot Team: hero slider, animated counters, team filter, compact header on scroll.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Compact sticky header after scrolling
  var header = document.querySelector('header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 60); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Hero slider with dots, arrows and autoplay (pauses on hover/focus)
  var hero = document.querySelector('.hero-slider');
  var slides = hero ? Array.prototype.slice.call(hero.querySelectorAll('.slide')) : [];
  if (slides.length) {
    var current = 0, timer = null, dots = document.createElement('div');
    dots.className = 'slide-dots';
    slides.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      b.addEventListener('click', function () { show(i); restart(); });
      dots.appendChild(b);
    });
    hero.appendChild(dots);
    ['prev', 'next'].forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'slide-arrow slide-' + d;
      b.setAttribute('aria-label', d === 'prev' ? 'Previous slide' : 'Next slide');
      b.innerHTML = d === 'prev' ? '&#8249;' : '&#8250;';
      b.addEventListener('click', function () { show(current + (d === 'prev' ? -1 : 1)); restart(); });
      hero.appendChild(b);
    });
    function show(i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('active', k === current); });
      Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === current); });
    }
    function restart() { clearInterval(timer); if (!reduce) timer = setInterval(function () { show(current + 1); }, 6500); }
    show(0); restart();
    hero.addEventListener('mouseenter', function () { clearInterval(timer); });
    hero.addEventListener('mouseleave', restart);
  }

  // Animated counters (stats strip)
  var nums = document.querySelectorAll('[data-count]');
  function run(el) {
    var end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = null, dur = 1400;
    if (reduce) { el.textContent = end + suf; return; }
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased) + (p === 1 ? suf : '');
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0'; requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  // Team filter by university
  var pills = document.querySelectorAll('[data-team]');
  if (pills.length) {
    var cards = Array.prototype.slice.call(document.querySelectorAll('#miembros .card, #miembros .leader-card'));
    var uniOf = function (c) { return c.querySelector('.uni-unab') ? 'unab' : 'usta'; };
    pills.forEach(function (p) {
      p.addEventListener('click', function () {
        var u = p.dataset.team;
        pills.forEach(function (x) { x.setAttribute('aria-pressed', x === p); });
        cards.forEach(function (c) { c.hidden = !(u === 'all' || uniOf(c) === u); });
        document.querySelectorAll('#miembros .subteam').forEach(function (h) {
          var box = h.nextElementSibling;
          h.hidden = !box.querySelector('.card:not([hidden]), .leader-info') || (box.classList.contains('leader-card') && box.hidden);
          if (!box.classList.contains('leader-card')) h.hidden = !box.querySelector('.card:not([hidden])');
        });
      });
    });
  }
})();
