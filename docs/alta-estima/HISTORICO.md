# Site da Alta Estima: histórico

Fonte: `git log` da branch `estoque-no-site` (commits que tocam `projetos/alta-estima/`). A loja online evoluiu depois em outras branches remotas (`loja-online`, com checkout e entrega por bairro), que não fazem parte desta branch.

| Data | Commit | O que mudou |
|---|---|---|
| 27/10/2026 | 2e41c05 | Primeiro site da loja: catálogo, promoções, lojas e WhatsApp |
| 27/10/2026 | 61c676d, f62c6cc, f68cedb, 77ee10e | Novo layout, ícones das redes, vitrine de marcas, fotos de abertura, slogan, horário, cantos arredondados |
| 28/10/2026 | 42283bd | Repaginação com logo real; loja online com sacola e pedido pelo WhatsApp; privacidade |
| 28/10/2026 | 828891d, 71fc5e8, 5b01e7f | Lojas de segunda a sábado (sábado até 13h); entrega em Governador Valadares; reserva o espaço da grade para a página não pular |
| 29/10/2026 | 9281a93, 9c03a4c, eea7dc6, f3d4e0e | Logo maior, foto por item e por marca, alvo de toque maior no celular, visual verde com marca d'água |
| 31/10/2026 | d606967 | v2: pedido em 3 toques, escolha da loja, compre por necessidade, rotinas, ficha do produto e prévia da mensagem |
| 31/10/2026 | aa40d3c, a62a020, 47e03e0, 9a73a20 | Foto voa até a sacola (WAAPI, respeita movimento reduzido), sacola balança, chips sem sobreposição no celular, "Esvaziar sacola" com confirmação, rodapé e prompts em inglês |
| 01/11/2026 | a5daee6 | Estoque no site: selo "Esgotado", "Só na loja X", integrado à sacola e à escolha de loja; `estoque.json` de exemplo; `AE_ESTOQUE_URL` em `dados.js` |

## Estado do estoque no lado do ERP (para contexto)

- O portão (Worker) expõe `/estoque.json` público sem quantidade; o `COMO_APLICAR.md` registra que ele foi publicado e testado em ambiente de teste, e que "nada foi publicado no site principal".
- O site da `main` só deve receber esta mudança com aprovação do dono.
