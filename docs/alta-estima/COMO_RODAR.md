# Site da Alta Estima: como rodar, ligar o estoque e publicar

## Rodar o site local

Na raiz do clone (branch `estoque-no-site`):

```
python -m http.server 8765 --bind 127.0.0.1
```

Abrir `http://127.0.0.1:8765/projetos/alta-estima/` e `/projetos/alta-estima/loja/`. O estoque usa `assets/estoque.json` (exemplo) enquanto `AE_ESTOQUE_URL` estiver vazio.

Checar a sintaxe dos scripts:

```
node --check projetos/alta-estima/assets/app.js
node --check projetos/alta-estima/assets/dados.js
```

## Ligar o estoque real

Pré-requisitos (feitos fora deste repositório, ver `..\pacote_final\COMO_APLICAR.md`, seção "Ligar o estoque no site"):

1. O portão (Cloudflare Worker) está no ar e as lojas sincronizam com ele (`repo\portao\PASSO_A_PASSO.md`; `deploy.ps1` publica o portão, sem expor segredos).
2. No ERP, em Estoque, Produtos, cada produto tem o campo **Produto no site** (`site_id`) escolhido entre os 38 itens do catálogo. Sem vínculo, o produto não influencia o site.
3. Conferir o portão: `GET <url-do-portao>/estoque.json` deve responder 200 com `disponivel` por filial e **sem quantidade**.

Ligar no site, em `projetos/alta-estima/assets/dados.js`:

```js
var AE_ESTOQUE_URL='https://portao-alta-estima.<conta>.workers.dev/estoque.json';
```

(a `<conta>` é a conta da Cloudflare do responsável; não está escrita neste repositório). Testar local, olhar a lista da loja (selo Esgotado, "Só na ...") e a escolha de loja na sacola.

**Atenção antes de publicar:** com `AE_ESTOQUE_URL` vazio e esta branch no ar, o site mostra o `estoque.json` de **exemplo** (11 linhas, com produtos como batom, sérum e condicionador esgotados). O arquivo tem `exemplo: true`, mas o `app.js` não olha esse campo. Ou ponha a URL real, ou não publique a branch assim: seria mostrar "Esgotado" falso a clientes.

## Publicar

1. Estoque ligado e testado localmente (acima).
2. A decisão de mesclar na `main` do site é do dono (o registro do projeto diz que a `main` só muda com o "sim" dele).
3. Mesclar `estoque-no-site` na branch que o Pages serve e dar `git push`. Branch publicada: **não conferi** (ver [portfólio, Como rodar](../COMO_RODAR.md)); a `main` remota segue bem à frente desta branch, então um merge pode ter conflitos em `projetos/alta-estima/`.
4. Depois de publicar, abrir a loja e confirmar um produto esgotado e um "Só na ...".

## Atualizar

- **Catálogo (nome, categoria, marcas, destaque):** array `PRODUTOS` em `assets/app.js`. `preco: null` mostra "Preço no WhatsApp"; um número mostra o valor.
- **Textos de uso, necessidades e rotinas:** `assets/dados.js`.
- **Fotos:** `assets/produtos/<id>.webp` e `<id>--<marca>.webp`, registradas em `FOTOS` no `app.js`.
- **Novo produto no catálogo:** incluir também em `SITE_PRODUTOS` do ERP (`repo\demo_ui\estoque_dados.py`), senão o cadastro do ERP não consegue ligar o produto ao site.
- **Horário ou endereço das lojas:** `LOJAS` no `app.js` e as páginas `.html`.

## Comandos dos scripts do ERP (referência, não rodados aqui)

| Comando | Para que serve |
|---|---|
| `python demo_ui\sincro.py enviar --banco X.db --filial <loja> --url U --chave K` | Carga/reenvio de eventos ao portão |
| `python demo_ui\sincro.py conferir --banco X.db --filial <loja> --url U --chave K --csv saida.csv` | Confere a carga; só vale se disser APROVADO |
| `.\deploy.ps1` (em `repo\portao`) | Publica o portão e grava os segredos na Cloudflare |
| `pyinstaller interface_israel.spec` / `interface_quintino.spec` | Gera o executável de cada loja |

As chaves vão como parâmetros e ficam fora do git.

## O que foi conferido e o que não

- Conferido em 27/11/2026: servidor local com respostas 200 nas três páginas da Alta Estima e no `assets/estoque.json`; `node --check` sem erro em `app.js` e `dados.js`; leitura do código do site e do Worker (`/estoque.json`, `baseSite`, `lerEstoque`).
- Não conferi: o portão no ar (nenhuma requisição ao serviço, por regra do trabalho); o site com estoque real; a aparência no navegador; a configuração do Pages; os scripts do ERP e do `deploy.ps1` (só li); `pacote_final\verif_*.log` (não abri; o `COMO_APLICAR.md` cita 77 de 77 conferências OK numa rodada de teste, não verificada por mim).
