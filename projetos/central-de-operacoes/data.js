/* Dados 100% ficticios de uma loja inventada ("Entrega Norte"). Semente fixa: mesma semana, mesmos defeitos. */
(function (root) {
  'use strict';
  var CIDADES = [['Curitiba', 'PR'], ['Londrina', 'PR'], ['Joinville', 'SC'], ['Porto Alegre', 'RS'], ['Campinas', 'SP'], ['Belo Horizonte', 'MG'], ['Salvador', 'BA'], ['Recife', 'PE'], ['Goiania', 'GO'], ['Florianopolis', 'SC']];
  var CANAIS = ['site', 'marketplace', 'whatsapp'];
  var SEMANAS = [
    { n: 44, ini: '2026-10-26', qtd: 138, taxa: 0.04, imp: 0 },
    { n: 45, ini: '2026-11-02', qtd: 151, taxa: 0.05, imp: 0 },
    { n: 46, ini: '2026-11-09', qtd: 146, taxa: 0.11, imp: 1 },
    { n: 47, ini: '2026-11-16', qtd: 149, taxa: 0.045, imp: 0 }
  ];
  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function add(d, k) { return new Date(Date.parse(d) + k * 864e5).toISOString().slice(0, 10); }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }

  function gerar(si) {
    var S = SEMANAS[si], r = rng(4400 + S.n), rows = [], i, k;
    for (i = 0; i < S.qtd; i++) {
      var cid = pick(r, CIDADES), cri = add(S.ini, Math.floor(r() * 7)), prazo = 3 + Math.floor(r() * 4);
      var itens = 1 + Math.floor(r() * 4), sub = Math.round((40 + r() * 260) * itens * 100) / 100, fre = Math.round((9 + r() * 28) * 100) / 100;
      var st = pick(r, ['entregue', 'entregue', 'entregue', 'enviado', 'separado', 'novo', 'cancelado']);
      var env = '', ent = '';
      if (st === 'enviado' || st === 'entregue') env = add(cri, 1 + Math.floor(r() * 2));
      if (st === 'entregue') ent = add(env, 1 + Math.floor(r() * (prazo - 1)));
      rows.push({ id: 'P' + S.n + String(1000 + i), criado: cri, cliente: 'Cliente ' + (100 + Math.floor(r() * 400)), cidade: cid[0], uf: cid[1],
        canal: pick(r, CANAIS), status: st, itens: itens, subtotal: sub.toFixed(2), frete: fre.toFixed(2), total: (sub + fre).toFixed(2),
        enviado_em: env, entregue_em: ent, prazo_dias: prazo });
    }
    /* defeitos injetados; na semana 46 uma importacao quebrada soma mais 14 */
    var nDef = Math.round(S.qtd * S.taxa), d;
    for (d = 0; d < nDef; d++) {
      var x = rows[Math.floor(r() * rows.length)], t = d % 9;
      if (t === 0) x.id = rows[Math.floor(r() * rows.length)].id;
      else if (t === 1) x.cidade = '';
      else if (t === 2) x.status = pick(r, ['entreguee', 'ok', 'Pendente']);
      else if (t === 3) x.total = (parseFloat(x.total) + 12.5).toFixed(2);
      else if (t === 4) x.total = '-' + x.total;
      else if (t === 5 && x.enviado_em) x.enviado_em = add(x.criado, -2);
      else if (t === 6) { x.status = 'entregue'; x.entregue_em = ''; }
      else if (t === 7) x.uf = pick(r, ['PRR', 'XX', 'S']);
      else if (t === 8) { x.subtotal = (parseFloat(x.subtotal) * 100).toFixed(2); x.total = (parseFloat(x.subtotal) + parseFloat(x.frete)).toFixed(2); }
    }
    if (S.imp) { for (k = 0; k < 14; k++) { var y = rows[Math.floor(r() * rows.length)]; y.status = 'entreguee'; y.uf = 'PRR'; } }
    return rows;
  }
  root.Dados = { SEMANAS: SEMANAS, gerar: gerar };
  if (typeof module !== 'undefined') module.exports = root.Dados;
})(typeof window !== 'undefined' ? window : globalThis);
