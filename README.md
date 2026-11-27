# Portfólio (alissonlittig.github.io)

Site de portfólio, bilíngue (PT/EN), com quatro projetos de demonstração hospedados no mesmo repositório. É HTML, CSS e JavaScript puro, sem build, servido como arquivos estáticos pelo GitHub Pages.

Documentação: [Arquitetura](docs/ARQUITETURA.md) · [Como rodar e publicar](docs/COMO_RODAR.md) · [Histórico](docs/HISTORICO.md).
O site da Alta Estima (estoque do ERP integrado à loja e à sacola) tem documentação própria em [docs/alta-estima/](docs/alta-estima/README.md).

> **Escopo deste documento:** descreve o conteúdo da branch `estoque-no-site` (estado de 01/11/2026: portfólio com 4 projetos). No GitHub, a `main` seguiu evoluindo depois disso (último commit conferido em 27/11/2026, com muitas demos e abas novas) e é bem maior do que o descrito aqui. Para a `main` atual, rever estes textos a partir dela.

## O que é

- Página única (`index.html`) com apresentação, projetos, números, processo e contato.
- Alternância PT/EN no próprio navegador; a escolha fica no `localStorage`.
- Quatro sites de demonstração em `projetos/`, cada um independente, com seus próprios estilos, fontes e imagens.
- Endereço publicado: `https://alissonlittig.github.io/` (o endereço é o padrão do GitHub Pages para este nome de repositório; a configuração do Pages não foi conferida, ver [Como rodar](docs/COMO_RODAR.md)).

## Recursos

- Fontes locais (`.woff2`), sem Google Fonts nem CDN.
- Imagens em WebP (e AVIF em alguns projetos), com `width`/`height` declarados.
- Sem rastreadores nem análise de acesso. Os formulários de contato dos projetos de demonstração só validam e mostram a mensagem de sucesso: não enviam nada para servidor algum. O contato real da página principal é por e-mail pré-preenchido.
- Pré-visualização de links (`og.jpg`) em cada projeto.
- Mesmo padrão em todos os projetos: pastas `assets/` por projeto e páginas em `pasta/index.html` (URLs sem `.html`).

## Mapa de pastas

| Caminho | O que tem |
|---|---|
| `index.html` | Página principal do portfólio (PT/EN, script inline para o idioma e o botão de copiar contato) |
| `assets/` | `site.css`, fontes (Archivo, JetBrains Mono), `favicon.svg`, `og.jpg` e prints dos projetos em `img/` |
| `projetos/alta-estima/` | Site e loja online da Alta Estima Cosméticos (ver [docs/alta-estima](docs/alta-estima/README.md)) |
| `projetos/lume-contabil/` | Site de contabilidade online, 7 páginas em PT e 7 em EN, com simulador e checklist |
| `projetos/planilha-viva/` | Site do curso de planilhas, com planilha interativa na abertura |
| `projetos/tallyroom/` | Site de produto SaaS (caixa e estoque), EN com versão PT em `pt/` |
| `.nojekyll` | Arquivo vazio: diz ao Pages para não processar com Jekyll |
| `docs/` | Esta documentação |

## Projetos

| Projeto | Tipo | Observação |
|---|---|---|
| Alta Estima Cosméticos | Site e loja online | Cliente real; sacola com pedido por WhatsApp. Preços e fotos reais dependem da loja |
| Lume Contábil | Serviço local | Exemplo com marca fictícia |
| Planilha Viva | Curso online | Exemplo com marca fictícia |
| Tallyroom | SaaS | Exemplo com marca fictícia |

O card "Vitrine ERP" da página principal aponta para o repositório `github.com/alissonlittig/vitrine-erp` (demo com dados fictícios). Nenhum dado de cliente real está neste repositório.
