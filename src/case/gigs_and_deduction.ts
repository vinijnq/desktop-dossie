import type {
  DeductionChapterDef,
  EndingDef,
  EndingId,
  PassiveCheckDef,
  SideGigDef,
} from "./types.ts";
import { extraPassiveChecks } from "./expansion.ts";
import { deepPassiveChecks } from "./voices_and_events.ts";
import { absurdPassiveChecks } from "./absurd_monologues.ts";

export const sideGigsCatalog: readonly SideGigDef[] = [
  {
    id: "gig_fatura",
    dayAvailable: 1,
    title: "Fatura Fantasma",
    client: "Seu Ivo · Banca & Café do Cais",
    payout: 250,
    xp: 35,
    summary: "Cobrança duplicada de entrega portuária assinada por uma empresa que ninguém conhece no cais.",
    briefing:
      "Seu Ivo recebeu uma cobrança de R$ 1.240 assinada pela 'Maré Viva Serviços Ltda.', alegando sede no Lote 14-B da Baixada. Examine a fatura na sua estação e o site institucional `mareviva-log.sb` para descobrir o que não bate.",
    recommendedTools: ["exifscope"],
    question: "Qual inconsistência desmascara a fachada da Maré Viva Serviços Ltda.?",
    options: [
      {
        id: "a",
        label: "A foto da 'sede' foi feita na Marina Sul de Renato Dantas e o código-fonte aponta para `srv-jan-stage.sb`.",
        correct: true,
        feedback: "Na mosca! Seu Ivo derruba a cobrança e você descobre a ligação com Renato Dantas e `srv-jan-stage.sb`.",
      },
      {
        id: "b",
        label: "O CNPJ pertence ao escritório do engenheiro Almir Tavares na Capitania.",
        correct: false,
        feedback: "Almir Tavares só assina pareceres técnicos de boia — nada a ver com a fatura de Seu Ivo.",
      },
      {
        id: "c",
        label: "A empresa encerrou atividades em 2019 e teve o site clonado por engano.",
        correct: false,
        feedback: "Os registros mostram justamente o oposto: a empresa foi aberta após a enchente de 2021.",
      },
    ],
    resolutions: [
      {
        id: "limpo",
        label: "Entrega profissional completa (R$ 250 · sem ruído)",
        tone: "limpo",
        feedback: "Seu Ivo paga os R$ 250 em dinheiro vivo e anota o endereço da Marina Sul no balcão.",
      },
      {
        id: "comunidade",
        label: "Cobrar metade (R$ 150) e deixar um café pago pros estivadores (+1 Moral, +20 XP)",
        tone: "comunidade",
        cashDelta: -100,
        moraleDelta: 1,
        xpBonus: 20,
        feedback: "Seu Ivo aperta teu ombro: 'Gente decente ainda respira nesse cais.' (+1 Moral, +20 XP)",
      },
      {
        id: "submundo",
        label: "Vender cópia dos metadados pro corretor @ponte_zero (+R$ 160 extras, +8% Calor, -1 Moral)",
        tone: "submundo",
        cashDelta: 160,
        heatDelta: 8,
        moraleDelta: -1,
        feedback: "Rui paga na hora pelos metadados do CNPJ — mas os rastros dessa consulta circulam no submundo.",
      },
    ],
    rewards: {
      unlocksClues: ["mareviva_exif", "lote_14b_mareviva"],
      unlocksWebsites: ["mareviva-log.sb", "nautica-dantas.sb"],
      unlocksServers: ["srv-jan-stage.sb"],
      debriefNote: "Bico concluído: Maré Viva ligada a Renato Dantas (`nautica-dantas.sb`) e `srv-jan-stage.sb`.",
    },
  },
  {
    id: "gig_barca",
    dayAvailable: 2,
    title: "Última Barca",
    client: "Sindicato dos Estivadores · Doca 2",
    payout: 350,
    xp: 45,
    summary: "Estivador multado por 'embarque após o fechamento' apesar de ter pego a Barca 22h40 no horário.",
    briefing:
      "O estivador jura que passou na catraca do Portão B antes das 22h40, mas o terminal registrou 22h52. O sindicato forneceu acesso técnico temporário a `term-mares.sb` para você auditar os registros da catraca contra o rádio oficial do porto.",
    recommendedTools: ["traco"],
    question: "Qual achado técnico invalida a multa no Portão B do Terminal das Marés?",
    options: [
      {
        id: "a",
        label: "O relógio do Portão B está adiantado em +14 minutos em relação ao rádio oficial (22h52 locais = 22h38 reais).",
        correct: true,
        feedback: "Multa anulada! E o achado vira o caso principal do avesso: o cartão TC-8841 (Mauro) embarcou às 22h38 reais!",
      },
      {
        id: "b",
        label: "A Barca 22h40 atrasou 20 minutos na Doca 2 por neblina densa.",
        correct: false,
        feedback: "O rádio VHF da Capitania confirma que a Barca Bruma-II soltou amarras pontualmente às 22h40.",
      },
      {
        id: "c",
        label: "O estivador usou um cartão de transporte clonado do Bairro Alto.",
        correct: false,
        feedback: "Todos os cartões da fila da Barca 22h40 aparecem deslocados exatamente pelo mesmo intervalo.",
      },
    ],
    resolutions: [
      {
        id: "limpo",
        label: "Entregar laudo formal ao sindicato (R$ 350 · padrão)",
        tone: "limpo",
        feedback: "O sindicato quita os R$ 350 e protocola o erro de relógio junto à Capitania.",
      },
      {
        id: "comunidade",
        label: "Incluir recomendação gratuita de auditoria para os turnos noturnos (-R$ 50, +1 Moral, +25 XP)",
        tone: "comunidade",
        cashDelta: -50,
        moraleDelta: 1,
        xpBonus: 25,
        feedback: "Os estivadores agradecem e passam a vigiar a rua do seu escritório à noite (+1 Moral, +25 XP).",
      },
      {
        id: "submundo",
        label: "Cobrar taxa de urgência + vender log de embarques no Cais Escuro (+R$ 180, +10% Calor, -1 Moral)",
        tone: "submundo",
        cashDelta: 180,
        heatDelta: 10,
        moraleDelta: -1,
        feedback: "Dinheiro rápido no bolso, mas alguém na segurança portuária notou a cópia vazada.",
      },
    ],
    rewards: {
      unlocksClues: ["mares_access", "clock_skew", "catraca_mauro"],
      unlocksServers: ["term-mares.sb"],
      unlocksThought: "fantasma_cais",
      debriefNote: "Bico concluído: Acesso a `term-mares.sb` e desvio de +14 min no Portão B comprovado!",
    },
  },
  {
    id: "gig_regata",
    dayAvailable: 2,
    title: "Foto da Regata",
    client: "Seguradora Marítima Atlântico",
    payout: 300,
    xp: 40,
    summary: "Suspeita de fraude no seguro de uma lancha registrada na Marina Sul por Renato Dantas.",
    briefing:
      "A seguradora desconfia que a lancha esportiva de Renato Dantas foi paga por terceiros ligados ao porto. Pesquise o blog pessoal `nautica-dantas.sb` e os arquivos de imprensa local para confirmar quem financia o barco e os hábitos do proprietário.",
    recommendedTools: ["exifscope", "chaveiro"],
    question: "O que a investigação em fontes abertas sobre Renato Dantas comprova?",
    options: [
      {
        id: "a",
        label: "A lancha (casco SB-409) celebra seu vínculo de cunhado com Carlos Viana — e o blog expõe o nome do cão (Netuno) e o número do casco.",
        correct: true,
        feedback: "A seguradora encerra a fraude, paga R$ 300 e você obtém material OSINT precioso sobre Renato Dantas.",
      },
      {
        id: "b",
        label: "Renato comprou o barco com indenização de 2019 sem relação com o porto.",
        correct: false,
        feedback: "As datas das fotos e do recorte do clube náutico caem logo após a enchente de 2021.",
      },
      {
        id: "c",
        label: "A embarcação pertence na verdade a Mauro Costa.",
        correct: false,
        feedback: "Mauro mora de aluguel e depende do posto municipal — os metadados apontam Renato Dantas.",
      },
    ],
    resolutions: [
      {
        id: "limpo",
        label: "Enviar relatório objetivo à seguradora (R$ 300 · discreto)",
        tone: "limpo",
        feedback: "Transferência aprovada sem chamar atenção da Marina Sul.",
      },
      {
        id: "submundo",
        label: "Ameaçar vazar as fotos pra imprensa se o corretor não pagar bônus (+R$ 150, +9% Calor, -1 Moral)",
        tone: "submundo",
        cashDelta: 150,
        heatDelta: 9,
        moraleDelta: -1,
        feedback: "A seguradora paga o bônus com cara fechada — e o boato corre rápido pelos clubes da marina.",
      },
    ],
    rewards: {
      unlocksClues: ["renato_osint", "viana_dantas_kinship"],
      unlocksWebsites: ["nautica-dantas.sb"],
      unlocksServers: ["srv-draga-09.sb"],
      debriefNote: "Bico concluído: Parentesco Renato Dantas / Carlos Viana comprovado + alvo `srv-draga-09.sb` localizado.",
    },
  },
  {
    id: "gig_fabio",
    dayAvailable: 3,
    title: "O Bode Expiatório de 2023",
    client: "Camila Duarte · Folha do Litoral (Freelance)",
    payout: 320,
    xp: 45,
    summary: "A repórter rival suspeita que o ex-programador Fábio Nogueira tenha sido o autor do vazamento do porto.",
    briefing:
      "Camila quer publicar capa apontando Fábio Nogueira (demitido da Linha Clara em 2023) como hacker vingativo por trás da confusão de `porto-07.ods`. Cruze o processo dele na sua estação com os arquivos antigos em `chuva-node.sb` antes que ela queime o inocente errado.",
    recommendedTools: ["comparador", "exifscope"],
    question: "Qual é o papel real de Fábio Nogueira no histórico da Linha Clara?",
    options: [
      {
        id: "a",
        label: "Fábio é pista falsa — foi demitido em 2023 por denunciar contas de serviço antigas ligadas ao portal e ao ano da enchente, jamais invadiu o Janela.",
        correct: true,
        feedback: "Camila engaveta a acusação injusta, paga R$ 320 e passa a confiar no seu faro — e você confirma o padrão legado das contas de homologação.",
      },
      {
        id: "b",
        label: "Fábio usou a conta Plantão-2 de casa às 22h48 para se vingar de Mauro.",
        correct: false,
        feedback: "O IP de 22h48 é da rede física interna (TERM-04), onde Fábio não tem crachá desde 2023.",
      },
      {
        id: "c",
        label: "Fábio é o operador secreto da Draga Maré-IX sob o codinome @corvo_mar.",
        correct: false,
        feedback: "Fábio é programador backend demitido em 2023, sem nenhuma ligação com embarcações portuárias.",
      },
    ],
    resolutions: [
      {
        id: "limpo",
        label: "Entregar checagem limpa salvando a reputação de Fábio (R$ 320, +1 Moral)",
        tone: "comunidade",
        moraleDelta: 1,
        xpBonus: 15,
        feedback: "Camila agradece por evitar um processo milionário — e manda um recado reservado sobre o patrocínio do Jornal da Volta.",
      },
      {
        id: "submundo",
        label: "Vender a matéria morna e cobrar consultoria extra da concorrente (+R$ 150, +6% Calor)",
        tone: "submundo",
        cashDelta: 150,
        heatDelta: 6,
        feedback: "Camila paga a diferença sem discutir, mas comenta o nome do seu escritório na redação rival.",
      },
    ],
    rewards: {
      unlocksClues: ["staging_hint", "helena_ad_tie"],
      unlocksServers: ["srv-jan-stage.sb", "mail.jornaldavolta.sb"],
      unlocksThought: "codigo_sujo",
      debriefNote: "Bico concluído: Fábio Nogueira inocentado; padrão de homologação e rastro financeiro do Jornal da Volta expostos!",
    },
  },
  {
    id: "gig_endereco",
    dayAvailable: 3,
    title: "Endereço Inválido",
    client: "Tereza Nascimento · Associação da Baixada",
    payout: 450,
    xp: 55,
    summary: "Moradores da Rua do Canal perderam cadastro de moradia e saúde após 'sincronização' no portal Janela.",
    briefing:
      "Tereza quer descobrir quem ficou com o terreno do Lote 14-B depois que as famílias do Beco da Maré sumiram do sistema municipal. Cruze buscas no `janela.santabruma.sb` com os arquivos comunitários de `chuva.arq.sb` e as mensagens municipais em `webmail.sb`.",
    recommendedTools: ["comparador"],
    question: "Para quem foi transferido o Lote 14-B e qual protocolo municipal formalizou o bloqueio?",
    options: [
      {
        id: "a",
        label: "Concedido à Maré Viva Serviços Ltda. sob o ticket #PROC-14B-902 de Sérgio Moura, apagando 14 antigos moradores de 2021.",
        correct: true,
        feedback: "Tereza entrega a cópia do recibo físico de 2021 assinado pelo Dr. Otávio e o pagamento da associação comunitária.",
      },
      {
        id: "b",
        label: "Transformado em parque público municipal após audiência de 2022.",
        correct: false,
        feedback: "O registro no Janela mostra concessão privada milionária, não parque público.",
      },
      {
        id: "c",
        label: "Desapropriado pela Marinha para expansão do quebra-mar.",
        correct: false,
        feedback: "A beneficiária registrada é uma empresa privada ligada ao Consórcio Porto Sul.",
      },
    ],
    resolutions: [
      {
        id: "comunidade",
        label: "Devolver R$ 150 para o fundo das famílias da Baixada (+1 Moral, +30 XP)",
        tone: "comunidade",
        cashDelta: -150,
        moraleDelta: 1,
        xpBonus: 30,
        feedback: "Tereza segura tuas duas mãos: 'Santa Bruma esquece tudo, mas a Baixada lembra quem não virou as costas.' (+1 Moral, +30 XP)",
      },
      {
        id: "limpo",
        label: "Aceitar o valor integral combinado (R$ 450)",
        tone: "limpo",
        feedback: "A associação paga integralmente e você sai com o recibo físico de Mateus e o ticket municipal.",
      },
    ],
    rewards: {
      unlocksClues: ["mateus_erased", "mateus_receipt", "sergio_ticket", "lote_14b_mareviva"],
      unlocksWebsites: ["webmail.sb", "saude-baixada.sb"],
      unlocksThought: "quatorze_enchente",
      debriefNote: "Bico concluído: Recibo físico de Mateus em mãos e protocolo `#PROC-14B-902` documentado!",
    },
  },
  {
    id: "gig_fila",
    dayAvailable: 4,
    title: "Lista de Espera",
    client: "Conselho Comunitário de Saúde",
    payout: 450,
    xp: 55,
    summary: "Pacientes da Baixada somem da fila pediátrica e óbitos antigos de 2021 foram zerados no sistema.",
    briefing:
      "Compare o boletim atual de `saude-baixada.sb` contra o arquivado de 2021 e investigue a ponte de sincronia de saúde na VLAN interna para descobrir quem manipula a fila pediátrica.",
    recommendedTools: ["comparador", "netmap"],
    question: "O que comprova a auditoria do Posto Central da Baixada?",
    options: [
      {
        id: "a",
        label: "Um script de sincronia zerou 14 óbitos de 2021 e `cviana` suspendeu/restaurou a cirurgia de Clara Costa no Dia 0 como chantagem.",
        correct: true,
        feedback: "O Conselho confirma o laudo — agora você tem prova material da coerção sobre Mauro Costa e Dr. Otávio Lemos.",
      },
      {
        id: "b",
        label: "Apenas um atraso de fila causado por falta de anestesista durante a chuva.",
        correct: false,
        feedback: "Os horários de 22h18 e 23h35 mostram intervenção manual direta de `cviana`.",
      },
      {
        id: "c",
        label: "Erro de digitação do estagiário da prefeitura durante o censo de 2022.",
        correct: false,
        feedback: "Existe um script SQL automatizado sobrescrevendo os óbitos do Beco da Maré.",
      },
    ],
    resolutions: [
      {
        id: "limpo",
        label: "Entregar dossiê técnico ao Conselho de Saúde (R$ 450)",
        tone: "limpo",
        feedback: "Pagamento liberado e Dr. Otávio agora sabe que você enxergou além do boletim maquiado.",
      },
      {
        id: "comunidade",
        label: "Priorizar o sigilo da paciente Clara Costa antes de enviar o extrato (-R$ 50, +1 Moral, +25 XP)",
        tone: "comunidade",
        cashDelta: -50,
        moraleDelta: 1,
        xpBonus: 25,
        feedback: "Você anonimiza o prontuário da menina de 8 anos antes de protocolar. Consciência limpa.",
      },
      {
        id: "submundo",
        label: "Vender alerta antecipado da auditoria para despachantes médicos (+R$ 200, +12% Calor, -1 Moral)",
        tone: "submundo",
        cashDelta: 200,
        heatDelta: 12,
        moraleDelta: -1,
        feedback: "O caixa respira, mas a Linha Clara fareja a movimentação na ponte de saúde.",
      },
    ],
    rewards: {
      unlocksClues: ["otavio_diff_2021", "mauro_blackmail", "otavio_coerced"],
      unlocksWebsites: ["saude-baixada.sb"],
      unlocksThought: "cadastro_sincronizado",
      debriefNote: "Bico concluído: Coerção sobre Clara Costa e Dr. Otávio comprovada!",
    },
  },
  {
    id: "gig_farol",
    dayAvailable: 5,
    title: "Sinal Morto no Cais",
    client: "Coletivo de Pescadores da Barra",
    payout: 400,
    xp: 60,
    summary: "O transmissor meteorológico do Farol Velho começou a despejar dados anômalos a cada madrugada.",
    briefing:
      "Os pescadores temem que o transmissor da barra esteja quebrando antes da tempestade. Examine `clima-farol.sb`, inspecione o pacote bruto de `farol-tx.sb` e isole os bytes excedentes depois do cabeçalho padrão de 64 bytes.",
    recommendedTools: ["espectro"],
    question: "O que está oculto nos bytes excedentes do transmissor do Farol Velho?",
    options: [
      {
        id: "a",
        label: "Um pedido de socorro codificado de Lia Vidal: viva no Farol Velho, alertando sobre Helena e enviando uma chave criptográfica.",
        correct: true,
        feedback: "O sangue gela na hora. Os pescadores pagam o serviço e o Canal do Farol abre imediatamente em Mensagens.",
      },
      {
        id: "b",
        label: "Ruído eletromagnético causado por raio na antena do quebra-mar.",
        correct: false,
        feedback: "Ruído atmosférico não forma texto legível repetido exatamente a partir do offset 0x40.",
      },
      {
        id: "c",
        label: "Teste de calibração automática enviado pela Capitania dos Portos.",
        correct: false,
        feedback: "Os bytes finais trazem texto humano urgente dirigido a quem estiver ouvindo.",
      },
    ],
    resolutions: [
      {
        id: "comunidade",
        label: "Pedir aos pescadores sigilo absoluto sobre o Farol (R$ 400 · -6% Calor)",
        tone: "comunidade",
        heatDelta: -6,
        xpBonus: 20,
        feedback: "O coletivo jura boca fechada no cais e mantém os rádios de olho na barra por você (-6% Calor).",
      },
      {
        id: "limpo",
        label: "Relatar 'falha elétrica menor' para não envolver civis (R$ 400, +1 Moral)",
        tone: "limpo",
        moraleDelta: 1,
        feedback: "Os pescadores ficam em segurança longe da linha de tiro de Dário Braga.",
      },
    ],
    rewards: {
      unlocksClues: ["farol_discovered", "farol_raw", "lia_sos_decoded"],
      unlocksWebsites: ["clima-farol.sb"],
      unlocksServers: ["farol-tx.sb", "mail.jornaldavolta.sb"],
      unlocksThought: "jornalismo_aluguel",
      debriefNote: "Bico concluído: Lia está viva no Farol Velho! Canal do Farol aberto e redação sob suspeita.",
    },
  },
  {
    id: "gig_carga",
    dayAvailable: 5,
    title: "Carga Fantasma",
    client: "Vigia Anônimo · Cais Escuro",
    payout: 550,
    xp: 60,
    summary: "A Draga Maré-IX desligou o transponder AIS em três noites sem registro oficial de dragagem.",
    briefing:
      "Cruze o histórico de radar em `ais.portobr.sb` com os tópicos do Cais Escuro e os registros embarcados da draga para entender o que realmente acontece nessas saídas sem transponder.",
    recommendedTools: ["traco", "chaveiro"],
    question: "Qual padrão liga os apagões AIS da Draga Maré-IX em 2023, 2025 e no Dia 0?",
    options: [
      {
        id: "a",
        label: "Dário Braga (@corvo_mar) desliga o AIS para eliminar testemunhas da Comporta 3 — e agendou varredura no Farol Velho na Noite do Dia 6.",
        correct: true,
        feedback: "R$ 550 transferidos sem rastro. Você agora conhece a janela exata da varredura noturna de Dário!",
      },
      {
        id: "b",
        label: "A draga apenas faz manutenção mecânica rotineira fora do canal.",
        correct: false,
        feedback: "As datas coincidem exatamente com o desaparecimento de Everaldo (2023), Marcelo (2025) e o ataque do Dia 0.",
      },
      {
        id: "c",
        label: "Contrabando comum de peças náuticas sem ligação com a Linha Clara.",
        correct: false,
        feedback: "Os pagamentos saem da própria Maré Viva Serviços nas manhãs seguintes a cada apagão.",
      },
    ],
    resolutions: [
      {
        id: "limpo",
        label: "Entregar análise cifrada ao vigia anônimo (R$ 550)",
        tone: "limpo",
        feedback: "O pagamento cai limpo e o vigia desaparece da sala sem deixar rastro.",
      },
      {
        id: "submundo",
        label: "Exigir taxa de risco de morte (+R$ 220, +10% Calor)",
        tone: "submundo",
        cashDelta: 220,
        heatDelta: 10,
        feedback: "Ele paga os R$ 770 totais com aviso frio: 'Se @corvo_mar descobrir que você leu esse manifesto, corre.'",
      },
    ],
    rewards: {
      unlocksClues: ["ais_blackout", "draga_disappearances", "ais_farol_threat"],
      unlocksServers: ["srv-draga-09.sb"],
      unlocksThought: "ultimo_homem_pe",
      debriefNote: "Bico concluído: Padrão da Draga Maré-IX comprovado — varredura marcada para a Noite do Dia 6!",
    },
  },
] as const;

