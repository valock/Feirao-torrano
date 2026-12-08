# Minha Casa Minha Vida PRO (Torrano)

Site estático, publicado pelo Netlify a partir da raiz.

- `index.html`: gerador de documentos em PDF (Pesquisa Cadastral, Carta de Cancelamento e Ficha de
  Renda Informal). Com nome e CPF, ou em branco para preencher à mão. Tudo é gerado no navegador
  (`assets/pdf-lib.min.js` e o modelo da Caixa em `assets/pesquisa-cadastral-template.js`).
- `videos/`: vídeos passo a passo da Torrano para baixar, com capa e legenda. A lista fica em
  `videos/videos.js`; os arquivos em `videos/mp4/`, `videos/capas/` e `videos/posters/` (miniatura 432x768).
- `feirao/`: Feirão da Habitação. Digite a renda do cliente, marque as preferências e veja quais
  empreendimentos do portfólio cabem no MCMV. Dados no array `IMOVEIS` de `feirao/index.html`;
  tabela MCMV em `feirao/tabela-mcmv.js` (copiada do simulador.marcotulio.pro).
- `_headers`: força o download dos vídeos e das capas e tira a pasta de vídeos da busca do Google.
- Logo: `img/`.
