# Vídeo da confraternização 2026 · Torrano

Vídeos verticais (1080×1920, 30 fps) feitos em [Remotion](https://www.remotion.dev) a partir das 6 gravações
de celular dos discursos da confraternização de fim de ano da Torrano Negócios Imobiliários.
Vídeo institucional: não tem nome nem contato de corretor. A cartela final traz só a logo e o CRECI PJ/MG 7469.

| Versão | Duração | Para quê |
|---|---|---|
| `Reels` | ~1min35 | Instagram Reels, TikTok, Shorts, status do WhatsApp: gancho + melhores falas |
| `ReelsRapido` | ~45 s | Reels/TikTok só de imagens: cortes no tempo da música, palavras na tela, narração no começo |
| `FotosRapido` | ~59 s | Reels/TikTok com as fotos profissionais da festa, uma a uma no tempo da música, caindo como fotos impressas |
| `Completo` | ~7min31 | Feed, YouTube, arquivo da empresa: todas as falas, sem as pausas longas |
| `Capa` | 1 quadro | Capa do Reels e miniatura do YouTube/TikTok: a foto do fotógrafo com a empresa inteira (ninguém cortado nas bordas) + "Somos uma grande família · Feliz 2027!" |

O que tem nos dois:

- **legenda palavra a palavra** (Montserrat Black, pílula vermelha da Torrano na palavra falada), gerada com o
  Whisper large-v3-turbo e revisada (nomes, "Sinduscon", "turnover", "feirão"…);
- **zoom in / zoom out**: alterna plano aberto e fechado a cada corte (esconde os jump cuts), troca suave de
  enquadramento nas falas longas e um "soco" de zoom nas palavras fortes (*superou*, *forte*, *alicerce*,
  *vambora*, *família*, *trem bala*…);
- **vinhetas com a logo** entre um orador e outro (faixas grafite e vermelha + logo branca, com whoosh e impacto);
- **narração** (ElevenLabs, voz David): "Torrano, a imobiliária campeã…" na vinheta de marca e a frase inteira
  na cartela final;
- **trilha** (licenciada) baixa sob as falas, subindo nas vinhetas; a logo final cai no *drop* da música;
- **foto oficial**: logo depois de "a Torrano é uma grande família, eu amo muito vocês", flash e clique de câmera
  com a foto do fotógrafo com a empresa inteira posada, um segundo clique com todos acenando ("Feliz 2027!"),
  as duas inteiras, sem ninguém cortado nas bordas, e a cartela no drop;
- gráficos: "META DE 2026 +30% → SUPERADA" no gancho, "20 VENDAS ATÉ O DIA 12", etiquetas de capítulo;
- palavrões: fora do Reels; no Completo, cortados ou com bip (e mascarados na legenda).

## Como refazer

```bash
npm install
# 1. vídeo-base e fala (os 6 .mov na ordem filmada)
bash scripts/preparar_videos.sh 3a18ca86….mov c79734d6….mov 7e370d5a….mov 4dcdac5b….mov 4963bac0….mov 54e6ecc2….mov
# 1b. fotos oficiais do grupo (posada, comemorando) → public/fotos/
bash scripts/fotos_grupo.sh foto-posada.jpg foto-comemorando.jpg
# 2. transcrição (pip install faster-whisper)
python3 scripts/transcrever.py <os 6 .mov> --narracao narracao.mp3
# 3. edição: cortes, zooms, legendas, gráficos → src/edicao.json
python3 scripts/montar_edicao.py
# 4. áudio de cada versão
python3 scripts/gerar_audio.py reels --musica trilha.mp3 --narracao narracao.mp3
python3 scripts/gerar_audio.py completo --musica trilha.mp3 --narracao narracao.mp3
# 5. render
npm run render:reels
npm run render:completo
# Reels rápido: roteiro → src/rapido.json, áudio e render
python3 scripts/montar_rapido.py
python3 scripts/audio_rapido.py --musica trilha.mp3 --narracao narracao.mp3
npm run render:rapido
# Reels de fotos: baixe a pasta do fotógrafo (_DSC6241 … _DSC6693) e aponte para ela
python3 scripts/montar_fotos.py --origem /pasta/das/fotos   # escolhe, reduz → public/fotos-festa/ e src/fotos_rapido.json
python3 scripts/audio_fotos.py --musica trilha.mp3 --narracao narracao.mp3
npm run render:fotos
# 6. capa → out/torrano-confra-2026-capa.jpg (as fotos dela saem do montar_fotos.py, em public/fotos/)
npm run capa
```

Para mexer na edição, altere os roteiros `REELS` e `COMPLETO` em `scripts/montar_edicao.py`. Cada corte é
`(parte, início, fim)` em segundos da gravação (parte 0–5 na ordem filmada) e é encaixado nas palavras.
Depois rode os passos 3 a 5. `node scripts/stills.mjs Reels 0.5 10 30` gera quadros de conferência
em `out/stills/`.

No Reels de fotos, `POSES` em `scripts/montar_fotos.py` lista cada pose (trecho da numeração das fotos) e
quantas fotos usar dela; de cada pedaço fica a mais nítida, e as fotos escuras (tenda, sombra) ganham uma
correção de gama. As fotos de destaque (gancho, drop, pausas e as rajadas) são fixadas no começo do arquivo.

Detalhes técnicos:

- dois trechos foram filmados com o celular deitado (fim da parte 2 e começo da parte 3). Eles são girados de
  volta e mostrados na largura toda, sobre um fundo desfocado (limites medidos pelo brilho do teto da tenda);
- a trilha roda em laço entre os dois drops (59,98 s → 148,60 s, 192 tempos exatos a 130 BPM), então o laço
  não aparece. A cartela final é posicionada no drop de 148,60 s;
- o áudio sai em -14 LUFS e -1,5 dBTP, o padrão de Instagram e TikTok.

Não vão para o repositório: as gravações, o vídeo-base, os áudios, as transcrições brutas e as fotos (do grupo e
da festa). Estão no
`.gitignore` porque são pesados e particulares.
