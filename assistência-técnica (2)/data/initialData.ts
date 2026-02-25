
import { KnowledgeCase, GeneralGuideline, OperationalProcedure, Manufacturer } from '@/types';

// --- ARQUIVO MESTRE DE DADOS ---
// Edite este arquivo para adicionar manuais que devem aparecer permanentemente para todos os usuários.
// DICA SOBRE IDs: O 'id' pode ser qualquer string única. Você pode inventar um número (ex: "9001", "9002") ou usar a data atual.

export const INITIAL_CASES: KnowledgeCase[] = [];

export const INITIAL_GUIDELINES: GeneralGuideline[] = [
  {
    "id": "1771335851728",
    "title": "Recebimento de assistências",
    "content": "Varias vezes ao longo dos meses as transportadores trazem peças dos fabricantes. Assim que uma dessas cargas chegar, devemos receber as NFs e chamar o pessoal lá de baixo para conferir a carga.\nCom as NFs, preenchemos a planilha de \"Controle de assistência\". Colocamos o Fbaricante  e abaixo Data / NF / Situação da assistência.\nDevemos conferir todas as assitências que chegaram, pois algumas podem já estar finalizadas, e aí essa peça que chegou não segue pro cliente e vai para o estoque da assistência.\nCaso a assistência não esteja finalizada, deve-se imprimir o controle de assistência duas vezes, grampear e entregar para o pessoal de baixo"
  },
  {
    "id": "1770752772272",
    "title": "Relatório Mamflex",
    "content": "O relatório deve ser feito todo dia 1 de cada mês. Ele NÃO deve ser feito durante os processos de troca/devolução da Mamflex. Somente tudo junto ao inicio do mes"
  },
  {
    "id": "1770752240974",
    "title": "Assistências de e-commerce - Separação",
    "content": "As assistências de e-commerce que vão por Jadlog e Jet não precisam de NF (nota fiscal)\nAs assistências de e-commerce que vao via Dominalog, Granado, Lima e RX precisam de NF (nota fiscal), as assistências vão por essas transportadoras, geralmente, pois excedem as medidas aceitas pelos Correios - As NFs devem ser solicitadas via chamado para o departamento fiscal, um chamado atribuido ao grupo.  aqui está um exemplo de Chamado com os dados necessários: \n\n\"Bom dia Val! tudo bem? Na separação de hoje tem um produto que vai por xxxxxx, vc consegue emitir a NF pra mim, por favor?\n\nASS 188178\nA: 03CM L:19CM C:193CM 2KG Quantidade de volume: 1\nProduto: 52029 BELICHE ARAUNA ROBUSTA PLUS 088 AMENDOA (BLQ)\nPeça: Escada menor, Barra, Escada maior e Parafuso da escada\"\n\nAo ver que a NF está pronta, deve-se imprimi-lá, grampeá-la ao controle de assistência e entregar para a expedição. Ou seja, um controle fica com a expedição, que vai fazer o roteiro e o outro controle está colado no produto. O ideal é, no dia em que houver a separação e esse processo ja tiver sido feito, é colocar o produto no box.\n\n"
  }
];

