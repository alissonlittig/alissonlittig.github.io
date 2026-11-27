# Portfólio: arquitetura

## Stack

- HTML, CSS e JavaScript puros (sem framework, sem bundler, sem `package.json`).
- Hospedagem estática no GitHub Pages (`.nojekyll` na raiz).
- Fontes e imagens locais: nada é carregado de CDN.
- Não há servidor, banco de dados nem variáveis de ambiente neste repositório (o site da Alta Estima faz uma chamada opcional a um serviço externo; ver [docs/alta-estima](alta-estima/ARQUITETURA.md)).

## Módulos

| Módulo | Arquivos | Função |
|---|---|---|
| Portfólio | `index.html`, `assets/site.css` | Página única. Seções: topo, projetos, números, quem sou, processo, contato |
| Idioma PT/EN | script inline no fim de `index.html` | Cada texto existe em dois `<span lang="pt">` / `<span lang="en">`; o CSS esconde o idioma inativo conforme `data-lang` no `<html>`. Atributos como `href` e `aria-label` trocam por `data-en-href` / `data-en-aria`. Título e meta description também trocam |
| Copiar contato | mesmo script | Botão que usa `navigator.clipboard`; se falhar, mostra o texto para copiar à mão |
| Alta Estima | `projetos/alta-estima/` | Site institucional, loja, sacola, privacidade. Ver documentação própria |
| Lume Contábil | `projetos/lume-contabil/` | 7 páginas PT e 7 EN (`en/`), `assets/app.js` com simulador, abas, checklist e validação do formulário |
| Planilha Viva | `projetos/planilha-viva/` | 7 páginas, `assets/app.js` com a planilha interativa e formulário simulado |
| Tallyroom | `projetos/tallyroom/` | Versão EN na raiz do projeto e versão PT em `pt/`; demo de caixa e estoque e calculadora de fechamento em `assets/app.js` |

Cada projeto é autossuficiente: tem o próprio `assets/` (CSS, JS, fontes, imagens, favicon, `og.jpg`). Não há código compartilhado entre projetos, só entre o portfólio e o seu `assets/` da raiz.

## Fluxo de dados

Não há fluxo de dados entre cliente e servidor no portfólio:

1. O navegador baixa os arquivos estáticos do Pages.
2. A preferência de idioma é lida e gravada em `localStorage` (chave `lang` no portfólio; os projetos têm a sua).
3. Os formulários de contato dos projetos de demonstração validam no navegador e mostram "enviado" sem enviar nada (não há destino).
4. A única exceção é o site da Alta Estima: a sacola fica em `localStorage`, o pedido sai como link `wa.me` (WhatsApp) e o estoque pode ser lido de um serviço externo. Detalhes em [docs/alta-estima/ARQUITETURA.md](alta-estima/ARQUITETURA.md).

## Serviços externos

| Serviço | Uso | Segredo no repositório |
|---|---|---|
| GitHub Pages | Hospedagem | Não |
| GitHub (`vitrine-erp`) | Link do card "Vitrine ERP" (demo com dados fictícios) | Não |
| LinkedIn / GitHub do autor | Links na seção de contato | Não |
| WhatsApp (`wa.me`) | Só no site da Alta Estima | Não (o número é o da loja, público no site) |

## Decisões

- **Sem build:** o que está no repositório é o que vai ao ar; qualquer pessoa edita e publica só com `git push`.
- **URLs limpas:** cada página é `pasta/index.html`, então o endereço não tem `.html`.
- **Bilíngue no mesmo HTML:** evita duplicar páginas no portfólio e mantém o SEO básico (título e descrição trocam junto). Nos projetos maiores (Lume, Tallyroom) as versões EN/PT são páginas separadas.
- **Fontes locais em `.woff2`:** velocidade e nada de requisição a terceiros.
- **Marcas fictícias nos exemplos:** Lume, Planilha Viva e Tallyroom são demonstrações; a página diz isso ("Exemplos com marcas fictícias"). Nenhum dado de cliente real entra no repositório.
- **Um repositório, vários projetos:** cada projeto nasceu numa branch própria (`site-lume-contabil`, `site-planilha-viva`, `site-tallyroom`) e foi mesclado; ver [Histórico](HISTORICO.md).
