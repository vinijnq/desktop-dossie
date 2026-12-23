import type { CharacterDef, CharacterId, Phase, ServerId } from "./types.ts";

export type ReplyKind = "free" | "quick_topic" | "check";

export type ReplyTimingResult = Readonly<{
  delayMs: number;
  onShift: boolean;
  statusText: string;
  shortStatus: string;
}>;

export type StaggeredArrivalSpec = Readonly<{
  character: CharacterId;
  minDelayMs: number;
  maxDelayMs: number;
  autoArriveOnDay: number;
  autoArriveOnPhase: Phase;
  accelerateOnClues?: readonly string[];
  accelerateOnSites?: readonly string[];
  accelerateOnServers?: readonly ServerId[];
  voiceFollowUpRangeMs: readonly [number, number];
}>;

export type ProactivePingSnapshot = Readonly<{
  day: number;
  phase: Phase;
  heat: number;
  expurgoActive: boolean;
  discoveredClues: ReadonlySet<string>;
  unlockedServers: ReadonlySet<ServerId>;
  visitedWebsites: ReadonlySet<string>;
  flags: ReadonlySet<string>;
  completedChecks: ReadonlySet<string>;
}>;

export type ProactivePingDef = Readonly<{
  id: string;
  character: CharacterId;
  minDelayMs: number;
  maxDelayMs: number;
  urgent?: boolean;
  moodCue?: string;
  fluxTitle?: string;
  text: string;
  condition: (snap: ProactivePingSnapshot) => boolean;
}>;

export function randomIntRange(
  min: number,
  max: number,
  rng: () => number = Math.random,
): number {
  const lo = Math.ceil(Math.min(min, max));
  const hi = Math.floor(Math.max(min, max));
  if (lo >= hi) return lo;
  const r = Math.max(0, Math.min(0.999999999, rng()));
  return lo + Math.floor(r * (hi - lo + 1));
}

/** Helena (client) and Joana (on Lia's spare phone) are present right at Day 1 start. */
export const IMMEDIATE_DAY1_NPCS: readonly CharacterId[] = ["helena", "joana"];

/** Voice-note follow-up window when clue-gated NPCs open their channel. */
export const CLUE_VOICE_FOLLOWUP_RANGE_MS: readonly [number, number] = [3_500, 7_000];

/** Remaining default-unlocked contacts trickle in with randomized timings (and accelerate on discovery/phase advance). */
export const STAGGERED_DAY1_ARRIVALS: readonly StaggeredArrivalSpec[] = [
  {
    character: "nina",
    minDelayMs: 10_000,
    maxDelayMs: 18_000,
    autoArriveOnDay: 1,
    autoArriveOnPhase: "Tarde",
    accelerateOnSites: ["chuva.arq.sb"],
    accelerateOnServers: ["chuva-node.sb"],
    voiceFollowUpRangeMs: [3_500, 6_500],
  },
  {
    character: "mauro",
    minDelayMs: 28_000,
    maxDelayMs: 44_000,
    autoArriveOnDay: 1,
    autoArriveOnPhase: "Tarde",
    accelerateOnClues: ["catraca_mauro", "clock_skew", "pub_plantao2"],
    voiceFollowUpRangeMs: [4_000, 7_000],
  },
  {
    character: "rui",
    minDelayMs: 52_000,
    maxDelayMs: 76_000,
    autoArriveOnDay: 1,
    autoArriveOnPhase: "Noite",
    accelerateOnSites: ["cais-escuro.onion.sb"],
    voiceFollowUpRangeMs: [4_000, 7_000],
  },
  {
    character: "tereza",
    minDelayMs: 85_000,
    maxDelayMs: 118_000,
    autoArriveOnDay: 2,
    autoArriveOnPhase: "Manhã",
    accelerateOnSites: ["webmail.sb", "saude-baixada.sb"],
    accelerateOnClues: ["censo_2021", "lote_14b_mareviva"],
    voiceFollowUpRangeMs: [4_500, 7_500],
  },
];

