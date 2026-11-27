# Site da Alta Estima Cosméticos (estoque integrado à loja e à sacola)

Site institucional e loja online de uma rede de duas lojas de cosméticos em Governador Valadares (MG). O visitante escolhe produtos, monta a sacola e envia o pedido pelo WhatsApp. Nesta branch (`estoque-no-site`) o site também lê o estoque do ERP das lojas e mostra **Esgotado** e **Só na loja X**, sem nunca expor quantidade.

Documentação: [Arquitetura](ARQUITETURA.md) · [Como rodar e publicar](COMO_RODAR.md) · [Histórico](HISTORICO.md). Portfólio que hospeda o site: [README da raiz](../../README.md).

## Recursos

- Loja online com 38 produtos (grupos como Maquiagem, Skincare, Cabelos, Perfumaria, Corpo e banho, Unhas, Presentes), fotos por produto e por marca, ficha com "como usar".
- Compra por necessidade e rotinas prontas (adicionar a rotina toda de uma vez).
- Sacola em formato de cupom, guardada no navegador, com animação da foto indo para a sacola (respeita "reduzir movimento").
- Pedido pelo WhatsApp em 3 toques, com escolha de retirada em uma das duas lojas e prévia da mensagem. Sem cadastro.
- **Estoque (esta branch):** selo "Esgotado", aviso "Só na Quintino / Só na Israel Pinheiro", produto esgotado não entra na sacola nem na combinação de itens, e a escolha de loja avisa o que falta em cada uma.
- Se o serviço de estoque falhar ou demorar mais de 5 s, o site funciona como antes: nada é bloqueado.
- Página de privacidade; textos e interface em português do Brasil.

## Mapa de pastas

| Caminho | O que tem |
|---|---|
| `projetos/alta-estima/index.html` | Página inicial da Alta Estima |
| `projetos/alta-estima/loja/index.html` | Loja online (lista, ficha, sacola) |
| `projetos/alta-estima/privacidade/index.html` | Como os dados são usados |
| `projetos/alta-estima/assets/app.js` | Catálogo, sacola, pedido, estoque, ficha (765 linhas) |
| `projetos/alta-estima/assets/dados.js` | Textos de "como usar", necessidades, rotinas e `AE_ESTOQUE_URL` |
| `projetos/alta-estima/assets/estoque.json` | **Exemplo** de estoque (campo `exemplo: true`); usado quando `AE_ESTOQUE_URL` está vazio |
| `projetos/alta-estima/assets/style.css`, `v2.css` | Estilos (selos de estoque no final do `style.css`) |
| `projetos/alta-estima/assets/produtos/` | Fotos WebP de produtos e marcas (`id.webp`, `id--marca.webp`) |
| `projetos/alta-estima/assets/fonts/` | Manrope e Instrument Serif (locais) |

Código do ERP e do Worker que fornece o estoque (fora deste repositório, somente leitura): `C:\gerente\01_CLIENTES\alta-estima\ae_sistema\repo` (`demo_ui\`, `portao\`). Instaladores e notas de versão do ERP: `..\publicacao\`. Pacote de entrega e passo a passo para a dona da loja: `..\pacote_final\`.

## Estado e limites

- `AE_ESTOQUE_URL` está **vazio** nesta branch: o site lê o `estoque.json` de exemplo. Ver o aviso em [Como rodar](COMO_RODAR.md) antes de publicar.
- Preços e fotos reais dos produtos dependem da loja (a vitrine diz "Preço no WhatsApp").
- Esta branch não está mesclada em `main`.
