# Amadeu Brutus · vinheta, thumbs, capas e Canvas

Peças de redes do Amadeu Brutus (padrão revisado em 06/12/2026). Esta pasta não é publicada como página do site (`.htaccess` bloqueia o acesso).

## entregas/

| Arquivo | Uso | Formato |
|---|---|---|
| amadeu-brutus-vinheta-abertura-16x9.mp4 | Abertura dos vídeos do YouTube | 1920x1080, 30 fps, 7 s, com áudio |
| amadeu-brutus-vinheta-reels-shorts-9x16.mp4 | Abertura de Reels, Shorts e TikTok | 1080x1920, 30 fps, 7 s, com áudio |
| amadeu-brutus-thumb-*.jpg | Thumbnails do YouTube (Last Kiss, Fix You, autoral) | 1280x720 |
| amadeu-brutus-capa-reels-*.jpg | Capas de Reels e Shorts | 1080x1920 (conteúdo no miolo 3:4) |
| amadeu-brutus-spotify-canvas-ao-vivo.mp4 | Spotify Canvas (sem texto e sem logo) | 720x1280, 8 s, loop |

Vinheta: 4 refletores acendem um por batida; "AMADEU" vazado e "BRUTUS" entram no alto; o fogo pega dentro do BRUTUS; no grito do refrão o nome desce e aparece a foto da primeira dobra do site, sem fundo; logo + @amadeubrutus no fim. Áudio: "Até onde meus olhos podem ver", 3:21,5 a 3:28,5 (161 bpm).

## fontes/

- `amadeu-brutus-assets-template.html`: todas as peças em código (palco, refletores, fogo, thumbs, capas).
- `amadeu-brutus-assets-build.py`: monta a página de prévia com fontes e imagens embutidas.
  `python3 assets-redes/fontes/amadeu-brutus-assets-build.py assets-redes/fontes public/fonts previa.html`
- `amadeu-brutus-assets-render.py`: renderiza quadro a quadro (Playwright) a vinheta 16:9 e 9:16, as thumbs e as capas.
  `python3 assets-redes/fontes/amadeu-brutus-assets-render.py previa.html saida/`
  Depois: `ffmpeg -framerate 30 -i saida/vin/%04d.png -i assets-redes/fontes/amadeu-brutus-refrao-ate-onde-meus-olhos-3m21.m4a -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a copy -shortest amadeu-brutus-vinheta-abertura-16x9.mp4` (e `saida/vinv` para o 9:16).
- Recortes sem fundo: primeira dobra (vinheta), estúdio com violão no ombro e em pé (thumbs e capas). Logo, refletor, trecho do refrão e o loop do Canvas.

## Regras

- Fotos sempre recortadas, sem fundo, e só nítidas (nada de print de Instagram ampliado).
- Logo em todas as peças, menos no Spotify Canvas.
- Nada de TV: nenhum frame do programa; nunca "The Voice", SBT, Disney ou Universal nas peças.
- Nomes de arquivo sempre `amadeu-brutus-…`.
- Cópia também no Google Drive: Conteúdo Claude/Amadeu Brutus/Vinheta, Canvas e thumbnails.
