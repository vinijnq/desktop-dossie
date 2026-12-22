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
    | "late_bribe";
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
    modifiers: [
      { label: "Correio Mascarado ativo", value: 2, tool: "correio" },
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
