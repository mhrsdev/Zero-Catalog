// Zero's dot field: round dots on a staggered grid from the top start corner, thinning across the diagonal
// like a halftone (smaller, then gone), mirrored for right to left. Drawn once; with motion allowed it grows
// in from the corner over a second. The top bar gains its hairline after the page scrolls.
(function () {
  var rtl = document.documentElement.dir === 'rtl';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function draw(cv, grow) {
    var box = cv.getBoundingClientRect(); if (!box.width) return;
    var k = Math.min(window.devicePixelRatio || 1, 2);
    var W = Math.round(box.width * k), H = Math.round(box.height * k);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    var g = cv.getContext('2d'); g.clearRect(0, 0, W, H);
    g.fillStyle = getComputedStyle(cv).color;
    var pitch = (+cv.dataset.pitch || 11) * k, row = pitch * Math.sqrt(3) / 2, reach = +((box.width > 760 && cv.dataset.reachWide) || cv.dataset.reach || 1);
    var front = grow * (1.8 + 0.6);
    for (var j = 0, y = pitch * 0.6; y < H; j++, y += row) {
      for (var x = (j % 2 ? pitch / 2 : 0) + pitch * 0.6; x < W; x += pitch) {
        var fx = rtl ? 1 - x / W : x / W, t = (fx + (y / H) * 0.8) / reach;
        if (t >= 1) continue;
        var m = Math.max(0, Math.min(1, (front - t * 1.8) / 0.6));
        var r = pitch * 0.36 * Math.pow(1 - t, 0.9) * m;
        if (r < 0.35 * k) continue;
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
    }
  }

  var canvases = [].slice.call(document.querySelectorAll('canvas[data-field]'));
  function all(p) { canvases.forEach(function (cv) { draw(cv, p); }); }
  if (still || !('IntersectionObserver' in window)) all(1);
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var cv = e.target, t0 = performance.now();
        (function step(now) {
          var p = Math.min(1, (now - t0) / 1100); p = 1 - Math.pow(1 - p, 3);
          draw(cv, p); if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.15 });
    canvases.forEach(function (cv) { draw(cv, 0); io.observe(cv); });
  }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { all(1); }, 150); });

  var bar = document.querySelector('.bar');
  function onScroll() { bar.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
