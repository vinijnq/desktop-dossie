import type { ArchetypeId, SkillId, ThoughtId } from "../rpg/skills.ts";
import type { DialogueCheckDef, PassiveCheckDef, ServerId } from "./types.ts";

export type MonologueLine = Readonly<{
  skill: SkillId;
  text: string;
}>;

export type MonologueChoice = Readonly<{
  id: string;
  label: string;
  toneSkill: SkillId;
  replySkill: SkillId;
  replyText: string;
  memoryEntry?: string;
  skillBonus?: { skill: SkillId; amount: number; permanent?: boolean };
  xp?: number;
  moraleDelta?: number;
  healthDelta?: number;
  heatDelta?: number;
  cashDelta?: number;
  unlocksThought?: ThoughtId;
  unlocksClue?: string;
  unlocksServer?: ServerId;
}>;

export type InnerMonologueDef = Readonly<{
  id: string;
  title: string;
  kicker: string;
  archetypeOnly?: ArchetypeId;
  minDay?: number;
  trigger:
    | "day1_awakening"
    | "manual_introspection"
    | "low_cash"
    | "high_heat"
    | "night_phase"
    | "clue_2021"
    | "lia_phone_used"
    | "late_bribe"
    | "espectro_decoded"
    | "helena_betrayal"
    | "mauro_revealed"
    | "farol_sos"
    | "expurgo_alert"
    | "draga_threat"
    | "mural_progress"
    | "day6_eve";
  lines: readonly MonologueLine[];
  choices: readonly MonologueChoice[];
}>;

/**
 * Interactive Disco Elysium-style multi-voice inner monologues!
 * Your own skills argue, insult each other, spiral into absurdity,
 * reveal why you took this broke job in Sala 304, and let YOU talk back.
 */