export const INITIAL_PROCEDURES: OperationalProcedure[] = [
  {
    "id": "1770752954873",
    "title": "Como gerar Controle de Retira?",
    "content": "Sistema SGV -> Aplicativos -> Geração de Controle de Retirada -> Localizar -> Selecionar o N° da DV -> Preencher com a data de hoje e Entregador 1 -> Imprimir (Guardar como PDF) -> Salvar na pasta \"Controle de retira\" para as meninas do e-commerce poderem imprimir"
  },
  {
    "id": "1770751958326",
    "title": "Troca de Produto direto com o Fornecedor",
    "content": "TROCA DE PRODUTO POR E-MAIL (DIRETO COM O FORNECEDOR)\nCOLCHÃO JAMAIS TIRAR DE ESTOQUE PARA ASSISTÊNCIA, TEM QUE SER TROCA POR E-MAIL DIRETO COM O FORNECEDOR\nAo abrir o chamado para troca de produto, as lojas ou o E-commerce precisam mandar foto do defeito o PV e se for colchão a foto da etiqueta. Se estiver com essas informações temos que:\n1- * ENTRAR NO E-MAIL\n* SOLICITAR A TROCA AO FORNECEDOR:\nO e-mail deve ser escrito exatamente desta forma:\nAssunto: \"*SOLICITAÇÃO DE TROCA – PV – NOME DO CLIENTE – N° DO CHAMADO*\"\nCorpo do e-mail: (disponibilizar o corpo do e-mail todo para copiar e colar identico no e-mail)\n\"Bom dia/ Boa tarde\nPor gentileza analisar o caso abaixo e informar se podemos realizar a troca para o cliente.\nNOME DO CLIENTE: xxxxxxxxxxxxxxxx PV xxxxxxx\nPRODUTO: xxxxxxxxxxxxxxxxxxxxxx\nDEFEITO: xxxxxxxxxxxxxxxx\nDATA DA COMPRA: xxxxxx\"\n2- Enviar a foto do defeito e o contrato.\nO contrato você vai achar:\n- Sistema SGV\n- Relatório\n- Consulta de pedidos de vendas:\n- Apagar a primeira data\n- Colar o cod. Do produto:\n- E depois clicar em gerar relatório\n- Clicar no nome da cliente\n- E com isso você entra no PV (pedido) do cliente, e ao entrar para você conseguir o contrato vai em “IMPRIMIR”\nE TIRAR UM PRINT DA TELA INTEIRA DO PV PARA COLOCAR NO E-MAIL\nE após enviar a solicitação ao fabricante, precisa informar no chamado que o mesmo já foi solicitado e ao ter um retorno avisará a loja ou o e-commerce!\nModelo da mensagem:\n“Bom dia/Boa tarde, solicitamos a troca ao fabricante, por favor aguardar um retorno, assim que obtivermos uma resposta entraremos em contato pelo chamado e whats!”\nE FECHAR O CHAMADO **********\nE assim que receber a resposta copiar o chamado que você já informou no e-mail (no título) e procurar por ele para informar a responsável:\nSEGUE O PASSO A PASSO:\n- COPIAR O N° CHAMADO ** SO O N° ***\n- IR NO PORTAL\n- ABA CHAMADOS\n- PESQUISAR\n- COLAR O NUMERO DO CHAMADO NA ABA “NUMERO”:\nE PESQUISAR!\nVAI APARECER O CHAMADO, ACESSAR E MANDAR A MENSAGEM ACIMA! E TAMBÉM MANDAR NO WHATS DA LOJA OU DO E-COMMERCE!"
  },
  {
    "id": "1770749938934",
    "title": "Relatório Mamflex",
    "content": "RELATÓRIO MAMFLEX\n1. ANTES DE ENTRAR NO SISTEMA SGV – IR NOS ARQUIVOS -> DRIVE COMPARTILHADO -> RELATÓRIO MAMFLEX E ABRIR A PLANILHA (AO ABRIR A PLANILHAR CRIAR UMA PASTA DE CADA MES E SEGUIR O MODELO – DV/LOJA/CÓD/PRODUTO/QTD/DEFEITO/VALOR DE COMPRA/50%)\n2. - SISTEMA SGV\n- ESTOQUE\n- PRODUTOS\n- MARCA: MAMFLEX\n- LUPA\n- COPIAR DO PRIMEIRO AO ULTIMO OS COD DO PRODUTO\n- ABRIR UMA 2° PAG\n- IR EM ESTOQUE\n- DV\n- STATUS: TODOS\n- COLOCAR A DATA DO DIA (PRIMEIRO DIA DO MÊS – AO ULTIMO DIA DO MÊS)\n- COLA O COD\n- TAB\n- LUPA\n- SE APARECER DV COM O COD DO PRODUTO VERIFICAR SE FOI FEITO A DV POR CONTA DE DEFEITO -- **COLOCAR NO RELATÓRIO SOMENTE DEFEITO MAS SE ATENTAR POIS ÀS VEZES A TROCA POR DEFEITO É FEITA SEM ESTAR CLASSIFICADA COMO TROCA DE PRODUTO COM DEFEITO**\n- ENTRAR NA PLANILHA E COLOCAR AS INFORMAÇÕES – N° DA DV – SE FOR LOJA O NUMERO DA LOJA – SE FOR ECOMMERCE SO COLOCAR “ECOMMERCE” – O COD DO PRODUTO – O NOME COMPLETO DO PRODUTO – A QUANTIDADE – O DEFEITO FALADO – O VALOR DE COMPRA (VOCE VÊ ESSE VALOR NO SISTEMA (PRODUTOS – E CLICA NO NOME DO PRODUTO VAI TER UMA ABA FALANDO VALOR DE COMPRA COPIAR ESSE VALOR E COLAR – E O 50% É METADE DESSE VALOR QUE É PAGA PARA NÓS)\n- FAZER ISSO COM TODOS OS COD\n- E NO FINAL FAZER A SOMA TOTAL DE TUDO\n** APOS FINALIZAR TODOS OS COD E TERMINAR O RELATÓRIO – MANDAR NO E-MAIL DO FINANCEIRO **"
  },
  {
    "id": "1770749716117",
    "title": "Transferência",
    "content": "JAMAIS TRANSFERIR COLCHÃO PARA ASSISTÊNCIA, SOMENTE COM AUTORIZAÇÃO SUPERIOR. COLCHÃO TEM QUE SER DIRETO COM O FABRICANTE.\nTRANSFERÊNCIA DE PRODUTO:\n1- ENTRAR NA ASS/DV\n- COPIAR O COD DO PRODUTO\n- IR EM ESTOQUE (NO SISTEMA SGV)\n- ABA “PRODUTO”\n- VERIFICAR A QUANTIDADE (acima de 10, pode tirar) ** OU SE ESTIVER A BAIXO MAIS FOR CASO DE URGÊNCIA PODE TIRAR **\n2- IR NA ABA ESTOQUE (NO SISTEMA SGV)\n- TRANSFERÊNCIA\n- NOVA TRANSFERÊNCIA\n- LUPA\n- COLA O COD\n- LUPA\n- QTD. 1 (OU NO CASO DA DV A QUANTIDADE COMPRADA)\n- MOTIVO: REPOSIÇÃO DE ESTOQUE ***SEMPRE***\n- ORIGEM (NO CASO SE FOR ASS, você está tirando uma peça apara atender a cliente, então a origem, sempre vai ser): DEPOSITO (MAS SE FOR DV – A ORIGEM SEMPRE VAI SER ASS)\n- OBSV: SE FOR ASS: COLOCAR QUE A PEÇA ESTA SENDO RETIRADA PARA ATENDER A ASS (COLAR O NUMERO DA ASS) OU SE FOR DV: CLIENTE DESISTIU NA COMPRA (E O N° DA DV)\n- DESTINO: SE FOR PARA ATENDER ASS: ASSISTÊNCIA\nSE FOR PARA CONSERTO DE DV: O DESTINO É A PLATAFORMA QUE A CLIENTE COMPROU O PRODUTO “SE ENCONTRA NA ABA “EMPRESA” NA DV\n- CLICAR NO + E GRAVAR (sempre no verde)\n**CASO OCORRA UM ERRO VERMELHO ESCRITO EM VERMELHO NESTE PRÓXIMO PASSO, QUER DIZER QUE A EXPEDIÇÃO NÃO DEU BAIXA NA DEVOLUÇÃO (NÃO VAI TER NO ESTOQUE NA HORA DE ACEITAR A TRANSFERÊNCIA). NESTE CASO SOLUCIONAR ISSO DA SEGUINTE FORMA:\nLOGAR NO DEPOSITO → IR EM APLICATIVO → CONSULTA DE CONTROLE DE RETIRADA → APAGAR A PRIMEIRA DATA E LOCALIZAR → PROCURAR PELO NÚMERO DA DV, SELECIONAR ELA → COLOCAR ENTREGADOR 4 E GRAVAR**\n3- IR NA BARRA CINZA DO SISTEMA SGV\n- ABA “APLICATIVO”\n- TRANSFERÊNCIA PARA ENTREGA\n- CLICAR EM LOCALIZAR\n- ENTRAR NA TRANSFERÊNCIA\n- ENTREGADOR: 1 E DAR TAB\n- DATA DO DIA DA TRANSFERENCIA\n- GRAVAR\n- IMPRIMIR ( SE FOR DV NÃO IMPRIMI – SO COPIA O NUMERO E MANDA NO CHAMADO )\n4- SE FOR ASS: DAR LOGOFF DO DEPOSITO E ENTRAR NO SISTEMA DA ASSISTENCIA\n- IR NA ABA “APLICATIVO”\n- RECEBIMENTO DE TRANSFERÊNCIA\n- LOCALIZAR\n- ENTRAR NA ULTIMA TR OU NA QUE ESTIVER ESCRITO DEPOSITO\n- ENTREGADOR: 4 E DAR TAB( SEMPRE PARTE DE RECEBER A TRANSFERENCIA )\n- E A DATA DA BAIXA DA TR\n(QUANDO É E-COMMERCE ESSA PARTE NÃO PRECISA FAZER – DV SE ENCERRA NO COPIAR A TR E ENVIAR NO CHAMADO)\nGRAMPER A TRANSFERENCIA COM A FOLHA DA ASSISTÊNCIA (A FOLHA DA ASSISTÊNCIA SEMPRE 2 VIAS)\nE LIGAR NA ASSISTÊNCIA LA EM BAIXO (RAMAL 9720) E INFORMAR QUE TEM TRANSFERÊNCIA PARA ATENDER CLIENTE ( e informar no chamado que foi feita a transferência)\nTRANSFERÊNCIA DE FITA/PLÁSTICO BOLHA:\n- SISTEMA SGV\n- ESTOQUE\n- TRANSFERÊNCIA\n- NOVA TRANSFERÊNCIA\n- LUPA\n- SE FOR FITA ( O COD É 49083) E SE FOR PLÁSTICO BOLHA ( O COD É 50780)\n- LUPA\n- COLOCAR A QUANTIDADE SOLICITADA\n- MOTIVO: REPOSIÇÃO DE ESTOQUE ***SEMPRE***\n- OBS: ATENDER ASS OU SHOPPE\n- DESTINO - ** SEMPRE ASS **\n- CLICAR NO + E GRAVAR\n*** ISSO SEMPRE VÃO SOLICITAR – FITA E PLÁSTICO **"
  },
  {
    "id": "1770749558679",
    "title": "Resolvendo Chamados",
    "content": "\nAo longo do dia as lojas vão abrindo chamados, a grande maioria deles é pra abrir assistência, perguntar sobre o andamento de alguma assistência que já foi aberta, solicitar troca (DV) ou perguntar se pode abrir algum tipo de exceção para o cliente.\nCom exceção de casos em que as trocas/exceções são aprovadas por Gerente de Compras/Supervisores, estas são as seguintes regras para responder os chamados:\n- Kit ferragens, rodinhas e afins: Verificar se o chamado tem fotos, e responder com “OK, Pode abrir a Ass” e fechar o chamado.\n- Apolo Spuma: Todas as trocas da Apolo Spuma são solicitadas pela própria loja no seguinte link: https://colchoesapolo113500.fluig.cloudtotvs.com.br/portal/1/SAC\nA loja só pode abrir a DV após a aprovação da fabricante. Responder o chamado com “A solicitação de troca com a fabricante Apolo Spuma é feita pela loja diretamente ao fabricante através do seguinte link: https://colchoesapolo113500.fluig.cloudtotvs.com.br/portal/1/SAC. Assim que aprovarem a troca, você pode reabrir o chamado, informar que a fabricante aprovou a troca e informar o N° do protocolo. Após esse processo a DV poderá ser aberta.” e fechar o chamado.\n- Colchões das marcas: Probel, Prorelax, Portobel, Helen, Dancar, LightEspuma são feitas diretamente ao fabricante via e-mail. Responder o chamado com “Solicitação feita ao fabricante, assim que tivermos um retorno reabriremos o chamado informando sobre o caso.” e fechar o chamado.\n- Estofado (poltronas e sofás) das marcas: Montano, Viero e Konfort são feitas diretamente ao fabricante via e-mail. Responder o chamado com “Solicitação feita ao fabricante, assim que tivermos um retorno reabriremos o chamado informando sobre o caso.” e fechar o chamado.\n- Cadeiras da marca Piratini: não possuem assistência, somente troca. Responder o chamado com “Cadeiras da marca Piratini não possuem assistência, somente troca. Neste caso, pergunte a preferência do cliente: trocar pelo mesmo produto, trocar por outro produto do mesmo valor, trocar por outro produto de valor diferente e acertar a diferença ou reembolso da compra.” e fechar o chamado.\n- Tampos da marca Teixeira: devem ser solicitados via e-mail (são tampos de pedra). Responder o chamado com “Solicitação feita ao fabricante, assim que tivermos um retorno reabriremos o chamado informando sobre o caso.” e fechar o chamado.\n- Se houver a solicitação de troca de qualquer produto/caso que não tenha sido citado acima, devemos entender o caso, analisar as fotos, ver se a troca é por um motivo válido e informar se a loja deve ou não abrir a DV."
  }
];

