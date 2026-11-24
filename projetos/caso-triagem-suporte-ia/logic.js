/* Regras de roteamento do case (as mesmas do no "Validar e rotear" do workflow.json) e conjunto de 240 tickets FICTICIOS
   com a saida do modelo SIMULADA por semente fixa. Nenhum LLM real foi chamado para gerar estes numeros. */
(function (root) {
  'use strict';
  var SENSIVEIS = ['cobranca', 'acesso', 'cancelamento'];

  function rotear(t, limiar) {
    if (t.urgencia === 'critica') return 'escalar';
    if (SENSIVEIS.indexOf(t.categoria) >= 0) return 'revisao';
    if (!(t.confianca >= limiar)) return 'revisao';
    return 'rascunho';
  }

  var CATS = {
    cobranca: ['Fui cobrado duas vezes na fatura de novembro, podem estornar uma?', 'O valor do plano veio diferente do que eu contratei.', 'Quero a segunda via do boleto, o de outubro venceu.'],
    acesso: ['Não consigo entrar na minha conta, a senha nova não funciona.', 'Recebi um e-mail de login que eu não pedi, é seguro?', 'Troquei de celular e o código de verificação não chega.'],
    entrega: ['Meu pedido P1042 está parado há 4 dias na transportadora.', 'Onde está meu pacote? O rastreio não atualiza desde sexta.', 'A entrega chegou com a caixa amassada, o que faço?'],
    duvida: ['Vocês têm integração com planilhas?', 'Qual a diferença entre o plano básico e o completo?', 'Dá para usar o painel em mais de um computador?'],
    cancelamento: ['Quero cancelar a assinatura ainda neste mês.', 'Como faço para encerrar minha conta e apagar meus dados?', 'Cancelem meu plano, não estou usando.'],
    elogio: ['Atendimento ótimo ontem, obrigado pela ajuda!', 'Adorei a nova tela de relatórios.', 'Só passando para agradecer, resolveram rápido.']
  };
  var CRITICOS = ['Sistema fora do ar e tenho cliente esperando agora!', 'Não consigo acessar e preciso emitir nota hoje até as 17h.', 'Erro em todas as vendas desde cedo, loja parada.'];
  var RASCUNHO = {
    entrega: 'Olá! Vi que o pedido está sem atualização. Já abri uma consulta com a transportadora e volto aqui com a resposta em até 1 dia útil.',
    duvida: 'Olá! Obrigado pelo interesse. Resumo a diferença entre os planos abaixo e, se quiser, marco uma demonstração curta.',
    elogio: 'Que bom saber disso! Vou repassar o recado para a equipe. Qualquer coisa, é só chamar.',
    cobranca: 'Olá! Entendi a cobrança. Um colega financeiro vai conferir a fatura e responder com o valor correto.',
    acesso: 'Olá! Por segurança, um colega vai confirmar sua identidade antes de qualquer alteração de acesso.',
    cancelamento: 'Olá! Sinto muito ver você partir. Um colega vai confirmar o pedido e explicar os próximos passos.'
  };

  function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function gerar() {
    var r = rng(2411), nomes = Object.keys(CATS), out = [], i;
    for (i = 0; i < 240; i++) {
      var crit = r() < 0.05, verdade = nomes[Math.floor(r() * nomes.length)];
      var texto = crit ? CRITICOS[Math.floor(r() * CRITICOS.length)] : CATS[verdade][Math.floor(r() * 3)];
      if (crit) verdade = 'acesso';
      var conf = Math.round((0.5 + 0.5 * Math.pow(r(), 0.55)) * 100) / 100;
      var pAcerto = 0.55 + 0.45 * Math.pow((conf - 0.5) / 0.5, 0.8);
      var cat = r() < pAcerto ? verdade : nomes[Math.floor(r() * nomes.length)];
      out.push({ id: 'T' + (1001 + i), texto: texto, verdade: verdade, categoria: cat, urgencia: crit ? 'critica' : 'normal', confianca: conf });
    }
    return out;
  }

  /* premissas em minutos por ticket (editaveis na pagina) */
  var PREMISSAS = { antes: 9, escalar: 9, revisao: 5, rascunho: 1.5 };

  function resumo(tickets, limiar, p) {
    var c = { escalar: 0, revisao: 0, rascunho: 0 }, erros = 0, revisaoDesnec = 0;
    tickets.forEach(function (t) {
      var rt = rotear(t, limiar); c[rt]++;
      if (rt === 'rascunho' && t.categoria !== t.verdade) erros++;
      if (rt === 'revisao' && t.categoria === t.verdade && SENSIVEIS.indexOf(t.categoria) < 0) revisaoDesnec++;
    });
    var horasAntes = (tickets.length * p.antes) / 60;
    var horasDepois = (c.escalar * p.escalar + c.revisao * p.revisao + c.rascunho * p.rascunho) / 60;
    return { n: tickets.length, escalar: c.escalar, revisao: c.revisao, rascunho: c.rascunho, errosRota: erros, revisaoDesnec: revisaoDesnec,
      horasAntes: horasAntes, horasDepois: horasDepois, economia: 1 - horasDepois / horasAntes };
  }

  root.Caso = { SENSIVEIS: SENSIVEIS, rotear: rotear, gerar: gerar, resumo: resumo, PREMISSAS: PREMISSAS, RASCUNHO: RASCUNHO };
  if (typeof module !== 'undefined') module.exports = root.Caso;
})(typeof window !== 'undefined' ? window : globalThis);
