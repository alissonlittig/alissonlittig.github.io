# Case: triagem de suporte com IA e revisão humana / Support triage with AI and human review

**PT.** Fluxo n8n de 9 nós: o modelo devolve categoria, urgência e confiança em JSON; 4 regras fixas escolhem a rota (escalar, revisão ou rascunho para aprovação); cobrança, acesso e cancelamento ficam sempre com uma pessoa; a IA nunca envia resposta. A página compara antes e depois e deixa mexer no limiar e nas premissas de tempo.

**EN.** 9-node n8n flow: the model returns category, urgency and confidence as JSON; 4 fixed rules pick the route (escalate, review or draft for approval); billing, access and cancellation always stay with a person; the AI never sends a reply. The page compares before and after and lets you change the threshold and the time assumptions.

## Arquivos
- `workflow.json`: importável no n8n, sem credenciais (`LLM_URL`, `LLM_MODEL`, `ALERTA_URL`, `LIMIAR_CONFIANCA` por variável de ambiente). Gerado por `node build-workflow.js`.
- `logic.js`: roteamento (o mesmo código do nó "Validar e rotear") e os 240 tickets fictícios.
- `test.js`: 8 testes. `node test.js`.

## Limites
- As saídas do modelo são simuladas por semente fixa; nenhum modelo real foi chamado. Não é medida de precisão de modelo.
- Os minutos por ticket são premissas (a faixa de 8 a 12 min de triagem manual vem de um artigo de terceiros, sem método descrito).
- O workflow foi conferido (nós, conexões, código dos nós em Node) mas não foi executado no n8n.