// Para adicionar múltiplos e-mails em cópia (CC), separe-os por vírgula. Ex: "email1@teste.com, email2@teste.com"
export const INITIAL_MANUFACTURERS: Manufacturer[] = [
  { name: "Mamflex", email: "sac@mamflex.com.br", cc: "" },
  { name: "Apolo Spuma", email: "sac@apolospuma.com.br", cc: "" },
  { name: "Viero", email: "assistencia@vieromoveis.com.br", cc: "" },
  { name: "Dancar", email: "assistencia@dancarmoveis.com.br", cc: "" },
  { name: "Probel", email: "sac@probel.com.br", cc: "" },
  { name: "Prorelax", email: "sac@prorelax.com.br", cc: "" },
  { name: "Atualle", email: "marciolinsap@gmail.com", cc: "rutam.as@terra.com.br" },
  { name: "Benetil", email: "assistencia@benetil.com.br", cc: "" },
  { name: "Moval", email: "rosane@moval.com.br", cc: "" },
  { name: "Notavel", email: "assistencia.tecnica@notavel.ind.br", cc: "vanessa.dalla@notavel.ind.br, lazinhoastec@gmail.com" },
  { name: "Qmovi", email: "sspereir@uol.com.br", cc: "" },
  { name: "Santos Andira", email: "sspereiraassistencia@uol.com.br", cc: "" },
  { name: "Caemmun", email: "amanda.rossatti@caemmun.com.br", cc: "" },
  { name: "Conlflex", email: "assistencia@conlflex.com.br", cc: "" },
  { name: "Somopar", email: "assistenciatecnica@smp.ind.br", cc: "" },
  { name: "Arauna", email: "vendas@moveisarauna.com.br", cc: "" },
  { name: "Nesher", email: "pontararep@gmail.com", cc: "" },
  { name: "Zanzini", email: "marcus@zanzini.com.br", cc: "" },
  { name: "Batrol", email: "adriano.tangerino@batrol.com.br", cc: "" },
  { name: "Fiorello", email: "assistencia.mgbconsultoria@gmail.com", cc: "" },





];
