(function () {
  var root = document.documentElement;
  var en = function () { return root.dataset.lang === 'en'; };

  // Reels: toque para tocar; um de cada vez; pausa ao sair da tela
  var vids = [].slice.call(document.querySelectorAll('.reel video'));
  function stopAll(except) {
    vids.forEach(function (v) { if (v !== except && !v.paused) v.pause(); });
  }
  vids.forEach(function (v) {
    var box = v.parentNode, btn = box.querySelector('.rplay');
    function play() {
      stopAll(v);
      v.muted = true;
      v.controls = true;
      box.classList.add('on');
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
    btn.addEventListener('click', play);
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting && !e.target.paused) e.target.pause(); });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { io.observe(v); });
  }
  // se a aba mudar, pausa tudo
  window.addEventListener('hashchange', function () { stopAll(null); });

  // Carrosséis
  [].slice.call(document.querySelectorAll('.post')).forEach(function (fig) {
    var car = fig.querySelector('.car'), tr = car.querySelector('.track');
    var prev = car.querySelector('.cprev'), next = car.querySelector('.cnext'), cnt = car.querySelector('.ccount');
    var n = +fig.dataset.n, i = 0;
    function upd() {
      i = Math.round(tr.scrollLeft / tr.clientWidth);
      i = Math.max(0, Math.min(n - 1, i));
      cnt.textContent = (i + 1) + '/' + n;
      prev.disabled = i === 0; next.disabled = i === n - 1;
    }
    function go(k) {
      var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
      tr.scrollTo({ left: k * tr.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { go(Math.max(0, i - 1)); });
    next.addEventListener('click', function () { go(Math.min(n - 1, i + 1)); });
    tr.addEventListener('scroll', function () { window.requestAnimationFrame(upd); }, { passive: true });
    tr.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(Math.min(n - 1, i + 1)); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(Math.max(0, i - 1)); }
    });
  });

  // YouTube: nenhum iframe até o toque; preconnect só ao passar o mouse
  var pre = false;
  function preconnect() {
    if (pre) return; pre = true;
    ['https://www.youtube-nocookie.com', 'https://i.ytimg.com'].forEach(function (h) {
      var l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; document.head.appendChild(l);
    });
  }
  [].slice.call(document.querySelectorAll('.ytb')).forEach(function (b) {
    b.addEventListener('pointerenter', preconnect, { once: true });
    b.addEventListener('click', function () {
      var f = document.createElement('iframe'), fig = b.parentNode;
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.id + '?autoplay=1&playsinline=1&rel=0';
      f.title = b.getAttribute('aria-label').replace(/^[^:]+: /, '');
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.className = 'vframe';
      fig.replaceChild(f, b);
      f.focus();
    });
  });
})();
