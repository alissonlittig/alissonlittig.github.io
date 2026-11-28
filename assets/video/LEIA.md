# assets/video — vídeos novos do portfólio

A área **Audiovisual** da home (`index.html#audiovisual`) lê `videos.json` e mostra o bloco "Trabalhos recentes" acima dos Reels da Alta Estima.
O HTML da home ja traz a lista gravada (sem salto de tela); se videos.json mudar, o JS refaz o bloco. Lista vazia = o bloco não aparece (nada de caixa vazia no site).

## Como pôr um vídeo
1. Copie para esta pasta o vídeo e o pôster com o mesmo nome:
   - `meu-video.mp4` — H.264, `+faststart`, 720x1280 (9:16) ou 1280x720 (16:9), até ~6 MB, áudio AAC.
     `ffmpeg -i entrada.mp4 -vf scale=720:-2 -c:v libx264 -crf 24 -preset slow -c:a aac -b:a 96k -ac 1 -movflags +faststart meu-video.mp4`
   - `meu-video.webp` — 1 quadro forte do vídeo, mesmo tamanho, ~40-60 KB.
     `ffmpeg -ss 2 -i meu-video.mp4 -frames:v 1 -q:v 80 meu-video.webp`
   - (opcional) `meu-video.vtt` — legenda WebVTT, se o vídeo tem fala.
2. Acrescente um item em `videos.json` (caminhos a partir da raiz do site):
```json
{
  "videos": [
    {
      "titulo": {"pt": "Nome curto da peça", "en": "Short piece name"},
      "cliente": "Nome do cliente",
      "descricao": {"pt": "Uma linha do que foi feito.", "en": "One line on what was done."},
      "formato": "9:16",
      "duracao": "0:28",
      "arquivo": "assets/video/meu-video.mp4",
      "poster": "assets/video/meu-video.webp",
      "legenda": "assets/video/meu-video.vtt",
      "destaque": false
    }
  ]
}
```
- `formato`: `"9:16"` ou `"16:9"`. `destaque: true` em 1 item = ele vira o quadro grande (showreel) no topo da área.
- Sem `titulo`, `arquivo` ou `poster`, o item é ignorado.
- Ordem do JSON = ordem na página. O vídeo só baixa quando a pessoa toca (pôster antes).
