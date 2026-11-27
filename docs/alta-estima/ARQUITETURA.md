# Site da Alta Estima: arquitetura e caminho do estoque

## Stack

- Site: HTML, CSS e JavaScript puro (ES5, sem build), arquivos estáticos no GitHub Pages.
- ERP das lojas: Python, CustomTkinter e SQLite, empacotado com PyInstaller; uma versão nova de interface em pywebview (`demo_ui`). Um banco por loja.
- Ponte: Cloudflare Worker em TypeScript (o "portão", `portao/`) com banco central Turso (SQLite na nuvem, acessado por HTTP).
- Planos gratuitos dos serviços; nada foi cadastrado com cartão (informação de `pacote_final\COMO_APLICAR.md`).

## Módulos do site (`projetos/alta-estima/assets/app.js`)

| Trecho | Função |
|---|---|
| `LOJAS`, `CATS`, `PRODUTOS` | Duas lojas (Quintino e Israel Pinheiro) com endereço e horário; 7 categorias; 38 produtos com `id`, nome, categoria, descrição, marcas e `destaque` |
| `COMO_USAR`, `NECESSIDADES`, `ROTINAS` (em `dados.js`) e `MARCAS`, `FOTOS` (em `app.js`) | Conteúdo editorial e mapa de fotos por marca (`assets/produtos/<arquivo>.webp`) |
| Sacola | Estado em `localStorage` (chave `ae-sacola-v1`), gaveta "cupom", animação da foto, esvaziar com confirmação |
| Pedido | Monta a mensagem e abre o link `wa.me` do WhatsApp da loja; o site não envia dados a servidor nenhum |
| Estoque | `carregarEstoque`, `lerEstoque`, `lojasCom`, `bloq`, `soEm` (ver abaixo) |
| Ficha e lista | Selo "Esgotado" na lista e na ficha, botões desabilitados, "Só na loja X" |

## Caminho do estoque, do ERP ao site

```
 PC da loja (ERP, SQLite)           Portão (Cloudflare Worker)         Site (GitHub Pages)
 venda / movimento / produto  --->  POST /eventos  --->  Turso:   <---  GET /estoque.json
 gatilho SQLite -> fila_envio        (lotes, eid único)   registros,     (fetch no navegador,
 sincro.py envia em 2º plano                              saldos         timeout de 5 s)
```

1. **No ERP** (`repo\demo_ui\`): cada venda e movimento de estoque cai, por gatilho do SQLite, numa fila local (`fila_envio`) na mesma transação. O módulo `sincro.py` esvazia a fila em segundo plano e envia lotes ao portão; cada evento tem id único (`eid`), então reenviar não duplica. Sem internet a loja continua vendendo e a fila sobe depois.
2. **No cadastro de produtos** (`estoque_dados.py`): o campo `site_id` liga cada produto do sistema a um dos 38 itens do catálogo do site. Produto sem `site_id` não aparece no `/estoque.json` com vínculo e não afeta o site.
3. **No portão** (`portao\src\index.ts`): grava os eventos em `registros` e atualiza `saldos` (filial, código, quantidade) a cada movimento. `GET /estoque.json` é público, sem chave. Ele monta a lista com `baseSite` (um retrato guardado no Turso mais só o que mudou desde então, para gastar poucas leituras) e devolve, por produto ativo e por filial, um **booleano** `disponivel` (saldo maior que zero). **Nunca devolve quantidade.** Resposta em memória por 5 minutos (`CACHE_PUBLICO_S = 300`), com `Access-Control-Allow-Origin` conforme `SITE_ORIGEM`.
4. **No site**: `carregarEstoque` faz `fetch` de `window.AE_ESTOQUE_URL` (ou de `assets/estoque.json` se vazio). `lerEstoque` agrupa por `site_id`; cada chave de filial é casada com a loja do site pelos 5 primeiros caracteres do id (`quint`, `israe`). Regras:
   - nenhuma loja com saldo: produto **bloqueado** (Esgotado), sai da sacola se já estava;
   - saldo em uma só loja: selo "Só na X" e, na escolha de loja, aviso de que o item falta na outra;
   - produto sem informação de estoque: segue normal.
   Falha na rede, resposta fora do esperado ou mais de 5 s: o site ignora e funciona sem selos.

Formato do `/estoque.json` (campos usados pelo site):

```json
{ "gerado_em": "...", "filiais": ["israel", "quintino"],
  "produtos": [ { "codigo": "...", "nome": "...", "site_id": "base", "categoria": "", "preco": null,
                  "disponivel": { "israel": true, "quintino": false } } ] }
```

## Serviços externos (sem segredos)

| Serviço | Uso | Onde ficam os segredos |
|---|---|---|
| Cloudflare Workers | Portão: `/estoque.json` público, demais rotas com chave | Fora do git (`wrangler secret`; o `wrangler.toml` só diz quais nomes existem) |
| Turso | Banco central das lojas | URL e token fora do git, só no PC do responsável e na Cloudflare |
| GitHub Pages | Hospeda o site | Não há |
| WhatsApp (`wa.me`) | Abre a conversa com a loja com a mensagem do pedido | Não há; o número é o público da loja |
| GitHub (repositório privado de releases) | Entrega de atualizações do ERP às lojas, via portão | Token fino, fora do git |
| Mercado Pago (modo teste) | Pagamento da loja online do ERP/portão; **não usado pelo site desta branch** | Fora do git |

O endereço real do portão não está escrito neste repositório (o `dados.js` traz só um modelo `https://portao-alta-estima.<conta>.workers.dev/estoque.json`).

## Decisões

- **Só disponível ou esgotado, nunca quantidade:** o concorrente ou um curioso não consegue medir o estoque pelo site.
- **Falhar aberto:** estoque é um enfeite de confiança, não pode derrubar a venda. Por isso o timeout de 5 s e o `catch` silencioso.
- **Estoque público sem chave, com cache:** o site é estático e não pode guardar chave; o portão limita a leitura ao booleano e cacheia 5 minutos.
- **Retrato no Turso (`cache_site`):** o Cache API não funciona em `*.workers.dev`; sem o retrato, cada visita releria milhares de linhas e estouraria a cota grátis.
- **Pedido pelo WhatsApp, sem pagamento no site:** é o hábito das lojas; o site confirma preço e estoque com a equipe.
- **Mapa `site_id`:** o catálogo do site tem 38 itens genéricos; o ERP tem um cadastro bem maior (o comentário do portão fala em cerca de 2 mil produtos). O vínculo é manual no cadastro do produto.