export const passiveChecksCatalog: readonly PassiveCheckDef[] = [
  {
    id: "pc_post_2347_paranoia",
    trigger: "file:post-despedida-2347.eml",
    skill: "paranoia",
    difficulty: 8,
    text: "Ela colocou ponto final seco nas duas frases. Olha o chat com a Joana no celular emprestado: Lia nunca pontua assim quando está nervosa. Alguém digitou isso devagar e de sangue frio.",
    unlocksThought: "fantasma_cais",
  },
  {
    id: "pc_post_2347_forense",
    trigger: "file:post-despedida-2347.eml",
    skill: "forense",
    difficulty: 10,
    text: "Sub-rede `10.14.8.44` com token `CLONED-SIM`. Isso não veio de torre de celular no Cais 4. Isso saiu de um cabo Ethernet dentro do Anexo da Linha Clara.",
    unlocksClue: "spoofed_suicide",
  },
  {
    id: "pc_ch07_espirito",
    trigger: "file:porto-07_r4.ods",
    skill: "espirito",
    difficulty: 8,
    text: "Lote 14-B. Você lembra do cheiro de lama e óleo diesel naquela rua em novembro de 2021. A água demorou quase uma hora a mais para baixar ali do que no resto da cidade.",
    unlocksThought: "quatorze_enchente",
  },
  {
    id: "pc_catraca_logica",
    trigger: "file:catraca-portao-b.log",
    skill: "logica",
    difficulty: 9,
    text: "Espera: como alguém passa na catraca às 22h52 para uma barca que partiu às 22h40? Ou o tempo anda para trás no cais, ou o relógio do Portão B está adiantado em 14 minutos.",
  },
  {
    id: "pc_cam_reboot_frieza",
    trigger: "file:cftv-cais-04.log",
    skill: "frieza",
    difficulty: 9,
    text: "Doze minutos exatos de ponto cego. Tempo suficiente para encostar uma van, dobrar uma mochila em cima do banco e empurrar uma testemunha para fora do campo de visão.",
  },
  {
    id: "pc_stage_intrusao",
    trigger: "file:audit-rotacao.log",
    skill: "intrusao",
    difficulty: 9,
    text: "Dois IPs completamente diferentes para a mesma conta `Plantão-2`: LAN interna `10.14.2.19` às 22h48 e VPN residencial às 23h14. E entre os dois, `cviana` entrou direto do cofre `srv-clara-ops.sb`.",
    unlocksThought: "codigo_sujo",
  },
  {
    id: "pc_sync_obito_empatia",
    trigger: "file:sync-obito.sh",
    skill: "empatia",
    difficulty: 8,
    text: "Quatorze vidas inteiras reduzidas a uma linha de `UPDATE SET status='EMIGRADO'`. Dá vontade de arrebentar o teclado — segura a respiração e guarda a prova.",
    unlocksThought: "cadastro_sincronizado",
  },
  {
    id: "pc_mauro_blackmail_empatia",
    trigger: "file:fila-cirurgia-alerta.txt",
    skill: "empatia",
    difficulty: 8,
    text: "Oito anos de idade. Suspenderam a cirurgia da filha às 22h18 e devolveram três minutos depois que a câmera do Cais 4 apagou. Isso é o que eles chamam de 'cadastro sincronizado'.",
  },
  {
    id: "pc_scada_2021_vontade",
    trigger: "file:scada-comporta-2021.log",
    skill: "vontade",
    difficulty: 9,
    text: "Quarenta e sete minutos de válvula travada na mão enquanto os porões enchiam. Não foi tragédia climática. Foi assassinato com orçamento aprovado.",
    unlocksThought: "olhos_comporta",
  },
  {
    id: "pc_farol_percepcao",
    trigger: "file:farol-telemetria.bin",
    skill: "percepcao",
    difficulty: 8,
    text: "Esses bytes `53 4F 53 3A 3A` a partir do offset `0x40` não são ruído de sensor. `53 4F 53` em ASCII é... S-O-S.",
  },
  {
    id: "pc_helena_mail_paranoia",
    trigger: "file:enviado-2158-viana.eml",
    skill: "paranoia",
    difficulty: 7,
    text: "Eu avisei desde o primeiro dia! 'Um investigador barato e quebrado'. Cada bônus que ela ofereceu era um termômetro pra medir o quanto você já sabia.",
    unlocksThought: "jornalismo_aluguel",
  },
  {
    id: "pc_cais_submundo",
    trigger: "site:cais-escuro.onion.sb",
    skill: "submundo",
    difficulty: 8,
    text: "Gente como o `@corvo_mar` não trabalha por ideologia. Se o sinal da ordem parecer oficial o bastante, ele vira o leme sem fazer perguntas.",
    unlocksThought: "preco_silencio",
  },
  {
    id: "pc_viana_bribe_eletroquimica",
    trigger: "event:viana_bribe",
    skill: "eletroquimica",
    difficulty: 7,
    text: "Quatro mil reais limpos. Sem boleto vencido, sem água infiltrando na parede, sem um maluco com uma draga procurando seu endereço. Pensa bem antes de bancar o herói morto.",
    unlocksThought: "preco_silencio",
  },
  ...extraPassiveChecks,
  ...deepPassiveChecks,
  ...absurdPassiveChecks,
] as const;

