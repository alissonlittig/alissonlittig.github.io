(function () {
  'use strict';
  var C = window.Caso, $ = function (id) { return document.getElementById(id); };
  var lang = (localStorage.getItem('lang-op') || (navigator.language || 'pt').slice(0, 2)) === 'en' ? 'en' : 'pt';
  var tickets = C.gerar(), limiar = 0.75, prem = Object.assign({}, C.PREMISSAS);
  var ROTA = { escalar: ['Escalar (plantão)', 'Escalate (on-call)'], revisao: ['Revisão humana', 'Human review'], rascunho: ['Rascunho para aprovação', 'Draft for approval'] };
  function t(pt, en) { return lang === 'en' ? en : pt; }
  function esc(x) { return String(x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n1(n) { return n.toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function n2(n) { return n.toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  function kpis() {
    var r = C.resumo(tickets, limiar, prem);
    $('kpis').innerHTML =
      '<div class="kpi big"><div class="k">' + t('Horas de triagem em 240 tickets', 'Triage hours over 240 tickets') + '</div><div class="v">' + n1(r.horasAntes) + ' → ' + n1(r.horasDepois) + ' h</div><div class="s">' + t('queda de ', 'drop of ') + Math.round(r.economia * 100) + '% · ' + t('com as premissas da seção 2', 'with the assumptions in section 2') + '</div></div>' +
      '<div class="kpi"><div class="k">' + t('Vão para uma pessoa decidir', 'Go to a person to decide') + '</div><div class="v">' + (r.revisao + r.escalar) + '</div><div class="s">' + r.revisao + ' ' + t('revisão', 'review') + ' · ' + r.escalar + ' ' + t('críticos', 'critical') + '</div></div>' +
      '<div class="kpi"><div class="k">' + t('Erros de rota que passam', 'Routing errors that slip through') + '</div><div class="v">' + r.errosRota + '</div><div class="s">' + t('de ', 'out of ') + r.rascunho + ' ' + t('rascunhos; sempre passam por aprovação', 'drafts; all still go through approval') + '</div></div>';
  }
  function tabela() {
    var ls = [0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95];
    $('tab').innerHTML = '<table><thead><tr><th>' + t('Limiar', 'Threshold') + '</th><th>' + t('Rascunho', 'Draft') + '</th><th>' + t('Revisão', 'Review') + '</th><th>' + t('Erros de rota', 'Routing errors') + '</th><th>' + t('Revisão desnecessária', 'Unneeded review') + '</th><th>' + t('Horas', 'Hours') + '</th></tr></thead><tbody>' +
      ls.map(function (l) { var r = C.resumo(tickets, l, prem); return '<tr' + (Math.abs(l - limiar) < 1e-9 ? ' class="on"' : '') + '><td class="mono">' + n2(l) + '</td><td class="mono">' + r.rascunho + '</td><td class="mono">' + r.revisao + '</td><td class="mono">' + r.errosRota + '</td><td class="mono">' + r.revisaoDesnec + '</td><td class="mono">' + n1(r.horasDepois) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  var amostra = [];
  (function () { var vistos = {}; tickets.forEach(function (x) { var k = x.urgencia === 'critica' ? 'crit' : x.categoria; if (!vistos[k] && amostra.length < 8) { vistos[k] = 1; amostra.push(x); } }); })();
  function opcoes() {
    $('tk').innerHTML = amostra.map(function (x, i) { return '<option value="' + i + '">' + esc(x.id) + ' · ' + esc(x.texto.slice(0, 60)) + '</option>'; }).join('');
  }
  function ticket() {
    var x = amostra[+$('tk').value || 0], rota = C.rotear(x, limiar);
    var json = JSON.stringify({ categoria: x.categoria, urgencia: x.urgencia, confianca: x.confianca }, null, 2);
    var why = x.urgencia === 'critica' ? t('urgência crítica', 'critical urgency') : C.SENSIVEIS.indexOf(x.categoria) >= 0 ? t('categoria sensível', 'sensitive category') : x.confianca < limiar ? t('confiança ' + n2(x.confianca) + ' abaixo de ' + n2(limiar), 'confidence ' + n2(x.confianca) + ' below ' + n2(limiar)) : t('confiança ' + n2(x.confianca) + ' acima de ' + n2(limiar), 'confidence ' + n2(x.confianca) + ' above ' + n2(limiar));
    var certo = x.categoria === x.verdade;
    $('tkv').innerHTML = '<div class="box"><h3>' + t('Ticket', 'Ticket') + '</h3>' + esc(x.texto) + '<br><br><h3>' + t('Saída simulada do modelo', 'Simulated model output') + '</h3><pre>' + esc(json) + '</pre></div>' +
      '<div class="box"><h3>' + t('Rota', 'Route') + '</h3><b>' + t(ROTA[rota][0], ROTA[rota][1]) + '</b> · ' + why + '<br><br><h3>' + t('Categoria verdadeira (gabarito)', 'True category (answer key)') + '</h3>' + esc(x.verdade) + ' · ' + (certo ? t('o modelo acertou', 'the model was right') : t('o modelo errou', 'the model was wrong')) + (rota === 'rascunho' ? '<br><br><h3>' + t('Rascunho', 'Draft') + '</h3>' + esc(C.RASCUNHO[x.categoria]) : '') + '</div>';
  }
  function all() {
    document.documentElement.setAttribute('data-lang', lang); document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.querySelectorAll('.lg button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === lang); });
    document.querySelectorAll('[data-en-aria]').forEach(function (n) { if (!n.dataset.pt) n.dataset.pt = n.getAttribute('aria-label'); n.setAttribute('aria-label', lang === 'en' ? n.dataset.enAria : n.dataset.pt); });
    $('limv').textContent = n2(limiar); kpis(); tabela(); ticket();
  }
  document.querySelector('.lg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; lang = b.dataset.l; try { localStorage.setItem('lang-op', lang); } catch (x) {} all(); });
  $('lim').addEventListener('input', function () { limiar = Math.round(parseFloat(this.value) * 100) / 100; all(); });
  ['antes', 'escalar', 'revisao', 'rascunho'].forEach(function (k) {
    var el = $('p-' + k); el.value = prem[k];
    el.addEventListener('input', function () { var v = parseFloat(el.value.replace(',', '.')); prem[k] = isNaN(v) || v < 0 ? 0 : v; kpis(); tabela(); });
  });
  $('tk').addEventListener('change', ticket);
  opcoes(); all();
})();
