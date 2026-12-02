/* 舜王广告·双桥 — 光作版交互 */
(function () {
  var drawer = document.getElementById('drawer');
  var toggle = document.getElementById('navToggle');
  var close = document.getElementById('drawerClose');

  function openDrawer() { drawer.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeDrawer() { drawer.classList.remove('open'); document.body.style.overflow = ''; }

  if (toggle) toggle.addEventListener('click', openDrawer);
  if (close) close.addEventListener('click', closeDrawer);
  if (drawer) drawer.addEventListener('click', function (e) {
    if (e.target === drawer) closeDrawer();
  });
  drawer && drawer.querySelectorAll('nav a').forEach(function (a) {
    a.addEventListener('click', closeDrawer);
  });

  // 首屏整屏幻灯
  var stage = document.getElementById('heroStage');
  if (stage) {
    var slides = Array.prototype.slice.call(stage.querySelectorAll('.hero__slide'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('.hero__dot'));
    var capEl = document.getElementById('heroCap');
    var noEl = document.getElementById('heroNo');
    var copyWrap = document.getElementById('heroCopy');
    var kickerEl = document.getElementById('heroKicker');
    var titleEl = document.getElementById('heroTitle');
    var ledeEl = document.getElementById('heroLede');
    var hero = stage.closest('.hero');
    var cur = 0, timer = null, paused = false, swapTimer = null;

    function paintCopy(i, animate) {
      var s = slides[i];
      if (!kickerEl || !titleEl || !ledeEl) return;
      function apply() {
        kickerEl.textContent = s.getAttribute('data-kicker') || '';
        titleEl.innerHTML = (s.getAttribute('data-t1') || '') + '<br><em>' + (s.getAttribute('data-em') || '') + '</em>';
        ledeEl.textContent = s.getAttribute('data-lede') || '';
      }
      if (swapTimer) clearTimeout(swapTimer);
      if (animate && copyWrap) {
        copyWrap.classList.add('is-switch');
        swapTimer = setTimeout(function () {
          apply();
          copyWrap.classList.remove('is-switch');
          swapTimer = null;
        }, 240);
      } else {
        apply();
      }
    }

    function go(n) {
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('is-on', i === cur); });
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === cur); });
      if (capEl) capEl.textContent = slides[cur].getAttribute('data-cap') || '';
      if (noEl) noEl.textContent = ('0' + (cur + 1)).slice(-2);
      paintCopy(cur, true);
    }
    function play() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { if (!paused) go(cur + 1); }, 6000);
    }
    dots.forEach(function (d) {
      d.addEventListener('click', function () { go(parseInt(d.getAttribute('data-i'), 10)); play(); });
    });
    var prev = document.getElementById('heroPrev');
    var next = document.getElementById('heroNext');
    if (prev) prev.addEventListener('click', function () { go(cur - 1); play(); });
    if (next) next.addEventListener('click', function () { go(cur + 1); play(); });
    if (hero) {
      hero.addEventListener('mouseenter', function () { paused = true; });
      hero.addEventListener('mouseleave', function () { paused = false; });
    }
    // 触摸滑动
    var tx = 0;
    stage.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 45) { go(cur + (dx < 0 ? 1 : -1)); play(); }
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { paused = document.hidden; });
    play();
  }

  // 数字滚动
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    var t0 = performance.now(), dur = 900;
    function tick(now) {
      var p = Math.min(1, (now - t0) / dur);
      var v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = ('0' + v).slice(-2);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  window.setTimeout(function () { counters.forEach(countUp); }, 700);

  // 大图查看器
  var viewer = document.getElementById('viewer');
  var vImg = document.getElementById('viewerImg');
  var vCap = document.getElementById('viewerCap');
  function openViewer(src, title) {
    if (!viewer || !src) return;
    vImg.src = src;
    vImg.alt = title || '';
    vCap.textContent = title || '';
    viewer.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeViewer() {
    viewer.classList.remove('open');
    document.body.style.overflow = '';
  }
  if (viewer) {
    document.getElementById('viewerClose').addEventListener('click', closeViewer);
    viewer.addEventListener('click', function (e) { if (e.target === viewer) closeViewer(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeViewer(); });

    Array.prototype.slice.call(document.querySelectorAll('.pcard')).forEach(function (card) {
      card.addEventListener('click', function () {
        openViewer(card.getAttribute('data-full'), card.getAttribute('data-title'));
      });
    });
    Array.prototype.slice.call(document.querySelectorAll('.case')).forEach(function (c) {
      c.style.cursor = 'zoom-in';
      c.addEventListener('click', function () {
        var im = c.querySelector('img');
        if (!im) return;
        var nm = c.querySelector('.case__name');
        openViewer(im.getAttribute('src'), nm ? nm.textContent : '现场实拍');
      });
    });
  }

  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var ticking = false;
  function inView(el) {
    var r = el.getBoundingClientRect();
    return r.top < window.innerHeight * 0.92 && r.bottom > 0;
  }
  function check() {
    items.forEach(function (el) {
      if (!el.classList.contains('in') && inView(el)) el.classList.add('in');
    });
    ticking = false;
  }
  function onScroll() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(check); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', check);
  check();
  // 兜底：2 秒后确保所有内容可见，避免个别浏览器不触发滚动检测
  window.setTimeout(function () {
    items.forEach(function (el) { el.classList.add('in'); });
  }, 2000);

  // 案例横滑：鼠标拖动
  var rail = document.getElementById('rail');
  if (rail) {
    var down = false, startX = 0, startLeft = 0, moved = 0;
    rail.addEventListener('mousedown', function (e) {
      down = true; moved = 0; startX = e.pageX; startLeft = rail.scrollLeft;
      rail.style.cursor = 'grabbing';
    });
    window.addEventListener('mouseup', function () { down = false; rail.style.cursor = ''; });
    window.addEventListener('mousemove', function (e) {
      if (!down) return;
      e.preventDefault();
      var d = e.pageX - startX;
      if (Math.abs(d) > moved) moved = Math.abs(d);
      rail.scrollLeft = startLeft - d;
    });
    // 拖动后抑制误触链接（当前为 figure，无需处理）
    rail.addEventListener('click', function (e) { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } }, true);
  }

  // 顶部导航高亮当前区块（轻量）
  var sections = ['craft', 'scene', 'products', 'cases', 'process', 'scope', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  if ('IntersectionObserver' in window && sections.length) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) {
          l.style.color = l.getAttribute('href') === '#' + en.target.id ? 'var(--moss)' : '';
          l.style.fontWeight = l.getAttribute('href') === '#' + en.target.id ? '700' : '';
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { io2.observe(s); });
  }
})();