export const deductionChaptersCatalog: readonly DeductionChapterDef[] = [
  {
    id: "cap_1",
    number: "I",
    title: "A Noite no Cais 4",
    summary: "Reconstrua os horários do embarque, da câmera e da mensagem das 23h47.",
    template:
      "Na noite do Dia 0, {{c1_mauro}} não estava no terminal às 22h48 porque embarcou às {{c1_hora}} — o relógio do {{c1_local}} estava {{c1_desvio}}. Às 23h32, ele derrubou a câmera do Cais 4 sob pressão ligada a {{c1_chantagem}}. A mensagem das 23h47 saiu de {{c1_origem}}.",
    slots: [
      { id: "c1_mauro", prompt: "Supervisor do turno", answer: "Mauro Costa", category: "pessoa" },
      { id: "c1_hora", prompt: "Horário real do embarque", answer: "22h38", category: "hora" },
      { id: "c1_local", prompt: "Ponto de embarque", answer: "Portão B (Terminal das Marés)", category: "local" },
      { id: "c1_desvio", prompt: "Anomalia nos registros", answer: "+14 minutos adiantado", category: "prova" },
      { id: "c1_chantagem", prompt: "Motivo da coação", answer: "Cirurgia da filha Clara Costa", category: "motivo" },
      { id: "c1_origem", prompt: "Origem técnica do post 23h47", answer: "Anexo do Cais (10.14.8.44 · SIM clonado)", category: "local" },
    ],
    xpReward: 60,
  },
  {
    id: "cap_2",
    number: "II",
    title: "O Vazamento das 22h48",
    summary: "Separe quem publicou a planilha r4 de quem alterou o documento depois.",
    template:
      "Às 22h48, {{c2_autora}} usou a conta {{c2_conta}} no terminal TERM-04 para publicar `porto-07_r4.ods` e alertou o Arquivo da Chuva como {{c2_alias}}. Às 23h09, {{c2_limpeza}} executou {{c2_script}} para remover a linha de R$ 4,2M do {{c2_lote}}.",
    slots: [
      { id: "c2_autora", prompt: "Autora real das 22h48", answer: "Joana Reis", category: "pessoa" },
      { id: "c2_conta", prompt: "Conta usada no terminal", answer: "Plantão-2", category: "prova" },
      { id: "c2_alias", prompt: "Remetente do alerta ao arquivo", answer: "@marebaixa", category: "pessoa" },
      { id: "c2_limpeza", prompt: "Responsável pela limpeza 23h09", answer: "Carlos Viana", category: "pessoa" },
      { id: "c2_script", prompt: "Rotina executada", answer: "scrub_r5.sh", category: "prova" },
      { id: "c2_lote", prompt: "Área ocultada na planilha", answer: "Lote 14-B (Maré Viva)", category: "local" },
    ],
    xpReward: 60,
  },
  {
    id: "cap_3",
    number: "III",
    title: "A Comporta de 2021",
    summary: "Reconstrua o que realmente aconteceu na madrugada de novembro de 2021 na Baixada.",
    unlockAnyClues: ["censo_2021", "mateus_erased", "foto_2021_exif", "tide_proof_2021", "valvula_2021"],
    lockedTeaser: "Fio narrativo bloqueado — investigue os registros antigos de 2021 na Baixada do Canal e no Arquivo da Chuva.",
    template:
      "Em novembro de 2021, {{c3_resp}} enviou o comando {{c3_cmd}} travando a Comporta 3 por {{c3_tempo}}, provocando a morte de {{c3_vitimas}} moradores do Beco da Maré para condenar o terreno para o {{c3_motivo}}.",
    slots: [
      { id: "c3_resp", prompt: "Operador do comando SCADA", answer: "Carlos Viana", category: "pessoa" },
      { id: "c3_cmd", prompt: "Comando registrado", answer: "VALVULA_03_HOLD", category: "prova" },
      { id: "c3_tempo", prompt: "Duração da trava", answer: "47 minutos", category: "hora" },
      { id: "c3_vitimas", prompt: "Moradores afetados", answer: "14 moradores", category: "prova" },
      { id: "c3_motivo", prompt: "Destino do terreno", answer: "Terminal Privado no Lote 14-B", category: "motivo" },
    ],
    xpReward: 70,
  },
  {
    id: "cap_4",
    number: "IV",
    title: "Operação Tabela Zero",
    summary: "Conecte o apagamento nos bancos de dados à estrutura societária do Lote 14-B.",
    unlockAnyClues: ["mareviva_exif", "sync_obito_script", "otavio_diff_2021", "tabela_zero_master", "contrato_mv14", "renato_osint"],
    lockedTeaser: "Fio narrativo bloqueado — siga o dinheiro da Maré Viva e a rotina de sincronia da saúde.",
    template:
      "Para ocultar os óbitos, o módulo {{c4_script}} coagiu {{c4_medico}} a reclassificar as vítimas como 'endereço inválido'. O terreno foi entregue à fachada {{c4_empresa}}, em nome do cunhado {{c4_laranja}}, que devolve 82% dos R$ 4,2M para {{c4_benef}}.",
    slots: [
      { id: "c4_script", prompt: "Módulo de apagamento", answer: "sync-obito.sh (tabela_zero)", category: "prova" },
      { id: "c4_medico", prompt: "Médico coagido", answer: "Dr. Otávio Lemos", category: "pessoa" },
      { id: "c4_empresa", prompt: "Empresa beneficiária", answer: "Maré Viva Serviços Ltda.", category: "local" },
      { id: "c4_laranja", prompt: "Sócio-laranja", answer: "Renato Dantas", category: "pessoa" },
      { id: "c4_benef", prompt: "Beneficiário real", answer: "Carlos Viana", category: "pessoa" },
    ],
    xpReward: 70,
  },
  {
    id: "cap_5",
    number: "V",
    title: "Cúmplices no Porto e na Imprensa",
    summary: "Aponte quem avisou o consórcio no Dia 0 e quem opera os apagões marítimos.",
    unlockAnyClues: ["helena_ad_tie", "helena_betrayal", "ais_blackout", "draga_disappearances", "corvo_forum_post"],
    lockedTeaser: "Fio narrativo bloqueado — investigue os bastidores financeiros da imprensa e os apagões AIS do canal.",
    template:
      "Às 21h58 do Dia 0, {{c5_traidora}} avisou {{c5_dest}} que Lia pegaria a barca, sob pressão ligada ao {{c5_motivo}}. O diretor então despachou {{c5_executor}}, operador da embarcação {{c5_navio}}.",
    slots: [
      { id: "c5_traidora", prompt: "Informante das 21h58", answer: "Helena Prado", category: "pessoa" },
      { id: "c5_dest", prompt: "Destinatário do aviso", answer: "Carlos Viana", category: "pessoa" },
      { id: "c5_motivo", prompt: "Vínculo financeiro", answer: "Patrocínio de R$ 480 mil do Porto Sul", category: "motivo" },
      { id: "c5_executor", prompt: "Executor marítimo", answer: "Dário Braga (@corvo_mar)", category: "pessoa" },
      { id: "c5_navio", prompt: "Embarcação envolvida", answer: "Draga Maré-IX", category: "local" },
    ],
    xpReward: 75,
  },
  {
    id: "cap_6",
    number: "VI",
    title: "O Rastro Além do Cais",
    summary: "Feche o paradeiro de Lia Vidal e a origem do sinal anômalo.",
    unlockAnyClues: ["farol_discovered", "farol_raw", "lia_sos_decoded", "joana_farol_hint"],
    lockedTeaser: "Fio narrativo bloqueado — siga pistas de resgate no Cais 4 ou anomalias de transmissão na barra.",
    template:
      "No Cais 4, {{c6_salvadora}} impediu o sequestro e escondeu {{c6_vitima}} no {{c6_local}}, de onde ela transmitiu o SOS e o salt {{c6_salt}} nos pacotes de {{c6_host}}.",
    slots: [
      { id: "c6_salvadora", prompt: "Quem interveio no píer", answer: "Joana Reis", category: "pessoa" },
      { id: "c6_vitima", prompt: "Testemunha protegida", answer: "Lia Vidal", category: "pessoa" },
      { id: "c6_local", prompt: "Refúgio na barra", answer: "Farol Velho", category: "local" },
      { id: "c6_salt", prompt: "Chave transmitida", answer: "BAIXADA14", category: "prova" },
      { id: "c6_host", prompt: "Estação transmissora", answer: "farol-tx.sb", category: "local" },
    ],
    xpReward: 85,
  },
] as const;

