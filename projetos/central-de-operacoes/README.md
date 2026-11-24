# Central de Operações / Operations Control

**PT.** Painel de operações com dados fictícios: 4 semanas de pedidos de uma loja inventada passam por 10 regras de validação no navegador; cada achado mostra motivo, conserto e pedidos afetados; o log guarda o hash do arquivo; o relatório semanal sai em texto para copiar, baixar ou imprimir. Dá para colar o seu próprio CSV.

**EN.** Operations dashboard with fictional data: 4 weeks of orders from an invented shop go through 10 validation rules in the browser; each finding shows the reason, the fix and the affected orders; the log keeps the file hash; the weekly report comes out as text to copy, download or print. You can paste your own CSV.

## Arquivos
- `rules.js`: motor de regras (sem dependências; roda no navegador e no Node).
- `data.js`: gerador dos dados fictícios, com semente fixa.
- `app.js`, `app.css`, `index.html`: a página.
- `test.js`: 14 testes. `node test.js`.

## Limites
Os defeitos foram plantados por mim, então as regras acham o que eu plantei. Isso testa a regra, não o quanto ela acharia em dado real. Em produção, medir 4 semanas sem bloquear nada antes de fixar a meta (90) e o corte de retenção (85). Sem dado real de cliente.