export const innerMonologuesCatalog: readonly InnerMonologueDef[] = [
  // === 4 ARCHETYPE-EXCLUSIVE DAY 1 AWAKENING MONOLOGUES ===
  {
    id: "mono_awake_forense",
    title: "A Auditoria da Sua Própria Geladeira",
    kicker: "Monólogo Interno · O Auditor Messiânico do Excel",
    archetypeOnly: "forense",
    trigger: "day1_awakening",
    lines: [
      {
        skill: "forense",
        text: "Inventário da geladeira da Sala 304 às 07h12 UTC-3: um limão fossilizado (provável lote de outubro), três sachês de ketchup sem data de validade legível e uma jarra de água com gosto de zinco.",
      },
      {
        skill: "logica",
        text: "Com R$ 450 na conta e um boleto de R$ 600 vencendo no Dia 3, sua taxa de sobrevivência calórica converge para zero antes da próxima sexta-feira.",
      },
      {
        skill: "empatia",
        text: "Talvez — só talvez — você não precisasse ter levado aquela planilha de horários em UTC pra terapia de casal em 2024.",
      },
      {
        skill: "retorica",
        text: "OBJEÇÃO! Os dados dela estavam desalinhados em 47 minutos! O amor passa, colega; a integridade referencial é eterna.",
      },
      {
        skill: "percepcao",
        text: "Além disso, o ímã de geladeira da imobiliária escorregou três milímetros desde ontem. Até a gravidade está cobrando atraso nesta sala.",
      },
    ],
    choices: [
      {
        id: "excel_survival",
        label: "Abrir uma planilha nova: 'Sobrevivencia_Sala304_v3_FINAL_AGORA_VAI.ods'",
        toneSkill: "logica",
        replySkill: "forense",
        replyText:
          "Isso! Coluna A: dívidas. Coluna B: suspeitos. Coluna C: vingança estatística contra quem riu do seu laudo dos clipes de 18 centavos. (+1 Lógica neste turno, +25 XP)",
        memoryEntry:
          "Você decidiu encarar a falência como um bug de integridade referencial — e jurou nunca mais arredondar um centavo.",
        skillBonus: { skill: "logica", amount: 1 },
        xp: 25,
      },
      {
        id: "admit_2024",
        label: "Fechar a geladeira devagar e admitir que você realmente passou dos limites em 2024",
        toneSkill: "empatia",
        replySkill: "empatia",
        replyText:
          "Um milagre: o auditor acabou de admitir um erro humano. Dói um pouco no ego, mas pela primeira vez em meses seu ombro desceu dois centímetros. (+1 Moral, +1 Empatia neste turno)",
        memoryEntry:
          "Diante de um limão seco, você admitiu pela primeira vez que nem toda dor cabe numa tabela dinâmica.",
        skillBonus: { skill: "empatia", amount: 1 },
        moraleDelta: 1,
        xp: 20,
      },
      {
        id: "audit_helena",
        label: "Ignorar a fome e auditar o recibo do adiantamento de Helena Prado",
        toneSkill: "forense",
        replySkill: "paranoia",
        replyText:
          "R$ 300 pagos rápido demais por uma editora que nunca paga freelancer em dia. Algo fede — e não é só o limão. (+1 Forense neste turno, -3% Calor)",
        memoryEntry:
          "Você recusou a autocomiseração e começou o caso auditando a própria contratante.",
        skillBonus: { skill: "forense", amount: 1 },
        heatDelta: -3,
        xp: 25,
      },
    ],
  },
  {
    id: "mono_awake_fantasma",
    title: "O Roteador TP-Link Está Te Julgando em Código Morse",
    kicker: "Monólogo Interno · O Rato de Fibra Óptica das 3h",
    archetypeOnly: "fantasma",
    trigger: "day1_awakening",
    lines: [
      {
        skill: "insonia",
        text: "Trinta e uma horas acordado. O LED verde da porta WAN está piscando num ritmo muito específico: curto, curto, longo. Ele sabe o que você fez com os semáforos da procissão.",
      },
      {
        skill: "intrusao",
        text: "Para de drama! Era um cluster ARM ocioso de 14 cruzamentos na Avenida do Cais! Como eu ia adivinhar que o padre ia atrasar a bênção por quatro horas por causa de um amarelo piscante?",
      },
      {
        skill: "eletroquimica",
        text: "Sabe o que resolve culpa católica, demissão por justa causa e R$ 18 mil em processo? Dois dedos de café requentado da garrafa térmica de ontem.",
      },
      {
        skill: "frieza",
        text: "Foco. Nenhuma empresa de RH vai te dar crachá de novo. Ou você resolve esse contrato da redação na madrugada, ou a companhia elétrica vem cortar o único rack que ainda te ama.",
      },
      {
        skill: "paranoia",
        text: "E se o roteador estiver mesmo enviando um beacon pro padre? Relaxa... ninguém no clero sabe ler pcap antes do meio-dia.",
      },
    ],
    choices: [
      {
        id: "apologize_router",
        label: "Pedir desculpas baixinho ao roteador e checar os logs de rede",
        toneSkill: "intrusao",
        replySkill: "intrusao",
        replyText:
          "O LED pisca satisfeito. Humanos te demitem; máquinas só pedem energia estável e pacotes bem formados. (+1 Intrusão neste turno, +25 XP)",
        memoryEntry:
          "Você firmou um pacto silencioso com seu roteador surrado após o fiasco cripto dos semáforos.",
        skillBonus: { skill: "intrusao", amount: 1 },
        xp: 25,
      },
      {
        id: "swear_off_traffic",
        label: "Jurar sobre o teclado nunca mais minerar em infraestrutura municipal",
        toneSkill: "vontade",
        replySkill: "vontade",
        replyText:
          "Ótimo. Deixa os semáforos em paz e usa esse talento pra derrubar gente que realmente merece — tipo quem sumiu com a Lia Vidal. (+1 Moral, +20 XP)",
        memoryEntry:
          "Você prometeu aposentar os bicos ilegais em semáforos e apontar seu terminal para um alvo maior.",
        moraleDelta: 1,
        xp: 20,
      },
      {
        id: "embrace_rat",
        label: "Virar meia xícara de café frio e abraçar seu destino de rato de fibra óptica",
        toneSkill: "insonia",
        replySkill: "eletroquimica",
        replyText:
          "ISSO AÍ, CAMPEÃO! Quem precisa de vitamina D quando se tem brilho de 6500K na retina e três servidores pra invadir?! (+1 Insônia neste turno, +1 Fôlego)",
        memoryEntry:
          "Você trocou o sol por luz de monitor e aceitou que a madrugada é o único lugar onde Santa Bruma não mente.",
        skillBonus: { skill: "insonia", amount: 1 },
        healthDelta: 1,
        xp: 20,
      },
    ],
  },
  {
    id: "mono_awake_camaleao",
    title: "Ensaio Geral Diante do Espelho Rachado",
    kicker: "Monólogo Interno · O Ator Falido de 14 CPFs Emocionais",
    archetypeOnly: "camaleao",
    trigger: "day1_awakening",
    lines: [
      {
        skill: "camaleao",
        text: "Luz péssima. Cenário decadente — goteira no teto, cheiro de sabão em pó da lavanderia de baixo. PERFEITO! É exatamente a estética que os críticos covardes não entenderam em 'O Robalo de Sartre'.",
      },
      {
        skill: "insinuacao",
        text: "Sete ingressos vendidos, majestade. Quatro eram sua família e um era um senhor que entrou achando que era bingo. Talvez seja hora de aceitar que sua arte verdadeira é o estelionato investigativo.",
      },
      {
        skill: "empatia",
        text: "Você só montou essa agência porque o cobrador já sabe o endereço da sua mãe... mas ei: quando você colocou o terno emprestado e fingiu ser advogado na porta, funcionou.",
      },
      {
        skill: "camaleao",
        text: "E agora colocaram o celular de uma mulher desaparecida na nossa mão! Quatro papéis possíveis, um porto corrupto e zero ensaio. Vamos fazer o maior espetáculo de Santa Bruma!",
      },
      {
        skill: "retorica",
        text: "Atenção ao primeiro ato: ninguém aplaude um protagonista que erra o nome do bairro na segunda cena. Estude o roteiro antes de abrir a boca.",
      },
    ],
    choices: [
      {
        id: "pose_noir",
        label: "Treinar uma expressão de detetive francês atormentado pro vidro molhado",
        toneSkill: "camaleao",
        replySkill: "camaleao",
        replyText:
          "Sobrancelha esquerda arqueada em 14 graus. Olhar de quem fuma sem acender o cigarro. Prêmio Molière do Cais 4 garantido! (+1 Camaleão neste turno, +25 XP)",
        memoryEntry:
          "Depois do fiasco de 'O Robalo de Sartre', você decidiu transformar a investigação inteira na sua peça de retorno.",
        skillBonus: { skill: "camaleao", amount: 1 },
        xp: 25,
      },
      {
        id: "drop_mask",
        label: "Tirar a máscara por dez segundos e lembrar que Lia é uma pessoa real",
        toneSkill: "empatia",
        replySkill: "empatia",
        replyText:
          "Por baixo das catorze vozes falsas ainda existe alguém que não suporta ver gente pequena ser esmagada. Não perca essa pessoa até o Dia 7. (+1 Moral, +1 Empatia neste turno)",
        memoryEntry:
          "Você lembrou a si mesmo que o desaparecimento de Lia não é palco — há uma vida de verdade atrás do roteiro.",
        skillBonus: { skill: "empatia", amount: 1 },
        moraleDelta: 1,
        xp: 20,
      },
      {
        id: "rehearse_accents",
        label: "Ensaiar três vozes diferentes: auditor federal, corretor suíço e estivador cansado",
        toneSkill: "insinuacao",
        replySkill: "insinuacao",
        replyText:
          "Dicção impecável! Mal posso esperar para ver a cara dos figurões da Linha Clara quando você entrar pela porta da frente usando o crachá emocional deles. (+1 Insinuação neste turno, +20 XP)",
        memoryEntry:
          "Você preparou um repertório de vozes emprestadas para infiltrar a elite portuária sem gastar um centavo.",
        skillBonus: { skill: "insinuacao", amount: 1 },
        xp: 20,
      },
    ],
  },
  {
    id: "mono_awake_quebrado",
    title: "A Parede Úmida Está Sussurrando Outra Vez",
    kicker: "Monólogo Interno · O Profeta Encharcado da Sala 304",
    archetypeOnly: "quebrado",
    trigger: "day1_awakening",
    lines: [
      {
        skill: "espirito",
        text: "Encosta a orelha no reboco descascado perto do rodapé. O prédio inteiro vibra quando a maré enche. Em novembro de 2021, a parede cantava o mesmo zumbido metálico da Comporta 3 travada.",
      },
      {
        skill: "paranoia",
        text: "Esquece a parede — olha pro pombo gordo pousado no ar-condicionado do prédio em frente. Ele está olhando direto pro teu monitor há seis minutos. NENHUM POMBO TEM TANTA DISCIPLINA OPERACIONAL.",
      },
      {
        skill: "eletroquimica",
        text: "Tem três dedos de conhaque barato na última gaveta. Só um gole pra calar o pombo, o reboco e o oficial de justiça que levou teu carro.",
      },
      {
        skill: "vontade",
        text: "Não abre a gaveta. Em 2021 te chamaram de louco na coletiva porque você gritou sem papel na mão. Agora você tem sete dias pra colocar a prova na garganta de Carlos Viana.",
      },
      {
        skill: "enciclopedia",
        text: "Constatação útil: pombos urbanos não têm antenas VHF. Mas a diretoria do Porto Sul tem advogados com olhos muito parecidos.",
      },
    ],
    choices: [
      {
        id: "listen_wall",
        label: "Encostar a palma na parede úmida e escutar o que Santa Bruma lembra de 2021",
        toneSkill: "espirito",
        replySkill: "espirito",
        replyText:
          "Água escura contra aço fechado. Quarenta e sete minutos. O cheiro de diesel na Baixada. Você não estava louco em 2021 — só chegou cinco anos cedo demais. (+1 Espírito neste turno, +30 XP)",
        memoryEntry:
          "Ouvindo a maré através das paredes da Sala 304, você teve certeza de que o fantasma de 2021 voltou pelo Cais 4.",
        skillBonus: { skill: "espirito", amount: 1 },
        xp: 30,
      },
      {
        id: "stare_pigeon",
        label: "Encarar o pombo na janela sem piscar até ele desistir primeiro",
        toneSkill: "paranoia",
        replySkill: "paranoia",
        replyText:
          "Ele piscou! Bateu asa em direção ao Porto Sul! Pode rir se quiser, mas ninguém vigia o Profeta da Sala 304 de graça. (+1 Paranoia neste turno, +20 XP)",
        memoryEntry:
          "Você venceu uma guerra psicológica de 90 segundos contra um pombo suspeito da Linha Clara.",
        skillBonus: { skill: "paranoia", amount: 1 },
        xp: 20,
      },
      {
        id: "press_rec",
        label: "Fechar a gaveta da garrafa e apertar REC no seu gravador cassete quebrado",
        toneSkill: "vontade",
        replySkill: "vontade",
        replyText:
          "O botão faz um clique seco sem fita dentro. Não importa. O repórter de 2021 acabou de voltar ao expediente. (+1 Moral, +20 XP)",
        memoryEntry:
          "Você deixou a bebida trancada na gaveta e voltou a carregar o gravador mudo que sobrou da enchente de 2021.",
        moraleDelta: 1,
        xp: 20,
      },
    ],
  },

  // === UNIVERSAL & SITUATIONAL ABSURD DISCO ELYSIUM MONOLOGUES ===
  {
    id: "mono_dinheiro_dignidade",
    title: "A Mesa-Redonda Sobre Sua Falência Moral e Financeira",
    kicker: "Debate Interno · Por Que Você Escolheu Esta Profissão?",
    minDay: 1,
    trigger: "manual_introspection",
    lines: [
      {
        skill: "eletroquimica",
        text: "Vamos falar a verdade que ninguém tem coragem de digitar: você só aceitou virar 'investigador independente' porque ninguém te contratava nem pra vigiar estacionamento depois do seu último desastre.",
      },
      {
        skill: "submundo",
        text: "E ainda por cima escolheu o ramo mais ingrato de Santa Bruma! Traficante de carga ganha em dólar, vereador ganha em aditivo, e você tá aqui vendendo a saúde mental por boleto de R$ 600.",
      },
      {
        skill: "enciclopedia",
        text: "Curiosidade deprimente: o edifício onde fica a Sala 304 foi construído em 1978 como depósito de bacalhau salgado. O cheiro nunca saiu completamente do reboco.",
      },
      {
        skill: "vontade",
        text: "Chega! Você escolheu essa sala molhada porque foi o único lugar onde ninguém manda no que você publica — nem chefe, nem juiz comprado, nem diretor de porto.",
      },
      {
        skill: "percepcao",
        text: "E por algum motivo o relógio de parede continua parado às 03h01 — a exata hora em que a Comporta 3 abriu tarde demais em 2021.",
      },
    ],
    choices: [
      {
        id: "for_money",
        label: "Admitir sem cinismo: 'Eu tô aqui pelos boletos primeiro. A justiça vem no troco.'",
        toneSkill: "submundo",
        replySkill: "submundo",
        replyText:
          "Honestidade brutal. Gente que admite que precisa de dinheiro comete menos erros bobos — e negocia melhor no Cais Escuro. (+1 Submundo neste turno, +25 XP)",
        memoryEntry:
          "Você parou de romantizar a pobreza da Sala 304: primeiro paga-se a luz, depois derruba-se o império.",
        skillBonus: { skill: "submundo", amount: 1 },
        xp: 25,
        unlocksThought: "preco_silencio",
      },
      {
        id: "for_truth",
        label: "Bater a palma na mesa: 'Dinheiro me trouxe até aqui, mas ninguém vai comprar meu silêncio.'",
        toneSkill: "vontade",
        replySkill: "vontade",
        replyText:
          "A mesa bamba quase vira o café, mas o peito enche de ar frio e limpo. É exatamente por isso que você ainda está de pé. (+1 Moral, +25 XP)",
        memoryEntry:
          "Apesar das contas vencidas, você reafirmou por que nunca aceitou emprego de fachada na Linha Clara.",
        moraleDelta: 1,
        xp: 25,
      },
      {
        id: "laugh_bacalhau",
        label: "Dar risada sozinho do fato de morar num ex-depósito de bacalhau de 1978",
        toneSkill: "espirito",
        replySkill: "espirito",
        replyText:
          "O riso ecoa pela sala vazia. Se você não rir da própria tragédia em Santa Bruma, a umidade te engole vivo. (+1 Fôlego, +15 XP)",
        memoryEntry:
          "Você descobriu que rir do próprio desastre profissional é o melhor isolante térmico contra a chuva do cais.",
        healthDelta: 1,
        xp: 15,
      },
    ],
  },
  {
    id: "mono_celular_lia",
    title: "Quem Somos Nós Quando Vestimos o Celular de Outra Pessoa?",
    kicker: "Crise de Identidade · Celular de Lia",
    trigger: "lia_phone_used",
    lines: [
      {
        skill: "percepcao",
        text: "A película da tela está trincada no canto superior direito. O papel de parede é uma foto desfocada da Banca do Seu Ivo sob garoa. Há um fiapo de lã azul preso na capinha.",
      },
      {
        skill: "camaleao",
        text: "Que presente divino! Você tem os contatos dela, o jeito dela escrever sem ponto final e a confiança das amigas dela. Vista a pele, entre em cena e colha o que precisa!",
      },
      {
        skill: "empatia",
        text: "Escuta o que você acabou de pensar. Essa mulher pode estar escondida no frio agora mesmo, e você está tratando a vida dela como figurino de teatro.",
      },
      {
        skill: "paranoia",
        text: "E se Helena te deu esse aparelho justamente porque ele tem um rastreador IMEI colado na bateria? Pensa nisso enquanto vocês fazem filosofia.",
      },
      {
        skill: "insinuacao",
        text: "Além disso, ela escreve 'blz' sem vogal e ignora ponto final quando está nervosa. Se você colocar um ponto e vírgula, Joana vai saber na hora que é um impostor.",
      },
    ],
    choices: [
      {
        id: "use_carefully",
        label: "Tratar o aparelho como bisturi: usar o disfarce só até tirar Lia do perigo",
        toneSkill: "frieza",
        replySkill: "frieza",
        replyText:
          "Cirúrgico. Sem sadismo, sem culpa paralisante. Você usa a ferramenta, salva o alvo e devolve o telefone inteiro. (+1 Frieza neste turno, +25 XP)",
        memoryEntry:
          "Com o celular trincado de Lia na mão, você decidiu separar método frio de crueldade.",
        skillBonus: { skill: "frieza", amount: 1 },
        xp: 25,
      },
      {
        id: "become_lia",
        label: "Mergulhar no papel: 'Para achar Lia Vidal, eu preciso pensar como Lia Vidal.'",
        toneSkill: "camaleao",
        replySkill: "camaleao",
        replyText:
          "Brilhante e ligeiramente perturbador! Já estou sentindo a raiva dela ao abrir aquela planilha adulterada às 22h36. (+1 Camaleão neste turno, +25 XP)",
        memoryEntry:
          "Você mergulhou tão fundo no telefone de Lia que começou a digitar sem ponto final sem perceber.",
        skillBonus: { skill: "camaleao", amount: 1 },
        xp: 25,
        unlocksThought: "mascara_alheia",
      },
      {
        id: "check_battery",
        label: "Abrir a tampa traseira na hora pra ver se tem chip espião da Helena",
        toneSkill: "paranoia",
        replySkill: "percepcao",
        replyText:
          "Nenhum chip extra — só um bilhetinho dobrado sob a bateria escrito à mão: 'Se eu sumir, olha a data do Censo 2021'. Valeu, Paranoia! (+25 XP, -3% Calor)",
        memoryEntry:
          "Sua paranoia salvou o dia: atrás da bateria de Lia havia uma nota escondida apontando para 2021.",
        heatDelta: -3,
        xp: 25,
      },
    ],
  },
  {
    id: "mono_cafe_madrugada",
    title: "Tribunal da Madrugada: O Sono é uma Conspiração?",
    kicker: "Delírio Noturno · 03h14 em Santa Bruma",
    trigger: "night_phase",
    lines: [
      {
        skill: "insonia",
        text: "Três e catorze da manhã. O melhor horário do universo! A cidade inteira calou a boca, os servidores respondem com 4ms a menos de latência e seu coração está batendo em compasso de samba-enredo.",
      },
      {
        skill: "eletroquimica",
        text: "Mais uma caneca de café requentado! O líquido já está grosso o bastante para asfaltar o Cais 4, mas eu JURO que dessa vez você vai atingir a iluminação espiritual!",
      },
      {
        skill: "logica",
        text: "Aviso técnico: você acabou de tentar dar `Ctrl+Z` na caneca que derramou na mesa. Seu córtex pré-frontal está oficialmente em modo de segurança.",
      },
      {
        skill: "espirito",
        text: "Lá fora na barra, a buzina de um cargueiro atravessa a neblina como um animal antigo. Só os quebrados, os vigias e os culpados ficam acordados a esta hora.",
      },
      {
        skill: "intrusao",
        text: "E os administradores sonolentos da Linha Clara. Metade dos logs deles roda em cronjob às 03h30 — a porta mais frouxa da semana está aberta agora.",
      },
    ],
    choices: [
      {
        id: "more_caffeine",
        label: "Ignorar a biologia humana e seguir a caçada na madrugada",
        toneSkill: "insonia",
        replySkill: "insonia",
        replyText:
          "A biologia é só uma sugestão mal documentada. As portas dos servidores ficam mais frouxas enquanto a diretoria dorme! (+1 Intrusão e +1 Insônia neste turno, +20 XP)",
        memoryEntry:
          "Às 03h14, você tentou apertar Ctrl+Z numa mancha de café e mesmo assim seguiu trabalhando.",
        skillBonus: { skill: "intrusao", amount: 1 },
        xp: 20,
      },
      {
        id: "window_air",
        label: "Abrir a janela, respirar o sal da chuva e acalmar o pulso",
        toneSkill: "vontade",
        replySkill: "espirito",
        replyText:
          "O vento gelado do canal corta o delírio pela metade. Você ainda tem um corpo; cuide dele até o Dia 7. (+1 Fôlego, +15 XP)",
        memoryEntry:
          "O vento salgado da madrugada impediu que você desabasse sobre o teclado.",
        healthDelta: 1,
        xp: 15,
      },
      {
        id: "listen_cargo_horn",
        label: "Anotar o intervalo da buzina da barra como trilha do teu caderno noturno",
        toneSkill: "percepcao",
        replySkill: "percepcao",
        replyText:
          "Quatro segundos de nota grave a cada noventa segundos. Até o som da barra está te ensinando a filtrar o `Espectro` no escuro. (+1 Percepção neste turno, +20 XP)",
        memoryEntry:
          "Na calada das 03h14, você calibrou o ouvido no ritmo das buzinas do canal.",
        skillBonus: { skill: "percepcao", amount: 1 },
        xp: 20,
      },
    ],
  },
  {
    id: "mono_calor_alto",
    title: "Operação Pombo Tático · Alerta Máximo de Paranoia",
    kicker: "Surto de Rastreamento · Calor Elevado",
    trigger: "high_heat",
    lines: [
      {
        skill: "paranoia",
        text: "ESCUTA AQUI! O cara da lavanderia de baixo olhou pra cima DUAS vezes hoje. O sinal do Wi-Fi caiu por 1,4 segundo. E a van escura passou devagar na esquina. A Linha Clara já sabe até o sabor da sua pasta de dente!",
      },
      {
        skill: "frieza",
        text: "Respira. O cara da lavanderia olhou pra cima porque sua calha está pingando na placa dele. Mas a parte sobre a Linha Clara rastrear seu IP é 100% real.",
      },
      {
        skill: "retorica",
        text: "Se eles baterem na porta agora, fazemos um discurso tão jurídico sobre mandado judicial que o capanga pede desculpas e sai de ré!",
      },
      {
        skill: "submundo",
        text: "Capanga do Dário não lê Constituição, gênio. Ele lê quanto pesa uma âncora. Usa `Tormenta` à noite e limpa o rastro com `GhostTrace`.",
      },
      {
        skill: "intrusao",
        text: "Teu ARP cache está sujo e a porta 22 já piscou duas vezes hoje. Ou a gente some da grade agora, ou vira nota de rodapé no portal Janela.",
      },
    ],
    choices: [
      {
        id: "wipe_temp",
        label: "Fazer higiene operacional agora: rotacionar MAC, apagar cache e apagar a luz do teto",
        toneSkill: "frieza",
        replySkill: "frieza",
        replyText:
          "Finalmente alguém adulto nesta cabeça. Você esfriou a trilha antes de virar alvo fácil. (-8% Calor, +25 XP)",
        memoryEntry:
          "Quando o rastreamento apertou, você calou a paranoia com disciplina operacional fria.",
        heatDelta: -8,
        xp: 25,
      },
      {
        id: "tinfoil_note",
        label: "Colar fita isolante na webcam, no microfone e no LED do micro-ondas (por via das dúvidas)",
        toneSkill: "paranoia",
        replySkill: "paranoia",
        replyText:
          "RI AGORA, LÓGICA! Ninguém nunca foi preso por colar fita isolante num micro-ondas! (+1 Paranoia neste turno, +1 Moral, +20 XP)",
        memoryEntry:
          "Você colou fita isolante até no micro-ondas da Sala 304 — e estranhamente dormiu melhor por causa disso.",
        skillBonus: { skill: "paranoia", amount: 1 },
        moraleDelta: 1,
        xp: 20,
      },
      {
        id: "prepare_decoy_folder",
        label: "Criar uma pasta falsa chamada 'Receitas_de_Bacalhau_Final' pra confundir invasores",
        toneSkill: "camaleao",
        replySkill: "insinuacao",
        replyText:
          "Imagina o estagiário de TI da Linha Clara abrindo três gigas de bolinho de bacalhau enquanto você esvazia o cofre deles! (-5% Calor, +1 Insinuação neste turno, +20 XP)",
        memoryEntry:
          "Você armou um honeypot culinário na área de trabalho para atrasar os rastreadores da Linha Clara.",
        skillBonus: { skill: "insinuacao", amount: 1 },
        heatDelta: -5,
        xp: 20,
      },
    ],
  },
  {
    id: "mono_enchente_2021",
    title: "O Som da Água Subindo em Novembro de 2021",
    kicker: "Memória Coletiva · Baixada do Canal",
    trigger: "clue_2021",
    lines: [
      {
        skill: "espirito",
        text: "Você lembra do cheiro daquela manhã? Não era cheiro de chuva. Era cheiro de óleo diesel, esgoto represado e colchão encharcado empilhado na calçada do Beco da Maré.",
      },
      {
        skill: "enciclopedia",
        text: "Quatorze cidadãos removidos do cadastro civil sob a rubrica administrativa 'Emigração Voluntária — Lote 14-B'. Nenhuma certidão de óbito. Nenhum processo aberto. Um terminal portuário de R$ 4,2 milhões erguido sobre o silêncio.",
      },
      {
        skill: "empatia",
        text: "Jonas Reis. Mateus Nascimento. Doze outros nomes que alguém apagou com um `UPDATE` de madrugada porque um morto custa indenização e um 'emigrado' libera terreno.",
      },
      {
        skill: "vontade",
        text: "Isso aqui deixou de ser um bico de R$ 300. Mesmo que você termine a semana sem um centavo no bolso, você não vai deixar esse arquivo virar cinza.",
      },
      {
        skill: "retorica",
        text: "Lê em voz alta a frase oficial: 'realocados sem resistência'. A língua portuguesa chora quando alguém usa terno para escrever um obituário falso.",
      },
    ],
    choices: [
      {
        id: "vow_justice",
        label: "Anotar os nomes na margem do caderno: 'Nenhum deles se mudou de cidade.'",
        toneSkill: "vontade",
        replySkill: "espirito",
        replyText:
          "A chuva lá fora parece bater em uníssono com a sua caneta. A Baixada inteira está atrás da sua cadeira agora. (+1 Moral, +35 XP)",
        memoryEntry:
          "Você descobriu que a Operação Tabela Zero nasceu sobre os 14 nomes apagados da enchente de 2021.",
        moraleDelta: 1,
        xp: 35,
        unlocksThought: "quatorze_enchente",
      },
      {
        id: "cold_prosecutor",
        label: "Engolir a raiva e montar uma cadeia de provas que nenhum advogado derrube",
        toneSkill: "logica",
        replySkill: "forense",
        replyText:
          "Raiva sem prova vira processo por calúnia — você sabe bem disso. Com log SCADA, recibo do posto e diff assinado, Viana não sai da delegacia. (+1 Forense neste turno, +35 XP)",
        memoryEntry:
          "Você transformou indignação em método: cada nome apagado terá um hash e uma testemunha.",
        skillBonus: { skill: "forense", amount: 1 },
        xp: 35,
      },
      {
        id: "memorize_fourteen",
        label: "Repetir em silêncio a data e o código do lote: 19/11/2021 · Lote 14-B · TZ-02",
        toneSkill: "enciclopedia",
        replySkill: "enciclopedia",
        replyText:
          "Números gravados no osso. Se eles apagarem os servidores, ainda vai sobrar a sua memória para recitar cada linha no Ministério Público. (+1 Enciclopédia neste turno, +30 XP)",
        memoryEntry:
          "Você decorou os códigos da limpeza de 2021 para que nenhum script pudesse apagá-los de novo.",
        skillBonus: { skill: "enciclopedia", amount: 1 },
        xp: 30,
      },
    ],
  },
  {
    id: "mono_espelho_profissao",
    title: "Por Que Você Não Larga Tudo e Vai Vender Coco na Praia?",
    kicker: "Confissão Noturna · Sala 304",
    minDay: 3,
    trigger: "manual_introspection",
    lines: [
      {
        skill: "eletroquimica",
        text: "Pensa comigo: um carrinho de água de coco na orla norte. Zero servidor, zero capanga em van preta, zero boleto de fibra empresarial. Só sol, gelo e paz.",
      },
      {
        skill: "logica",
        text: "Você odeia sol, não sabe abrir coco sem risco cirúrgico e provavelmente auditaria o troco do fornecedor de canudo no segundo dia.",
      },
      {
        skill: "empatia",
        text: "E a verdade mais quieta de todas? Você ama quando uma peça finalmente encaixa às duas da manhã e alguém que achava que ia sumir sem deixar rastro descobre que alguém prestou atenção.",
      },
      {
        skill: "vontade",
        text: "Você está quebrado, mal dormido e falando sozinho num escritório com goteira — e mesmo assim é a única pessoa em Santa Bruma tentando tirar Lia Vidal viva do Farol.",
      },
      {
        skill: "camaleao",
        text: "E convenhamos: nenhum vendedor de coco tem um monólogo interior tão premiado às três da madrugada.",
      },
    ],
    choices: [
      {
        id: "accept_calling",
        label: "Sorrir torto pro monitor: 'É... eu sou péssimo em qualquer outro emprego mesmo.'",
        toneSkill: "empatia",
        replySkill: "vontade",
        replyText:
          "Bem-vindo de volta, investigador. O mundo é torto demais pra gente normal consertar. (+1 Moral, +1 Fôlego, +30 XP)",
        memoryEntry:
          "No meio da semana mais caótica da sua vida, você finalmente aceitou por que escolheu esse ofício maldito.",
        moraleDelta: 1,
        healthDelta: 1,
        xp: 30,
      },
      {
        id: "promise_vacation",
        label: "Prometer tirar férias assim que fechar o dossiê do Dia 7",
        toneSkill: "eletroquimica",
        replySkill: "eletroquimica",
        replyText:
          "Anotado! Uma rede, um peixe frito e sete dias sem olhar um endereço IP. Só sobrevive até domingo primeiro! (+1 Fôlego, +25 XP)",
        memoryEntry:
          "Você prometeu a si mesmo férias de verdade depois do Dia 7 — se sobreviver até lá.",
        healthDelta: 1,
        xp: 25,
      },
      {
        id: "toast_coffee",
        label: "Erguer a caneca lascada para o reflexo cansado no vidro molhado",
        toneSkill: "espirito",
        replySkill: "espirito",
        replyText:
          "Um brinde silencioso aos teimosos de Santa Bruma. O café está frio, mas a sua mão está firme. (+1 Espírito neste turno, +20 XP)",
        memoryEntry:
          "Você brindou com café frio à própria teimosia na Sala 304.",
        skillBonus: { skill: "espirito", amount: 1 },
        xp: 20,
      },
    ],
  },
  // === 11 NEW MONOLOGUES (Total = 20!) ===
  {
    id: "mono_espectro_buzina",
    title: "O Segredo Que a Buzina da Barca Tentou Engolir",
    kicker: "Revelação Acústica · 140 Hertz",
    trigger: "espectro_decoded",
    lines: [
      {
        skill: "percepcao",
        text: "Quando o filtro cortou os cento e quarenta hertz da buzina, a chuva parou de mentir. O sussurro dela saiu nítido igual faca em osso: TABELA_ZERO. COMPORTA 3. QUATORZE NOMES.",
      },
      {
        skill: "forense",
        text: "Isso não é coincidência de ruído nem artefato de compressão. Lia sabia que o celular ia ser ouvido — e gravou a chave do crime exatamente atrás da nota mais grave do porto.",
      },
      {
        skill: "espirito",
        text: "Você sentiu o arrepio na nuca? Pela primeira vez desde o Dia 1, a voz de Lia atravessou o silêncio da noite e sentou do teu lado na Sala 304.",
      },
      {
        skill: "logica",
        text: "Agora a investigação tem três eixos inseparáveis: o desvio da planilha, a comporta de 2021 e o banco da saúde. A nota oficial acabou de morrer.",
      },
      {
        skill: "paranoia",
        text: "E se Helena escutou essa mesma gravação antes de te entregar o aparelho? Relaxa... ela nunca soube usar um filtro notch.",
      },
    ],
    choices: [
      {
        id: "replay_whisper",
        label: "Ouvir o sussurro decodificado mais uma vez e gravar cada sílaba na cabeça",
        toneSkill: "percepcao",
        replySkill: "percepcao",
        replyText:
          "Você escuta até a respiração presa de Lia no final da frase. Nenhum detalhe vai passar batido nesta frequência. (+1 Percepção neste turno, +30 XP)",
        memoryEntry:
          "Você isolou a voz de Lia atrás da buzina das 21h20 e entendeu que ela deixou um mapa sonoro antes de sumir.",
        skillBonus: { skill: "percepcao", amount: 1 },
        xp: 30,
      },
      {
        id: "cross_scada",
        label: "Imprimir o espectro no caderno e cruzar direto com os logs de 2021",
        toneSkill: "forense",
        replySkill: "forense",
        replyText:
          "Disciplina pura. Som virou evidência; evidência vira algoritmo; algoritmo vira prisão. (+1 Forense neste turno, +30 XP)",
        memoryEntry:
          "Você catalogou o espectro de 140Hz como a primeira prova acústica do caso Tabela Zero.",
        skillBonus: { skill: "forense", amount: 1 },
        xp: 30,
        unlocksThought: "cadastro_sincronizado",
      },
      {
        id: "swear_silent",
        label: "Fechar os olhos por cinco segundos e prometer tirar Lia do escuro",
        toneSkill: "vontade",
        replySkill: "empatia",
        replyText:
          "Ela confiou a última gravação a quem soubesse ouvir com calma. Esse alguém acabou de virar você. (+1 Moral, +25 XP)",
        memoryEntry:
          "Depois de ouvir o sussurro escondido sob a buzina, o caso virou uma promessa pessoal.",
        moraleDelta: 1,
        xp: 25,
      },
    ],
  },
  {
    id: "mono_helena_traicao",
    title: "O E-mail das 21h58 e o Cheiro de Tinta Vendida",
    kicker: "Traição Editorial · Jornal da Volta",
    trigger: "helena_betrayal",
    lines: [
      {
        skill: "paranoia",
        text: "EU AVISEI! EU AVISEI NO MINUTO UM! Dezoito minutos depois de Lia pedir socorro na redação, Helena Prado abriu o notebook e mandou um e-mail educado pro homem que alugou a van!",
      },
      {
        skill: "empatia",
        text: "Espera — olha o balanço da gráfica. Catorze mil de assinantes contra quarenta e nove mil de folha. Ela vendeu a própria fonte pra pagar o salário dos outros... e agora não consegue dormir.",
      },
      {
        skill: "retorica",
        text: "Não me vem com tragédia corporativa! Quem assina cláusula de aviso prévio de 24 horas deixa de ser editora e vira assessoria de imprensa com cheiro de papel jornal!",
      },
      {
        skill: "insinuacao",
        text: "Parem os dois de gritar. Vocês não enxergam o ouro na mesa? Helena AINDA acha que você trabalha pra ela. Uma isca bem plantada transforma a traidora na sua melhor pomba-correio!",
      },
      {
        skill: "frieza",
        text: "Exato. Não grita, não xinga, não bate a porta. Ou você dobra ela pela culpa, ou usa a boca dela pra mandar a Draga Maré-IX pro lado errado da baía.",
      },
    ],
    choices: [
      {
        id: "play_chess",
        label: "Manter o rosto de pedra e tratar Helena como canal de desinformação",
        toneSkill: "insinuacao",
        replySkill: "insinuacao",
        replyText:
          "Brilhante! Deixe-a pensar que ainda manda no jogo enquanto você escreve o próximo movimento dela. (+1 Insinuação neste turno, +35 XP)",
        memoryEntry:
          "Ao descobrir o e-mail das 21h58, você decidiu transformar a traição de Helena numa arma contra Carlos Viana.",
        skillBonus: { skill: "insinuacao", amount: 1 },
        xp: 35,
        unlocksThought: "jornalismo_aluguel",
      },
      {
        id: "burn_trust",
        label: "Guardar o print em três cofres e riscar o nome de Helena da lista de aliados",
        toneSkill: "paranoia",
        replySkill: "paranoia",
        replyText:
          "A partir de agora, nem o horário do teu café sai da Sala 304 em direção à redação. Higiene absoluta. (-5% Calor, +1 Paranoia neste turno, +30 XP)",
        memoryEntry:
          "Você blindou suas fontes depois de confirmar que o Jornal da Volta repassa informações ao Porto Sul.",
        skillBonus: { skill: "paranoia", amount: 1 },
        heatDelta: -5,
        xp: 30,
      },
      {
        id: "pity_editor",
        label: "Suspirar fundo: 'Santa Bruma mastiga todo mundo que tenta ficar de pé sozinho.'",
        toneSkill: "empatia",
        replySkill: "empatia",
        replyText:
          "Entender o medo de alguém não é perdoar a facada — é saber exatamente onde apertar sem sujar suas mãos. (+1 Moral, +25 XP)",
        memoryEntry:
          "Mesmo traído, você enxergou a engrenagem financeira que quebrou a espinha de Helena Prado.",
        moraleDelta: 1,
        xp: 25,
      },
    ],
  },
  {
    id: "mono_mauro_pai",
    title: "Quando o Supervisor Vira Apenas um Pai de Joelhos",
    kicker: "Dilema Moral · Clara Costa (8 anos)",
    trigger: "mauro_revealed",
    lines: [
      {
        skill: "empatia",
        text: "Para tudo que você estava digitando. Olha o horário: 22h18. O cadastro de cirurgia de uma menina de oito anos foi apagado por uma máquina — só pro pai dela deixar uma câmera cair por doze minutos.",
      },
      {
        skill: "logica",
        text: "Frio e técnico: Mauro renovou o link às 23h14 e derrubou CAM-CAIS-04 às 23h32. Juridicamente ele participou da obstrução. Mas sem ele, nunca teríamos o relógio do Portão B nem o staging.",
      },
      {
        skill: "vontade",
        text: "O que você faria no lugar dele às 22h18, olhando a tela do posto dizer que a sua filha deixou de existir? Pensa bem antes de posar de herói limpo.",
      },
      {
        skill: "submundo",
        text: "No Cais Escuro a gente tem nome pra quem vende um pai encurralado pra fingir rigor: covarde de planilha. Protege o Mauro no dossiê e mira a bala em quem apertou o botão!",
      },
      {
        skill: "frieza",
        text: "E ainda assim, mantém cópia do depoimento dele fora do alcance. Sentimento protege pessoas; redundância protege o processo.",
      },
    ],
    choices: [
      {
        id: "protect_mauro",
        label: "Anotar em vermelho no Mural: 'Proteger Mauro e Clara no fechamento do dossiê.'",
        toneSkill: "empatia",
        replySkill: "vontade",
        replyText:
          "É pra isso que serve uma investigação de verdade: separar quem empunhou o chicote de quem estava sangrando embaixo dele. (+1 Moral, +30 XP)",
        memoryEntry:
          "Você jurou que o nome de Mauro Costa — e o leito de sua filha Clara — sairão protegidos da Operação Tabela Zero.",
        moraleDelta: 1,
        xp: 30,
      },
      {
        id: "audit_bridge",
        label: "Estudar a ponte `srv-saude-sync.sb`: o mesmo bisturi sujo que apagou 2021",
        toneSkill: "forense",
        replySkill: "forense",
        replyText:
          "Uma única integração liga óbitos de 2021 à fila cirúrgica de ontem. Derrubar essa ponte liberta a cidade inteira. (+1 Forense neste turno, +35 XP)",
        memoryEntry:
          "Você conectou a chantagem contra Mauro ao mesmo script que apagou os 14 nomes de 2021.",
        skillBonus: { skill: "forense", amount: 1 },
        xp: 35,
        unlocksThought: "cadastro_sincronizado",
      },
      {
        id: "cold_pragmatism",
        label: "Usar o medo dele com cuidado — sem crueldade, mas sem largar a vantagem",
        toneSkill: "frieza",
        replySkill: "frieza",
        replyText:
          "Mão firme no volante. Você não vai torturar um pai desesperado, mas também não vai deixar a emoção cegar a coleta de provas. (+1 Frieza neste turno, +25 XP)",
        memoryEntry:
          "Você decidiu equilibrar compaixão por Clara com precisão fria contra o esquema de Viana.",
        skillBonus: { skill: "frieza", amount: 1 },
        xp: 25,
      },
    ],
  },
  {
    id: "mono_viana_suborno",
    title: "O Som de Quatro Mil Reais Sobre uma Mesa Bamba",
    kicker: "Tentação · Oferta de Carlos Viana",
    trigger: "late_bribe",
    lines: [
      {
        skill: "eletroquimica",
        text: "QUATRO. MIL. REAIS. Você ouviu o silêncio da sala quando esse número apareceu? Dá pra quitar o aluguel, pagar o caderninho do Seu Ivo, consertar a goteira, comprar um casaco seco e ainda sobrar pra sumir no ônibus da serra!",
      },
      {
        skill: "submundo",
        text: "Vamos fazer a conta de adulto: os ricos sempre vencem no longo prazo. Pega o dinheiro, fecha a aba e deixa Santa Bruma escolher outro mártir pra semana que vem.",
      },
      {
        skill: "vontade",
        text: "E aí toda vez que chover você vai ouvir a voz da Dona Tereza dizendo que o filho dela tinha vinte e dois anos e deixou a bota na porta. Vai dormir bem com isso no colchão novo?",
      },
      {
        skill: "espirito",
        text: "O preço exato de catorze nomes e de uma mulher escondida no frio de um farol dividido por quatro mil reais dá duzentos e sessenta e seis reais por alma. Que desconto vergonhoso.",
      },
      {
        skill: "logica",
        text: "Nota de risco: aceitar suborno de quem controla o `expurgo` também significa confessar que você tem preço — e gente comprada vira passivo no próximo semestre.",
      },
    ],
    choices: [
      {
        id: "reject_with_disgust",
        label: "Cuspir na oferta mentalmente: 'Eu já sou falido, não preciso virar cúmplice.'",
        toneSkill: "vontade",
        replySkill: "vontade",
        replyText:
          "A Sala 304 continua fria e quebrada — mas é sua. Ninguém em Santa Bruma pode comprar seu silêncio. (+1 Moral, +35 XP)",
        memoryEntry:
          "Diante dos R$ 4.000 de Carlos Viana, você fechou o punho e recusou vender a Baixada por prestação.",
        moraleDelta: 1,
        xp: 35,
      },
      {
        id: "stall_viana",
        label: "Fingir hesitação para ganhar tempo enquanto termina o dossiê",
        toneSkill: "insinuacao",
        replySkill: "camaleao",
        replyText:
          "Ganhar 24 horas fingindo tentação é teatro de alta categoria. Deixa o diretor achar que todo homem tem o seu boleto! (+1 Camaleão neste turno, -4% Calor, +30 XP)",
        memoryEntry:
          "Você deixou Viana acreditar que a oferta poderia colar apenas para comprar tempo precioso no Dia 5.",
        skillBonus: { skill: "camaleao", amount: 1 },
        heatDelta: -4,
        xp: 30,
      },
      {
        id: "count_debt",
        label: "Encarar a verdade do próprio bolso: 'Vou sobreviver — mas não sem me olhar no espelho.'",
        toneSkill: "eletroquimica",
        replySkill: "frieza",
        replyText:
          "Até a parte faminta da sua cabeça ficou quieta por cinco segundos. Você ainda é um detetive, não um leiloeiro. (+1 Frieza neste turno, +25 XP)",
        memoryEntry:
          "Você sentiu o peso real da oferta de Viana na carne — e mesmo assim manteve o dedo fora do botão de arquivar.",
        skillBonus: { skill: "frieza", amount: 1 },
        xp: 25,
      },
    ],
  },
  {
    id: "mono_farol_sos",
    title: "Oitenta e Cinco Bytes de Respiração no Escuro",
    kicker: "Sinal Vivo · Farol Velho",
    trigger: "farol_sos",
    lines: [
      {
        skill: "espirito",
        text: "Ela não é uma legenda no jornal. Não é um ícone no seu desktop. Lia Vidal está encolhida atrás de uma parede salgada de pedra, com o tornozelo inchado, escutando o mar bater embaixo e uma draga rondar lá fora.",
      },
      {
        skill: "insonia",
        text: "Bateria caindo hora após hora. Se o repetidor morrer antes de a gente desviar a Maré-IX, ninguém nunca mais vai saber se ela tentou mandar mais um pacote na madrugada.",
      },
      {
        skill: "frieza",
        text: "Emocional não salva ninguém. Temos três alavancas práticas: o burner clonado `@corvo_mar`, o `spoof-ais` em `srv-draga-09.sb` e a isca falsa pra Helena. Escolha uma e execute sem tremer.",
      },
      {
        skill: "empatia",
        text: "Quando ela pediu pra citar a Banca do Seu Ivo, ela só queria saber se ainda existia um ser humano real do outro lado da tela. Não deixa ela esperando sozinha no escuro.",
      },
      {
        skill: "retorica",
        text: "E prepara o texto do desvio. Tem que soar seco, operacional e com cara de ordem do Carlos Viana — zero adjetivo, cem por cento veneno corporativo.",
      },
    ],
    choices: [
      {
        id: "focus_rescue",
        label: "Traçar o plano de resgate na hora: desviar a Draga Maré-IX antes do Dia 6",
        toneSkill: "frieza",
        replySkill: "frieza",
        replyText:
          "Prioridade zero atualizada: primeiro tirar Lia viva do concreto molhado, depois mandar Viana pro banco dos réus. (+1 Frieza neste turno, +35 XP)",
        memoryEntry:
          "Ao decodificar o sinal do Farol Velho, salvar Lia Vidal tornou-se o centro absoluto da sua operação.",
        skillBonus: { skill: "frieza", amount: 1 },
        xp: 35,
      },
      {
        id: "embrace_hope",
        label: "Respirar aliviado: 'Ela está viva. A gente ainda dá tempo.'",
        toneSkill: "empatia",
        replySkill: "espirito",
        replyText:
          "Um fio de luz quente acende dentro da Sala 304 pela primeira vez desde que a chuva começou. (+1 Moral, +1 Fôlego, +30 XP)",
        memoryEntry:
          "Saber que Lia sobreviveu ao Cais 4 devolveu fôlego a um corpo que já funcionava só na base da teimosia.",
        moraleDelta: 1,
        healthDelta: 1,
        xp: 30,
      },
      {
        id: "study_salt",
        label: "Anotar `BAIXADA14` no punho da camisa pra não depender de memória cansada",
        toneSkill: "intrusao",
        replySkill: "intrusao",
        replyText:
          "A chave está no seu braço. Agora é invadir `srv-clara-ops.sb` e arrombar a tabela que mantém essa cidade refém. (+1 Intrusão neste turno, +30 XP)",
        memoryEntry:
          "Você escreveu o salt do cofre diretamente no pulso para que nenhum erro de cansaço atrasasse o ataque final.",
        skillBonus: { skill: "intrusao", amount: 1 },
        xp: 30,
      },
    ],
  },
  {
    id: "mono_expurgo_terror",
    title: "Tela Azul da Morte Civil: Você Virou Endereço Inválido",
    kicker: "Protocolo Expurgo Ativo · Emergência",
    trigger: "expurgo_alert",
    lines: [
      {
        skill: "paranoia",
        text: "ELE APERTOU O BOTÃO! O `expurgo-script.sh` está mastigando o teu CPF agora mesmo! Primeiro some o débito, depois cai a fibra, depois o síndico te chama de 'ex-morador'!",
      },
      {
        skill: "insonia",
        text: "Meu coração está tentando quebrar a costela. A tela vermelha acende a parede inteira da Sala 304 igual sirene de ambulância — e ninguém vai vir ajudar se a gente congelar!",
      },
      {
        skill: "intrusao",
        text: "CALEM A BOCA! Isso é só um shell script rodando em `srv-clara-ops.sb`! Entra lá, digita `expurgo-kill` e arranca a língua elétrica do Carlos Viana antes do ciclo fechar!",
      },
      {
        skill: "submundo",
        text: "E se não der tempo pelo terminal? O Cais Escuro sabe esconder gente sem CPF — mas viver sem rastro é pior que morrer no canal. Mate o script agora.",
      },
      {
        skill: "vontade",
        text: "Lembra dos quatorze nomes? Eles não tiveram chance de digitar um comando de volta. Você tem. Usa essa raiva como gasolina e derruba o processo!",
      },
    ],
    choices: [
      {
        id: "kill_counter",
        label: "Alinhar a respiração e focar tudo em derrubar o `expurgo-kill` em `srv-clara-ops.sb`",
        toneSkill: "intrusao",
        replySkill: "intrusao",
        replyText:
          "Dedos firmes no teclado mecânico. Nenhum script municipal vai te transformar em linha apagada. (+1 Intrusão neste turno, -6% Calor, +35 XP)",
        memoryEntry:
          "Com o protocolo Expurgo mirando seu próprio CPF, você decidiu contra-atacar direto na sala de máquinas de Viana.",
        skillBonus: { skill: "intrusao", amount: 1 },
        heatDelta: -6,
        xp: 35,
        unlocksThought: "ultimo_homem_pe",
      },
      {
        id: "hold_nerve",
        label: "Trancar a porta, apagar a luminária e seguir trabalhando como fantasma",
        toneSkill: "frieza",
        replySkill: "frieza",
        replyText:
          "Pânico gera erro de digitação. Você acabou de derrubar metade do barulho dentro da própria cabeça. (+1 Frieza neste turno, -5% Calor, +25 XP)",
        memoryEntry:
          "Sob ameaça de apagamento civil, você escolheu disciplina gélida no lugar de desespero.",
        skillBonus: { skill: "frieza", amount: 1 },
        heatDelta: -5,
        xp: 25,
      },
      {
        id: "backup_everything",
        label: "Copiar o essencial em papel rascunho: 'Se apagarem o disco, sobra a tinta.'",
        toneSkill: "forense",
        replySkill: "enciclopedia",
        replyText:
          "Nomes, hashes, horários e IPs. Papel não sofre `DELETE FROM` nem corte de fibra. (+1 Enciclopédia neste turno, +1 Moral, +25 XP)",
        memoryEntry:
          "Você transcreveu suas provas-chave para papel físico caso o Expurgo derrubasse a rede da Sala 304.",
        skillBonus: { skill: "enciclopedia", amount: 1 },
        moraleDelta: 1,
        xp: 25,
      },
    ],
  },
  {
    id: "mono_boleto_vermelho",
    title: "Auditoria de Moedas no Fundo da Gaveta da Sala 304",
    kicker: "Pobreza Operacional · Caixa Baixo",
    trigger: "low_cash",
    lines: [
      {
        skill: "eletroquimica",
        text: "Último alerta de emergência financeira: teu saldo está quase tão raso quanto a empatia de Carlos Viana. Nem pra um café coado sem chorar pro Seu Ivo está dando direito!",
      },
      {
        skill: "submundo",
        text: "Olha o mural de Bicos! Tem cliente honesto pagando dinheiro vivo por serviço técnico e tem @ponte_zero pagando à vista por metadado cinzento. Cê só fica sem caixa se quiser.",
      },
      {
        skill: "logica",
        text: "Regra aritmética básica: boleto vencido corta fibra; fibra cortada encerra investigação; investigação encerrada entrega a cidade pro Porto Sul. Priorize liquidez antes de comprar brinquedo caro.",
      },
      {
        skill: "percepcao",
        text: "Olha entre o teclado e a gaveta de clipes: duas moedas de cinquenta centavos e um tíquete de barca vencido. É oficialmente uma crise.",
      },
      {
        skill: "camaleao",
        text: "Pelo menos a miséria combina perfeitamente com a iluminação dramática de detetive arruinado! Só falta uma chuva de piano no corredor.",
      },
    ],
    choices: [
      {
        id: "hunt_gigs",
        label: "Abrir o quadro de Bicos imediatamente e levantar dinheiro honesto",
        toneSkill: "logica",
        replySkill: "submundo",
        replyText:
          "Cabeça no lugar. Dois contratos resolvidos pagam a luz e ainda garantem ferramenta pra quebrar o cofre do porto. (+1 Submundo neste turno, +20 XP)",
        memoryEntry:
          "Com a conta no limite, você decidiu transformar bicos portuários no oxigênio da investigação.",
        skillBonus: { skill: "submundo", amount: 1 },
        xp: 20,
      },
      {
        id: "embrace_broke_noir",
        label: "Aceitar o charme da miséria e manter o café preto no fiado do Seu Ivo",
        toneSkill: "espirito",
        replySkill: "espirito",
        replyText:
          "A fome afia os sentidos — e Seu Ivo nunca deixou ninguém de pé sem um copo quente antes da tempestade. (+1 Moral, +20 XP)",
        memoryEntry:
          "Mesmo com o saldo raspando o chão, você escolheu manter a calma e o bom humor ácido.",
        moraleDelta: 1,
        xp: 20,
      },
      {
        id: "trim_expenses",
        label: "Cortar qualquer gasto supérfluo e focar em `Tormenta` + provas gratuitas",
        toneSkill: "forense",
        replySkill: "forense",
        replyText:
          "Eficiência franciscana! Um investigador quebrado com bons logs vence um executivo com quatro milhões em suborno. (+1 Forense neste turno, +25 XP)",
        memoryEntry:
          "Você adotou austeridade total na Sala 304 até a votação do Dia 7.",
        skillBonus: { skill: "forense", amount: 1 },
        xp: 25,
      },
    ],
  },
  {
    id: "mono_draga_noite",
    title: "Trezentas Toneladas de Aço Contra um Farol Apagado",
    kicker: "Ameaça Náutica · Draga Maré-IX",
    trigger: "draga_threat",
    lines: [
      {
        skill: "espirito",
        text: "Fecha a boca e escuta pelo vidro da janela. Mesmo de longe, dá pra sentir a vibração grave do diesel da Draga Maré-IX empurrando água preta no canal sem uma única luz acesa.",
      },
      {
        skill: "frieza",
        text: "É um barco de carga com transponder desligado fazendo varredura direcional em RF. Dário Braga não está indo até o Farol Velho pra bater papo.",
      },
      {
        skill: "insinuacao",
        text: "Mas o idiota tem um ponto cego do tamanho de um container: ele obedece ordem curta com assinatura certa. Dá pra mandar essa baleia de ferro caçar vento na Doca Norte.",
      },
      {
        skill: "paranoia",
        text: "Só lembra: se a gente errar a mão na isca ou demorar até a Noite do Dia 6, acabou. Não vai sobrar nem antena pra contar a história.",
      },
      {
        skill: "enciclopedia",
        text: "A Doca Norte tem posto de patrulha fixa da Capitania dos Portos. Um barco sem transponder lá dentro vira apreensão na hora.",
      },
    ],
    choices: [
      {
        id: "plan_north_dock",
        label: "Anotar Doca Norte como destino da ordem falsa contra @corvo_mar",
        toneSkill: "insinuacao",
        replySkill: "submundo",
        replyText:
          "Jogar o cachorro direto na coleira da Capitania! Que poema marítimo maravilhoso. (+1 Submundo neste turno, +30 XP)",
        memoryEntry:
          "Ao identificar o padrão de apagão AIS da Maré-IX, você decidiu redirecionar Dário para a patrulha da Doca Norte.",
        skillBonus: { skill: "submundo", amount: 1 },
        xp: 30,
      },
      {
        id: "memorize_blind_spot",
        label: "Estudar o horário de troca de turno do radar (23h20–01h00)",
        toneSkill: "logica",
        replySkill: "logica",
        replyText:
          "Exatamente a janela que Dário usa pra sumir — e exatamente a janela em que podemos usar o `spoof-ais` contra ele. (+1 Lógica neste turno, +30 XP)",
        memoryEntry:
          "Você mapeou os apagões do transponder AIS da Draga Maré-IX para virar o jogo na madrugada.",
        skillBonus: { skill: "logica", amount: 1 },
        xp: 30,
      },
      {
        id: "check_window_lights",
        label: "Apagar o abajur e conferir a neblina na entrada da barra",
        toneSkill: "percepcao",
        replySkill: "percepcao",
        replyText:
          "Nenhuma luz de navegação na água. Só a silhueta escura passando ao longe. Ainda há tempo de mudar o rumo daquele aço. (+1 Moral, +20 XP)",
        memoryEntry:
          "Olhando a barra escura da janela da Sala 304, você compreendeu o tamanho real do perigo que cercava Lia.",
        moraleDelta: 1,
        xp: 20,
      },
    ],
  },
  {
    id: "mono_objetos_mesa",
    title: "O Inventário Emocional da Sua Escrivaninha",
    kicker: "Introspecção Absurda · Sala 304",
    minDay: 2,
    trigger: "manual_introspection",
    lines: [
      {
        skill: "percepcao",
        text: "Olha com carinho pro cemitério arqueológico na tua mesa: uma caneca lascada do porto de 2019, três clipes entortados, um adesivo meio descolado escrito 'BACKUP É AMOR' e o rastro circular de café de ontem.",
      },
      {
        skill: "enciclopedia",
        text: "Estudos apontam que mesas caóticas aumentam a criatividade em quatorze por cento — embora este caso específico esteja perigosamente próximo de criar um ecossistema fúngico autônomo.",
      },
      {
        skill: "camaleao",
        text: "Cenário impecável de cine-noir! Só falta um ventilador de teto girando devagar e um cliente misterioso usando chapéu de feltro no corredor!",
      },
      {
        skill: "empatia",
        text: "Você está segurando um pedaço inteiro da memória de Santa Bruma dentro de quatro paredes descascadas. Não subestima essa mesa bamba.",
      },
      {
        skill: "eletroquimica",
        text: "E por favor, quando for comprar pão, traz pelo menos um bolo de fubá. Um herói precisa de carboidrato!",
      },
    ],
    choices: [
      {
        id: "organize_desk",
        label: "Alinhar os três clipes em ordem paralela e limpar o círculo de café",
        toneSkill: "forense",
        replySkill: "logica",
        replyText:
          "Que paz quase erótica! Um centímetro quadrado de ordem num estuário de mentiras. (+1 Lógica neste turno, +1 Moral, +20 XP)",
        memoryEntry:
          "No meio da tempestade de Santa Bruma, você alinhou três clipes de papel e recuperou o controle do próprio cérebro.",
        skillBonus: { skill: "logica", amount: 1 },
        moraleDelta: 1,
        xp: 20,
      },
      {
        id: "salute_mug",
        label: "Bater continência pra caneca lascada de 2019",
        toneSkill: "espirito",
        replySkill: "espirito",
        replyText:
          "Ela sobreviveu a uma enchente, duas mudanças e três chefes covardes. Igual a você. (+1 Espírito neste turno, +1 Fôlego, +20 XP)",
        memoryEntry:
          "Você prestou uma pequena homenagem à velha caneca que aguentou toda a sua ruína sem quebrar de vez.",
        skillBonus: { skill: "espirito", amount: 1 },
        healthDelta: 1,
        xp: 20,
      },
      {
        id: "vow_bakery",
        label: "Anotar 'bolo de fubá' no topo da lista de tarefas acima de 'prender Carlos Viana'",
        toneSkill: "eletroquimica",
        replySkill: "eletroquimica",
        replyText:
          "Prioridades humanas restauradas! O império portuário pode esperar cinco minutos enquanto você sonha com açúcar e manteiga. (+1 Fôlego, +15 XP)",
        memoryEntry:
          "Você adicionou um lembrete urgente de bolo de fubá no meio da investigação criminal mais pesada da cidade.",
        healthDelta: 1,
        xp: 15,
      },
    ],
  },
  {
    id: "mono_mural_quase_la",
    title: "Os Fios Vermelhos Estão Começando a Respirar",
    kicker: "Avanço no Mural · Caso Tabela Zero",
    minDay: 2,
    trigger: "mural_progress",
    lines: [
      {
        skill: "logica",
        text: "Três capítulos fechados. O que parecia uma coleção de boatos de cais acabou de virar uma equação com provas cruzadas, carimbos UTC e culpados com nome e sobrenome.",
      },
      {
        skill: "forense",
        text: "A arquitetura inteira está exposta: `r4` contra `r5`, desvio do Portão B, script `sync-obito.sh`, lancha da Maré Viva. Agora faltam os fechos finais do cofre e da comporta.",
      },
      {
        skill: "paranoia",
        text: "Quanto mais bonito fica o teu Mural, mais perigosa fica a tua cadeira. Se Carlos Viana souber o quanto você já ligou os pontos, não vai mais mandar e-mail educado.",
      },
      {
        skill: "retorica",
        text: "Quando os seis capítulos encaixarem, você não vai bater na porta da imprensa pedindo favor — você vai derrubar a narrativa oficial de cinco anos em um clique.",
      },
      {
        skill: "vontade",
        text: "Respira fundo. Falta pouco. Não morre na praia agora.",
      },
    ],
    choices: [
      {
        id: "double_check_links",
        label: "Revisar os links já selados com calma pra não deixar nenhuma brecha",
        toneSkill: "forense",
        replySkill: "forense",
        replyText:
          "Nenhuma ponta solta. Quando o Ministério Público abrir esse dossiê, vai ler como sentença pronta. (+1 Forense neste turno, +35 XP)",
        memoryEntry:
          "Com metade do Mural fechada, você checou cada amarração lógica como se já estivesse no tribunal.",
        skillBonus: { skill: "forense", amount: 1 },
        xp: 35,
      },
      {
        id: "remember_allies",
        label: "Conferir quem precisa de proteção antes da entrega final: Joana e Mauro",
        toneSkill: "empatia",
        replySkill: "empatia",
        replyText:
          "Um bom dossiê prende culpados sem triturar quem teve coragem de falar. Não esquece de marcar as caixas de sigilo. (+1 Moral, +30 XP)",
        memoryEntry:
          "Você decidiu que fechar a história só vale se as fontes inocentes saírem inteiras.",
        moraleDelta: 1,
        xp: 30,
      },
      {
        id: "steel_for_push",
        label: "Bater a palma no peito: 'Hora de invadir o resto e terminar isso!'",
        toneSkill: "vontade",
        replySkill: "retorica",
        replyText:
          "Os fios vermelhos já apontam pro pescoço da diretoria. Agora é empurrar a porta até o fim. (+1 Retórica neste turno, +30 XP)",
        memoryEntry:
          "Vendo o quebra-cabeça se fechar no Mural, você recuperou a confiança para encarar a reta final.",
        skillBonus: { skill: "retorica", amount: 1 },
        xp: 30,
      },
    ],
  },
  {
    id: "mono_dia6_vespera",
    title: "Véspera do Juízo: Última Chuva Antes da Votação",
    kicker: "Dia 6 · Contagem Regressiva em Santa Bruma",
    minDay: 6,
    trigger: "day6_eve",
    lines: [
      {
        skill: "espirito",
        text: "Dia seis. O céu de Santa Bruma ficou da cor de ferro molhado. Amanhã à meia-noite o Conselho vota o Lote 14-B — e o crime inteiro pode virar escritura definitiva assinada em cartório.",
      },
      {
        skill: "insonia",
        text: "Seu olho arde, suas costas rangem, a bateria do Farol Velho está nos últimos suspiros e a Draga Maré-IX já ligou os motores lá fora. Hoje não existe descanso.",
      },
      {
        skill: "vontade",
        text: "Chegou a hora de conferir três coisas: Lia fora do alcance da draga, `tabela_zero.db` aberto e o dossiê inteiro pronto pro Ministério Público e Arquivo da Chuva.",
      },
      {
        skill: "paranoia",
        text: "E por tudo que é sagrado, confere se não deixou `expurgo-script.sh` armado — e NÃO entrega nada na mão da Helena se não quiser um final controlado pela Linha Clara!",
      },
      {
        skill: "empatia",
        text: "Seja lá o que acontecer amanhã à noite... você ouviu quando todo mundo virou a cara. Mesmo sozinho numa sala com goteira, você ficou até o fim.",
      },
    ],
    choices: [
      {
        id: "final_sprint",
        label: "Engolir o cansaço e entrar em modo de guerra total pro último dia",
        toneSkill: "vontade",
        replySkill: "vontade",
        replyText:
          "Vinte e quatro horas para virar cinco anos de mentira. Vamos fazer essa cidade lembrar de quem é. (+1 Moral, +1 Fôlego, +40 XP)",
        memoryEntry:
          "Na manhã do Dia 6, você aceitou a batalha final por Lia Vidal e pelos catorze nomes da enchente.",
        moraleDelta: 1,
        healthDelta: 1,
        xp: 40,
      },
      {
        id: "check_escape",
        label: "Revisar todos os rastros, desligar o ruído e operar com precisão cirúrgica",
        toneSkill: "frieza",
        replySkill: "frieza",
        replyText:
          "Zero improviso barato na véspera. Cada comando conta agora. (-8% Calor, +1 Frieza neste turno, +35 XP)",
        memoryEntry:
          "No Dia 6 você escolheu sangue-frio absoluto em vez de adrenalina descontrolada.",
        skillBonus: { skill: "frieza", amount: 1 },
        heatDelta: -8,
        xp: 35,
      },
      {
        id: "listen_city",
        label: "Ouvir as barcas lá fora por um minuto inteiro — em homenagem aos 14",
        toneSkill: "espirito",
        replySkill: "espirito",
        replyText:
          "Santa Bruma inteira prendeu o fôlego com você. Nenhum deles se mudou de cidade. (+1 Espírito neste turno, +1 Moral, +35 XP)",
        memoryEntry:
          "Na véspera da votação, você ouviu o canal inteiro em silêncio pelos catorze nomes que voltarão ao cadastro.",
        skillBonus: { skill: "espirito", amount: 1 },
        moraleDelta: 1,
        xp: 35,
      },
    ],
  },
];