/**
 * Tokens unlocked progressively as clues are uncovered — zero late-game spoilers on Day 1!
 * Tokens NOT listed here are available from Day 1 (initial characters + believable red herrings).
 */
export const deductionTokenRequirements: Readonly<Record<string, readonly string[]>> = {
  // Pessoas descobertas durante a investigação
  "Dário Braga (@corvo_mar)": ["corvo_forum_post", "draga_disappearances", "van_cais4_hit", "alert_771"],
  "Dr. Otávio Lemos": ["otavio_coerced", "mateus_receipt", "otavio_diff_2021", "sync_obito_script"],
  "Renato Dantas": ["mareviva_exif", "renato_osint", "viana_dantas_kinship", "contrato_mv14", "fatura_ivo_raw"],
  "Sérgio Moura": ["sergio_ticket", "sergio_2fa"],
  "@marebaixa": ["copia_ch07", "joana_marebaixa"],
  // Horas descobertas
  "22h38": ["clock_skew", "catraca_mauro"],
  "23h09": ["scrub_r5_log", "diff_r4_r5", "alert_771"],
  "47 minutos": ["valvula_2021", "tide_proof_2021", "tabela_zero_master"],
  // Locais descobertos
  "Portão B (Terminal das Marés)": ["catraca_mauro", "clock_skew", "mares_access"],
  "Anexo do Cais (10.14.8.44 · SIM clonado)": ["spoofed_suicide", "scrub_r5_log"],
  "Lote 14-B (Maré Viva)": ["copia_ch07", "diff_r4_r5", "lote_14b_mareviva", "censo_2021"],
  "Maré Viva Serviços Ltda.": ["copia_ch07", "fatura_ivo_raw", "mareviva_exif", "lote_14b_mareviva"],
  "Draga Maré-IX": ["ais_blackout", "draga_disappearances", "ais_farol_threat", "clock_skew"],
  "Farol Velho": ["farol_discovered", "farol_raw", "lia_sos_decoded", "joana_farol_hint"],
  "farol-tx.sb": ["farol_discovered", "farol_raw", "lia_sos_decoded"],
  // Provas descobertas
  "+14 minutos adiantado": ["clock_skew"],
  "scrub_r5.sh": ["diff_r4_r5", "scrub_r5_log", "alert_771"],
  "VALVULA_03_HOLD": ["valvula_2021"],
  "14 moradores": ["censo_2021", "mateus_erased", "fourteen_names_list", "sync_obito_script", "tabela_zero_master"],
  "sync-obito.sh (tabela_zero)": ["sync_obito_script", "otavio_diff_2021", "tabela_zero_master"],
  "BAIXADA14": ["lia_sos_decoded", "tabela_zero_decrypted"],
  // Motivos descobertos
  "Cirurgia da filha Clara Costa": ["mauro_blackmail", "mauro_confession"],
  "Terminal Privado no Lote 14-B": ["lote_14b_mareviva", "valvula_2021", "contrato_mv14"],
  "Patrocínio de R$ 480 mil do Porto Sul": ["helena_ad_tie", "helena_betrayal", "helena_subsidy"],
};

