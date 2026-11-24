/* Motor de regras da Central de Operacoes. Sem dependencias; roda no navegador e no Node (teste). Dados ficticios. */
(function (root) {
  'use strict';
  var STATUS = ['novo', 'separado', 'enviado', 'entregue', 'cancelado'];
  var UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
  var COLS = ['id', 'criado', 'cliente', 'cidade', 'uf', 'canal', 'status', 'itens', 'subtotal', 'frete', 'total', 'enviado_em', 'entregue_em', 'prazo_dias'];
  var PESO = { alta: 1, media: 0.5, baixa: 0.2 };

  function dias(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
  function num(x) { var n = parseFloat(String(x).replace(',', '.')); return isNaN(n) ? NaN : n; }
  function vazio(x) { return x === undefined || x === null || String(x).trim() === ''; }
  function dataOk(x) { return /^\d{4}-\d{2}-\d{2}$/.test(x) && !isNaN(Date.parse(x)); }

  function parseCSV(text) {
    var rows = [], row = [], cur = '', q = false, i, c;
    text = String(text).replace(/^﻿/, '');
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c !== '\r') cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    if (!rows.length) return { cols: [], rows: [] };
    var cols = rows[0].map(function (s) { return s.trim().toLowerCase(); });
    var out = rows.slice(1).filter(function (r) { return r.join('').trim() !== ''; }).map(function (r) {
      var o = {}; cols.forEach(function (k, j) { o[k] = r[j] === undefined ? '' : r[j]; }); return o;
    });
    return { cols: cols, rows: out };
  }

  function toCSV(rows) {
    function esc(v) { v = v === undefined || v === null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    return COLS.join(',') + '\n' + rows.map(function (r) { return COLS.map(function (k) { return esc(r[k]); }).join(','); }).join('\n') + '\n';
  }

  function hash(text) { var h = 2166136261, i; for (i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('00000000' + h.toString(16)).slice(-8); }

  function mediana(a) { var s = a.slice().sort(function (x, y) { return x - y; }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }

  /* cada regra: falha(row, ctx) -> true se o registro FALHA */
  var REGRAS = [
    { id: 'R01', sev: 'alta', pt: 'ID de pedido duplicado', en: 'Duplicate order ID',
      ptWhy: 'O mesmo pedido entra duas vezes e a receita e o estoque contam em dobro.', enWhy: 'The same order enters twice and revenue and stock are counted double.',
      ptFix: 'Manter o registro mais recente e apagar o outro na origem.', enFix: 'Keep the latest record and remove the other at the source.',
      falha: function (r, c) { return c.contagemId[r.id] > 1; } },
    { id: 'R02', sev: 'media', pt: 'Cliente ou cidade em branco', en: 'Customer or city blank',
      ptWhy: 'Sem cidade a rota e o frete não fecham; sem cliente não há como avisar um atraso.', enWhy: 'Without a city the route and freight do not add up; without a customer there is nobody to notify.',
      ptFix: 'Devolver ao canal de venda para completar o cadastro.', enFix: 'Send back to the sales channel to complete the record.',
      falha: function (r) { return vazio(r.cliente) || vazio(r.cidade); } },
    { id: 'R03', sev: 'alta', pt: 'Status fora da lista aprovada', en: 'Status outside the approved list',
      ptWhy: 'Um status como "entreguee" ou "ok" não entra em nenhum filtro e some do acompanhamento.', enWhy: 'A status such as "entreguee" or "ok" matches no filter and drops out of tracking.',
      ptFix: 'Mapear para um dos 5 status: novo, separado, enviado, entregue, cancelado.', enFix: 'Map to one of the 5 statuses: novo, separado, enviado, entregue, cancelado.',
      falha: function (r) { return STATUS.indexOf(String(r.status).trim().toLowerCase()) < 0; } },
    { id: 'R04', sev: 'alta', pt: 'Total diferente de subtotal + frete', en: 'Total differs from subtotal + freight',
      ptWhy: 'A conta do pedido não fecha; o faturamento do relatório fica errado.', enWhy: 'The order maths does not close; the report revenue is wrong.',
      ptFix: 'Recalcular o total na origem e conferir desconto ou taxa não lançados.', enFix: 'Recompute the total at the source and check unposted discounts or fees.',
      falha: function (r) { var s = num(r.subtotal), f = num(r.frete), t = num(r.total); return !isNaN(s) && !isNaN(f) && !isNaN(t) && Math.abs(s + f - t) > 0.01; } },
    { id: 'R05', sev: 'alta', pt: 'Valor zero, negativo ou ilegível', en: 'Zero, negative or unreadable amount',
      ptWhy: 'Estorno sem marca ou célula quebrada derruba a média do ticket.', enWhy: 'An unmarked refund or a broken cell drags the average ticket down.',
      ptFix: 'Separar estornos em outra tabela; corrigir o texto do valor.', enFix: 'Move refunds to another table; fix the amount text.',
      falha: function (r) { var t = num(r.total), s = num(r.subtotal); return isNaN(t) || isNaN(s) || t <= 0 || s <= 0; } },
    { id: 'R06', sev: 'alta', pt: 'Datas fora de ordem', en: 'Dates out of order',
      ptWhy: 'Enviado antes de criado ou entregue antes de enviado: o prazo medido fica negativo.', enWhy: 'Shipped before created or delivered before shipped: the measured lead time goes negative.',
      ptFix: 'Conferir fuso e formato de data na integração com a transportadora.', enFix: 'Check timezone and date format in the carrier integration.',
      falha: function (r) {
        if (!dataOk(r.criado)) return true;
        if (!vazio(r.enviado_em) && (!dataOk(r.enviado_em) || dias(r.criado, r.enviado_em) < 0)) return true;
        if (!vazio(r.entregue_em) && (!dataOk(r.entregue_em) || (dataOk(r.enviado_em) && dias(r.enviado_em, r.entregue_em) < 0))) return true;
        return false; } },
    { id: 'R07', sev: 'media', pt: 'Entregue sem data de entrega', en: 'Delivered without delivery date',
      ptWhy: 'O pedido conta como concluído, mas fica fora do cálculo de prazo.', enWhy: 'The order counts as done but is left out of the lead-time maths.',
      ptFix: 'Buscar a data no rastreio ou voltar o status para enviado.', enFix: 'Fetch the date from tracking or set the status back to shipped.',
      falha: function (r) { return String(r.status).trim().toLowerCase() === 'entregue' && vazio(r.entregue_em); } },
    { id: 'R08', sev: 'baixa', pt: 'Valor muito acima do normal', en: 'Amount far above normal',
      ptWhy: 'Pode ser uma venda grande de verdade ou uma vírgula no lugar errado. Só a revisão humana decide.', enWhy: 'Could be a real large sale or a misplaced decimal. Only a human review decides.',
      ptFix: 'Conferir com o vendedor antes de entrar no relatório.', enFix: 'Check with the seller before it enters the report.',
      falha: function (r, c) { var t = num(r.total); return !isNaN(t) && c.mad > 0 && (0.6745 * (t - c.med)) / c.mad > 3.5; } },
    { id: 'R09', sev: 'media', pt: 'UF inválida', en: 'Invalid state code',
      ptWhy: 'Uma sigla errada ("PRR", "XX") quebra o mapa de entregas por estado.', enWhy: 'A wrong code ("PRR", "XX") breaks the deliveries-by-state map.',
      ptFix: 'Validar a UF contra a lista de 27 siglas no formulário.', enFix: 'Validate the code against the 27-state list in the form.',
      falha: function (r) { return !vazio(r.uf) && UFS.indexOf(String(r.uf).trim().toUpperCase()) < 0; } },
    { id: 'R10', sev: 'media', pt: 'Entrega acima do prazo combinado (SLA)', en: 'Delivery over the agreed lead time (SLA)',
      ptWhy: 'Não é erro de dado, é sinal de operação: o cliente recebeu depois do prometido.', enWhy: 'Not a data error, an operations signal: the customer got it later than promised.',
      ptFix: 'Ver a transportadora e a rota dos casos; avisar o cliente antes que ele pergunte.', enFix: 'Check the carrier and route of the cases; warn the customer before they ask.',
      falha: function (r) { return dataOk(r.criado) && dataOk(r.entregue_em) && !isNaN(num(r.prazo_dias)) && dias(r.criado, r.entregue_em) >= 0 && dias(r.criado, r.entregue_em) > num(r.prazo_dias); } }
  ];

  /* auditar: achados por regra, score (0-100) e checagem de volume contra a semana anterior */
  function auditar(rows, anteriorN) {
    var ctx = { contagemId: {} }, totais = [], i, res = [], pesoReg = [];
    rows.forEach(function (r) { ctx.contagemId[r.id] = (ctx.contagemId[r.id] || 0) + 1; var t = num(r.total); if (!isNaN(t) && t > 0) totais.push(t); });
    ctx.med = totais.length ? mediana(totais) : 0;
    ctx.mad = totais.length ? mediana(totais.map(function (t) { return Math.abs(t - ctx.med); })) : 0;
    for (i = 0; i < rows.length; i++) pesoReg[i] = 0;
    REGRAS.forEach(function (rg) {
      var ids = [], qtd = 0;
      rows.forEach(function (r, k) { if (rg.falha(r, ctx)) { qtd++; if (ids.length < 6) ids.push(r.id || '(sem id)'); if (PESO[rg.sev] > pesoReg[k]) pesoReg[k] = PESO[rg.sev]; } });
      res.push({ id: rg.id, sev: rg.sev, qtd: qtd, ids: ids });
    });
    var perda = pesoReg.reduce(function (a, b) { return a + b; }, 0);
    var score = rows.length ? Math.round((100 - (100 * perda) / rows.length) * 10) / 10 : 0;
    var vol = null;
    if (anteriorN) { var v = Math.round(((rows.length - anteriorN) / anteriorN) * 1000) / 10; vol = { n: rows.length, ant: anteriorN, pct: v, alerta: Math.abs(v) > 30 }; }
    return { n: rows.length, achados: res, score: score, volume: vol, mediana: ctx.med,
      altas: res.filter(function (a) { return a.sev === 'alta'; }).reduce(function (s, a) { return s + a.qtd; }, 0) };
  }

  root.Regras = { REGRAS: REGRAS, STATUS: STATUS, UFS: UFS, COLS: COLS, parseCSV: parseCSV, toCSV: toCSV, auditar: auditar, hash: hash };
  if (typeof module !== 'undefined') module.exports = root.Regras;
})(typeof window !== 'undefined' ? window : globalThis);
