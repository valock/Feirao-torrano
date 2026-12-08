/* Vídeos passo a passo da Torrano (genéricos, sem nome nem telefone de corretor).
   Para incluir um vídeo novo: coloque o .mp4 em videos/mp4/, a capa em videos/capas/,
   uma miniatura 432x768 em videos/posters/ e acrescente um item nesta lista. */
const ASSINA = "📌 Salve e mande para quem está comprando o primeiro imóvel.\n\nTorrano Negócios Imobiliários | Rua Benjamin Constant, 56, Centro, Uberlândia | CRECI PJ/MG 7469";

const VIDEOS = [
  {
    id: "habita", tema: "Cheque Moradia", titulo: "Habita+ e Cheque Moradia: do cadastro ao CCI",
    dur: "1:20", passos: "5 passos", video: "mp4/inscricao-habita-mais-cheque-moradia-cci-torrano.mp4",
    capa: "capas/capa-cheque-moradia-cci-torrano-passo-a-passo-1080x1920.jpg", poster: "posters/habita.jpg",
    legenda: "💰 Até R$ 10 mil para a entrada da sua casa: é o Cheque Moradia do Habita+, da Prefeitura de Uberlândia. E o passo mais importante vem DEPOIS do cadastro 👇\n\n✅ Pelo celular e de graça:\n1️⃣ Entre em ehabita.uberlandia.mg.gov.br/cadastro\n2️⃣ Entre com a sua conta gov.br e toque em Autorizar\n3️⃣ Toque em Cadastro Habita Fácil (apareceu \"não encontramos pré-cadastro\"? É normal, é só fazer o seu)\n4️⃣ Preencha as 6 etapas. Deixe RG, título de eleitor e NIS à mão\n5️⃣ O passo que vale dinheiro: volte na tela inicial e toque em Acompanhar Solicitação. Apareceu \"APTO PARA CHEQUE MORADIA\"? Toque em Download CCI\n\n📄 O CCI (Comprovante de Cadastro e Interesse) é o PDF com QR Code que a gente usa para o Cheque Moradia entrar na sua aprovação junto à Caixa.\n\n📲 Baixou? Mande o CCI agora no WhatsApp do seu corretor da Torrano.\n⏳ O CCI vale só 90 dias. Deixar vencer é deixar até R$ 10 mil parado no celular.\n\nℹ️ Valor de R$ 9.900 ou R$ 10.000, conforme a renda e as regras do programa. O CCI não garante o benefício: depende da aprovação de crédito da Caixa e de imóvel em empreendimento habilitado no Habita+." + "\n\n" + ASSINA + "\n\n#ChequeMoradia #HabitaMais #MinhaCasaMinhaVida #ImóveisUberlândia #Uberlândia"
  },
  {
    id: "voucher", tema: "Cheque Moradia", titulo: "Já fez o cadastro? Baixe o voucher (CCI)",
    dur: "0:51", passos: "3 passos", video: "mp4/voucher-cheque-moradia-cci-torrano.mp4",
    capa: "capas/capa-voucher-cheque-moradia-torrano-passo-a-passo-1080x1920.jpg", poster: "posters/voucher.jpg",
    legenda: "Já fez o cadastro no Habita+? Então falta o passo que vale até R$ 10 mil 💰 Baixe o voucher do Cheque Moradia, o CCI:\n\n1️⃣ Entre em ehabita.uberlandia.mg.gov.br/cadastro com a sua conta gov.br e toque em Autorizar\n2️⃣ Toque em Acompanhar Solicitação\n3️⃣ Apareceu \"APTO PARA CHEQUE MORADIA\"? Toque em Download CCI\n\n📲 Mande o PDF do CCI no WhatsApp do seu corretor da Torrano: é com ele que a gente usa o Cheque Moradia na sua aprovação junto à Caixa.\n⏳ O CCI vale só 90 dias. Não deixe até R$ 10 mil parado no celular.\n\nℹ️ Valor de R$ 9.900 ou R$ 10.000, conforme a renda e as regras do programa. O CCI não garante o benefício: depende da aprovação de crédito da Caixa e de imóvel em empreendimento habilitado no Habita+." + "\n\n" + ASSINA + "\n\n#ChequeMoradia #HabitaMais #MinhaCasaMinhaVida #ImóveisUberlândia #Uberlândia"
  },
  {
    id: "extrato", tema: "FGTS", titulo: "Extrato do FGTS em PDF pelo celular",
    dur: "0:51", passos: "6 passos", video: "mp4/extrato-fgts-pdf-celular-torrano-v2.mp4",
    capa: "capas/capa-extrato-torrano-passo-a-passo-1080x1920.jpg", poster: "posters/extrato.jpg",
    legenda: "Quanto você tem de FGTS para dar de entrada no seu imóvel? 📲 Salva este passo a passo do extrato do FGTS em PDF, no app da Caixa:\n\n1️⃣ Toque em Entrar no aplicativo\n2️⃣ Digite o CPF e toque em Próximo (primeiro acesso: Cadastre-se)\n3️⃣ Coloque a senha de 6 números e toque em Entrar\n4️⃣ Em Resumo do seu FGTS, toque na conta da empresa\n5️⃣ Toque em Gerar extrato PDF\n6️⃣ Salve o PDF ou mande pelo WhatsApp\n\nCada emprego com carteira assinada tem a sua conta: repita em cada uma que tiver saldo.\n\nCom o extrato em mãos, mande no WhatsApp do seu corretor da Torrano. A gente planeja a entrada e você chega pronto para a análise de crédito da Caixa.\n\n" + ASSINA + "\n\n#ExtratoFGTS #FGTS #MinhaCasaMinhaVida #ImóveisUberlândia #Uberlândia"
  },
  {
    id: "fgts", tema: "FGTS", titulo: "Como autorizar a consulta ao FGTS",
    dur: "1:09", passos: "6 passos", video: "mp4/autorizar-consulta-fgts-torrano-v2.mp4",
    capa: "capas/capa-fgts-torrano-passo-a-passo-1080x1920.jpg", poster: "posters/fgts.jpg",
    legenda: "Para usar o FGTS na compra da casa própria, o banco precisa consultar as suas contas, e isso depende da sua autorização no app FGTS 📱 Salva este passo a passo:\n\n1️⃣ Abra o app FGTS e toque em Entrar no aplicativo (CPF e senha)\n2️⃣ Na tela inicial, toque em Autorizar bancos a consultarem seu FGTS\n3️⃣ Escolha Moradia própria e toque em Visualizar termo\n4️⃣ Marque Li e aceito os termos e condições e toque em Continuar\n5️⃣ Toque em Adicionar instituição, marque Caixa Econômica Federal, Continuar e Confirmar seleção\n6️⃣ Na mensagem, toque em Sim\n\n✅ A autorização vale por 90 dias e você pode cancelar quando quiser. Autorizar a consulta não é contratar crédito.\n\nTire um print da tela final e mande no WhatsApp do seu corretor da Torrano. Quem analisa e aprova o crédito é a Caixa.\n\n" + ASSINA + "\n\n#FGTS #MinhaCasaMinhaVida #FinanciamentoCaixa #ImóveisUberlândia #Uberlândia"
  },
  {
    id: "registrato", tema: "Banco Central", titulo: "Registrato do Banco Central: como tirar e ler",
    dur: "1:11", passos: "5 passos", video: "mp4/registrato-banco-central-torrano-v2.mp4",
    capa: "capas/capa-registrato-torrano-passo-a-passo-1080x1920.jpg", poster: "posters/registrato.jpg",
    legenda: "Antes da análise de crédito da Caixa, vale saber o que aparece no seu nome 📄 Salva este passo a passo do Registrato, do Banco Central, grátis pelo celular:\n\n1️⃣ Pesquise Registrato no Google e entre no site do Banco Central\n2️⃣ Faça login com a sua conta gov.br\n3️⃣ Abra o menu, toque em Relatórios e depois em SCR\n4️⃣ Aceite os termos, escolha os últimos 3 meses e gere o relatório\n5️⃣ Baixe o PDF\n\nComo ler:\n✅ Em dia: parcelas que comprometem a sua renda\n⚠️ Vencida: dívida atrasada, ainda não paga\n\nTire o seu Registrato e mande no WhatsApp do seu corretor da Torrano: a gente organiza tudo antes da análise. Quem analisa e aprova o crédito é a Caixa.\n\n" + ASSINA + "\n\n#Registrato #BancoCentral #FinanciamentoCaixa #ImóveisUberlândia #Uberlândia"
  },
  {
    id: "govbr", tema: "Documentos", titulo: "Assinar documento pelo celular com a conta gov.br",
    dur: "1:07", passos: "6 passos", video: "mp4/assinar-documento-gov-br-torrano-v2.mp4",
    capa: "capas/capa-govbr-torrano-passo-a-passo-1080x1920.jpg", poster: "posters/govbr.jpg",
    legenda: "Assinar documento pelo celular, sem cartório e sem pagar nada ✍️ Salva este passo a passo do assinador gov.br, porque na compra do imóvel você vai precisar.\n\nAntes de começar: a sua conta gov.br precisa ser prata ou ouro. Se for bronze, abra o app gov.br e toque em Aumentar nível.\n\n1️⃣ Confira se a conta é prata ou ouro\n2️⃣ Entre em assinador.iti.br com o seu CPF e a senha do gov.br\n3️⃣ Toque em Escolher arquivo e selecione o documento (PDF, Word ou imagem)\n4️⃣ Toque onde a assinatura vai ficar e em Assinar digitalmente\n5️⃣ Digite o código que chega no app gov.br\n6️⃣ Baixe o arquivo assinado pelo ícone de download\n\n⚠️ Não salve pelo imprimir: a assinatura digital some.\n\nNem todo papel do imóvel pode ser assinado assim. Alguns atos pedem certificado digital, e entre particulares quem recebe o documento precisa aceitar. Na compra do seu imóvel, o seu corretor da Torrano te diz antes quais papéis podem ir pelo gov.br.\n\n" + ASSINA + "\n\n#AssinaturaGovBr #GovBr #AssinaturaDigital #ImóveisUberlândia #Uberlândia"
  },
  {
    id: "inss", tema: "Renda: INSS", titulo: "Extrato de pagamento do INSS em PDF",
    dur: "0:46", passos: "5 passos", video: "mp4/extrato-inss-pdf-torrano.mp4",
    capa: "capas/capa-extrato-inss-torrano-passo-a-passo-1080x1920.jpg", poster: "posters/inss.jpg",
    legenda: "Recebe aposentadoria, pensão ou algum auxílio do INSS e quer sair do aluguel? Anota aí 📌\n\nPara a análise de crédito da Caixa, você vai precisar do extrato de pagamento do seu benefício. Dá para tirar em PDF direto no celular:\n\n1️⃣ Abra o Meu INSS e toque em Entrar com gov.br (CPF e senha)\n2️⃣ Toque em Extrato de Pagamento (não achou? digite \"extrato\" na busca)\n3️⃣ Escolha o mês e toque na setinha\n4️⃣ Role até o final e toque em Baixar PDF\n5️⃣ Repita com os 3 últimos meses\n\n✅ Mande os 3 PDFs no WhatsApp do seu corretor da Torrano e chegue pronto para a análise de crédito da Caixa.\n\nℹ️ Quem analisa e aprova o crédito é a Caixa." + "\n\n" + ASSINA + "\n\n#INSS #MeuINSS #MinhaCasaMinhaVida #ImóveisUberlândia #Uberlândia"
  },
  {
    id: "uber", tema: "Renda: motorista de app", titulo: "Resumo fiscal da Uber para comprovar renda",
    dur: "0:50", passos: "6 passos", video: "mp4/resumo-fiscal-uber-motorista-comprovar-renda-torrano-v4.mp4",
    capa: "capas/capa-uber-torrano-passo-a-passo-1080x1920.jpg", poster: "posters/uber.jpg",
    legenda: "Motorista da Uber: o app já te dá o comprovante de renda para financiar o seu imóvel 🚗📄 Salva este passo a passo do resumo fiscal em PDF:\n\n1️⃣ Abra o app Uber Driver e toque em Menu\n2️⃣ Em Uber Money, toque em Informações fiscais\n3️⃣ Toque em Resumos fiscais\n4️⃣ Toque em Mensalmente e abra o de 2026\n5️⃣ Escolha os 4 últimos meses, um de cada vez\n6️⃣ Toque em Baixar e mande os 4 PDFs no WhatsApp do seu corretor da Torrano\n\nA Caixa passou a aceitar os recebimentos do app como comprovante de renda de motorista: são os 4 últimos meses. Com os resumos em mãos, a gente roda a simulação oficial na Caixa para você. Quem analisa e aprova o crédito é a Caixa.\n\n" + ASSINA + "\n\n#MotoristaUber #ComprovanteDeRenda #MinhaCasaMinhaVida #ImóveisUberlândia #Uberlândia"
  },
  {
    id: "99", tema: "Renda: motorista de app", titulo: "Relatório de ganhos da 99 para comprovar renda",
    dur: "1:00", passos: "6 passos", video: "mp4/relatorio-ganhos-99-motorista-comprovar-renda-torrano-v4.mp4",
    capa: "capas/capa-99-torrano-passo-a-passo-1080x1920.jpg", poster: "posters/99.jpg",
    legenda: "Motorista da 99: o app já te dá o comprovante de renda para financiar o seu imóvel 🚗📄 Salva este passo a passo do relatório de ganhos em PDF:\n\n1️⃣ Toque nos 3 pontinhos e em Ganhos\n2️⃣ Toque na setinha do dinheiro, em Corridas e em Mensais\n3️⃣ Role até Demonstrativo de ganhos e abra o Relatório mensal de 2026\n4️⃣ Escolha os 4 últimos meses\n5️⃣ Toque em Baixar: esse é o relatório\n6️⃣ Envie os PDFs pelo WhatsApp para o seu corretor da Torrano\n\nA Caixa passou a aceitar os recebimentos do app como comprovante de renda de motorista: são os 4 últimos meses. Com os relatórios em mãos, a gente roda a simulação oficial na Caixa para você. Quem analisa e aprova o crédito é a Caixa.\n\n" + ASSINA + "\n\n#Motorista99 #ComprovanteDeRenda #MinhaCasaMinhaVida #ImóveisUberlândia #Uberlândia"
  },
  {
    id: "ifood", tema: "Renda: entregador de app", titulo: "Demonstrativo de ganhos do iFood para comprovar renda",
    dur: "0:54", passos: "5 passos", video: "mp4/demonstrativo-ganhos-ifood-entregador-comprovar-renda-torrano-v2.mp4",
    capa: "capas/capa-ifood-torrano-passo-a-passo-1080x1920.jpg", poster: "posters/ifood.jpg",
    legenda: "Entregador do iFood: dá para comprovar renda pelo próprio app e financiar o seu imóvel 🛵📄 Salva este passo a passo do Demonstrativo de Ganhos em PDF:\n\n1️⃣ Abra o app iFood para Entregadores e toque em Financeiro\n2️⃣ Toque em Relatório de ganhos\n3️⃣ Peça o Demonstrativo de Ganhos em PDF: ele traz os últimos 12 meses\n4️⃣ Espere a liberação: pode levar até 24 horas\n5️⃣ Baixe o PDF e mande no WhatsApp do seu corretor da Torrano\n\nA Caixa aceita os ganhos do aplicativo como comprovante de renda do entregador: são os 4 últimos meses. Com o demonstrativo em mãos, a gente roda a simulação oficial na Caixa para você. Telas ilustrativas: os nomes podem mudar no app. Quem analisa e aprova o crédito é a Caixa.\n\n" + ASSINA + "\n\n#EntregadorIfood #ComprovanteDeRenda #MinhaCasaMinhaVida #ImóveisUberlândia #Uberlândia"
  }
];