export const deductionTokenBank: Readonly<Record<string, readonly string[]>> = {
  pessoa: [
    "Lia Vidal",
    "Mauro Costa",
    "Joana Reis",
    "Carlos Viana",
    "Helena Prado",
    "Nina Barros",
    "Tereza Nascimento",
    "Fábio Nogueira", // pista falsa realista (Dia 1)
    "Almir Tavares", // pista falsa realista (Dia 1)
    "Camila Duarte", // pista falsa realista (Dia 1)
    "Dário Braga (@corvo_mar)",
    "Dr. Otávio Lemos",
    "Renato Dantas",
    "Sérgio Moura",
    "@marebaixa",
  ],
  hora: ["21h40", "22h36", "22h38", "22h48", "22h52", "23h09", "23h14", "23h47", "00h15", "47 minutos"],
  local: [
    "Cais 4 · Banco do Poste 07", // pista falsa / inicial
    "Banca do Seu Ivo", // pista falsa / inicial
    "Doca Norte", // pista falsa / inicial
    "Jornal da Volta",
    "Portão B (Terminal das Marés)",
    "Anexo do Cais (10.14.8.44 · SIM clonado)",
    "Lote 14-B (Maré Viva)",
    "Maré Viva Serviços Ltda.",
    "Draga Maré-IX",
    "Farol Velho",
    "farol-tx.sb",
  ],
  prova: [
    "Plantão-2",
    "porto-07_r4.ods",
    "Mochila dobrada no Cais 4", // pista inicial
    "Queda de energia elétrica", // pista falsa oficial de 2021
    "+14 minutos adiantado",
    "scrub_r5.sh",
    "VALVULA_03_HOLD",
    "14 moradores",
    "sync-obito.sh (tabela_zero)",
    "BAIXADA14",
  ],
  motivo: [
    "Erro acidental de revisão",
    "Suicídio no Cais 4",
    "Corte de verba nas comportas",
    "Vingança de ex-funcionário",
    "Cirurgia da filha Clara Costa",
    "Terminal Privado no Lote 14-B",
    "Patrocínio de R$ 480 mil do Porto Sul",
  ],
};