export function computeReplyDelayMs(
  channel: CharacterDef["channel"],
  activePhases: readonly Phase[],
  currentPhase: Phase,
  firstName: string,
  handle: string,
  kind: ReplyKind,
  rng: () => number = Math.random,
): ReplyTimingResult {
  const onShift = activePhases.includes(currentPhase);
  let range: readonly [number, number];

  if (kind === "check") {
    range = onShift ? [950, 1_500] : [1_500, 2_300];
  } else if (kind === "quick_topic") {
    if (channel === "email") {
      range = onShift ? [1_000, 1_900] : [2_300, 3_600];
    } else {
      range = onShift ? [750, 1_500] : [1_900, 3_100];
    }
  } else {
    if (channel === "email") {
      range = onShift ? [1_300, 2_400] : [2_900, 4_300];
    } else if (channel === "farol") {
      range = onShift ? [1_100, 2_200] : [2_500, 3_900];
    } else {
      range = onShift ? [900, 2_000] : [2_400, 3_800];
    }
  }

  const delayMs = randomIntRange(range[0], range[1], rng);
  const shiftList = activePhases.join(", ");

  let statusText: string;
  let shortStatus: string;
  if (channel === "farol") {
    statusText = "Sinal fraco do Farol Velho — decodificando rajada…";
    shortStatus = "Sinal VHF…";
  } else if (channel === "email") {
    if (onShift) {
      statusText = `Aguardando resposta de ${handle}…`;
      shortStatus = "Respondendo…";
    } else {
      statusText = `Fora do expediente (${shiftList}) — ${firstName} pode demorar um pouco…`;
      shortStatus = "Fora do turno…";
    }
  } else {
    if (onShift) {
      statusText = `${firstName} está digitando…`;
      shortStatus = "Digitando…";
    } else {
      statusText = `${firstName} está fora do turno (${shiftList}) — respondendo devagar…`;
      shortStatus = "Fora do turno…";
    }
  }

  return { delayMs, onShift, statusText, shortStatus };
}

