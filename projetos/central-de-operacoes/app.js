(function () {
  'use strict';
  var R = window.Regras, D = window.Dados, $ = function (id) { return document.getElementById(id); };
  var META = 90, RETENCAO = 85;
  var lang = (localStorage.getItem('lang-op') || (navigator.language || 'pt').slice(0, 2)) === 'en' ? 'en' : 'pt';
  var sel = 3, custom = null, extraLog = [];
  var semanas = D.SEMANAS.map(function (s, i) { var rows = D.gerar(i), csv = R.toCSV(rows); return { s: s, rows: rows, csv: csv, hash: R.hash(csv) }; });
  semanas.forEach(function (w, i) { w.res = R.auditar(w.rows, i ? semanas[i - 1].rows.length : 0); });

  function t(pt, en) { return lang === 'en' ? en : pt; }
  function esc(x) { return String(x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function f1(n) { return (Math.round(n * 10) / 10).toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function dm(d) { var p = d.split('-'); return lang === 'en' ? p[1] + '/' + p[2] : p[2] + '/' + p[1]; }
  function fim(ini) { return new Date(Date.parse(ini) + 6 * 864e5).toISOString().slice(0, 10); }
  function estado(sc) { return sc >= META ? { c: 'ok', k: 'ok', pt: 'DENTRO DA META', en: 'ON TARGET' } : sc >= RETENCAO ? { c: 'w', k: 'att', pt: 'ATENÇÃO', en: 'ATTENTION' } : { c: 'e', k: 'hold', pt: 'RETIDO PARA REVISÃO', en: 'HELD FOR REVIEW' }; }
  function noPrazo(rows) {
    var ent = rows.filter(function (r) { return r.entregue_em && /^\d{4}/.test(r.criado) && /^\d{4}/.test(r.entregue_em) && !isNaN(Date.parse(r.entregue_em)) && Date.parse(r.entregue_em) >= Date.parse(r.criado); });
    var ok = ent.filter(function (r) { return (Date.parse(r.entregue_em) - Date.parse(r.criado)) / 864e5 <= parseFloat(r.prazo_dias); }).length;
    return { n: ent.length, ok: ok, pct: ent.length ? (100 * ok) / ent.length : 0 };
  }
  function atual() { return custom || semanas[sel]; }
  function rg(id) { return R.REGRAS.filter(function (x) { return x.id === id; })[0]; }

  function renderWeeks() {
    $('weeks').innerHTML = semanas.map(function (w, i) {
      return '<button role="tab" type="button" data-i="' + i + '" aria-selected="' + (!custom && i === sel) + '">' + t('Semana ', 'Week ') + w.s.n + '<small>' + dm(w.s.ini) + ' – ' + dm(fim(w.s.ini)) + '</small></button>';
    }).join('');
  }
  function renderKpis() {
    var w = atual(), r = w.res, e = estado(r.score), p = noPrazo(w.rows);
    var vol = r.volume ? (r.volume.pct > 0 ? '+' : '') + f1(r.volume.pct) + '% ' + t('vs semana anterior', 'vs previous week') : t('primeira semana da série', 'first week of the series');
    $('kpis').innerHTML =
      '<div class="kpi big"><div class="k">' + t('Score de qualidade', 'Quality score') + '</div><div class="v">' + f1(r.score) + '</div><div class="s"><span class="pill ' + e.c + '">' + t(e.pt, e.en) + '</span> ' + t('meta ' + META + ' · retenção abaixo de ' + RETENCAO, 'target ' + META + ' · hold below ' + RETENCAO) + '</div><div class="bar" aria-hidden="true"><i class="' + e.c + '" style="width:' + Math.max(0, Math.min(100, r.score)) + '%"></i></div></div>' +
      '<div class="kpi"><div class="k">' + t('Registros', 'Records') + '</div><div class="v">' + r.n + '</div><div class="s">' + esc(vol) + '</div></div>' +
      '<div class="kpi"><div class="k">' + t('Severidade alta', 'High severity') + '</div><div class="v">' + r.altas + '</div><div class="s">' + t('registros com erro que muda o número do relatório', 'records with an error that changes the report number') + '</div></div>' +
      '<div class="kpi"><div class="k">' + t('Entregas no prazo', 'On-time deliveries') + '</div><div class="v">' + f1(p.pct) + '%</div><div class="s">' + p.ok + ' ' + t('de', 'of') + ' ' + p.n + ' ' + t('entregues', 'delivered') + '</div></div>';
  }
  function renderRegras() {
    var r = atual().res;
    $('regras').innerHTML = r.achados.map(function (a) {
      var d = rg(a.id), ids = a.ids.length ? '<p><b>' + t('Exemplos', 'Examples') + ':</b> <span class="ids">' + a.ids.map(esc).join(', ') + (a.qtd > a.ids.length ? ' …' : '') + '</span></p>' : '';
      return '<details><summary><span class="rid">' + a.id + '</span><span class="nm">' + t(d.pt, d.en) + '</span><span class="sev ' + a.sev + '">' + t({ alta: 'ALTA', media: 'MÉDIA', baixa: 'BAIXA' }[a.sev], { alta: 'HIGH', media: 'MEDIUM', baixa: 'LOW' }[a.sev]) + '</span><span class="qt' + (a.qtd ? '' : ' z') + '">' + a.qtd + '</span></summary><div class="rb"><p><b>' + t('Por que importa', 'Why it matters') + ':</b> ' + t(d.ptWhy, d.enWhy) + '</p><p><b>' + t('Como corrigir', 'How to fix') + ':</b> ' + t(d.ptFix, d.enFix) + '</p>' + ids + '</div></details>';
    }).join('');
  }
  function renderTrend() {
    var W = 320, H = 150, px = 28, top = 14, bot = 112, lo = 70, hi = 100, pts = semanas.map(function (w, i) { return { x: px + i * ((W - 2 * px) / 3), y: bot - ((Math.max(lo, w.res.score) - lo) / (hi - lo)) * (bot - top), s: w.res.score, n: w.s.n }; });
    var my = bot - ((META - lo) / (hi - lo)) * (bot - top);
    var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
    $('trend').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('Score por semana: ', 'Score per week: ') + pts.map(function (p) { return p.n + '=' + f1(p.s); }).join(', ')) + '" width="100%">' +
      '<line x1="' + px + '" x2="' + (W - 8) + '" y1="' + my + '" y2="' + my + '" stroke="#5bd18b" stroke-dasharray="4 4" opacity=".6"/><text x="' + px + '" y="' + (my + 15) + '">' + t('meta ', 'target ') + META + '</text>' +
      '<path d="' + path + '" fill="none" stroke="#a9a9a3" stroke-width="2"/>' +
      pts.map(function (p, i) { var on = !custom && i === sel, c = p.s >= META ? '#5bd18b' : p.s >= RETENCAO ? '#f5c04a' : '#ff6b6b'; return '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (on ? 7 : 5) + '" fill="' + c + '" stroke="' + (on ? '#f2f1ec' : '#151515') + '" stroke-width="2"/><text x="' + p.x + '" y="' + (p.y - 12) + '" text-anchor="middle" style="fill:#f2f1ec">' + f1(p.s) + '</text><text x="' + p.x + '" y="' + (bot + 22) + '" text-anchor="middle">' + t('sem ', 'wk ') + p.n + '</text>'; }).join('') + '</svg>' +
      '<p class="small">' + t('A queda da semana 46 vem de uma importação que gravou "entreguee" e UF "PRR" em 14 pedidos. Na 47 o conserto na origem trouxe o score de volta.', 'The week 46 drop comes from an import that wrote "entreguee" and state "PRR" on 14 orders. In 47 the fix at the source brought the score back.') + '</p>';
  }
  function logEntries() {
    var base = semanas.map(function (w) {
      var e = estado(w.res.score), d = new Date(Date.parse(w.s.ini) + 7 * 864e5).toISOString().slice(0, 10);
      return { quando: d + ' 06:00', arq: 'pedidos_sem' + w.s.n + '.csv', n: w.res.n, h: w.hash, sc: w.res.score, e: e, acao: e.k === 'hold' ? t('relatório retido, e-mail ao responsável', 'report held, e-mail to the owner') : e.k === 'att' ? t('relatório enviado com aviso', 'report sent with a warning') : t('relatório liberado', 'report released') };
    });
    return base.concat(extraLog);
  }
  function renderLog() {
    $('log').innerHTML = logEntries().slice().reverse().map(function (x) {
      return '<div class="le ' + x.e.k + '"><b>' + esc(x.quando) + '</b> ' + esc(x.arq) + '<br>' + x.n + ' ' + t('registros', 'records') + ' · hash ' + esc(x.h) + ' · score ' + f1(x.sc) + '<br>' + esc(x.acao) + '</div>';
    }).join('');
  }
  function relatorio() {
    var w = atual(), r = w.res, e = estado(r.score), p = noPrazo(w.rows), prev = !custom && sel > 0 ? semanas[sel - 1].res : null;
    var tit = custom ? t('CSV colado pelo usuário', 'User-pasted CSV') : t('Semana ', 'Week ') + w.s.n + ' (' + dm(w.s.ini) + ' – ' + dm(fim(w.s.ini)) + '/2026)';
    var top = r.achados.filter(function (a) { return a.qtd; }).sort(function (a, b) { return ({ alta: 0, media: 1, baixa: 2 }[a.sev] - { alta: 0, media: 1, baixa: 2 }[b.sev]) || b.qtd - a.qtd; }).slice(0, 4);
    var L = [];
    L.push(t('RELATÓRIO SEMANAL DE OPERAÇÕES · ', 'WEEKLY OPERATIONS REPORT · ') + tit);
    L.push(t('Fonte: ', 'Source: ') + (custom ? 'csv colado' : 'pedidos_sem' + w.s.n + '.csv') + ' · ' + r.n + ' ' + t('registros', 'records') + ' · hash ' + w.hash + ' · ' + t('dados fictícios', 'fictional data'));
    L.push('');
    L.push(t('1. Qualidade dos dados: ', '1. Data quality: ') + f1(r.score) + '/100 · ' + t(e.pt, e.en) + (prev ? ' · ' + t('variação ', 'change ') + (r.score - prev.score >= 0 ? '+' : '') + f1(r.score - prev.score) + ' ' + t('pts vs semana anterior', 'pts vs previous week') : ''));
    L.push(t('2. Volume: ', '2. Volume: ') + r.n + ' ' + t('pedidos', 'orders') + (r.volume ? ' (' + (r.volume.pct > 0 ? '+' : '') + f1(r.volume.pct) + '%' + (r.volume.alerta ? ' · ' + t('ALERTA: variação acima de 30%', 'ALERT: change above 30%') : '') + ')' : ''));
    L.push(t('3. Entregas no prazo: ', '3. On-time deliveries: ') + f1(p.pct) + '% (' + p.ok + '/' + p.n + ')');
    L.push(t('4. Registros com erro de severidade alta: ', '4. Records with a high-severity error: ') + r.altas);
    L.push('');
    L.push(t('Principais achados:', 'Main findings:'));
    if (!top.length) L.push('- ' + t('nenhum', 'none'));
    top.forEach(function (a) { var d = rg(a.id); L.push('- ' + a.id + ' ' + t(d.pt, d.en) + ': ' + a.qtd + ' (' + a.ids.slice(0, 3).join(', ') + (a.qtd > 3 ? ' …' : '') + ')\n  ' + t('Ação: ', 'Action: ') + t(d.ptFix, d.enFix)); });
    L.push('');
    L.push(e.k === 'hold' ? t('Decisão automática: relatório de receita RETIDO até uma pessoa revisar os achados altos.', 'Automatic decision: revenue report HELD until a person reviews the high findings.') : e.k === 'att' ? t('Decisão automática: relatório liberado com aviso de qualidade.', 'Automatic decision: report released with a quality warning.') : t('Decisão automática: relatório liberado.', 'Automatic decision: report released.'));
    return L.join('\n');
  }
  function renderAll() {
    document.documentElement.setAttribute('data-lang', lang); document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.querySelectorAll('.lg button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === lang); });
    document.querySelectorAll('[data-en-aria]').forEach(function (n) { if (!n.dataset.pt) n.dataset.pt = n.getAttribute('aria-label'); n.setAttribute('aria-label', lang === 'en' ? n.dataset.enAria : n.dataset.pt); });
    $('colunas').textContent = R.COLS.join(', ');
    renderWeeks(); renderKpis(); renderRegras(); renderTrend(); renderLog(); $('relatorio').textContent = relatorio();
  }
  function say(m) { $('msg').textContent = m; setTimeout(function () { $('msg').textContent = ''; }, 2500); }
  function baixar(nome, txt, tipo) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: tipo })); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); }

  $('weeks').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; sel = +b.dataset.i; custom = null; renderAll(); });
  document.querySelector('.lg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; lang = b.dataset.l; try { localStorage.setItem('lang-op', lang); } catch (x) {} renderAll(); });
  $('b-copy').addEventListener('click', function () {
    var txt = $('relatorio').textContent;
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { say(t('Copiado.', 'Copied.')); }, function () { say(t('Não deu para copiar.', 'Could not copy.')); });
    else { var rg2 = document.createRange(); rg2.selectNodeContents($('relatorio')); var s = getSelection(); s.removeAllRanges(); s.addRange(rg2); say(t('Texto selecionado.', 'Text selected.')); }
  });
  $('b-dl').addEventListener('click', function () { baixar('relatorio-semanal.md', $('relatorio').textContent + '\n', 'text/markdown'); say(t('Arquivo baixado.', 'File downloaded.')); });
  $('b-print').addEventListener('click', function () { window.print(); });
  $('b-ex').addEventListener('click', function () { baixar('pedidos_sem' + semanas[sel].s.n + '.csv', semanas[sel].csv, 'text/csv'); });
  $('b-fill').addEventListener('click', function () { $('csv').value = semanas[sel].csv.split('\n').slice(0, 41).join('\n'); say(t('40 linhas coladas. Estrague uma e audite.', '40 rows pasted. Break one and audit.')); });
  $('b-run').addEventListener('click', function () {
    var txt = $('csv').value.trim();
    if (!txt) { say(t('Cole um CSV primeiro.', 'Paste a CSV first.')); return; }
    var p = R.parseCSV(txt), falta = R.COLS.filter(function (c) { return p.cols.indexOf(c) < 0; });
    if (falta.length) { say(t('Faltam colunas: ', 'Missing columns: ') + falta.join(', ')); return; }
    if (!p.rows.length) { say(t('Nenhuma linha de dados.', 'No data rows.')); return; }
    var res = R.auditar(p.rows, 0), h = R.hash(txt), e = estado(res.score), d = new Date();
    custom = { s: { n: 0, ini: d.toISOString().slice(0, 10) }, rows: p.rows, csv: txt, hash: h, res: res };
    extraLog.push({ quando: d.toISOString().slice(0, 16).replace('T', ' '), arq: t('csv colado', 'pasted csv'), n: res.n, h: h, sc: res.score, e: e, acao: e.k === 'hold' ? t('relatório retido', 'report held') : t('relatório liberado', 'report released') });
    renderAll(); $('relatorio-card').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  });
  renderAll();
})();