/**
 * 4 Archetype-Exclusive 2d6 Dialogue Maneuvers!
 * Each personality gets a totally distinct, absurdly flavorful way to crack key suspects.
 */
export const archetypeDialogueChecks: readonly DialogueCheckDef[] = [
  {
    id: "chk_arch_forense_mauro",
    character: "mauro",
    kind: "white",
    skill: "forense",
    target: 10,
    archetypeOnly: "forense",
    label: "[Exclusivo · Forense] Bombardear Mauro com 7 inconsistências de fuso UTC até ele entrar em pane",
    prompt:
      "Mauro, fiz uma tabela cruzada em UTC-3 dos seus logins: sua balsa tem +14 min de erro de cristal, seu token VPN renovou 26 minutos após o upload em TERM-04 e o syslog do Cais 4 sofreu SIGHUP manual. Quer conferir a aba 3 da minha planilha ou confessar agora?",
    modifiers: [
      { label: "Obsessão de Carimbo UTC", value: 2, clue: "briefing_helena" },
      { label: "Desvio do Portão B", value: 2, clue: "clock_skew" },
    ],
    onSuccess: {
      reply:
        "CHEGA DE FUSO HORÁRIO, PELO AMOR DE DEUS! Você fala igual um robô do Tribunal de Contas! Sim, fui eu que derrubei a câmera às 23h32 porque suspenderam a cirurgia da minha filha Clara às 22h18! Viana manda em tudo de `srv-clara-ops.sb` e o staging é `srv-jan-stage.sb`. Só para de me mandar planilha!",
      moodCue: "Colapso burocrático completo — vencido por pura pedanteria forense.",
      innerVoice: {
        skill: "forense",
        text: "CHUPA, SECRETARIA DE OBRAS! Quem disse que uma planilha em UTC não salva vidas?!",
      },
      unlocksClue: "mauro_confession",
      unlocksServer: "srv-jan-stage.sb",
      unlocksThought: "cadastro_sincronizado",
      trustDelta: 20,
      fearDelta: 25,
      xp: 55,
    },
    onFailure: {
      reply:
        "Cara, você tá bem?? Você acabou de me mandar três parágrafos sobre sincronização NTP. Vai dormir!",
      moodCue: "Confuso e levemente assustado com a sua intensidade.",
      innerVoice: {
        skill: "logica",
        text: "Faltou anexar o desvio exato do Portão B antes de soltar a planilha inteira na cara dele.",
      },
      suspicionDelta: 8,
    },
  },
  {
    id: "chk_arch_fantasma_rui",
    character: "rui",
    kind: "white",
    skill: "intrusao",
    target: 9,
    archetypeOnly: "fantasma",
    label: "[Exclusivo · Fantasma] Lembrar a Rui que VOCÊ é a lenda que travou os semáforos da procissão",
    prompt:
      "Rui, para de me tratar feito turista: o script `farol_miner.sh` que deixou 14 semáforos da Avenida do Cais no amarelo piscante na procissão de agosto era MEU. Me passa logo o acesso de homologação da Linha Clara no preço de colega.",
    modifiers: [
      { label: "Executado durante a Noite (Vampiro de Sub-rede)", value: 2, phase: "Noite" },
      { label: "Tormenta ProxyChain instalado", value: 1, tool: "proxychain" },
    ],
    onSuccess: {
      reply:
        "MENTIRA!! VOCÊ É O MALUCO DOS SEMÁFOROS DA PROCISSÃO?! Cara, no Cais Escuro a gente bebe em tua homenagem até hoje! Toma de graça: o staging da Linha Clara é `srv-jan-stage.sb`, usuário `svc_janela`, senha `janela2021`. E pega o endereço da draga no meu rascunho depois!",
      moodCue: "Reverência absoluta de hacker de subsolo.",
      innerVoice: {
        skill: "intrusao",
        text: "A demissão por justa causa finalmente rendeu dividendos culturais! Você é uma celebridade entre criminosos de fibra óptica.",
      },
      unlocksClue: "staging_creds",
      unlocksServer: "srv-jan-stage.sb",
      unlocksThought: "codigo_sujo",
      trustDelta: 40,
      xp: 55,
    },
    onFailure: {
      reply:
        "Haha, todo mês aparece um zé-ninguém dizendo que escreveu o `farol_miner.sh`. Só acredito se aparecer de madrugada quando a rede esquenta.",
      moodCue: "Cético — teste à Noite para provar seu pedigree.",
      innerVoice: {
        skill: "insonia",
        text: "Tenta de novo à Noite. Ninguém leva hacker a sério debaixo do sol das dez da manhã.",
      },
    },
  },
  {
    id: "chk_arch_camaleao_renato",
    character: "renato",
    kind: "white",
    skill: "camaleao",
    target: 10,
    archetypeOnly: "camaleao",
    label: "[Exclusivo · Camaleão] Fingir ser corretor suíço de iates interessado na lancha SB-409",
    prompt:
      "Monsieur Renato Dantas? Aqui é Laurent Moreau, da Geneva Yacht Brokerage. Um cliente europeu viu a ficha da sua magnífica SB-409 na Marina Sul — mas precisa confirmar se o casco está livre de vínculos com a tal Maré Viva e com seu cunhado Carlos antes do sinal em francos suíços.",
    lines: ["detetive", "mail:moreau"],
    modifiers: [
      { label: "E-mail forjado da corretora", value: 2, line: "mail:moreau" },
      { label: "Pensamento: Pele Emprestada", value: 2, thought: "mascara_alheia" },
    ],
    onSuccess: {
      reply:
        "MONSIEUR MOREAU!! Que honra! Fica tranquilo, a lancha tá limpinha no meu nome! O rolo dos R$ 4,2 milhões da Maré Viva volta 82% direto pro meu cunhado Carlos Viana, eu só assinei porque ele bancou o casco! Se precisar checar a manutenção marítima, até o servidor da draga (`srv-draga-09.sb`, senha `netuno409`) tá em dia!",
      moodCue: "Vaidade absoluta — se gabou direto para dentro da própria confissão.",
      innerVoice: {
        skill: "camaleao",
        text: "DE PÉ, PLATEIA! Aplausos para Laurent Moreau! O Robalo de Sartre está vingado!",
      },
      unlocksClue: "draga_creds",
      unlocksServer: "srv-draga-09.sb",
      trustDelta: 25,
      xp: 60,
    },
    onFailure: {
      reply:
        "Espera... corretor suíço escrevendo de um provedor local de Santa Bruma com erro de francês? Quem tá passando trote?",
      moodCue: "Vaidade ferida — desconfiou do sotaque.",
      innerVoice: {
        skill: "camaleao",
        text: "NÃO! MEU SOTAQUE GENEBRA ESCORREGOU! EU SOU UMA FRAUDE! ...Calma, respira, internaliza Pele Emprestada e volta pro palco.",
      },
      suspicionDelta: 15,
      moraleDelta: -1,
    },
  },
  {
    id: "chk_arch_quebrado_otavio",
    character: "otavio",
    kind: "white",
    skill: "espirito",
    target: 9,
    archetypeOnly: "quebrado",
    label: "[Exclusivo · Quebrado] Mostrar o gravador cassete de 2021: 'Eu estava lá na lama com o senhor'",
    prompt:
      "Dr. Otávio... o senhor lembra do repórter encharcado que arrancaram da coletiva de novembro de 2021 gritando sobre o cheiro de óleo da Comporta 3? Era eu. Perdi tudo naquele dia porque não tinha papel. O senhor guardou os nomes por cinco anos esperando alguém perguntar de verdade.",
    modifiers: [
      { label: "Antena da Maré (2021)", value: 2, thought: "quatorze_enchente" },
      { label: "Censo 2021 em mãos", value: 2, clue: "censo_2021" },
    ],
    onSuccess: {
      reply:
        "Meu Deus... eu lembro de você sendo arrastado pelos seguranças da prefeitura! Eu estava na terceira fileira com o laudo dobrado no bolso do jaleco e não tive coragem de levantar a mão. Toma meu depoimento inteiro e o acesso do backup do SCADA em `srv-draga-09.sb`. Desta vez ninguém vai te chamar de louco.",
      moodCue: "Redenção em lágrimas — cinco anos de culpa desabaram de uma vez.",
      innerVoice: {
        skill: "espirito",
        text: "O gravador cassete quebrado no seu bolso parece pesar metade agora. Você não estava louco. A cidade inteira acaba de testemunhar a seu favor.",
      },
      unlocksClue: "otavio_testimony",
      unlocksServer: "srv-draga-09.sb",
      unlocksThought: "olhos_comporta",
      trustDelta: 45,
      moraleDelta: 1,
      xp: 60,
    },
    onFailure: {
      reply:
        "Eu... eu lembro daquele escândalo de 2021. E lembro do que o Carlos Viana fez com a sua vida depois. Não posso deixar ele fazer igual com a minha família.",
      moodCue: "Aterrorizado pela lembrança do seu próprio processo.",
      innerVoice: {
        skill: "espirito",
        text: "Ele viu o que fizeram com você e congelou de medo. Traga o Censo de 2021 ou internalize Os Quatorze da Enchente pra mostrar que agora há saída.",
      },
      fearDelta: 10,
    },
  },
  {
    id: "chk_arch_forense_sergio",
    character: "sergio",
    kind: "white",
    skill: "forense",
    target: 10,
    archetypeOnly: "forense",
    label: "[Exclusivo · Forense] Notificar Sérgio sobre 11 erros de arredondamento no ticket #PROC-14B-902",
    prompt:
      "Prezado Sérgio, sou auditor independente revisando o lote #PROC-14B-902. Identifiquei onze divergências de dezoito centavos entre a nota fiscal e o empenho municipal. Informe imediatamente o código 2FA do cofre OPS para retificação antes da abertura de sindicância.",
    modifiers: [
      { label: "Obsessão de Carimbo UTC", value: 2, clue: "sergio_ticket" },
      { label: "Lote 14-B em mãos", value: 2, clue: "lote_14b_mareviva" },
    ],
    onSuccess: {
      reply:
        "DEZOITO CENTAVOS?! Meu Deus, você parece aquele auditor maníaco que demitiram em 2024! Pelo amor de Deus não abre sindicância no meu ramal — pega logo o código `MV14-8820` e conserta essa planilha!",
      moodCue: "Pânico burocrático absoluto diante da sua obsessão centavo a centavo.",
      toneCue: "[panicked, frantic bureaucrat stammering quickly]",
      innerVoice: {
        skill: "forense",
        text: "A Secretaria de Obras achou que dezoito centavos era irrelevante. Agora dezoito centavos acabou de arrombar o cofre da Linha Clara.",
      },
      unlocksClue: "clara_ops_access",
      unlocksServer: "srv-clara-ops.sb",
      trustDelta: 15,
      fearDelta: 30,
      xp: 60,
    },
    onFailure: {
      reply:
        "Olha, eu nem sei que arquivo você está olhando. Manda o protocolo oficial do Compliance que eu confiro semana que vem.",
      moodCue: "Imune à pedanteria sem o número do ticket.",
      innerVoice: {
        skill: "logica",
        text: "Traga o protocolo #PROC-14B-902 antes de acionar a artilharia contábil.",
      },
      suspicionDelta: 8,
    },
  },
  {
    id: "chk_arch_fantasma_dario",
    character: "dario",
    kind: "white",
    skill: "intrusao",
    target: 11,
    archetypeOnly: "fantasma",
    label: "[Exclusivo · Fantasma] Despejar telemetria falsa no rádio da draga pra assustar Dário",
    prompt:
      "Dário, se você der mais meia milha rumo ao Farol Velho, eu injeto um pacote morto no transponder da Maré-IX e transmito sua coordenada crua direto no canal dezesseis da Capitania. Já fiz quatorze semáforos pararem — um barco velho é brinquedo.",
    lines: ["detetive", "corvo_burner"],
    modifiers: [
      { label: "Executado durante a Noite", value: 2, phase: "Noite" },
      { label: "Tormenta ProxyChain instalado", value: 2, tool: "proxychain" },
      { label: "Pelo relay de @corvo_mar", value: 2, line: "corvo_burner" },
    ],
    onSuccess: {
      reply:
        "Que porra é essa — meu painel AIS acabou de piscar vermelho?! Caralho, é o maluco dos semáforos! Tira o dedo do meu rádio, estou virando pra Doca Norte e desligando a varredura agora!",
      moodCue: "Choque técnico — fugiu do Farol Velho com medo da Capitania.",
      toneCue: "[shocked, angry gruff man shouting over VHF radio static]",
      innerVoice: {
        skill: "intrusao",
        text: "Quem precisa de revólver quando você tem um roteador surrado e má fama no porto? A draga virou de bordo!",
      },
      unlocksClue: "lia_rescued",
      flag: "lia_saved",
      fearDelta: 35,
      xp: 75,
    },
    onFailure: {
      reply:
        "Blefe de nerd. Meu rádio é analógico no leme, garoto — vem tentar travar minha draga pessoalmente no cais.",
      moodCue: "Não caiu na ameaça de rede.",
      toneCue: "[cold, menacing scoff]",
      innerVoice: {
        skill: "frieza",
        text: "Ele precisa sentir o susto de verdade. Use o burner clonado ou opere à Noite com `Tormenta`.",
      },
      heatDelta: 12,
    },
  },
  {
    id: "chk_arch_camaleao_viana",
    character: "viana",
    kind: "white",
    skill: "camaleao",
    target: 11,
    archetypeOnly: "camaleao",
    label: "[Exclusivo · Camaleão] Fingir ser promotor substituto lendo despacho em voz baixa",
    prompt:
      "Dr. Carlos Viana, falo da assessoria provisória do Ministério Público Portuário. Antes da diligência da manhã, precisamos confirmar se o senhor reconhece a assinatura do comando `VALVULA_03_HOLD` e a conta da Maré Viva — ou se prefere se explicar na coletiva.",
    lines: ["detetive", "mail:promotoria"],
    modifiers: [
      { label: "E-mail forjado da promotoria", value: 2, line: "mail:promotoria" },
      { label: "Pensamento: Pele Emprestada", value: 2, thought: "mascara_alheia" },
      { label: "Contrato MV14 em mãos", value: 2, clue: "contrato_mv14" },
    ],
    onSuccess: {
      reply:
        "...Silêncio na linha. Se esse despacho já caiu na mesa do promotor, quero deixar registrado que a operação de 2021 seguiu recomendação técnica da diretoria anterior — e o servidor de custódia é `srv-clara-ops.sb`. Falaram com meu advogado amanhã.",
      moodCue: "Primeira rachadura na máscara gélida de Carlos Viana!",
      toneCue: "[cold corporate executive momentarily unsettled, tight controlled voice]",
      innerVoice: {
        skill: "camaleao",
        text: "OH, MEU DEUS! Você acabou de fazer o homem mais frio de Santa Bruma piscar! O teatro experimental finalmente pagou as contas!",
      },
      unlocksClue: "clara_ops_access",
      unlocksServer: "srv-clara-ops.sb",
      fearDelta: 25,
      xp: 65,
    },
    onFailure: {
      reply:
        "Bela dicção teatral, investigador. Reconheci seu jeito dramático na segunda frase. Não desperdice o tempo de quem controla seu cadastro.",
      moodCue: "Frio e divertido — desmontou sua atuação.",
      toneCue: "[amused, glacial executive sneer]",
      innerVoice: {
        skill: "camaleao",
        text: "Ai... essa doeu na alma do ator. Mas o espetáculo ainda não acabou.",
      },
      heatDelta: 10,
      moraleDelta: -1,
    },
  },
  {
    id: "chk_arch_quebrado_tereza",
    character: "tereza",
    kind: "white",
    skill: "espirito",
    target: 8,
    archetypeOnly: "quebrado",
    label: "[Exclusivo · Quebrado] Lembrar o nome dos outros moradores da rua: 'A água também me expulsou em 2021'",
    prompt:
      "Dona Tereza, eu não li essa história num site. Eu vi a marca do óleo na parede do Beco da Maré na manhã de vinte de novembro. Perdi meu carro, meu crachá e meu sossego gritando sobre a Comporta 3 quando ninguém queria ouvir. Me deixa carregar o recibo do Mateus até o fim.",
    modifiers: [
      { label: "Antena da Maré (2021)", value: 2, thought: "quatorze_enchente" },
      { label: "Foto da enchente 2021", value: 2, clue: "foto_2021_exif" },
    ],
    onSuccess: {
      reply:
        "Ah, é você... o repórter molhado que empurraram pra fora da prefeitura! Meu Deus, eu acendi vela pra você naquela semana. Pega a cópia original do recibo do Mateus e vai com Deus — você nunca foi louco.",
      moodCue: "Abraço em forma de voz — cinco anos de solidão dissolvidos.",
      toneCue: "[warm older woman tearful with relief and blessing]",
      innerVoice: {
        skill: "espirito",
        text: "Alguém em Santa Bruma acendeu uma vela por você. Guarda isso no peito pro resto da semana.",
      },
      unlocksClue: "mateus_receipt",
      moraleDelta: 2,
      trustDelta: 45,
      xp: 60,
    },
    onFailure: {
      reply:
        "Eu lembro de você gritando lá fora, rapaz. Mas preciso de alguém de cabeça fria que chegue até o fim dessa vez.",
      moodCue: "Carinhosa, mas preocupada com a sua exaustão.",
      innerVoice: {
        skill: "vontade",
        text: "Mostra a foto de 2021 ou internaliza Os Quatorze da Enchente pra provar que desta vez temos papel na mão.",
      },
    },
  },
];