/** 18 reactive & ambient proactive pings across Santa Bruma contacts. */
export const proactivePingsCatalog: readonly ProactivePingDef[] = [
  {
    id: "ping_nina_after_diff",
    character: "nina",
    minDelayMs: 8_000,
    maxDelayMs: 16_000,
    moodCue: "Tensão contida — ela percebeu que você bateu a versão r4 com a r5.",
    text: "Vi que a gente tá mexendo na mesma costura. Se já pegou a diferença entre a r4 e a r5, salva uma cópia fora da máquina antes que o servidor da prefeitura engula o histórico de novo.",
    condition: (s) => s.discoveredClues.has("diff_r4_r5"),
  },
  {
    id: "ping_helena_check_in_day1",
    character: "helena",
    minDelayMs: 14_000,
    maxDelayMs: 24_000,
    moodCue: "Cobrança educada de editora — ela quer saber o que você já abriu.",
    text: "Conseguiu destravar alguma coisa concreta ainda hoje? Se já tiver material sobre `porto-07` ou o celular da Lia, me atualiza antes do fechamento.",
    condition: (s) =>
      s.discoveredClues.size >= 3 && !s.discoveredClues.has("helena_betrayal"),
  },
  {
    id: "ping_rui_heat_warning",
    character: "rui",
    minDelayMs: 6_000,
    maxDelayMs: 13_000,
    moodCue: "Seco e prático — teu tráfego tá começando a acender luz no painel errado.",
    text: "Ô, pé-de-breque: teu tráfego tá fazendo barulho demais na sub-rede 10.14.x. Antes de cutucar outra porta, liga o `Tormenta` ou espera virar pra Noite.",
    condition: (s) => s.heat >= 30 && !s.expurgoActive,
  },
  {
    id: "ping_rui_expurgo_panic",
    character: "rui",
    minDelayMs: 3_000,
    maxDelayMs: 7_000,
    urgent: true,
    fluxTitle: "@ponte_zero · Alerta de Expurgo",
    moodCue: "Urgência real — o Cais Escuro já viu a ordem de bloqueio no teu CPF.",
    text: "MERDA, ACABOU DE PULAR `expurgo` NO TEU CADASTRO! Para tudo que tá fazendo e roda `ghosttrace` no terminal — ou entra em `srv-clara-ops.sb` e mata o daemon na mão!",
    condition: (s) => s.expurgoActive,
  },
  {
    id: "ping_mauro_after_clock_skew",
    character: "mauro",
    minDelayMs: 9_000,
    maxDelayMs: 18_000,
    moodCue: "Nervosismo abafado — ele descobriu que você olhou o relógio do Portão B.",
    text: "Me ligaram da guarita perguntando se alguém andou pedindo log de horário da catraca. Se você achou esse atraso no relógio... pelo amor de Deus, não coloca o nome da Clara num rascunho aberto.",
    condition: (s) => s.discoveredClues.has("clock_skew"),
  },
  {
    id: "ping_joana_after_farol",
    character: "joana",
    minDelayMs: 8_000,
    maxDelayMs: 16_000,
    moodCue: "Pânico sussurrado — alguém notou interferência perto da barra.",
    text: "Ei... você ouviu falar do repetidor de vento da barra? Não mexe naquilo no claro nem manda e-mail pro jornal sobre isso. Se o sinal estiver sujo, precisa de ferramenta de áudio ou hex pra limpar.",
    condition: (s) =>
      (s.discoveredClues.has("farol_raw") || s.discoveredClues.has("farol_discovered")) &&
      !s.discoveredClues.has("lia_sos_decoded"),
  },
  {
    id: "ping_viana_after_breach",
    character: "viana",
    minDelayMs: 10_000,
    maxDelayMs: 20_000,
    urgent: true,
    moodCue: "Polidez de bisturi — ele quer que você saiba que a porta rangeu.",
    text: "Curioso como certos endereços da Sala 304 aparecem nas mesmas janelas de alerta que nossas auditorias internas. Ainda dá tempo de encerrar o expediente como um profissional sensato.",
    condition: (s) => s.unlockedServers.has("srv-clara-ops.sb") || s.heat >= 45,
  },
  {
    id: "ping_helena_after_betrayal",
    character: "helena",
    minDelayMs: 7_000,
    maxDelayMs: 15_000,
    urgent: true,
    moodCue: "Ansiedade disfarçada de cortesia — ela sentiu o servidor de e-mail ser tocado.",
    text: "O suporte do jornal acusou uma tentativa estranha na caixa da redação. É só varredura de spam ou você esqueceu de me contar alguma coisa?",
    condition: (s) => s.discoveredClues.has("helena_betrayal"),
  },
  {
    id: "ping_lia_battery_low",
    character: "lia",
    minDelayMs: 14_000,
    maxDelayMs: 26_000,
    urgent: true,
    fluxTitle: "Farol Velho · Bateria crítica",
    moodCue: "Voz quase sumindo em chiado — o motor da draga tá mais perto.",
    text: "[RAJADA CURTA] Bateria caiu abaixo de 12%. Ouvi o motor da Maré-IX mais perto da laje agora há pouco... se você tiver como mexer no AIS dessa draga, faz isso hoje.",
    condition: (s) => !s.flags.has("lia_saved") && !s.discoveredClues.has("lia_rescued"),
  },
  {
    id: "ping_lia_after_rescue",
    character: "lia",
    minDelayMs: 5_000,
    maxDelayMs: 11_000,
    moodCue: "Alívio trêmulo — pela primeira vez ela respira sem olhar pro canal.",
    text: "A luz da draga virou pro norte agora mesmo. Tô ouvindo o casco se afastar... eu não sei como você fez isso daí dessa sala, mas você acabou de salvar a minha vida.",
    condition: (s) => s.flags.has("lia_saved") || s.discoveredClues.has("lia_rescued"),
  },
  {
    id: "ping_tereza_after_censo",
    character: "tereza",
    minDelayMs: 10_000,
    maxDelayMs: 18_000,
    moodCue: "Dor velha que finalmente encontrou testemunha.",
    text: "Me disseram que você encontrou a lista de 2021 fora do sistema novo. Não deixa eles apagarem os quatorze nomes de novo — eu ainda guardo a bota do Mateus na porta de casa.",
    condition: (s) =>
      s.discoveredClues.has("censo_2021") || s.discoveredClues.has("otavio_diff_2021"),
  },
  {
    id: "ping_sergio_nervous",
    character: "sergio",
    minDelayMs: 12_000,
    maxDelayMs: 22_000,
    moodCue: "Preguiça virando suor frio — ele detesta ter papel solto no sistema.",
    text: "Só reforçando: se for mesmo assunto do ticket `#PROC-14B-902`, me manda logo uma requisição formal com remetente do Compliance. Odeio deixar pendência aberta no meu nome.",
    condition: (s) =>
      s.discoveredClues.has("sergio_ticket") && !s.completedChecks.has("chk_sergio_phish"),
  },
  {
    id: "ping_dario_night_threat",
    character: "dario",
    minDelayMs: 8_000,
    maxDelayMs: 16_000,
    urgent: true,
    moodCue: "Curto, metálico, sem pressa — quem vigia do mar não precisa gritar.",
    text: "Janela acesa no terceiro andar de novo? Santa Bruma fica muito quieta de madrugada quando o sinal cai.",
    condition: (s) => s.phase === "Noite" && !s.flags.has("lia_saved"),
  },
  {
    id: "ping_renato_brag",
    character: "renato",
    minDelayMs: 12_000,
    maxDelayMs: 22_000,
    moodCue: "Vaidade distraída — ele sempre fala demais quando acha que ninguém tá ouvindo.",
    text: "Ah, só pra deixar claro: o pessoal da imprensa adora implicar com a Maré Viva, mas eu nem meto a mão na parte chata — quem fecha a conta grande mesmo é o meu cunhado lá em cima.",
    condition: (s) => !s.discoveredClues.has("viana_dantas_kinship"),
  },
  {
    id: "ping_rui_night_shift",
    character: "rui",
    minDelayMs: 12_000,
    maxDelayMs: 25_000,
    moodCue: "Cansaço cínico de quem trabalha enquanto a cidade dorme.",
    text: "Janela da Noite aberta. Metade dos logs da Linha Clara dorme agora e o teu Calor sobe bem menos. Se tinha invasão chata guardada na fila, a hora é esta.",
    condition: (s) => s.phase === "Noite",
  },
  {
    id: "ping_nina_day2_archive",
    character: "nina",
    minDelayMs: 15_000,
    maxDelayMs: 28_000,
    moodCue: "Objetiva — ela quer ter certeza que você achou o espelho.",
    text: "Ainda não passou em `chuva.arq.sb`? Sobe o Navegador e puxa a cópia velha do censo antes de acreditar em qualquer planilha que tá no ar no Janela.",
    condition: (s) => s.day >= 2 && !s.visitedWebsites.has("chuva.arq.sb"),
  },
  {
    id: "ping_helena_day4_pressure",
    character: "helena",
    minDelayMs: 12_000,
    maxDelayMs: 24_000,
    moodCue: "Rigor de redação — os prazos começam a apertar de verdade.",
    text: "Dia 4 já. O conselho do porto tá cobrando posição e a Folha do Litoral tá farejando pauta. Preciso saber se você já tem fio sólido pra fechar antes do Dia 7.",
    condition: (s) => s.day >= 4 && !s.discoveredClues.has("helena_betrayal"),
  },
  {
    id: "ping_otavio_late_guilt",
    character: "otavio",
    minDelayMs: 10_000,
    maxDelayMs: 20_000,
    moodCue: "Exaustão de plantão — de madrugada o silêncio pesa mais.",
    text: "Plantão vazio no Posto Central e a chuva batendo igual novembro de 2021. Se você realmente tem prova da comporta e quer ouvir o que aconteceu com a lista... eu não vou aguentar mentir pra sempre.",
    condition: (s) => s.phase === "Noite" && !s.discoveredClues.has("otavio_testimony"),
  },
];
