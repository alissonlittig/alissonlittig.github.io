# Portfólio: como rodar, publicar e atualizar

## Rodar local

Não há instalação nem build. Basta servir a pasta raiz do repositório por qualquer servidor estático (abrir o `index.html` direto com `file://` também mostra a página principal, mas links absolutos de projetos e `fetch` funcionam melhor por HTTP):

```
cd <pasta do clone>
python -m http.server 8765 --bind 127.0.0.1
```

Abrir `http://127.0.0.1:8765/` e, por exemplo, `/projetos/lume-contabil/`, `/projetos/planilha-viva/`, `/projetos/tallyroom/` e `/projetos/alta-estima/`.

Verificação opcional da sintaxe dos scripts (Node):

```
node --check projetos/alta-estima/assets/app.js
node --check projetos/alta-estima/assets/dados.js
```

## Publicar no GitHub Pages

O repositório é `alissonlittig/alissonlittig.github.io` (site de usuário). Publicar é fazer push na branch que o Pages serve:

1. No GitHub: Settings, Pages, "Build and deployment", Source = "Deploy from a branch", Branch = a branch publicada, pasta `/ (root)`.
2. `git push` nessa branch. Em geral a atualização aparece em alguns minutos.

Qual branch o Pages serve: **não conferi** (a configuração só aparece nas Settings do GitHub e a CLI `gh` não estava instalada nesta máquina). A branch padrão do repositório é `main`, o candidato natural; ela é a que recebeu commits até 27/11/2026 (o `origin/main` está em `e4453d5`, muito além do `c4a9984`, que é onde a `estoque-no-site` se apoia). Portanto a branch `estoque-no-site`, onde esta documentação foi escrita, **não é a publicada pelo Pages, até onde se pôde inferir**: ela tem 1 commit a mais que `c4a9984` e não foi mesclada em `main`. O plano registrado para o projeto da Alta Estima é mesclar `estoque-no-site` só com aprovação do dono.

## Atualizar

- **Texto ou visual do portfólio:** editar `index.html` (cada texto tem versão `lang="pt"` e `lang="en"`; mexa nas duas) e `assets/site.css`.
- **Projeto de demonstração:** editar dentro de `projetos/<nome>/`. Cada um tem seu `assets/`.
- **Imagens:** converter para WebP, manter `width` e `height` no `<img>`.
- **Alta Estima:** ver [docs/alta-estima/COMO_RODAR.md](alta-estima/COMO_RODAR.md).

Fluxo sugerido: criar branch, editar, testar local, abrir pull request ou mesclar, `git push`.

## Scripts

O repositório não tem scripts próprios (sem `package.json`, sem Makefile). Os comandos acima usam só `python -m http.server` e `node --check`.

## O que foi conferido e o que não

- Conferido em 27/11/2026: servidor local acima; respostas HTTP 200 em `/`, `/projetos/alta-estima/`, `/projetos/alta-estima/loja/`, `/projetos/alta-estima/privacidade/`, `/projetos/lume-contabil/`, `/projetos/planilha-viva/`, `/projetos/tallyroom/` e em `assets/estoque.json`; `node --check` sem erro nos dois arquivos JS da Alta Estima.
- Não conferi: aparência no navegador (nenhum navegador aberto, por regra do trabalho); a configuração do Pages; o site no ar em `alissonlittig.github.io`; links externos (`vitrine-erp`, LinkedIn); a troca PT/EN em execução; os scripts de Lume, Planilha Viva e Tallyroom (só li o fluxo dos formulários).