/**
 * 24+ Archetype-specific & hilariously absurd Disco Elysium passive inner voices!
 * Opening the same files & sites produces wildly different internal commentary per personality.
 */
export const absurdPassiveChecks: readonly PassiveCheckDef[] = [
  // Personal Dossier reactions (file:sobre-mim-sala-304.txt)
  {
    id: "ap_me_forense_1",
    trigger: "file:sobre-mim-sala-304.txt",
    archetypeOnly: "forense",
    skill: "forense",
    difficulty: 5,
    text: "18 centavos vezes 12.000 caixas de clipes dá R$ 2.160 de dano ao erário! O juiz chamou de 'insignificante'. INSIGNIFICANTE É A INTEGRIDADE DELE!",
  },
  {
    id: "ap_me_forense_2",
    trigger: "file:sobre-mim-sala-304.txt",
    archetypeOnly: "forense",
    skill: "empatia",
    difficulty: 6,
    text: "Ela não pediu o divórcio por causa do fuso horário, colega. Ela pediu porque você colocou legenda colorida nas desculpas dela num PowerPoint.",
  },
  {
    id: "ap_me_fantasma_1",
    trigger: "file:sobre-mim-sala-304.txt",
    archetypeOnly: "fantasma",
    skill: "intrusao",
    difficulty: 5,
    text: "Tecnicamente falando, `farol_miner.sh` atingiu 99,4% de eficiência térmica antes de derreter o controlador da esquina da igreja. Foi uma obra-prima incompreendida.",
  },
  {
    id: "ap_me_fantasma_2",
    trigger: "file:sobre-mim-sala-304.txt",
    archetypeOnly: "fantasma",
    skill: "eletroquimica",
    difficulty: 6,
    text: "Dois racks roncando num quarto de 12m² mantêm a temperatura constante em 34°C. Economia de aquecedor! Quem precisa de dignidade?",
  },
  {
    id: "ap_me_camaleao_1",
    trigger: "file:sobre-mim-sala-304.txt",
    archetypeOnly: "camaleao",
    skill: "camaleao",
    difficulty: 5,
    text: "'Uma agressão de 5 horas à ictiologia.' — o crítico do Jornal da Volta claramente nunca sentiu a angústia existencial de um robalo diante da rede de arrasto.",
  },
  {
    id: "ap_me_camaleao_2",
    trigger: "file:sobre-mim-sala-304.txt",
    archetypeOnly: "camaleao",
    skill: "insinuacao",
    difficulty: 6,
    text: "Por outro lado, fingir ser seu próprio advogado na porta pro cobrador merecia estatueta. Você nasceu pra esse trabalho.",
  },
  {
    id: "ap_me_quebrado_1",
    trigger: "file:sobre-mim-sala-304.txt",
    archetypeOnly: "quebrado",
    skill: "espirito",
    difficulty: 5,
    text: "O carro se foi, o crachá se foi, o saldo se foi. Mas quando a maré vira no canal, a cidade ainda escolhe a tua janela pra bater o vento.",
  },
  {
    id: "ap_me_quebrado_2",
    trigger: "file:sobre-mim-sala-304.txt",
    archetypeOnly: "quebrado",
    skill: "paranoia",
    difficulty: 6,
    text: "R$ 210 no caderninho do Seu Ivo. Se ele vender a tua dívida pro Carlos Viana, a gente vai ter que fugir a nado pro Farol Velho.",
  },

  // Archetype-specific absurd reactions to Day 1 files & sites!
  {
    id: "ap_contrato_forense",
    trigger: "file:contrato-helena.txt",
    archetypeOnly: "forense",
    skill: "logica",
    difficulty: 6,
    text: "Olha a cláusula 4 sem numeração romana padronizada. Helena Prado redigiu esse contrato com pressa — ou com culpa. Provavelmente os dois.",
  },
  {
    id: "ap_contrato_camaleao",
    trigger: "file:contrato-helena.txt",
    archetypeOnly: "camaleao",
    skill: "camaleao",
    difficulty: 6,
    text: "R$ 300 de cachê inicial! Pior que teatro independente — mas ao menos desta vez o figurino inclui um celular roubado e perigo de morte.",
  },
  {
    id: "ap_contrato_fantasma",
    trigger: "file:contrato-helena.txt",
    archetypeOnly: "fantasma",
    skill: "insonia",
    difficulty: 6,
    text: "Ela acha que você vai fazer 'apuração jornalística'. Coitada. A gente vai abrir os servidores dela até descobrir a marca do café da redação.",
  },
  {
    id: "ap_contrato_quebrado",
    trigger: "file:contrato-helena.txt",
    archetypeOnly: "quebrado",
    skill: "paranoia",
    difficulty: 6,
    text: "Helena Prado te contratou porque, se der tudo errado, todo mundo na cidade já te acha doido desde 2021. Você é o bode expiatório com desconto.",
  },

  // Absurd reactions to websites
  {
    id: "ap_site_janela_forense",
    trigger: "site:janela.santabruma.sb",
    archetypeOnly: "forense",
    skill: "forense",
    difficulty: 6,
    text: "QUE HORROR! Olha essa tabela HTML sem índice de revisão público e com data em formato brasileiro misturado com ISO! Quem programou isso merece prisão perpétua!",
  },
  {
    id: "ap_site_janela_fantasma",
    trigger: "site:janela.santabruma.sb",
    archetypeOnly: "fantasma",
    skill: "intrusao",
    difficulty: 6,
    text: "Cheiro gostoso de servidor legado rodando PHP sem patch desde 2021. Se eu soprar um pouco mais forte nesse formulário, o banco de dados cai no meu colo.",
  },
  {
    id: "ap_site_cais_camaleao",
    trigger: "site:cais-escuro.sb",
    archetypeOnly: "camaleao",
    skill: "insinuacao",
    difficulty: 6,
    text: "Olha esses apelidos: `@ponte_zero`, `@corvo_mar`. Todos tentando parecer misteriosos! Ninguém aqui aguenta cinco minutos de improvisação teatral comigo.",
  },
  {
    id: "ap_site_chuva_quebrado",
    trigger: "site:chuva.arq.sb",
    archetypeOnly: "quebrado",
    skill: "espirito",
    difficulty: 5,
    text: "A foto da enchente de 2021... Eu consigo sentir o barro entrando no meu sapato esquerdo de novo. Os postes acesos refletidos na água preta. EU DISSE PRA ELES!",
  },
  {
    id: "ap_site_marina_camaleao",
    trigger: "site:nautica-dantas.sb",
    archetypeOnly: "camaleao",
    skill: "camaleao",
    difficulty: 6,
    text: "Uma lancha chamada SB-409! Eu vendi consórcio disso por três anos antes do teatro. Sei exatamente que tipo de ego dirige um barco desses: frágil igual taça de champanhe barata.",
  },
  {
    id: "ap_site_ais_fantasma",
    trigger: "site:ais.portobr.sb",
    archetypeOnly: "fantasma",
    skill: "percepcao",
    difficulty: 6,
    text: "Telemetria AIS crua! Coisa linda. Nada de conversa fiada, só coordenadas, nós de velocidade e uma draga gigante mentindo a própria posição.",
  },

  // Crazy multi-voice absurd clashes anyone with the skill can experience!
  {
    id: "ap_extrato_clash_1",
    trigger: "file:extrato-bancario-mesa.txt",
    skill: "eletroquimica",
    difficulty: 8,
    text: "Sabe o que resolveria esse extrato deprimente? Gastar R$ 80 agora num uísque vagabundo e esquecer que existe aritmética.",
  },
  {
    id: "ap_extrato_clash_2",
    trigger: "file:extrato-bancario-mesa.txt",
    skill: "logica",
    difficulty: 8,
    text: "Eletroquímica, sua sugestão matemática literalmente reduz o saldo em 17% para produzir dor de cabeça e zero pistas. Cale a boca.",
  },
  {
    id: "ap_banca_ivo_clash",
    trigger: "clue:briefing_helena",
    skill: "percepcao",
    difficulty: 7,
    text: "O cheiro do café coado do Seu Ivo consegue vencer o cheiro de óleo diesel do Cais 4. Em Santa Bruma, isso conta como milagre certificado.",
  },
  {
    id: "ap_draga_absurd",
    trigger: "clue:ais_farol_threat",
    skill: "frieza",
    difficulty: 8,
    text: "Uma draga industrial de trezentas toneladas caçando uma analista de planilhas num farol desativado. O capitalismo portuário realmente não conhece a palavra 'proporcionalidade'.",
  },
];
