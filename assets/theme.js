(function () {
  function getTheme() {
    return document.documentElement.getAttribute('data-theme')
      || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }

  function initThemeToggle() {
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var next = getTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('mh-theme', next);
    });
  }

  function initLikeButtons() {
    var buttons = document.querySelectorAll('.like-btn');
    buttons.forEach(function (btn) {
      var id = btn.getAttribute('data-like-id');
      if (!id) return;
      var key = 'mh-like-' + id;
      var countEl = btn.querySelector('.like-count');
      var baseCount = parseInt(btn.getAttribute('data-base-count') || '0', 10);

      function render() {
        var liked = localStorage.getItem(key) === '1';
        btn.classList.toggle('liked', liked);
        if (countEl) countEl.textContent = baseCount + (liked ? 1 : 0);
      }
      render();

      btn.addEventListener('click', function () {
        var liked = localStorage.getItem(key) === '1';
        localStorage.setItem(key, liked ? '0' : '1');
        render();
        btn.classList.remove('pop');
        void btn.offsetWidth;
        btn.classList.add('pop');
      });
    });
  }

  function initScreenCarousels() {
    var carousels = document.querySelectorAll('.screen-carousel');
    carousels.forEach(function (root) {
      var viewport = root.querySelector('.screen-viewport');
      var track = root.querySelector('.screen-track');
      var slides = Array.prototype.slice.call(root.querySelectorAll('.screen-track figure'));
      var dotsWrap = root.querySelector('.screen-dots');
      var captionEl = root.querySelector('.screen-caption');
      if (!track || slides.length === 0) return;

      var index = 0;
      var timer = null;

      function captionOf(slide) {
        var cap = slide.getAttribute('data-caption');
        return cap || '';
      }

      function fixedHeight() {
        if (!viewport) return;
        var ratios = slides.map(function (s) {
          var w = parseFloat(s.getAttribute('data-w'));
          var h = parseFloat(s.getAttribute('data-h'));
          return (w && h) ? h / w : null;
        }).filter(function (r) { return r !== null; });
        if (!ratios.length) return;
        ratios.sort(function (a, b) { return a - b; });
        var mid = Math.floor(ratios.length / 2);
        var median = ratios.length % 2 ? ratios[mid] : (ratios[mid - 1] + ratios[mid]) / 2;
        viewport.style.height = Math.round(viewport.clientWidth * median) + 'px';
      }

      function render() {
        track.style.transform = 'translateX(-' + (index * 100) + '%)';
        if (dotsWrap) {
          Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
            dot.classList.toggle('active', i === index);
          });
        }
        if (captionEl) captionEl.textContent = captionOf(slides[index]);
      }

      function goTo(i) {
        index = (i + slides.length) % slides.length;
        render();
      }

      function next() { goTo(index + 1); }

      function startAuto() {
        if (slides.length < 2) return;
        stopAuto();
        timer = setInterval(next, 3400);
      }
      function stopAuto() {
        if (timer) { clearInterval(timer); timer = null; }
      }

      if (dotsWrap && slides.length > 1) {
        slides.forEach(function (_, i) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.setAttribute('aria-label', (i + 1) + '枚目の画面');
          dot.addEventListener('click', function () {
            goTo(i);
            startAuto();
          });
          dotsWrap.appendChild(dot);
        });
      }

      var startX = null;
      root.addEventListener('touchstart', function (e) {
        startX = e.touches[0].clientX;
        stopAuto();
      }, { passive: true });
      root.addEventListener('touchend', function (e) {
        if (startX === null) return;
        var dx = e.changedTouches[0].clientX - startX;
        if (dx < -30) next();
        else if (dx > 30) goTo(index - 1);
        startX = null;
        startAuto();
      }, { passive: true });

      root.addEventListener('mouseenter', stopAuto);
      root.addEventListener('mouseleave', startAuto);
      window.addEventListener('resize', fixedHeight);

      fixedHeight();
      render();
      startAuto();
    });
  }

  function initContactPopover() {
    var wrap = document.getElementById('contactPopoverWrap');
    if (!wrap) return;
    var btn = document.getElementById('contactBtn');
    var popover = document.getElementById('contactPopover');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      wrap.classList.toggle('open');
    });
    popover.addEventListener('click', function (e) {
      e.stopPropagation();
      var text = popover.getAttribute('data-email');
      try { navigator.clipboard.writeText(text); } catch (err) {}
      var original = popover.textContent;
      popover.textContent = 'コピーしました';
      setTimeout(function () { popover.textContent = original; }, 1400);
    });
    document.addEventListener('click', function () { wrap.classList.remove('open'); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initLikeButtons();
    initScreenCarousels();
    initContactPopover();
  });
})();