export type DayBeat = Readonly<{
  day: number;
  headline: string;
  subhead: string;
  billDue?: { label: string; amount: number };
  shiversLine: string;
}>;

export const dayBeats: readonly DayBeat[] = [
  {
    day: 1,
    headline: "ANALISTA DESAPARECE NO CAIS 4 APÓS VAZAMENTO DO PORTO",
    subhead: "Linha Clara aponta falha humana às 23h14; polícia aguarda maré baixa.",
    shiversLine: "A chuva bate oblíqua no vidro do escritório. Lá embaixo no Cais 4, uma fita amarela da polícia já rasgou com o vento.",
  },
  {
    day: 2,
    headline: "LINHA CLARA REAFIRMA INTEGRIDADE DO PORTAL JANELA",
    subhead: "Conselho Portuário mantém cronograma do Lote 14-B para votação no Dia 7.",
    shiversLine: "No Terminal das Marés, um relógio digital pisca quatorze minutos à frente da maré real. Ninguém na fila percebe.",
  },
  {
    day: 3,
    headline: "MORADORES DA BAIXADA PROTESTAM POR CADASTROS APAGADOS",
    subhead: "Prefeitura atribui sumiço de lotes a 'rotina automática de sincronia'.",
    billDue: { label: "Aluguel & Fibra Óptica (Dia 3)", amount: 600 },
    shiversLine: "Os boletos pesam na escrivaninha. Na Baixada, Tereza segura um recibo de papel amarelado dentro de um saco plástico.",
  },
  {
    day: 4,
    headline: "POSTO CENTRAL NEGA IRREGULARIDADE EM REGISTROS DE 2021",
    subhead: "Dr. Otávio Lemos cancela entrevista coletiva sem justificativa.",
    shiversLine: "A sirene da balsa corta a neblina. Em algum porão antigo do Beco da Maré, a marca de água de 2021 ainda está pintada na parede.",
  },
  {
    day: 5,
    headline: "RUÍDO INCOMUM INTERROMPE BOLETIM DO FAROL VELHO",
    subhead: "Pescadores relatam varreduras de barco sem transponder na entrada da barra.",
    billDue: { label: "Servidores Proxy & Energia (Dia 5)", amount: 650 },
    shiversLine: "O farol gira no escuro, mas um pequeno transmissor no porão cospe oitenta e cinco bytes de desespero a cada hora cheia.",
  },
  {
    day: 6,
    headline: "VÉSPERA DE VOTAÇÃO DO LOTE 14-B TENSA EM SANTA BRUMA",
    subhead: "Draga Maré-IX recebe autorização noturna excepcional fora do quebra-mar.",
    billDue: { label: "Cobertura de Rastros & Burner (Dia 6)", amount: 500 },
    shiversLine: "A Draga Maré-IX solta fumaça negra no canal. Esta noite decide se alguém sai vivo do Farol Velho.",
  },
  {
    day: 7,
    headline: "DIA FINAL · FECHAMENTO DA EDIÇÃO E VOTAÇÃO À MEIA-NOITE",
    subhead: "Entregue o dossiê no Mural antes da meia-noite ou o caso morre na gaveta.",
    shiversLine: "Sete dias de café queimado, logs quebrados e vozes na cabeça. Santa Bruma prende o fôlego esperando o que você vai publicar.",
  },
] as const;

