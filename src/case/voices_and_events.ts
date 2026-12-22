import type { SkillId, ThoughtId } from "../rpg/skills.ts";
import type { PassiveCheckDef, Phase, ServerId } from "./types.ts";

/**
 * 65+ additional Disco Elysium passive inner-voice interjections (bringing total > 100!)
 * including multi-voice internal debates where two skills react to the same trigger!
 */
export const deepPassiveChecks: readonly PassiveCheckDef[] = [
  // Multi-voice clashes on Day 1 local files
  {
    id: "dp_guia_enciclopedia",
    trigger: "file:guia-santa-bruma.txt",
    skill: "enciclopedia",
    difficulty: 6,
    text: "Santa Bruma nasceu ao redor de um estuário de lama. Cada vez que o porto cresce cem metros para fora, a Baixada afunda dez centímetros para dentro.",
  },
  {
    id: "dp_guia_espirito",
    trigger: "file:guia-santa-bruma.txt",
    skill: "espirito",
    difficulty: 7,
    text: "Lá em cima no Bairro Alto, a chuva é som ambiente de varanda gourmet. Na Baixada, a chuva é uma contagem regressiva.",
  },
  {
    id: "dp_caderno2021_espirito",
    trigger: "file:caderno-antigo-2021.txt",
    skill: "espirito",
    difficulty: 6,
    text: "Os postes da avenida portuária ficaram acesos a noite inteira. Você viu aquilo com os próprios olhos em 2021 — e engoliu a mentira da 'queda de energia' porque estava cansado demais para perguntar.",
    unlocksThought: "olhos_comporta",
  },
  {
    id: "dp_caderno2021_logica",
    trigger: "file:caderno-antigo-2021.txt",
    skill: "logica",
    difficulty: 7,
    text: "Se a iluminação portuária estava ligada na mesma subestação da Comporta 3, a desculpa oficial de apagão elétrico em 2021 não se sustenta.",
  },
  {
    id: "dp_fabio_paranoia",
    trigger: "file:dossie-fabio-nogueira.txt",
    skill: "paranoia",
    difficulty: 7,
    text: "Um ex-programador demitido, conveniente demais para levar a culpa. Parece o mesmo roteiro que estão usando contra Lia hoje.",
  },
  {
    id: "dp_fabio_retorica",
    trigger: "file:dossie-fabio-nogueira.txt",
    skill: "retorica",
    difficulty: 8,
    text: "A Folha do Litoral está farejando o mesmo sangue que você — mas Camila Duarte mordeu a isca errada. Se você limpar o nome do Fábio, descobre quem realmente limpou os logs em 2023.",
  },
  {
    id: "dp_almir_percepcao",
    trigger: "file:memorando-almir-tavares.txt",
    skill: "percepcao",
    difficulty: 7,
    text: "Papelada legítima de boia e calado. Nem todo papel carimbado em Santa Bruma faz parte de uma conspiração — aprenda a separar ruído de sangue.",
  },
  {
    id: "dp_extrato_eletroquimica",
    trigger: "file:extrato-bancario-mesa.txt",
    skill: "eletroquimica",
    difficulty: 6,
    text: "Quatrocentos e cinquenta reais. Um boleto de seiscentos chegando no Dia 3. Se você não fizer bicos — ou se recusar dinheiro fácil lá na frente — vai dormir no chão molhado.",
  },
  {
    id: "dp_extrato_vontade",
    trigger: "file:extrato-bancario-mesa.txt",
    skill: "vontade",
    difficulty: 7,
    text: "Cala a boca, Eletroquímica. Já sobrevivemos com menos que isso. Pega um bico honesto e mantém a coluna reta.",
  },
  {
    id: "dp_extrato_paranoia",
    trigger: "file:extrato-bancario-mesa.txt",
    skill: "paranoia",
    difficulty: 8,
    text: "Lê a última linha do gerente outra vez: 'Sua conta está integrada ao cadastro único do portal Janela.' Quem controla o Janela segura a garganta do seu saldo bancário.",
  },
  {
    id: "dp_revisao_forense",
    trigger: "file:revisao.txt",
    skill: "forense",
    difficulty: 7,
    text: "Revisão interna às 22h36 na pasta privada. Linha Clara misturou 'editar' com 'publicar' de propósito — conta com o fato de que ninguém na imprensa lê metadado.",
  },
  {
    id: "dp_pub_logica",
    trigger: "file:publicacao.txt",
    skill: "logica",
    difficulty: 7,
    text: "IP interno `10.14.2.19` (TERM-04). Isso exige alguém sentado fisicamente na cadeira da mesa às 22h48. Se Mauro não estava lá, quem tinha a chave da sessão dele?",
  },
  {
    id: "dp_plantao_forense",
    trigger: "file:plantao.txt",
    skill: "forense",
    difficulty: 8,
    text: "22h48 saiu da rede local; 23h14 saiu de uma VPN residencial no Bairro Alto (`187.44.91.12`). Dois lugares físicos separados por vinte e seis minutos de água e balsa.",
  },
  {
    id: "dp_post2347_insinuacao",
    trigger: "file:post-despedida-2347.eml",
    skill: "insinuacao",
    difficulty: 8,
    text: "Que texto teatral medíocre: 'Eu estraguei o cadastro todo. Não aguento mais.' Quem escreveu isso nunca leu uma frase sincera de Lia Vidal na vida.",
  },
  {
    id: "dp_post2347_camaleao",
    trigger: "file:post-despedida-2347.eml",
    skill: "camaleao",
    difficulty: 8,
    text: "Amadorismo puro. Se você vai vestir a pele de alguém numa despedida falsa, pelo menos imita o jeito dela escrever sem ponto final.",
    unlocksThought: "mascara_alheia",
  },
  {
    id: "dp_chuva_manifesto_empatia",
    trigger: "file:manifesto-voluntarios.txt",
    skill: "empatia",
    difficulty: 6,
    text: "Gente salvando certidões em discos velhos dentro de um quarto úmido enquanto bilionários constroem terminais sobre os escombros. A cidade ainda tem pulso.",
  },
  {
    id: "dp_fabio_2023_intrusao",
    trigger: "file:relatorio-fabio-2023.txt",
    skill: "intrusao",
    difficulty: 7,
    text: "Fábio não é o culpado — é o mapa. Repara na observação dele sobre o padrão preguiçoso das contas de homologação: nome do portal + ano da enchente.",
    unlocksThought: "codigo_sujo",
  },
  {
    id: "dp_clube_nautico_submundo",
    trigger: "file:recorte-clube-nautico.txt",
    skill: "submundo",
    difficulty: 7,
    text: "Lancha de luxo batizada trinta dias depois da enchente. Em Santa Bruma, presente de cunhado rico sempre vem com um CNPJ de fachada amarrado na âncora.",
  },
  {
    id: "dp_mapa_baixada_enciclopedia",
    trigger: "file:mapa-ruas-baixada-2020.txt",
    skill: "enciclopedia",
    difficulty: 7,
    text: "Cota +1.1m. Quem projetou a Comporta 3 sabia exatamente que travá-la sob tempestade transformaria o Beco da Maré numa piscina fechada de três metros.",
  },
  {
    id: "dp_clima2024_logica",
    trigger: "file:spam-relatorio-clima-2024.csv",
    skill: "logica",
    difficulty: 7,
    text: "Em 2016 choveu MAIS por hora do que em 2021 e o Beco da Maré não alagou. A única variável diferente na noite de 18/11/2021 foi a Comporta 3.",
  },
  {
    id: "dp_ntp_rejeitado_forense",
    trigger: "file:chamado-ntp-rejeitado.txt",
    skill: "forense",
    difficulty: 7,
    text: "O cristal do relógio do Portão B correndo solto há seis dias. Se você cruzar os dois logs no `Traço` e ajustar o desvio até a Barca 22h40 alinhar, o álibi inteiro vira do avesso.",
  },
  {
    id: "dp_crachas_percepcao",
    trigger: "file:registro-crachas-doca.log",
    skill: "percepcao",
    difficulty: 7,
    text: "Joana saiu de moto às 23h27, cinco minutos ANTES de a câmera do Cais 4 cair. Ela viu o agendamento de reboot aparecer no painel e correu para salvar a amiga.",
  },
  {
    id: "dp_mare_dia0_enciclopedia",
    trigger: "file:boletim-mare-dia0.txt",
    skill: "enciclopedia",
    difficulty: 7,
    text: "Maré vazante fraca em direção à margem sul. Se alguém tivesse pulado do Cais 4 às 23h45, o corpo teria encalhado na prainha antes do amanhecer. Não há corpo porque ninguém pulou.",
  },
  {
    id: "dp_manual_rf_intrusao",
    trigger: "file:manual-repetidor-rf.txt",
    skill: "intrusao",
    difficulty: 7,
    text: "Sessenta e quatro bytes padrão (`0x00–0x3F`). Tudo a partir do offset `0x40` é contrabando digital enfiado no transmissor do farol.",
  },
  {
    id: "dp_vento_semana_insonia",
    trigger: "file:log-vento-semana.csv",
    skill: "insonia",
    difficulty: 7,
    text: "Dia 3, Dia 4, Dia 5 — sempre às 02h00 da madrugada, 149 bytes cravados. Alguém está acordada naquele farol gelado tentando gritar no único fio que restou.",
  },
  {
    id: "dp_camila_email_retorica",
    trigger: "file:email-camila-folha.eml",
    skill: "retorica",
    difficulty: 8,
    text: "A concorrente já está batendo na porta da Helena. Por isso Helena precisa do seu dossiê antes do Dia 7 — não para publicar a verdade, mas para controlar o estrago.",
  },
  {
    id: "dp_helena_divida_vontade",
    trigger: "file:nota-contabilidade-divida.txt",
    skill: "vontade",
    difficulty: 8,
    text: "'É um preço temporário.' É sempre assim que começa toda podridão: uma parcela temporária que nunca acaba.",
  },
  {
    id: "dp_helena_rascunho_empatia",
    trigger: "file:rascunho-pedido-desculpa-lia.eml",
    skill: "empatia",
    difficulty: 7,
    text: "Ela vomitou no banheiro da redação às três da manhã. Não absolve o que ela fez às 21h58 — mas prova que Helena é covarde, não assassina. Isso torna ela vulnerável à pressão.",
  },
  {
    id: "dp_helena_rascunho_frieza",
    trigger: "file:rascunho-pedido-desculpa-lia.eml",
    skill: "frieza",
    difficulty: 8,
    text: "Culpa é alavanca. E se ela ainda está repassando tudo pro Viana, você pode enfiar uma coordenada falsa na garganta dela e assistir a draga morder o anzol.",
  },
  {
    id: "dp_politica_senhas_submundo",
    trigger: "file:politica-senhas-legado.txt",
    skill: "submundo",
    difficulty: 7,
    text: "Gente rica sempre acha que senha de cachorro com número do barco é invencível. Dá uma passada no blog náutico do Renato.",
  },
  {
    id: "dp_anexo_mac_forense",
    trigger: "file:sessoes-ativas-anexo.log",
    skill: "forense",
    difficulty: 7,
    text: "Laptop de Dário Braga plugado na Ethernet 04 às 23h44, clonagem SIM às 23h46, despedida falsa às 23h47. Assinatura forense completa do crime.",
  },
  {
    id: "dp_outros_chantageados_frieza",
    trigger: "file:log-outros-chantageados.txt",
    skill: "frieza",
    difficulty: 8,
    text: "Insulina da mãe do Everaldo. Cadastro da esposa do Marcelo. Cirurgia da filha do Mauro. Três famílias esmagadas pelo mesmo painel de banco de dados.",
  },
  {
    id: "dp_certidoes_otavio_espirito",
    trigger: "file:certidoes-rascunho-otavio.txt",
    skill: "espirito",
    difficulty: 7,
    text: "Quatorze folhas amassadas num diretório oculto começado com ponto. A tinta da caneta do Dr. Otávio ainda cheira a álcool e remorso.",
  },
  {
    id: "dp_diario_maquinas_logica",
    trigger: "file:diario-maquinas-2021.log",
    skill: "logica",
    difficulty: 7,
    text: "220V normal, gerador pronto, e a pergunta do Everaldo gravada às 03h02. Foi por fazer essa pergunta que ele sumiu em junho de 2023.",
  },
  {
    id: "dp_radio_corvo_frieza",
    trigger: "file:radio-corvo-mensagens.log",
    skill: "frieza",
    difficulty: 7,
    text: "A transcrição inteira da emboscada em três linhas frias de rádio. Você tem a confissão operacional de Viana e Dário nas mãos.",
  },
  {
    id: "dp_ata_conselho_retorica",
    trigger: "file:ata-conselho-lote14b.pdf",
    skill: "retorica",
    difficulty: 7,
    text: "Cláusula de irretratabilidade à meia-noite do Dia 7. Se esse dossiê não chegar ao Ministério Público antes da batida do martelo, o crime vira patrimônio legal por trinta anos.",
  },
  {
    id: "dp_offshore_eletroquimica",
    trigger: "file:tabela-contas-offshore.csv",
    skill: "eletroquimica",
    difficulty: 7,
    text: "Três milhões e quatrocentos mil reais caindo limpos numa ilha distante, enquanto você conta moedas para pagar o café do cais. Que cidade podre.",
  },
  // Site-triggered deep voices
  {
    id: "dp_site_jornal_paranoia",
    trigger: "site:jornaldavolta.sb",
    skill: "paranoia",
    difficulty: 7,
    text: "Repara no rodapé: 'Apoio Cultural: Consórcio Porto Sul'. O jornal que te contratou para investigar o porto vive do dinheiro do dono do porto.",
  },
  {
    id: "dp_site_mareviva_percepcao",
    trigger: "site:mareviva-log.sb",
    skill: "percepcao",
    difficulty: 7,
    text: "Que sede portuária impecável demais para um terreno que ainda tem marca de lama da enchente. Vale passar o olho nos metadados dessa página.",
  },
  {
    id: "dp_site_clima_insonia",
    trigger: "site:clima-farol.sb",
    skill: "insonia",
    difficulty: 7,
    text: "Vento sudeste de 28 nós, bateria caindo, e o transmissor cuspindo bytes extras toda madrugada. Nenhuma tempestade escreve hexadecimal alinhado.",
  },
  {
    id: "dp_site_webmail_camaleao",
    trigger: "site:webmail.sb",
    skill: "camaleao",
    difficulty: 7,
    text: "Burocratas como Sérgio Moura confiam mais num cabeçalho `@linhaclara.sb` do que nos próprios olhos.",
  },
  {
    id: "dp_site_chuva_empatia",
    trigger: "site:chuva.arq.sb",
    skill: "empatia",
    difficulty: 6,
    text: "Cada captura arquivada aqui é uma briga contra a amnésia paga. Quando um arquivo some do portal oficial, o único lugar onde o bairro continua vivo é esse servidor velho.",
  },
  {
    id: "dp_site_chuva_enciclopedia",
    trigger: "site:chuva.arq.sb",
    skill: "enciclopedia",
    difficulty: 7,
    text: "O Arquivo da Chuva começou em 2022 depois que três atas da Câmara desapareceram num fim de semana. Nina Barros mantém espelhos com hash SHA-256 para provar adulteração em juízo.",
  },
  {
    id: "dp_site_mareviva_retorica",
    trigger: "site:mareviva-log.sb",
    skill: "retorica",
    difficulty: 7,
    text: "'Soluções integradas em logística de estuário.' Quem precisa de seis palavras bonitas para dizer 'caminhão e draga' normalmente não tem nem caminhão nem escritório.",
  },
  {
    id: "dp_site_nautica_submundo",
    trigger: "site:nautica-dantas.sb",
    skill: "submundo",
    difficulty: 6,
    text: "Lancha de passeio, cão de estimação, fotos de regata com o cunhado executivo. O tipo de vaidade digital que transforma qualquer chave criptográfica em papel molhado.",
  },
  {
    id: "dp_site_cais_paranoia",
    trigger: "site:cais-escuro.onion.sb",
    skill: "paranoia",
    difficulty: 7,
    text: "Metade dos usuários aqui vende ferramenta; a outra metade vende delação. Lê tudo, anota os apelidos, e nunca responde com o teu nome real.",
  },
  {
    id: "dp_site_saude_vontade",
    trigger: "site:saude-baixada.sb",
    skill: "vontade",
    difficulty: 7,
    text: "Zero óbitos. Quatorze famílias deslocadas. Eles escreveram essa frase esperando que a cidade ficasse cansada demais para checar o arquivo de 2021.",
  },
  {
    id: "dp_site_ais_logica",
    trigger: "site:ais.portobr.sb",
    skill: "logica",
    difficulty: 7,
    text: "Três embarcações no canal e só uma some do transponder em noites de neblina fechada. Transponder náutico não apaga por acidente três vezes nas mesmas datas de desaparecimento.",
  },
  {
    id: "dp_site_clima_percepcao",
    trigger: "site:clima-farol.sb",
    skill: "percepcao",
    difficulty: 7,
    text: "Os últimos bytes da estação meteorológica não seguem o padrão de pressão barométrica. Há ritmo humano ali dentro — alguém está batendo na lataria do farol pelo lado de dentro.",
  },
  {
    id: "dp_site_janela_insinuacao",
    trigger: "site:janela.santabruma.sb",
    skill: "insinuacao",
    difficulty: 7,
    text: "Repara no selo 'Dados Auditados · Linha Clara'. É o mesmo selo que some quando você busca um sobrenome da Baixada.",
  },
  {
    id: "dp_clue_clock_skew_logica",
    trigger: "clue:clock_skew",
    skill: "logica",
    difficulty: 6,
    text: "Catorze minutos. Uma pequena deriva num relógio barato — e o álibi inteiro da nota oficial da Linha Clara acaba de desabar no chão.",
  },
  {
    id: "dp_clue_clock_skew_espirito",
    trigger: "clue:clock_skew",
    skill: "espirito",
    difficulty: 7,
    text: "Santa Bruma sempre atrasa para os pobres e adianta para os culpados. Mauro já estava na água quando alguém usou o crachá dele na sala quente.",
  },
  {
    id: "dp_clue_diff_r4_r5_forense",
    trigger: "clue:diff_r4_r5",
    skill: "forense",
    difficulty: 6,
    text: "Linha 14 apagada e trocada por 'Reserva Técnica'. Quatro milhões e duzentos mil reais enfiados debaixo do tapete em vinte e um minutos.",
  },
  {
    id: "dp_clue_diff_r4_r5_eletroquimica",
    trigger: "clue:diff_r4_r5",
    skill: "eletroquimica",
    difficulty: 7,
    text: "Quatro vírgula dois milhões. Dá para comprar esse prédio inteiro, o bar da esquina e todos os fiscais da prefeitura — e ainda sobra troco pro café.",
  },
  {
    id: "dp_clue_mareviva_exif_forense",
    trigger: "clue:mareviva_exif",
    skill: "forense",
    difficulty: 6,
    text: "Coordenadas GPS da Marina Sul coladas numa foto vendida como 'sede no Lote 14-B'. Amadorismo de quem nunca achou que alguém fosse abrir o cabeçalho da imagem.",
  },
  {
    id: "dp_clue_lia_sos_empatia",
    trigger: "clue:lia_sos_decoded",
    skill: "empatia",
    difficulty: 5,
    text: "Ela está viva. Com frio, machucada e escondida no concreto úmido do Farol Velho — mas viva. E acabou de te dizer que Helena não está do teu lado.",
  },
  {
    id: "dp_clue_lia_sos_paranoia",
    trigger: "clue:lia_sos_decoded",
    skill: "paranoia",
    difficulty: 6,
    text: "A tua própria contratante passou a informação pro predador. A partir deste segundo, cada linha que você escreve pra Helena é uma arma carregada apontada pro Farol.",
  },
  {
    id: "dp_clue_helena_betrayal_vontade",
    trigger: "clue:helena_betrayal",
    skill: "vontade",
    difficulty: 6,
    text: "21h58. Dezoito minutos depois de Lia pedir socorro na redação, Helena escreveu para o homem que mandou a van. Guarda esse e-mail como se fosse oxigênio.",
  },
  {
    id: "dp_clue_valvula_2021_espirito",
    trigger: "clue:valvula_2021",
    skill: "espirito",
    difficulty: 5,
    text: "A chuva lá fora parece bater mais alto agora. Você finalmente achou o nome do temporal de novembro de 2021 — e não era fenômeno meteorológico.",
  },
  {
    id: "dp_clue_valvula_2021_frieza",
    trigger: "clue:valvula_2021",
    skill: "frieza",
    difficulty: 6,
    text: "Quarenta e sete minutos segurando a comporta fechada. Sem pânico, sem erro de sistema. Um cálculo frio de engenharia imobiliária.",
  },
  {
    id: "dp_clue_tabela_zero_vontade",
    trigger: "clue:tabela_zero_master",
    skill: "vontade",
    difficulty: 5,
    text: "Quatorze mortos convertidos em 'emigrados' e o teu nome na fila logo embaixo. Não recua agora — você está a um passo de implodir o esquema inteiro.",
  },
  {
    id: "dp_clue_mauro_blackmail_empatia",
    trigger: "clue:mauro_blackmail",
    skill: "empatia",
    difficulty: 6,
    text: "Ele não é um vilão de novela. É um pai de joelhos diante de uma tela azul que pode cancelar a cirurgia da filha com um clique.",
  },
  {
    id: "dp_clue_spoofed_suicide_camaleao",
    trigger: "clue:spoofed_suicide",
    skill: "camaleao",
    difficulty: 6,
    text: "Simulação barata de despedida feita por cabo Ethernet num anexo portuário. Quem conhece pessoas de verdade enxerga a costura falsa a quilômetros.",
  },
  {
    id: "dp_clue_corvo_cloned_submundo",
    trigger: "clue:corvo_key_raw",
    skill: "submundo",
    difficulty: 6,
    text: "A chave do burner do executor. Se você vestir a voz do cais direito, consegue mandar a draga inteira caçar vento no lado errado da baía.",
  },
  {
    id: "dp_clue_audio_lia_percepcao",
    trigger: "clue:audio_lia_2122",
    skill: "percepcao",
    difficulty: 6,
    text: "Atrás da buzina grave da barca, a voz dela treme, mas não é de culpa — é de pressa. Ela sabia que alguém estava ouvindo atrás da porta.",
  },
  // New .aud recordings, tools, confessions & mural milestones
  {
    id: "dp_aud_ivo_percepcao",
    trigger: "file:recado-voz-seu-ivo.aud",
    skill: "percepcao",
    difficulty: 6,
    text: "Escuta o chiado de rádio de pilha no fundo da banca e o cansaço na voz dele. Seu Ivo viu aquela tinta vermelha com os próprios olhos — não é fofoca de calçada.",
  },
  {
    id: "dp_aud_ivo_empatia",
    trigger: "file:recado-voz-seu-ivo.aud",
    skill: "empatia",
    difficulty: 6,
    text: "A cidade inteira está te vendendo por quarenta mil ou um processo, e um velho com um bule de alumínio deixa café pago pro caso você cair no teclado.",
  },
  {
    id: "dp_aud_barca_forense",
    trigger: "file:audio-radio-barca.txt",
    skill: "forense",
    difficulty: 7,
    text: "Vinte e duas e trinta e nove e quarenta. O rádio da barca fala em UTC-3 exato. Quem estava mentindo era o cristal ordinário do Portão B.",
  },
  {
    id: "dp_aud_helena_viana_paranoia",
    trigger: "file:correio-voz-helena-viana.aud",
    skill: "paranoia",
    difficulty: 6,
    text: "Ouve a respiração curta de Helena na gravação. Ela não soa como vilã de cinema — soa como quem vendeu a alma num estacionamento e agora não consegue mais devolver o recibo.",
  },
  {
    id: "dp_aud_helena_viana_retorica",
    trigger: "file:correio-voz-helena-viana.aud",
    skill: "retorica",
    difficulty: 7,
    text: "Prova material em áudio. Você já pode quebrar a banca inteira do Jornal da Volta — ou usar esse medo pra arrancar a rota do Dário.",
  },
  {
    id: "dp_aud_comporta_espirito",
    trigger: "file:gravacao-comporta-2021.aud",
    skill: "espirito",
    difficulty: 5,
    text: "Esse estrondo metálico é água represada contra ferro travado. Cinco anos depois, a sala treme igual ao porão do Beco da Maré.",
  },
  {
    id: "dp_aud_comporta_logica",
    trigger: "file:gravacao-comporta-2021.aud",
    skill: "logica",
    difficulty: 6,
    text: "Áudio da casa de máquinas às 02h41: zero queda de tensão, comando manual confirmado. Nenhum advogado no estado desmonta essa fita.",
  },
  {
    id: "dp_aud_comporta_vontade",
    trigger: "file:gravacao-comporta-2021.aud",
    skill: "vontade",
    difficulty: 6,
    text: "Salva uma cópia fora daqui agora. Por causa de uma fita exatamente igual a essa, Everaldo nunca voltou pra casa em 2023.",
  },
  {
    id: "dp_clue_joana_conf_empatia",
    trigger: "clue:joana_confession",
    skill: "empatia",
    difficulty: 6,
    text: "Ela não invadiu a sessão do Mauro por esporte. Fez isso porque o nome do tio Jonas foi riscado de um bairro inteiro por um clique.",
  },
  {
    id: "dp_clue_joana_conf_camaleao",
    trigger: "clue:joana_confession",
    skill: "camaleao",
    difficulty: 7,
    text: "Até ontem ela era só mais uma conferente exausta de crachá. À noite, virou @marebaixa e pilota de fuga no cais. Todo mundo em Santa Bruma guarda uma máscara reserva.",
  },
  {
    id: "dp_clue_mauro_conf_vontade",
    trigger: "clue:mauro_confession",
    skill: "vontade",
    difficulty: 6,
    text: "Se você queimar o nome do Mauro no dossiê, vai acabar punindo o único pai que sangrou por uma filha enquanto Viana sorri na tribuna.",
  },
  {
    id: "dp_clue_mauro_conf_frieza",
    trigger: "clue:mauro_confession",
    skill: "frieza",
    difficulty: 7,
    text: "Ótimo — temos o álibi, o motivo e a rota de acesso. Agora falta só parar de ter pena e apertar o botão certo.",
  },
  {
    id: "dp_clue_otavio_test_espirito",
    trigger: "clue:otavio_testimony",
    skill: "espirito",
    difficulty: 6,
    text: "A culpa finalmente mudou de endereço. Saiu dos ombros de um médico cansado e agora caminha direto pra porta da diretoria.",
  },
  {
    id: "dp_clue_otavio_test_enciclopedia",
    trigger: "clue:otavio_testimony",
    skill: "enciclopedia",
    difficulty: 7,
    text: "Com depoimento assinado e log SCADA, a tese de 'deslocamento cadastral' cai em homicídio doloso qualificado. Pena máxima acima de trinta anos.",
  },
  {
    id: "dp_clue_helena_neut_paranoia",
    trigger: "clue:helena_neutralized",
    skill: "paranoia",
    difficulty: 7,
    text: "Neutralizada não é morta. Editor que sangra ainda segura o telefone com a outra mão. Não baixe a guarda até o Dia 7.",
  },
  {
    id: "dp_clue_lia_rescued_espirito",
    trigger: "clue:lia_rescued",
    skill: "espirito",
    difficulty: 5,
    text: "O vento do estuário virou pro norte. A draga vai passar a madrugada caçando névoa na Doca Norte enquanto uma vida respira em paz no farol.",
  },
  {
    id: "dp_clue_lia_rescued_eletroquimica",
    trigger: "clue:lia_rescued",
    skill: "eletroquimica",
    difficulty: 6,
    text: "Você acabou de salvar uma pessoa viva com um teclado velho e café requentado! Isso merece pelo menos um gole quando tudo acabar!",
  },
  {
    id: "dp_clue_staging_creds_intrusao",
    trigger: "clue:staging_creds",
    skill: "intrusao",
    difficulty: 6,
    text: "Senha padrão de cinco anos atrás. A Linha Clara gasta milhões em concreto e zero centavos em higiene de credencial.",
  },
  {
    id: "dp_clue_draga_creds_submundo",
    trigger: "clue:draga_creds",
    skill: "submundo",
    difficulty: 6,
    text: "Acesso direto à casa de máquinas da draga. Agora o cachorro do Viana não tem mais onde esconder o osso.",
  },
  {
    id: "dp_clue_clara_ops_forense",
    trigger: "clue:clara_ops_access",
    skill: "forense",
    difficulty: 6,
    text: "O cofre central da operação. Cada linha aqui dentro tem cheiro de prisão em regime fechado.",
  },
  {
    id: "dp_clue_van_hit_percepcao",
    trigger: "clue:van_cais4_hit",
    skill: "percepcao",
    difficulty: 6,
    text: "Tinta vermelha de moto no parachoque traseiro da van. Um minuto de fúria metálica no meio da neblina salvou a vida de Lia.",
  },
  {
    id: "dp_clue_dario_pay_submundo",
    trigger: "clue:dario_payments",
    skill: "submundo",
    difficulty: 7,
    text: "Três desaparecimentos, três transferências fora de folha. Dário não é capanga de filme — é funcionário terceirizado da limpeza de arquivo humano.",
  },
  {
    id: "dp_clue_expurgo_insonia",
    trigger: "clue:expurgo_neutralized",
    skill: "insonia",
    difficulty: 6,
    text: "O script está morto. Pela primeira vez nesta semana, teu coração parou de bater no ritmo do ventilador do servidor.",
  },
  {
    id: "dp_clue_helena_sub_retorica",
    trigger: "clue:helena_subsidy",
    skill: "retorica",
    difficulty: 7,
    text: "Quarenta mil por mês para calar uma redação inteira. Dá pra comprar bastante tinta preta com esse dinheiro.",
  },
  {
    id: "dp_clue_renato_osint_insinuacao",
    trigger: "clue:renato_osint",
    skill: "insinuacao",
    difficulty: 6,
    text: "Gente como Renato não guarda segredo — guarda vaidade. Toca na lancha dele que ele conta até o número da conta suíça do cunhado.",
  },
  {
    id: "dp_clue_mateus_rec_empatia",
    trigger: "clue:mateus_receipt",
    skill: "empatia",
    difficulty: 5,
    text: "Um carimbo azul de 2021 dentro de um saquinho de mercado. Vale mais que o edital inteiro do Porto Sul.",
  },
];

