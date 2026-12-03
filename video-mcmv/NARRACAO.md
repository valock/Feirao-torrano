# Narração — vídeo MCMV (35 s, para ElevenLabs)

Cronometrada para as 7 cenas. Cerca de 450 caracteres, dá uns 30–33 s em velocidade normal.
Mesmas regras do vídeo: sem "entrada zero", "sem entrada", "100% financiável" ou
"aprovação garantida"; subsídio só como possibilidade; nenhum valor de renda, taxa ou limite.

## Texto para colar

```
Quer comprar pelo Minha Casa Minha Vida?

Primeiro, veja se você se enquadra: renda, CPF sem restrição e primeiro imóvel.

Sua renda define a faixa. E a faixa define a taxa e a possibilidade de subsídio.

O FGTS pode ajudar na entrada, se você tiver saldo e atender às regras.

Subsídio? Existe a possibilidade. Depende do seu perfil.

Simulação pela Caixa, escolha do imóvel, análise de crédito e assinatura.

Vagas e condições mudam. Chame agora no WhatsApp!
```

## Tempo de cada fala

| Cena | Tempo no vídeo | Fala |
|---|---|---|
| 1 | 0–3 s | Quer comprar pelo Minha Casa Minha Vida? |
| 2 | 3–8 s | Primeiro, veja se você se enquadra: renda, CPF sem restrição e primeiro imóvel. |
| 3 | 8–14 s | Sua renda define a faixa. E a faixa define a taxa e a possibilidade de subsídio. |
| 4 | 14–20 s | O FGTS pode ajudar na entrada, se você tiver saldo e atender às regras. |
| 5 | 20–26 s | Subsídio? Existe a possibilidade. Depende do seu perfil. |
| 6 | 26–31 s | Simulação pela Caixa, escolha do imóvel, análise de crédito e assinatura. |
| 7 | 31–35 s | Vagas e condições mudam. Chame agora no WhatsApp! |

## Dicas no ElevenLabs

* Tom direto e animado. Stability ~45 %, Similarity ~75 %, Style ~15 %, Speed 1,0–1,05.
* Se passar de 34 s, suba a velocidade para 1,1 antes de cortar texto.
* No modelo Multilingual v2 dá para marcar a troca de cena com `<break time="0.3s" />`
  no fim de cada linha. No v3, use só a quebra de linha.

## No vídeo

A narração gravada (ElevenLabs, voz David — Deep Cinematic Documentary) está em
`public/audio/narracao.mp3` (30 s). O `scripts/gerar_audio.py` corta cada frase no meio
das pausas e encaixa no começo da cena correspondente (~0,25 s depois do corte),
conforme `src/timeline.json`. As cenas foram reajustadas para a voz: os itens do
checklist e as etapas acendem no momento em que são falados.
