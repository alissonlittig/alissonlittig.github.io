/* node build-workflow.js : gera workflow.json (importavel no n8n) com o MESMO codigo de roteamento de logic.js. Sem credenciais. */
var fs = require('fs');
var codeRotear = [
  "const LIMIAR = Number($env.LIMIAR_CONFIANCA || 0.75);",
  "const SENSIVEIS = ['cobranca', 'acesso', 'cancelamento'];",
  "let t;",
  "try { t = JSON.parse($json.choices?.[0]?.message?.content ?? $json.resposta); } catch (e) { t = {}; }",
  "const validas = ['cobranca', 'acesso', 'entrega', 'duvida', 'cancelamento', 'elogio'];",
  "if (!validas.includes(t.categoria)) { t = { categoria: 'desconhecida', urgencia: 'normal', confianca: 0 }; }",
  "let rota = 'rascunho';",
  "if (t.urgencia === 'critica') rota = 'escalar';",
  "else if (SENSIVEIS.includes(t.categoria)) rota = 'revisao';",
  "else if (!(t.confianca >= LIMIAR)) rota = 'revisao';",
  "return [{ json: { ...$('Normalizar').item.json, ...t, rota, limiar: LIMIAR, em: new Date().toISOString() } }];"
].join('\n');

var codeNormalizar = [
  "const b = $json.body || $json;",
  "return [{ json: { ticket_id: String(b.id || '').trim(), texto: String(b.texto || '').slice(0, 2000), canal: b.canal || 'email' } }];"
].join('\n');

var prompt = "Voce classifica tickets de suporte. Responda SO um JSON: {\"categoria\": cobranca|acesso|entrega|duvida|cancelamento|elogio, \"urgencia\": normal|critica, \"confianca\": 0 a 1, \"resumo\": \"1 frase\"}. Urgencia critica = sistema fora do ar ou prazo legal hoje. Ticket: ";

function no(nome, tipo, x, y, params, ver, nota) { var n = { parameters: params || {}, id: nome.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: nome, type: tipo, typeVersion: ver || 1, position: [x, y] }; if (nota) { n.notes = nota; n.notesInFlow = true; } return n; }

var nodes = [
  no('Webhook: novo ticket', 'n8n-nodes-base.webhook', 0, 200, { httpMethod: 'POST', path: 'triagem-ticket', options: {} }, 2, 'Recebe {id, texto, canal}. Sem credenciais.'),
  no('Normalizar', 'n8n-nodes-base.code', 220, 200, { jsCode: codeNormalizar }, 2),
  no('LLM: classificar (JSON)', 'n8n-nodes-base.httpRequest', 440, 200, { method: 'POST', url: '={{ $env.LLM_URL }}', sendBody: true, specifyBody: 'json', jsonBody: '={{ JSON.stringify({ model: $env.LLM_MODEL, temperature: 0, response_format: { type: "json_object" }, messages: [{ role: "user", content: ' + JSON.stringify(prompt) + ' + $json.texto }] }) }}', options: { timeout: 20000 } }, 4.2, 'Endereco e modelo vem de variaveis de ambiente. Troque por qualquer API compativel.'),
  no('Validar e rotear', 'n8n-nodes-base.code', 660, 200, { jsCode: codeRotear }, 2, 'Saida invalida do modelo vira revisao humana, nunca erro silencioso.'),
  no('Switch: rota', 'n8n-nodes-base.switch', 880, 200, { rules: { values: ['escalar', 'revisao', 'rascunho'].map(function (v, i) { return { conditions: { options: { caseSensitive: true, typeValidation: 'strict' }, combinator: 'and', conditions: [{ leftValue: '={{ $json.rota }}', rightValue: v, operator: { type: 'string', operation: 'equals' } }] }, renameOutput: true, outputKey: v }; }) }, options: {} }, 3.2),
  no('Escalar: alerta ao plantao', 'n8n-nodes-base.httpRequest', 1120, 60, { method: 'POST', url: '={{ $env.ALERTA_URL }}', sendBody: true, specifyBody: 'json', jsonBody: '={{ JSON.stringify({ text: "Ticket critico " + $json.ticket_id + ": " + $json.resumo }) }}' }, 4.2, 'Substitua pelo canal do plantao.'),
  no('Fila humana: classificar e responder', 'n8n-nodes-base.noOp', 1120, 200, {}, 1, 'Cria a tarefa para uma pessoa com a sugestao do modelo.'),
  no('Rascunho para aprovacao', 'n8n-nodes-base.noOp', 1120, 340, {}, 1, 'Gera o rascunho; a pessoa aprova, edita ou descarta. A IA nao envia.'),
  no('Registrar no log', 'n8n-nodes-base.noOp', 1360, 200, {}, 1, 'Uma linha por ticket: id, categoria, confianca, rota, limiar, hora. Base da auditoria semanal.')
];
function lig(a, b, i) { return { node: b, type: 'main', index: i || 0 }; }
var connections = {
  'Webhook: novo ticket': { main: [[lig(0, 'Normalizar')]] },
  'Normalizar': { main: [[lig(0, 'LLM: classificar (JSON)')]] },
  'LLM: classificar (JSON)': { main: [[lig(0, 'Validar e rotear')]] },
  'Validar e rotear': { main: [[lig(0, 'Switch: rota')]] },
  'Switch: rota': { main: [[lig(0, 'Escalar: alerta ao plantao')], [lig(0, 'Fila humana: classificar e responder')], [lig(0, 'Rascunho para aprovacao')]] },
  'Escalar: alerta ao plantao': { main: [[lig(0, 'Registrar no log')]] },
  'Fila humana: classificar e responder': { main: [[lig(0, 'Registrar no log')]] },
  'Rascunho para aprovacao': { main: [[lig(0, 'Registrar no log')]] }
};
var wf = { name: 'Triagem de suporte com IA e revisao humana', nodes: nodes, connections: connections, settings: { executionOrder: 'v1' }, active: false, pinData: {} };
fs.writeFileSync(__dirname + '/workflow.json', JSON.stringify(wf, null, 2) + '\n');
console.log('workflow.json: ' + nodes.length + ' nos');