export type RandomEventChoice = Readonly<{
  id: string;
  label: string;
  skillCheck?: { skill: SkillId; target: number };
  costCash?: number;
  outcome: {
    text: string;
    cashDelta?: number;
    heatDelta?: number;
    healthDelta?: number;
    moraleDelta?: number;
    xp?: number;
    unlocksClue?: string;
    unlocksThought?: ThoughtId;
    unlocksServer?: ServerId;
  };
  failOutcome?: {
    text: string;
    cashDelta?: number;
    heatDelta?: number;
    healthDelta?: number;
    moraleDelta?: number;
    unlocksClue?: string;
    xp?: number;
    unlocksThought?: ThoughtId;
  };
}>;

export type RandomEventDef = Readonly<{
  id: string;
  minDay: number;
  maxDay: number;
  phases?: readonly Phase[];
  title: string;
  kicker: string;
  voice: SkillId;
  body: string;
  choices: readonly RandomEventChoice[];
}>;

/** 16 richly authored interactive Santa Bruma coastal-noir events firing dynamically across the 7 days! */
export const randomEventsCatalog: readonly RandomEventDef[] = [
  {
    id: "ev_seu_ivo_cafe",
    minDay: 1,
    maxDay: 3,
    phases: ["Manhã", "Tarde"],
    title: "Café Quente na Porta da Sala 304",
    kicker: "Encontro de Corredor · Santa Bruma",
    voice: "espirito",
    body: "Seu Ivo, dono da banca do cais, sobe a escada pingando chuva com dois copos de café preto. 'Trouxe pra você não cair duro em cima desse teclado. E ó: ontem à noite vi uma van escura da tal Maré Viva sair cantando pneu do Cais 4 com o parachoque ralado de tinta de moto.'",
    choices: [
      {
        id: "accept",
        label: "Aceitar o café e ouvir os detalhes da van (+1 Fôlego, pista do Cais 4)",
        outcome: {
          text: "O café amargo devolve calor aos seus dedos. A marca de tinta de moto confirma que houve confronto no píer.",
          healthDelta: 1,
          xp: 20,
          unlocksClue: "van_cais4_hit",
        },
      },
      {
        id: "tip",
        label: "Pagar R$ 20 pelo café e perguntar sobre Lia e Joana",
        costCash: 20,
        outcome: {
          text: "Seu Ivo sorri cansado: 'Lia e Joana tomavam café juntas todo fim de tarde antes da Linha 04. Lia nunca falava em desistir de nada.' (+1 Fôlego, +1 Moral)",
          cashDelta: -20,
          healthDelta: 1,
          moraleDelta: 1,
          xp: 25,
          unlocksThought: "fantasma_cais",
        },
      },
    ],
  },
  {
    id: "ev_ligacao_muda",
    minDay: 1,
    maxDay: 5,
    phases: ["Noite"],
    title: "Ligação Muda no Fixo às 01h17",
    kicker: "Interferência · Linha Analógica",
    voice: "paranoia",
    body: "O telefone fixo da escrivaninha toca uma única vez depois da meia-noite. Quando você atende, ninguém fala — só há respiração pesada e, muito ao fundo, o ranger metálico de um guindaste portuário.",
    choices: [
      {
        id: "listen",
        label: "Ficar em silêncio e gravar o ruído de fundo",
        skillCheck: { skill: "percepcao", target: 9 },
        outcome: {
          text: "Você distingue o motor diesel compassado de uma draga pesada e o som da boia da barra. Quem ligou está no canal — vigiando sua janela acesa.",
          xp: 30,
          unlocksClue: "ais_farol_threat",
          unlocksThought: "vigilia_salobra",
        },
        failOutcome: {
          text: "A linha cai antes de você isolar o som. A sensação de estar sendo observado fica cravada nas costas (-1 Moral).",
          moraleDelta: -1,
        },
      },
      {
        id: "bluff",
        label: "Falar calmo: 'Já enviei cópia pro Ministério Público.'",
        skillCheck: { skill: "frieza", target: 10 },
        outcome: {
          text: "Um clique seco do outro lado. Seu blefe fez quem estava na escuta recuar por esta noite (-8% Calor, +1 Moral).",
          heatDelta: -8,
          moraleDelta: 1,
          xp: 25,
        },
        failOutcome: {
          text: "Sua voz falha levemente na última palavra. Uma risada baixa precede o sinal de ocupado (+6% Calor, -1 Moral).",
          heatDelta: 6,
          moraleDelta: -1,
        },
      },
      {
        id: "hangup",
        label: "Desligar o fio da tomada e voltar ao monitor",
        outcome: {
          text: "Silêncio imediato. Você segue trabalhando no escuro.",
          moraleDelta: 0,
        },
      },
    ],
  },
  {
    id: "ev_sondagem_porta22",
    minDay: 2,
    maxDay: 6,
    phases: ["Tarde", "Noite"],
    title: "Varredura Hostil na Sua Porta 22",
    kicker: "Alerta de Rede · Sub-rede 10.14.x",
    voice: "intrusao",
    body: "Seu terminal pisca: um script automático originado da sub-rede da Linha Clara está testando portas abertas na sua estação local para identificar seu endereço de assinante.",
    choices: [
      {
        id: "counter",
        label: "Espelhar o pacote de volta e derrubar o rastreador",
        skillCheck: { skill: "intrusao", target: 10 },
        outcome: {
          text: "Você redireciona o traceroute para um nó morto no Cais Escuro e ainda captura o IP de homologação `srv-jan-stage.sb` (-12% Calor, +35 XP).",
          heatDelta: -12,
          xp: 35,
          unlocksServer: "srv-jan-stage.sb",
          unlocksThought: "codigo_sujo",
        },
        failOutcome: {
          text: "O script registrou seu cabeçalho antes de você cortar o cabo (+12% Calor).",
          heatDelta: 12,
        },
      },
      {
        id: "pull",
        label: "Reiniciar o roteador e perder alguns minutos de foco",
        outcome: {
          text: "A conexão cai e volta com IP novo. Cansaço acumulado (-1 Fôlego, -4% Calor).",
          healthDelta: -1,
          heatDelta: -4,
        },
      },
    ],
  },
  {
    id: "ev_oferta_ponte_zero",
    minDay: 2,
    maxDay: 5,
    phases: ["Noite", "Tarde"],
    title: "Proposta Cinzenta de @ponte_zero",
    kicker: "Cais Escuro · Mensagem Privada",
    voice: "eletroquimica",
    body: "Rui manda um ping rápido: 'Um advogado concorrente do porto paga R$ 280 limpos por qualquer tabela cadastral de contratos da Maré Viva. Ninguém se machuca, e você paga o aluguel sem suar.'",
    choices: [
      {
        id: "sell",
        label: "Vender cópia anonimizada dos metadados (+R$ 280, +10% Calor, -1 Moral)",
        outcome: {
          text: "O dinheiro cai na hora via transferência sem nome. Eletroquímica comemora; Vontade fica em silêncio reprovador.",
          cashDelta: 280,
          heatDelta: 10,
          moraleDelta: -1,
          unlocksThought: "preco_silencio",
        },
      },
      {
        id: "refuse",
        label: "Recusar: 'Esse arquivo não está à venda.' (+1 Moral, +20 XP)",
        outcome: {
          text: "Rui ri seco: 'Olha o santo de Santa Bruma. Boa sorte pagando a fibra com princípios.' Sua convicção se firma.",
          moraleDelta: 1,
          xp: 20,
        },
      },
    ],
  },
  {
    id: "ev_fiscalizacao_alvara",
    minDay: 3,
    maxDay: 5,
    phases: ["Manhã", "Tarde"],
    title: "Fiscal da Prefeitura na Portaria",
    kicker: "Pressão Burocrática · Portal Janela",
    voice: "camaleao",
    body: "Um fiscal municipal bate à porta com um tablet rodando o portal Janela: 'Seu alvará de escritório apareceu com pendência repentina hoje de manhã. Multa imediata de R$ 160 ou interdição da sala.'",
    choices: [
      {
        id: "law",
        label: "Citar o Artigo 19 do Código Municipal (prazo de 15 dias)",
        skillCheck: { skill: "enciclopedia", target: 10 },
        outcome: {
          text: "O fiscal recua constrangido, fecha o tablet e vai embora resmungando. Pressão neutralizada sem gastar um real (+30 XP).",
          xp: 30,
          unlocksThought: "cadastro_sincronizado",
        },
        failOutcome: {
          text: "Você tropeça no número do decreto e acaba pagando a taxa reduzida (-R$ 120).",
          cashDelta: -120,
        },
      },
      {
        id: "bluff_press",
        label: "Fingir que a sala é filial de auditoria do Jornal da Volta",
        skillCheck: { skill: "camaleao", target: 10 },
        outcome: {
          text: "Ele engole em seco ao ouvir o nome do jornal e arquiva a notificação na hora (+25 XP).",
          xp: 25,
        },
        failOutcome: {
          text: "Ele pede crachá da redação e anota seu nome no sistema (+8% Calor, -R$ 100).",
          heatDelta: 8,
          cashDelta: -100,
        },
      },
      {
        id: "pay",
        label: "Pagar a taxa de R$ 160 para evitar ruído",
        costCash: 160,
        outcome: {
          text: "Você paga e fecha a porta. Menos atenção indesejada (-5% Calor).",
          cashDelta: -160,
          heatDelta: -5,
        },
      },
    ],
  },
  {
    id: "ev_sonho_comporta",
    minDay: 3,
    maxDay: 6,
    phases: ["Manhã"],
    title: "Pesadelo com a Comporta 3",
    kicker: "Vigília · Santa Bruma",
    voice: "espirito",
    body: "Você acorda com o rosto colado no teclado. No sonho, o monitor enchia de água barrenta de 2021 enquanto quatorze vozes batiam no vidro pelo lado de dentro pedindo para abrir a válvula.",
    choices: [
      {
        id: "breathe",
        label: "Respirar fundo e transformar a angústia em foco",
        skillCheck: { skill: "vontade", target: 9 },
        outcome: {
          text: "Você lava o rosto na pia fria. Ninguém vai dormir em paz até essa comporta ser exposta (+1 Moral, +25 XP).",
          moraleDelta: 1,
          xp: 25,
          unlocksThought: "quatorze_enchente",
        },
        failOutcome: {
          text: "Suas mãos continuam tremendo ao segurar a xícara (-1 Moral).",
          moraleDelta: -1,
          unlocksThought: "quatorze_enchente",
        },
      },
      {
        id: "drink",
        label: "Engolir um gole seco de café velho e ignorar o sonho",
        outcome: {
          text: "O gosto amargo corta o delírio, mas cobra seu preço no estômago (-1 Fôlego, +15 XP).",
          healthDelta: -1,
          xp: 15,
        },
      },
    ],
  },
  {
    id: "ev_bilhete_porta",
    minDay: 2,
    maxDay: 5,
    phases: ["Manhã", "Tarde"],
    title: "Bilhete Molhado Debaixo da Porta",
    kicker: "Recado Anônimo · Baixada do Canal",
    voice: "empatia",
    body: "Um papel dobrado de caderno escolar escorregou por baixo da fresta: 'Doutor, o médico do posto da Baixada chora toda sexta no bar da esquina dizendo que assinou papel de morto como se estivesse vivo. Fala com ele sem gritar.'",
    choices: [
      {
        id: "note",
        label: "Guardar a pista no caderno e liberar o contato do Posto Central (+25 XP)",
        outcome: {
          text: "Mais uma peça humana fora dos servidores. Dr. Otávio Lemos é o elo mais frágil da corrente de Viana.",
          xp: 25,
          unlocksClue: "otavio_coerced",
        },
      },
    ],
  },
  {
    id: "ev_apito_barca_tres",
    minDay: 4,
    maxDay: 6,
    phases: ["Noite"],
    title: "O Apito Fora de Hora na Barra",
    kicker: "Noite Portuária · Neblina Densa",
    voice: "espirito",
    body: "São quase três da manhã — não existe barca comercial nesse horário. Ainda assim, um ronco grave de motor diesel corta a barra em direção ao Farol Velho, com todas as luzes de navegação apagadas.",
    choices: [
      {
        id: "watch",
        label: "Ficar na janela cronometrando o rumo do casco escuro",
        skillCheck: { skill: "insonia", target: 9 },
        outcome: {
          text: "É a Draga Maré-IX fazendo reconhecimento de aproximação no Farol Velho. O relógio está correndo para Lia (+30 XP).",
          xp: 30,
          unlocksClue: "ais_farol_threat",
          unlocksServer: "farol-tx.sb",
        },
        failOutcome: {
          text: "A neblina engole o casco antes de você confirmar a rota (-1 Fôlego).",
          healthDelta: -1,
        },
      },
      {
        id: "rest",
        label: "Fechar a cortina e poupar energia (+1 Fôlego)",
        outcome: {
          text: "Você descansa os olhos por vinte minutos antes de voltar ao terminal.",
          healthDelta: 1,
        },
      },
    ],
  },
  {
    id: "ev_camila_ligacao",
    minDay: 3,
    maxDay: 6,
    phases: ["Tarde"],
    title: "Camila Duarte (Folha do Litoral) Liga no Seu Celular",
    kicker: "Imprensa Rival · Troca de Informações",
    voice: "retorica",
    body: "A repórter rival fala rápido: 'Sei que a Helena te contratou. Só um toque de colega: o Jornal da Volta recebeu quarenta mil do Porto Sul semana passada. Se você achar algo grande e ela sentar em cima, publica comigo.'",
    choices: [
      {
        id: "probe",
        label: "Arrancar dela como descobriu o repasse do Porto Sul",
        skillCheck: { skill: "retorica", target: 10 },
        outcome: {
          text: "Ela solta a pista: o servidor de e-mail da redação (`mail.jornaldavolta.sb`) nunca trocou a senha ligada à edição premiada de 2021! (+35 XP)",
          xp: 35,
          unlocksClue: "helena_ad_tie",
          unlocksServer: "mail.jornaldavolta.sb",
          unlocksThought: "jornalismo_aluguel",
        },
        failOutcome: {
          text: "Ela ri e desconversa: 'Jornalista não entrega fonte de graça.' Ainda assim, a pulga atrás da orelha sobre Helena ficou plantada.",
          unlocksClue: "helena_ad_tie",
        },
      },
      {
        id: "thank",
        label: "Agradecer discretamente sem revelar o que você já sabe",
        outcome: {
          text: "Você anota o alerta sobre o patrocínio do Porto Sul sem levantar suspeitas (+15 XP).",
          xp: 15,
          unlocksClue: "helena_ad_tie",
        },
      },
    ],
  },
  {
    id: "ev_goteira_estabilizador",
    minDay: 2,
    maxDay: 6,
    phases: ["Noite"],
    title: "Tempestade no Telhado · Goteira sobre os Cabos",
    kicker: "Escritório · Chuva Forte",
    voice: "frieza",
    body: "Um trovão sacode a janela e água fria começa a escorrer pela calha direto sobre a régua de energia da sua estação.",
    choices: [
      {
        id: "fix",
        label: "Improvisar um balde e isolar os cabos no escuro (+15 XP, -1 Fôlego)",
        outcome: {
          text: "Você seca o estabilizador com a camisa antes de perder a máquina. O equipamento aguenta mais uma madrugada.",
          healthDelta: -1,
          xp: 15,
        },
      },
      {
        id: "repair",
        label: "Pagar R$ 60 ao zelador do prédio para consertar a telha agora (+1 Moral)",
        costCash: 60,
        outcome: {
          text: "O quarto fica seco e o silêncio da chuva volta a ser suportável.",
          cashDelta: -60,
          moraleDelta: 1,
        },
      },
    ],
  },
  {
    id: "ev_balsa_desvio_nevoeiro",
    minDay: 1,
    maxDay: 4,
    phases: ["Manhã", "Tarde"],
    title: "Estivador Bêbado no Corredor do Cais",
    kicker: "Porto de Santa Bruma · Conversa de Calçada",
    voice: "submundo",
    body: "Enquanto você desce para comprar pão, um estivador aposentado segura teu braço perto do cais: 'Moço, você tá mexendo na ficha da moça do Janela? Pergunta pro povo da Doca 2 quanto tempo o relógio do Portão B tá correndo fora do rádio. Ninguém consertou desde semana passada.'",
    choices: [
      {
        id: "coffee_estivador",
        label: "Pagar um pingado e pão na chapa (R$ 15) e ouvir a história inteira",
        costCash: 15,
        outcome: {
          text: "Ele baixa a voz: 'O pessoal do sindicato até abriu um bico pra anular multa do Portão B. Todo mundo lá sabe que o cristal daquele portão adianta uns dez, quinze minutos.' (+25 XP, +1 Moral)",
          cashDelta: -15,
          moraleDelta: 1,
          xp: 25,
          unlocksServer: "term-mares.sb",
        },
      },
      {
        id: "probe_estivador",
        label: "Perguntar o que ele lembra da enchente de 2021 na Doca",
        skillCheck: { skill: "empatia", target: 9 },
        outcome: {
          text: "Os olhos dele marejam: 'Eu vi o Everaldo correndo pra subestação às duas e meia da manhã gritando que tinha luz normal na linha. No ano seguinte ele sumiu.' (+30 XP)",
          xp: 30,
          unlocksThought: "olhos_comporta",
        },
        failOutcome: {
          text: "Ele balança a cabeça e se afasta na garoa: 'Melhor não falar nome de morto perto do porto.'",
          moraleDelta: -1,
        },
      },
    ],
  },
  {
    id: "ev_carta_recusada_banco",
    minDay: 3,
    maxDay: 6,
    phases: ["Tarde"],
    title: "Notificação Silenciosa do Banco Municipal",
    kicker: "Alerta Cadastral · Integração Janela",
    voice: "paranoia",
    body: "Um SMS bancário acende no teu celular: 'Detectamos atualização cadastral pendente vinda do Portal Janela. Confirme seu endereço comercial em 48 horas ou o cartão de débito entrará em revisão automática.'",
    choices: [
      {
        id: "audit_header",
        label: "Rastrear o código de protocolo da notificação",
        skillCheck: { skill: "forense", target: 10 },
        outcome: {
          text: "O lote de validação veio da sub-rede `10.14.99.x` — o próprio cofre da diretoria da Linha Clara já começou a sondar seu CPF (-6% Calor, +30 XP).",
          heatDelta: -6,
          xp: 30,
          unlocksClue: "viana_watches_player",
        },
        failOutcome: {
          text: "O cabeçalho foi mascarado pelo gateway bancário. Você sente o cerco fechando (-1 Moral, +5% Calor).",
          moraleDelta: -1,
          heatDelta: 5,
        },
      },
      {
        id: "withdraw_cash",
        label: "Sacar parte do dinheiro em espécie e guardar na gaveta (-R$ 30 taxa, -8% Calor)",
        costCash: 30,
        outcome: {
          text: "Notas secas dobradas no fundo da gaveta de aço. Se travarem o sistema, você ainda compra café e energia.",
          cashDelta: -30,
          heatDelta: -8,
          xp: 15,
        },
      },
    ],
  },
  {
    id: "ev_radio_amador_chiado",
    minDay: 4,
    maxDay: 6,
    phases: ["Noite"],
    title: "Interferência Curta no Rádio-Relógio",
    kicker: "Frequência VHF · Barra Sul",
    voice: "insonia",
    body: "Às 02h00 em ponto, o rádio-relógio barato na sua estante chia por três segundos exatos — um padrão binário metálico sincronizado com a rajada de vento vinda do Farol Velho.",
    choices: [
      {
        id: "tune_radio",
        label: "Ajustar o dial manualmente para gravar o pulso",
        skillCheck: { skill: "percepcao", target: 9 },
        outcome: {
          text: "Você anota a frequência exata da estação meteorológica da barra (`clima-farol.sb` / `farol-tx.sb`). Alguém está modulando dados no rodapé do boletim de tempo! (+30 XP)",
          xp: 30,
          unlocksServer: "farol-tx.sb",
          unlocksClue: "farol_discovered",
        },
        failOutcome: {
          text: "A estática some antes do dial travar. Só resta o som distante da maré batendo no quebra-mar (-1 Fôlego).",
          healthDelta: -1,
        },
      },
      {
        id: "turn_off_radio",
        label: "Desligar o rádio e descansar a cabeça por meia hora (+1 Fôlego)",
        outcome: {
          text: "Você fecha os olhos até a neblina clarear lá fora.",
          healthDelta: 1,
        },
      },
    ],
  },
  {
    id: "ev_envelopes_fabio",
    minDay: 2,
    maxDay: 5,
    phases: ["Manhã", "Tarde"],
    title: "Envelope Pardo na Caixa de Correio",
    kicker: "Remetente: F. Nogueira (Ex-Linha Clara)",
    voice: "logica",
    body: "Um envelope sem selo apareceu no escaninho da Sala 304: 'Se a imprensa está tentando jogar outro vazamento nas minhas costas, anote isso — o usuário de homologação nunca trocou a política de 2021. E o médico da Baixada tem cópias escondidas fora do banco.'",
    choices: [
      {
        id: "keep_envelope",
        label: "Catalogar a nota do ex-desenvolvedor no caderno (+25 XP)",
        outcome: {
          text: "Fábio Nogueira pode ter sido o bode expiatório perfeito — mas a pista sobre a política de 2021 e sobre o médico é ouro puro.",
          xp: 25,
          unlocksClue: "staging_hint",
        },
      },
      {
        id: "verify_handwriting",
        label: "Examinar a marca d'água do papel e a impressão",
        skillCheck: { skill: "forense", target: 9 },
        outcome: {
          text: "Papel reciclado do Arquivo da Chuva — Nina Barros ou Fábio passaram aqui de madrugada para evitar e-mail monitorado (+35 XP, +1 Moral).",
          xp: 35,
          moraleDelta: 1,
          unlocksClue: "staging_hint",
          unlocksThought: "codigo_sujo",
        },
        failOutcome: {
          text: "Papel comum de papelaria do centro. Ainda assim, a dica técnica vale ouro.",
          xp: 15,
          unlocksClue: "staging_hint",
        },
      },
    ],
  },
  {
    id: "ev_sirene_baixada",
    minDay: 4,
    maxDay: 7,
    phases: ["Manhã", "Noite"],
    title: "Sino da Capela da Baixada sob Chuva",
    kicker: "Memória Viva · Beco da Maré",
    voice: "espirito",
    body: "Do outro lado do canal, o sino pequeno da capela da Baixada bate quatorze vezes lentas — uma para cada família que nunca recebeu certidão de óbito depois da noite de novembro de 2021.",
    choices: [
      {
        id: "listen_bells",
        label: "Abrir a janela e contar cada badalada em silêncio (+1 Moral, +20 XP)",
        outcome: {
          text: "A chuva gelada molha o parapeito, mas o peso no peito se transforma em clareza. Quatorze nomes. Nenhum deles se mudou de cidade.",
          moraleDelta: 1,
          xp: 20,
          unlocksThought: "quatorze_enchente",
        },
      },
      {
        id: "steel_nerves",
        label: "Jurar entregar o dossiê completo antes do fechamento",
        skillCheck: { skill: "vontade", target: 10 },
        outcome: {
          text: "Sua mão para de tremer. Foco total para os dias finais (+1 Fôlego, +1 Moral, +30 XP).",
          healthDelta: 1,
          moraleDelta: 1,
          xp: 30,
        },
        failOutcome: {
          text: "O cansaço da semana cobra seu preço, mas a determinação resiste (+15 XP).",
          xp: 15,
        },
      },
    ],
  },
  {
    id: "ev_visita_corredor_noite",
    minDay: 5,
    maxDay: 7,
    phases: ["Noite"],
    title: "Passos Lentos no Corredor do 3º Andar",
    kicker: "Sala 304 · Madrugada",
    voice: "frieza",
    body: "A luz do corredor acende sozinha às 01h40. Passos pesados param diante da sua porta de vidro fosco. Uma sombra de capa impermeável observa a fresta por dez segundos eternos — e então um cartão sem texto escorrega por baixo: um desenho fino de uma âncora riscada.",
    choices: [
      {
        id: "stay_silent",
        label: "Apagar o monitor sem fazer barulho e memorizar a placa lá embaixo",
        skillCheck: { skill: "frieza", target: 10 },
        outcome: {
          text: "Pela janela lateral você vê a van escura SBX-4091 arrancar devagar. Você não entrou em pânico — e agora tem certeza absoluta de quem está te seguindo (-6% Calor, +35 XP).",
          heatDelta: -6,
          xp: 35,
          unlocksClue: "van_cais4_hit",
          unlocksThought: "ultimo_homem_pe",
        },
        failOutcome: {
          text: "A cadeira range quando você se move. Os passos descem a escada rápido, deixando o coração disparado (-1 Moral, +6% Calor).",
          moraleDelta: -1,
          heatDelta: 6,
        },
      },
      {
        id: "shout_corridor",
        label: "Bater na porta por dentro: 'A câmera do corredor já gravou tua cara!'",
        skillCheck: { skill: "retorica", target: 11 },
        outcome: {
          text: "Mesmo sem câmera nenhuma no 3º andar, o blefe funciona: passos apressados descem os degraus de dois em dois (-10% Calor, +1 Moral, +30 XP).",
          heatDelta: -10,
          moraleDelta: 1,
          xp: 30,
        },
        failOutcome: {
          text: "Uma batida seca no vidro responde ao seu blefe antes da sombra ir embora (-1 Moral, +8% Calor).",
          moraleDelta: -1,
          heatDelta: 8,
        },
      },
    ],
  },
  {
    id: "ev_correio_voz_anonimo",
    minDay: 2,
    maxDay: 6,
    phases: ["Manhã", "Noite"],
    title: "Correio de Voz Sem Identificador às 04h02",
    kicker: "Caixa Postal · Sala 304",
    voice: "percepcao",
    body: "Sua secretária eletrônica pisca em vermelho com uma gravação de nove segundos sem remetente: só vento forte de cais, o som de um molho de chaves e uma voz rouca sussurrando: 'Confere o rascunho de 2021 na rede da redação antes que apaguem tudo.'",
    choices: [
      {
        id: "trace_mail",
        label: "Isolar o tom de discagem e descobrir a origem do servidor de e-mail",
        skillCheck: { skill: "forense", target: 9 },
        outcome: {
          text: "O pulso DTMF aponta para a central interna do Jornal da Volta (`mail.jornaldavolta.sb`). Alguém na redação está tentando te avisar! (+30 XP)",
          xp: 30,
          unlocksServer: "mail.jornaldavolta.sb",
        },
        failOutcome: {
          text: "O chiado da maresia encobre o sinal. Fica apenas a certeza de que a redação esconde segredos (+10 XP).",
          xp: 10,
        },
      },
      {
        id: "save_tape",
        label: "Arquivar o recado como alerta de cautela (+1 Moral, +15 XP)",
        outcome: {
          text: "Alguém em Santa Bruma ainda quer que a verdade venha à tona.",
          moraleDelta: 1,
          xp: 15,
        },
      },
    ],
  },
  {
    id: "ev_apagao_gaivota",
    minDay: 2,
    maxDay: 5,
    phases: ["Noite"],
    title: "Apagão Súbito no Edifício Gaivota",
    kicker: "Queda de Energia · 3º Andar",
    voice: "insonia",
    body: "O zumbido do ventilador morre de repente e a Sala 304 mergulha no breu total. Pela janela, só os refletores do Porto Sul continuam acesos — brilhando sobre a água preta.",
    choices: [
      {
        id: "battery_save",
        label: "Segurar a sessão no nobreak velho e limpar rastros no escuro",
        skillCheck: { skill: "intrusao", target: 9 },
        outcome: {
          text: "Você derruba conexões pendentes antes de a bateria zerar e some dos sensores da Linha Clara (-10% Calor, +25 XP).",
          heatDelta: -10,
          xp: 25,
        },
        failOutcome: {
          text: "A máquina desliga na sua cara. Você reinicia no suor frio (-1 Fôlego, +4% Calor).",
          healthDelta: -1,
          heatDelta: 4,
        },
      },
      {
        id: "wait_light",
        label: "Acender uma vela e descansar os olhos por meia hora (+1 Fôlego, +1 Moral)",
        outcome: {
          text: "A luz volta devagar junto com a chuva fina. Pela primeira vez na semana seus ombros relaxam.",
          healthDelta: 1,
          moraleDelta: 1,
          xp: 15,
        },
      },
    ],
  },
  {
    id: "ev_camila_corredor",
    minDay: 3,
    maxDay: 6,
    phases: ["Manhã", "Tarde"],
    title: "Camila Duarte Aparece na Porta da Lavanderia",
    kicker: "Imprensa Concorrente · Rua do Cais",
    voice: "camaleao",
    body: "Quando você desce pra pegar ar, Camila encosta no muro com um gravador desligado: 'Tenho espaço na capa da Folha do Litoral pra domingo. Se Helena sentar no teu dossiê, me chama — pago R$ 180 agora só pelo compromisso de furo.'",
    choices: [
      {
        id: "take_retainer",
        label: "Aceitar o adiantamento simbólico de Camila (+R$ 180, +6% Calor)",
        outcome: {
          text: "R$ 180 em notas dobradas. Dá pra segurar a luz e a fibra — mas Helena vai cheirar fumaça se descobrir.",
          cashDelta: 180,
          heatDelta: 6,
          xp: 20,
          unlocksThought: "jornalismo_aluguel",
        },
      },
      {
        id: "keep_independent",
        label: "Recusar dinheiro e manter a independência total até o Dia 7 (+1 Moral, +25 XP)",
        outcome: {
          text: "Camila acena com respeito: 'Tá bom, cabeçudo. Meu canal continua aberto se a casa cair.'",
          moraleDelta: 1,
          xp: 25,
        },
      },
    ],
  },
  {
    id: "ev_cobranca_lavanderia",
    minDay: 1,
    maxDay: 4,
    phases: ["Tarde"],
    title: "Cheiro de Sabão em Pó e Fofoca do Térreo",
    kicker: "Edifício Gaivota · Escada Interna",
    voice: "submundo",
    body: "O dono da lavanderia bate no seu corrimão com uma camisa manchada de óleo náutico: 'Um cara de gorro preto deixou esse uniforme ontem depois das onze e nem voltou buscar. Cheirava a diesel de draga.'",
    choices: [
      {
        id: "inspect_tag",
        label: "Pagar R$ 25 pela dica e fotografar a etiqueta da camisa",
        costCash: 25,
        outcome: {
          text: "A etiqueta traz o código interno da tripulação da Draga Maré-IX (`CORVO-09`). Dário esteve na sua rua na noite do crime (+30 XP).",
          cashDelta: -25,
          xp: 30,
          unlocksClue: "corvo_forum_post",
        },
      },
      {
        id: "sweet_talk",
        label: "Usar papo de vizinho pra conseguir o número da ordem sem gastar nada",
        skillCheck: { skill: "submundo", target: 9 },
        outcome: {
          text: "Ele ri e te entrega o comprovante do balcão: 'Só não diz que fui eu!' (+25 XP).",
          xp: 25,
          unlocksClue: "corvo_forum_post",
        },
        failOutcome: {
          text: "Ele dá de ombros e volta pro balcão: 'Não sou detetive de graça, campeão.'",
          moraleDelta: 0,
        },
      },
    ],
  },
  {
    id: "ev_vhf_capitania",
    minDay: 4,
    maxDay: 6,
    phases: ["Tarde", "Noite"],
    title: "Aviso de Maré e Patrulha na Rádio da Capitania",
    kicker: "VHF Canal 16 · Porto de Santa Bruma",
    voice: "enciclopedia",
    body: "O boletim marítimo anuncia algo raro: uma lancha da Capitania dos Portos fará fiscalização surpresa na Doca Norte nesta madrugada por suspeita de dragagem clandestina sem transponder.",
    choices: [
      {
        id: "log_schedule",
        label: "Anotar o canal e o horário da patrulha na Doca Norte (+25 XP)",
        outcome: {
          text: "Informação preciosa: se você desviar a Draga Maré-IX para a Doca Norte, ela dá de cara com a Capitania!",
          xp: 25,
          unlocksServer: "srv-draga-09.sb",
        },
      },
      {
        id: "verify_freq",
        label: "Cruzar o canal da Capitania com o log AIS da semana",
        skillCheck: { skill: "logica", target: 10 },
        outcome: {
          text: "O padrão de patrulha confirma o ponto cego exato onde Dário apaga o radar perto do Farol Velho (-4% Calor, +35 XP).",
          heatDelta: -4,
          xp: 35,
          unlocksClue: "ais_farol_threat",
        },
        failOutcome: {
          text: "A estática da chuva encobre a segunda metade do boletim (+10 XP).",
          xp: 10,
        },
      },
    ],
  },
  {
    id: "ev_sussurro_mar_dia6",
    minDay: 6,
    maxDay: 7,
    phases: ["Manhã", "Tarde", "Noite"],
    title: "A Cidade Prende o Fôlego Antes da Meia-Noite",
    kicker: "Reta Final · Santa Bruma",
    voice: "espirito",
    body: "Pela primeira vez na semana, a chuva afina para uma garoa fria. Lá fora no cais, moradores da Baixada penduraram catorze fitas brancas no gradil do canal. Não há manchete — só gente que não esqueceu.",
    choices: [
      {
        id: "draw_strength",
        label: "Olhar as catorze fitas brancas da janela e firmar o pulso pro fechamento",
        outcome: {
          text: "Você nunca esteve sozinho na Sala 304. Agora termina o serviço antes da meia-noite (+1 Moral, +1 Fôlego, +35 XP).",
          moraleDelta: 1,
          healthDelta: 1,
          xp: 35,
        },
      },
      {
        id: "keep_cold",
        label: "Fechar a cortina e revisar cada hash do dossiê uma última vez",
        outcome: {
          text: "Nada de poesia até o arquivo cair no Ministério Público. Rigor até o último minuto (-6% Calor, +35 XP).",
          heatDelta: -6,
          xp: 35,
        },
      },
    ],
  },
];
