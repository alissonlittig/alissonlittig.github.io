(function () {
  var telas = document.querySelectorAll(".tela[data-v]");
  function parar(excepto) {
    telas.forEach(function (t) {
      if (t === excepto) return;
      var v = t.querySelector("video");
      if (v && !v.paused) { v.pause(); }
      t.classList.remove("on");
    });
  }
  telas.forEach(function (t) {
    var v = t.querySelector("video");
    var b = t.querySelector(".play");
    function alternar() {
      if (v.paused) {
        parar(t);
        v.muted = false;
        var p = v.play();
        t.classList.add("on");
        if (p && p.catch) p.catch(function () { v.muted = true; v.play(); });
      } else {
        v.pause();
        t.classList.remove("on");
      }
    }
    b.addEventListener("click", alternar);
    v.addEventListener("click", alternar);
    v.addEventListener("ended", function () { t.classList.remove("on"); });
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) {
          var v = e.target.querySelector("video");
          if (v && !v.paused) { v.pause(); e.target.classList.remove("on"); }
        }
      });
    }, { threshold: 0.15 });
    telas.forEach(function (t) { io.observe(t); });
  }
})();
