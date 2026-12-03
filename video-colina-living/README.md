# Vídeo Colina Living (Reels 1080×1920)

Reels de 52 s sobre o Colina Living (BTM Construtora, Rua Ipanema, 1217, Morada da Colina,
Uberlândia), com foco na localização: Rota Gourmet (Av. Francisco Galassi) a 432 m e Praia
Clube a 659 m, em linha reta. Feito em [Remotion](https://www.remotion.dev/) a partir dos dois
vídeos que o Marco gravou na obra, do book e dos renders da BTM e de um mapa animado.

| Cena | Conteúdo |
|---|---|
| 1 · Abertura | vídeo do tapume (IMG_7819), logo, "Lançamento BTM Construtora", endereço |
| 2 · Mapa | mapa vetorial animado (MapLibre + OpenStreetMap): retas até a Rota Gourmet e o Praia Clube |
| 3 · Rota Gourmet | vídeo da avenida (IMG_7820), "bares e restaurantes a 432 m" |
| 4 · O prédio | fachada, plantas de 1 e 2 quartos, rooftop, academia e coworking |
| 5 · Preços | 1 quarto a partir de R$ 408.864 · 2 quartos com suíte a partir de R$ 656.512 · conclusão prevista 08/2028 |
| 6 · Chamada | WhatsApp (34) 99677-8075 · marcotulio.pro |

Narração: gravada pelo Marco com a própria voz, seguindo o [ROTEIRO.md](ROTEIRO.md). A gravação e os
mixes ficam fora do Git (`public/audio/`). Saem duas versões, com a mesma imagem e a mesma voz:

* `colina-living.mp4`: trilha original, sintetizada em `scripts/gerar_audio.py`;
* `colina-living-dive.mp4`: música "Dive" (Olivia Dean), escolhida pelo Marco. Música com direitos
  autorais: o Instagram pode silenciar o áudio ou limitar o alcance. A versão com a trilha original não tem esse risco.

Legenda do post: [LEGENDA.md](LEGENDA.md).

## Comandos

```bash
npm install
npm run videos -- IMG_7819.mov IMG_7820.mov   # HDR (HLG) → SDR, estabiliza e corrige cor → public/video/
npm run mapa                                   # baixa tiles do OpenFreeMap e mede as distâncias → src/mapa/geo.json
python3 scripts/encaixar_voz.py gravacao.m4a  # trata a voz, corta as 6 falas e reajusta src/timeline.json
npm run audio                                  # trilha + narração → public/audio/colina-mix.wav
npm run render                                 # → out/colina-living.mp4
npm run checar                                 # confere o arquivo e monta a prancha out/conferencia/prancha-9-quadros.jpg
npx remotion still src/index.ts Capa out/capa.png   # capa do Reels
node scripts/stills.mjs Colina 0 150 400       # quadros avulsos para revisão rápida (GUIAS=1 mostra a área segura)
```

No ambiente sem GPU, o mapa usa WebGL por software: `remotion.config.ts` liga o renderizador
`swangle`, e a variável `REMOTION_CHROME` aponta para outro Chrome quando necessário.

## Encaixar a voz do Marco

1. `python3 scripts/encaixar_voz.py gravacao.m4a --falas "1.0-6.95,7.45-14.5,15.05-20.02,20.6-30.82,31.28-39.3,41.0-50.2"`
   converte a gravação para `public/audio/narracao.wav` (folga para os picos, corte de grave,
   compressão suave), encaixa cada fala 0,25 s depois do início da sua cena e reescreve os tempos
   em `src/timeline.json`. Sem `--falas`, ele acha as falas pelas pausas; com `--falas`, os cortes
   são os da transcrição (os da linha acima são os da gravação de 03/12/2026).
2. Ajustar os momentos internos das cenas para acender junto com as palavras: `CORTE` (S1),
   `T` (S2 e S5), `BARES` (S3), `TB`/`TC` e os `t0` dos cartões (S4), `ZAP` e `LEITURA` (S6).
   `ZAP` também está em `scripts/gerar_audio.py` (o "pop" do cartão do WhatsApp).
3. `npm run audio && npm run render && npm run checar`.

Versão com outra música (mesmo vídeo, só troca o áudio):

```bash
python3 scripts/gerar_audio.py --musica dive.mp3 --inicio 4.9 --fade 0.6 --nivel -25.5 --abaixa 10 \
    --saida public/audio/colina-mix-dive.wav
ffmpeg -i out/colina-living.mp4 -i public/audio/colina-mix-dive.wav -map 0:v -map 1:a \
    -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart out/colina-living-dive.mp4
```

`--inicio 4.9` faz a música chegar na pausa que ela tem aos 56 s bem no fim do vídeo, então ela
termina junto com a imagem. Com música pronta, o script tira o sino (afinado com a trilha
original), abre um pouco de espaço nos médios para a voz e abaixa a música 10 dB sob a fala.

## Fontes dos dados

* Book "Apresentação Colina Living" e Tabela de Valores (Lançamento) de 30/11/2026, da pasta
  de corretores da BTM no Drive: tipologias, áreas, preços "a partir de" e conclusão prevista 08/2028.
* Blog marcotulio.pro (Colina Living, Morada da Colina): endereço e distâncias.
* Distâncias medidas em linha reta sobre o OpenStreetMap (Nominatim), do ponto da Rua Ipanema
  até o ponto mais próximo da Av. Francisco Galassi (432 m) e do limite do Praia Clube (659 m).
  Mapa: © OpenStreetMap contributors, OpenMapTiles, OpenFreeMap (atribuição na cena 2).
* Fontes tipográficas: Montserrat e Cormorant Garamond (SIL OFL, em `public/fonts`).
  Logo do Colina Living vetorizado do book.

## Pendências

* Número do registro da incorporação: não informado pela BTM até 03/12/2026. Anúncio de lançamento
  deve trazê-lo (Lei 4.591/64, art. 32, §3º). Quando chegar, entra no rodapé (`RODAPE` em `src/theme.ts`).
