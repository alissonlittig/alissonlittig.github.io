(function () {
  'use strict';
  // idioma: o mesmo do portfólio (chave 'lang')
  var lang = 'pt';
  try { lang = localStorage.getItem('lang') || ((navigator.language || 'pt').slice(0, 2) === 'en' ? 'en' : 'pt'); } catch (e) {}
  function aplica() {
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.querySelectorAll('.lg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === lang)); });
    var f = document.getElementById('demo');
    if (f) f.title = lang === 'en' ? 'BAGRENATION demo with a fictional room and people' : 'Demonstração do BAGRENATION com sala e pessoas fictícias';
  }
  document.querySelector('.lg').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    lang = b.dataset.l; try { localStorage.setItem('lang', lang); } catch (x) {}
    aplica();
  });
  aplica();

  // a demo roda num "notebook" de 1366x768 e é encolhida para caber na largura da página
  var vista = document.getElementById('vista');
  var frame = document.getElementById('demo');
  var largo = window.matchMedia('(min-width: 761px)');
  function carrega() { if (largo.matches && !frame.getAttribute('src')) frame.setAttribute('src', frame.dataset.src); }
  largo.addEventListener('change', carrega);
  carrega();
  // pausar a animação da demo (WCAG 2.2.2): mesma chave do portfólio ('calmo')
  var pausa = document.getElementById('pausa');
  var calmo = false; try { calmo = localStorage.getItem('calmo') === '1'; } catch (e) {}
  function ctl() { try { return frame.contentWindow && frame.contentWindow.demoControle; } catch (e) { return null; } }
  function pintaPausa() { pausa.setAttribute('aria-pressed', String(calmo)); var c = ctl(); if (c) c.pausa(calmo); }
  pausa.addEventListener('click', function () { calmo = !calmo; try { localStorage.setItem('calmo', calmo ? '1' : '0'); } catch (e) {} pintaPausa(); });
  frame.addEventListener('load', pintaPausa);
  pintaPausa();
  // fora da tela, a demo para de desenhar
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { var c = ctl(); if (c) c.visivel(es[0].isIntersecting); }).observe(frame);
  function escala() { vista.style.setProperty('--s', String(vista.clientWidth / 1366)); }
  if ('ResizeObserver' in window) new ResizeObserver(escala).observe(vista);
  escala();
})();
