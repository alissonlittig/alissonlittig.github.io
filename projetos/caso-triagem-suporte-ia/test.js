/* node test.js : testes da logica do case */
var C = require('./logic.js'), assert = require('assert'), ok = 0;
function t(n, f) { f(); ok++; console.log('ok  ' + n); }
t('urgencia critica sempre escala', function () { assert.equal(C.rotear({ categoria: 'duvida', urgencia: 'critica', confianca: 0.99 }, 0.75), 'escalar'); });
t('categoria sensivel nunca vira rascunho direto', function () { C.SENSIVEIS.forEach(function (c) { assert.equal(C.rotear({ categoria: c, urgencia: 'normal', confianca: 0.99 }, 0.5), 'revisao'); }); });
t('confianca abaixo do limiar vai para revisao', function () { assert.equal(C.rotear({ categoria: 'entrega', urgencia: 'normal', confianca: 0.7 }, 0.75), 'revisao'); });
t('confianca acima do limiar gera rascunho', function () { assert.equal(C.rotear({ categoria: 'entrega', urgencia: 'normal', confianca: 0.8 }, 0.75), 'rascunho'); });
t('confianca ausente vai para revisao', function () { assert.equal(C.rotear({ categoria: 'entrega', urgencia: 'normal' }, 0.75), 'revisao'); });
t('240 tickets, deterministicos', function () { var a = C.gerar(), b = C.gerar(); assert.equal(a.length, 240); assert.deepEqual(a, b); });
t('subir o limiar nunca aumenta rascunhos nem erros de rota', function () {
  var tk = C.gerar(), ant = null;
  [0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 0.95].forEach(function (l) { var r = C.resumo(tk, l, C.PREMISSAS); if (ant) { assert.ok(r.rascunho <= ant.rascunho); assert.ok(r.errosRota <= ant.errosRota); } ant = r; assert.equal(r.escalar + r.revisao + r.rascunho, 240); }); });
t('horas dependem so das premissas declaradas', function () { var r = C.resumo(C.gerar(), 0.75, { antes: 10, escalar: 10, revisao: 10, rascunho: 10 }); assert.ok(Math.abs(r.horasAntes - r.horasDepois) < 1e-9); });
var r = C.resumo(C.gerar(), 0.75, C.PREMISSAS); console.log('     limiar 0,75:', JSON.stringify(r));
console.log(ok + ' testes passaram');