export const endingsCatalog: Record<EndingId, EndingDef> = {
  luz_no_cais: {
    id: "luz_no_cais",
    title: "Luz no Cais",
    tone: "triunfo",
    headline: "MINISTÉRIO PÚBLICO PRENDE VIANA E RESGATA LIA VIDAL NO FAROL VELHO",
    epilogue: [
      "Com a Draga Maré-IX desviada para a Doca Norte, a Capitania e o Ministério Público alcançaram o Farol Velho antes do amanhecer. Lia Vidal saiu viva, apoiada no ombro de Nina Barros.",
      "Os seis capítulos do seu dossiê — junto do log `VALVULA_03_HOLD` e de `tabela_zero.db` — caíram simultaneamente no Ministério Público e no Arquivo da Chuva, furando o bloqueio editorial de Helena Prado.",
      "Carlos Viana, Renato Dantas e Dário Braga foram indiciados pelo homicídio doloso das 14 vítimas de 2021. Joana Reis e Mauro Costa tiveram suas identidades preservadas sob sigilo. Na Baixada do Canal, pela primeira vez em cinco anos, o nome de Mateus Nascimento voltou a aparecer no cadastro — não como emigrado, mas com justiça.",
    ],
  },
  verdade_cinzas: {
    id: "verdade_cinzas",
    title: "Verdade de Cinzas",
    tone: "pirrico",
    headline: "ESCÂNDALO DA TABELA ZERO DERRUBA LINHA CLARA — LIA SEGUE DESAPARECIDA",
    epilogue: [
      "O seu dossiê implodiu o Consórcio Porto Sul e expôs a sabotagem da Comporta 3 de 2021. Viana foi preso na manhã seguinte e Helena Prado renunciou ao Jornal da Volta.",
      "Mas o desvio da Draga Maré-IX nunca aconteceu a tempo. Quando a polícia chegou ao Farol Velho, encontrou apenas um rádio quente, uma lanterna caída e marcas de arrasto na pedra molhada.",
      "ESPÍRITO DA BAIXADA: Você venceu o caso, investigador. E mesmo assim, toda vez que uma barca apita no canal, você olha pela janela esperando ouvir mais oitenta e cinco bytes no escuro.",
    ],
  },
  sem_protecao: {
    id: "sem_protecao",
    title: "Justiça de Ferro",
    tone: "frio",
    headline: "CONSPIRAÇÃO DESMANTELADA, MAS FONTES INTERNAS SÃO ENQUADRADAS",
    epilogue: [
      "Lia foi salva e o império de Carlos Viana desabou com provas irrefutáveis. Os quatorze nomes da enchente voltaram à luz.",
      "Porém, você entregou o dossiê sem sigilo de fonte. Joana Reis foi demitida e processada por vazamento de credenciais corporativas; Mauro Costa respondeu por negligência na segurança do cais.",
      "EMPATIA: A verdade inteira saiu no papel. Fria, cirúrgica e pesada demais para quem só tentou impedir outro afogamento.",
    ],
  },
  edicao_controlada: {
    id: "edicao_controlada",
    title: "Edição Controlada",
    tone: "armadilha",
    headline: "JORNAL DA VOLTA CULPA SUPERVISOR E LOTE 14-B É APROVADO",
    epilogue: [
      "Você confiou o dossiê final a Helena Prado sem expor o e-mail das 21h58. Na manhã seguinte, a capa trouxe uma versão esterilizada: Mauro Costa e Renato Dantas pagaram a conta sozinhos.",
      "As páginas sobre `VALVULA_03_HOLD` e `tabela_zero` desapareceram misteriosamente da gráfica. Carlos Viana renovou o patrocínio do jornal — e o Lote 14-B começou a ser murado na segunda-feira.",
      "PARANOIA: Eu avisei que tinta de redação quebrada não cobre cheiro de enxofre.",
    ],
  },
  acordo_mare: {
    id: "acordo_mare",
    title: "Acordo de Maré",
    tone: "corrupto",
    headline: "DOSSIÊ ARQUIVADO POR FALTA DE PROVAS · NOVO TERMINAL PORTUÁRIO LIBERADO",
    epilogue: [
      "Quatro mil reais limpos entraram na sua conta antes da meia-noite. O aluguel foi pago, o aquecedor voltou a funcionar e os avisos do portal Janela ficaram todos verdes.",
      "Na semana seguinte, as escavadeiras chegaram ao Beco da Maré. Nina fechou o canal com você. Tereza nunca mais respondeu. E no rádio do cais, o sinal do Farol Velho parou de transmitir.",
      "ELETROQUÍMICA: O uísque desce quente. O resto é problema da chuva.",
    ],
  },
  desvinculado: {
    id: "desvinculado",
    title: "Desvinculado",
    tone: "tragedia",
    headline: "CADASTRO SINCRONIZADO · INVESTIGADOR SEM REGISTRO EM SANTA BRUMA",
    epilogue: [
      "O prazo da meia-noite estourou — ou o script `expurgo` de Carlos Viana completou o ciclo antes que você pudesse detê-lo.",
      "Na manhã seguinte, seu aplicativo bancário exibiu 'CPF INCONSISTENTE', a fibra caiu e um aviso azul do portal Janela ocupou toda a tela: 'ENDEREÇO INVÁLIDO — EMIGRADO'.",
      "A história de Lia Vidal morreu na nota de rodapé. A enchente de 2021 continuou com zero mortos oficiais.",
    ],
  },
};
