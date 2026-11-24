/* node test.js : testes do motor de regras (sem dependencias) */
var R = require('./rules.js'), D = require('./data.js'), assert = require('assert'), ok = 0;
function t(nome, fn) { fn(); ok++; console.log('ok  ' + nome); }
function achado(res, id) { return res.achados.filter(function (a) { return a.id === id; })[0]; }
var base = { id: 'A1', criado: '2026-11-02', cliente: 'Cliente 1', cidade: 'Curitiba', uf: 'PR', canal: 'site', status: 'entregue', itens: 1, subtotal: '100.00', frete: '10.00', total: '110.00', enviado_em: '2026-11-03', entregue_em: '2026-11-05', prazo_dias: 5 };
function com(o) { return Object.assign({}, base, o); }
t('linha limpa nao falha em nenhuma regra', function () { var r = R.auditar([base]); assert.equal(r.score, 100); r.achados.forEach(function (a) { assert.equal(a.qtd, 0, a.id); }); });
t('R01 duplicado', function () { assert.equal(achado(R.auditar([base, com({})]), 'R01').qtd, 2); });
t('R02 cidade vazia', function () { assert.equal(achado(R.auditar([com({ cidade: '' })]), 'R02').qtd, 1); });
t('R03 status invalido', function () { assert.equal(achado(R.auditar([com({ status: 'entreguee' })]), 'R03').qtd, 1); });
t('R04 total nao fecha', function () { assert.equal(achado(R.auditar([com({ total: '125.00' })]), 'R04').qtd, 1); });
t('R05 valor negativo', function () { assert.equal(achado(R.auditar([com({ total: '-110.00' })]), 'R05').qtd, 1); });
t('R06 entrega antes do envio', function () { assert.equal(achado(R.auditar([com({ entregue_em: '2026-11-01' })]), 'R06').qtd, 1); });
t('R07 entregue sem data', function () { assert.equal(achado(R.auditar([com({ entregue_em: '' })]), 'R07').qtd, 1); });
t('R09 UF invalida', function () { assert.equal(achado(R.auditar([com({ uf: 'PRR' })]), 'R09').qtd, 1); });
t('R10 SLA estourado', function () { assert.equal(achado(R.auditar([com({ prazo_dias: 2 })]), 'R10').qtd, 1); });
t('R08 outlier so com massa de dados', function () {
  var rows = []; for (var i = 0; i < 30; i++) rows.push(com({ id: 'X' + i, subtotal: String(90 + i), total: String(100 + i), frete: '10' }));
  rows.push(com({ id: 'GRANDE', subtotal: '129000', total: '129010', frete: '10' }));
  var r = R.auditar(rows); assert.deepEqual(achado(r, 'R08').ids, ['GRANDE']); });
t('volume vs semana anterior', function () { var r = R.auditar([base], 10); assert.equal(r.volume.alerta, true); });
t('CSV ida e volta', function () { var d = D.gerar(0), c = R.parseCSV(R.toCSV(d)); assert.equal(c.rows.length, d.length); assert.equal(R.auditar(c.rows).score, R.auditar(d).score); });
t('dados: semanas deterministicas e a 46 e a pior', function () {
  var s = [0, 1, 2, 3].map(function (i) { return R.auditar(D.gerar(i)).score; });
  assert.deepEqual(s, [0, 1, 2, 3].map(function (i) { return R.auditar(D.gerar(i)).score; }));
  assert.ok(s[2] < s[0] && s[2] < s[1] && s[2] < s[3], JSON.stringify(s)); console.log('     scores', s.join(' / ')); });
console.log(ok + ' testes passaram');
