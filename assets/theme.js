(function () {
  function getTheme() {
    return document.documentElement.getAttribute('data-theme')
      || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }

  function initBulbToggle() {
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      btn.classList.add('pulling');
      setTimeout(function () {
        var next = getTheme() === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('mh-theme', next);
      }, 90);
      setTimeout(function () { btn.classList.remove('pulling'); }, 260);
    });
  }

  function initLikeButtons() {
    var buttons = document.querySelectorAll('.like-btn');
    buttons.forEach(function (btn) {
      var id = btn.getAttribute('data-like-id');
      if (!id) return;
      var key = 'mh-like-' + id;
      var countEl = btn.querySelector('.like-count');
      var heartEl = btn.querySelector('.heart');
      var baseCount = parseInt(btn.getAttribute('data-base-count') || '0', 10);

      function render() {
        var liked = localStorage.getItem(key) === '1';
        btn.classList.toggle('liked', liked);
        if (heartEl) heartEl.textContent = liked ? '❤️' : '🤍';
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
    initBulbToggle();
    initLikeButtons();
    initContactPopover();
  });
})();
