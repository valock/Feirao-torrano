# Vídeo MCMV — motion graphics em Remotion

Vídeo vertical (1080×1920, 30 fps, 35 s, MP4 H.264 yuv420p + AAC) sobre
corretagem pelo **Minha Casa Minha Vida** para corretor de Uberlândia, com narração
(ElevenLabs), trilha original bem baixa e efeitos nas trocas de cena.
Saída: `out/mcmv.mp4`.

## Renderizar

```bash
cd video-mcmv
npm install
npm run render          # = npx remotion render src/index.ts MCMV out/mcmv.mp4
```

Os parâmetros de saída ficam em `remotion.config.ts` (H.264, `yuv420p`, BT.709, CRF 18).
O comando completo equivalente, sem depender do config:

```bash
npx remotion render src/index.ts MCMV out/mcmv.mp4 --codec=h264 --pixel-format=yuv420p --color-space=bt709 --crf=18
```

Se a máquina não conseguir baixar o Chrome Headless Shell, aponte para um Chrome/Chromium
já instalado: `REMOTION_CHROME=/caminho/do/chrome npm run render`.

Outros comandos:

| Comando | O que faz |
|---|---|
| `npm run studio` | abre o Remotion Studio para editar e pré-visualizar |
| `npm run still` | exporta o último quadro em `out/still.png` |
| `npm run audio` | regera o áudio final (narração + trilha + efeitos) |
| `npm run checar` | extrai 6 quadros com as guias da área segura (`out/conferencia/`) e varre todos os quadros |

## Áudio (narração + trilha + efeitos)

O render usa `public/audio/mcmv-mix.wav`, gerado por `npm run audio`
(`python3 scripts/gerar_audio.py`, precisa de ffmpeg e numpy):

* corta a narração (`public/audio/narracao.mp3`) por frase e encaixa cada trecho na sua cena
  (tempos em `src/timeline.json`);
* sintetiza uma trilha original (100 BPM) que abaixa sozinha quando a voz entra;
* põe whoosh nas trocas de cena, "pop" nos checks, subida na barra de lotação e impacto no "Chame agora";
* entrega o mix em −14 LUFS, pico −1,5 dBTP (padrão de Reels).

Trocar a música: `python3 scripts/gerar_audio.py --musica public/audio/minha-musica.mp3`.
Nova narração: substitua `public/audio/narracao.mp3`, ajuste os trechos em `src/timeline.json`
e rode `npm run audio` de novo. Vídeo mudo: `npx remotion render src/index.ts MCMV out/mcmv.mp4 --props='{"audio":null}'`.

## Estrutura

```
src/
  index.ts, Root.tsx      registro da composição "MCMV" (1080×1920, 30 fps, 1050 quadros)
  MCMV.tsx                monta fundo + 7 cenas + rodapé legal fixo + áudio
  timeline.json           tempos das cenas e dos trechos da narração (usado no vídeo e no áudio)
  theme.ts                cores, fontes, área segura, contatos, rodapé
  anim.ts                 animações (pop com desfoque, pulso, digitação)
  fonts.ts                carrega as fontes locais (public/fonts)
  components/             Background, Footer, Window (janela + linhas + log), Pill, Icons, Line, Scene, Guides
  scenes/                 S1Hook … S7Cta (uma por bloco do roteiro)
public/fonts/             Montserrat (OFL) e JetBrains Mono (licenças junto)
public/audio/             narracao.mp3 (ElevenLabs) e mcmv-mix.wav (áudio final); fora do git
scripts/                  gerar_audio.py, checar-frames.sh, checar_area_segura.py, stills.mjs
referencia/               vídeo de referência (fora do git) e análise de estilo
```

| Cena | Tempo | Narração |
|---|---|---|
| 1 | 0–2,5 s | "Quer comprar pelo Minha Casa Minha Vida?" |
| 2 | 2,5–8,8 s | "Primeiro, veja se você se enquadra: renda, CPF sem restrição e primeiro imóvel." (cada item acende quando é falado) |
| 3 | 8,8–14,6 s | "Sua renda define a faixa. E a faixa define a taxa e a possibilidade de subsídio." |
| 4 | 14,6–20 s | "O FGTS pode ajudar na entrada, se você tiver saldo e atender às regras." |
| 5 | 20–25 s | "Subsídio? Existe a possibilidade. Depende do seu perfil." |
| 6 | 25–30,3 s | "Simulação pela Caixa, escolha do imóvel, análise de crédito e assinatura." (cada etapa acende quando é falada) + WhatsApp |
| 7 | 30,3–35 s | "Vagas e condições mudam. Chame agora no WhatsApp!" + barra de lotação até 100 % → contatos |

## Área segura (Instagram)

* Textos principais entre y = 250 e y = 1580 (fora dos 250 px do topo e 340 px da base).
* Rodapé legal fixo em todas as cenas, terminando em y = 1790 (acima dos 120 px da base).
* Para ver as linhas no Studio, ligue a prop `guias` (ou `GUIAS=1 node scripts/stills.mjs 0 500`).

## Regras de texto (não remover)

* Nunca escrever "100% financiável", "entrada zero", "sem entrada" ou "aprovação garantida".
* Não prometer subsídio: usar "possibilidade de subsídio".
* Não citar valores de renda, taxas ou limites do programa.
* Rodapé fixo: "Sujeito à análise de crédito e às regras do programa. Financiamento pela Caixa."

Para trocar contatos, cores ou o rodapé, edite `src/theme.ts`.
