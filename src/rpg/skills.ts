export type AttributeId = "intelecto" | "psique" | "tecnica" | "mascara";

export type SkillId =
  | "logica"
  | "forense"
  | "enciclopedia"
  | "retorica"
  | "empatia"
  | "paranoia"
  | "vontade"
  | "espirito"
  | "intrusao"
  | "frieza"
  | "insonia"
  | "eletroquimica"
  | "camaleao"
  | "insinuacao"
  | "submundo"
  | "percepcao";

export type AttributeDef = Readonly<{
  id: AttributeId;
  name: string;
  color: string;
  tagline: string;
}>;

export type SkillDef = Readonly<{
  id: SkillId;
  name: string;
  attribute: AttributeId;
  short: string;
  voice: string;
}>;

export const attributes: readonly AttributeDef[] = [
  {
    id: "intelecto",
    name: "Intelecto",
    color: "#6cb4d8",
    tagline: "Razão fria, metadados, leis e contradições temporais.",
  },
  {
    id: "psique",
    name: "Psiquê",
    color: "#b88ce0",
    tagline: "Empatia, suspeita, nervo moral e o pulso úmido de Santa Bruma.",
  },
  {
    id: "tecnica",
    name: "Técnica",
    color: "#d96b6b",
    tagline: "Intrusão de rede, sangue-frio, madrugadas e vícios de mesa.",
  },
  {
    id: "mascara",
    name: "Máscara",
    color: "#d9a84e",
    tagline: "Impersonação, blefe, rua portuária e detalhes fora do lugar.",
  },
] as const;

export const skills: readonly SkillDef[] = [
  // Intelecto
  {
    id: "logica",
    name: "Lógica",
    attribute: "intelecto",
    short: "Desmonta álibis e linhas do tempo impossíveis.",
    voice: "Frio, cirúrgico, obcecado por contradições.",
  },
  {
    id: "forense",
    name: "Forense",
    attribute: "intelecto",
    short: "Lê diffs, cabeçalhos, revisões e assinaturas de arquivo.",
    voice: "Preciso, técnico, enxerga o que foi apagado.",
  },
  {
    id: "enciclopedia",
    name: "Enciclopédia",
    attribute: "intelecto",
    short: "Memória da legislação municipal, do porto e da enchente de 2021.",
    voice: "Erudito, melancólico, cheio de notas de rodapé sombrias.",
  },
  {
    id: "retorica",
    name: "Retórica",
    attribute: "intelecto",
    short: "Cerca suspeitos no argumento e sustenta o dossiê final.",
    voice: "Incisivo, combativo, fareja desvios de assunto.",
  },
  // Psiquê
  {
    id: "empatia",
    name: "Empatia",
    attribute: "psique",
    short: "Escuta o medo, a culpa e o que não foi digitado.",
    voice: "Gentil mas cortante, sente a dor alheia na tela.",
  },
  {
    id: "paranoia",
    name: "Paranoia",
    attribute: "psique",
    short: "Detecta armadilhas, traições e iscas antes que fechem.",
    voice: "Sussurrado, hipervigilante, desconfia até do cliente.",
  },
  {
    id: "vontade",
    name: "Vontade",
    attribute: "psique",
    short: "Resiste a subornos, ameaças e protege sua Moral.",
    voice: "Firme, estoico, segura o leme quando tudo afunda.",
  },
  {
    id: "espirito",
    name: "Espírito da Baixada",
    attribute: "psique",
    short: "Pressentimentos vindos da chuva, das barcas e do canal.",
    voice: "Poético, assombroso — ouve a cidade inteira respirar.",
  },
  // Técnica
  {
    id: "intrusao",
    name: "Intrusão",
    attribute: "tecnica",
    short: "Intuição de rede, portas ocultas, VLANs e credenciais.",
    voice: "Ágil, predador silencioso de servidores mal fechados.",
  },
  {
    id: "frieza",
    name: "Frieza",
    attribute: "tecnica",
    short: "Mantém a mão firme sob ameaça ou invasão em tempo real.",
    voice: "Seco, letal, calcula riscos sem piscar.",
  },
  {
    id: "insonia",
    name: "Insônia",
    attribute: "tecnica",
    short: "Aguenta a janela da madrugada sem perder Fôlego.",
    voice: "Cansado, febril, enxerga melhor depois da meia-noite.",
  },
  {
    id: "eletroquimica",
    name: "Eletroquímica",
    attribute: "tecnica",
    short: "Amplifica café, uísque e a tentação do dinheiro fácil.",
    voice: "Sedutor, faminto, quer prazer agora e consequência depois.",
  },
  // Máscara
  {
    id: "camaleao",
    name: "Camaleão",
    attribute: "mascara",
    short: "Assume a voz de Lia, Mauro ou da auditoria sem escorregar.",
    voice: "Teatral, camaleônico, veste a pele alheia com gosto.",
  },
  {
    id: "insinuacao",
    name: "Insinuação",
    attribute: "mascara",
    short: "Fareja mentiras no chat e vende blefes ousados.",
    voice: "Irônico, cênico — chama cada mentira de obra de arte.",
  },
  {
    id: "submundo",
    name: "Submundo",
    attribute: "mascara",
    short: "Fala a língua do Cais Escuro, de corretores e vigias.",
    voice: "Cínico, escolado na beira do porto.",
  },
  {
    id: "percepcao",
    name: "Percepção",
    attribute: "mascara",
    short: "Nota um ponto final fora do padrão, uma buzina ou um byte solto.",
    voice: "Atento a microdetalhes que todo mundo ignora.",
  },
] as const;

export const skillMap: Record<SkillId, SkillDef> = Object.fromEntries(
  skills.map((s) => [s.id, s]),
) as Record<SkillId, SkillDef>;

export const attributeMap: Record<AttributeId, AttributeDef> =
  Object.fromEntries(attributes.map((a) => [a.id, a])) as Record<
    AttributeId,
    AttributeDef
  >;

export type ArchetypeId = "forense" | "fantasma" | "camaleao" | "quebrado";

export type ArchetypeDef = Readonly<{
  id: ArchetypeId;
  name: string;
  subtitle: string;
  description: string;
  signatureSkill: SkillId;
  attributes: Record<AttributeId, number>;
  bonuses: Partial<Record<SkillId, number>>;
  maxHealth: number;
  maxMorale: number;
}>;

export const archetypes: readonly ArchetypeDef[] = [
  {
    id: "forense",
    name: "Investigador Forense",
    subtitle: "Frio com logs, implacável nas contradições.",
    description:
      "Você confia em hashes, carimbos de tempo e metadados. Pessoas mentem; discos esquecem de apagar o que fizeram.",
    signatureSkill: "forense",
    attributes: { intelecto: 5, psique: 2, tecnica: 3, mascara: 2 },
    bonuses: { forense: 2, logica: 1 },
    maxHealth: 4,
    maxMorale: 4,
  },
  {
    id: "fantasma",
    name: "Fantasma da Rede",
    subtitle: "Vive nas madrugadas e entra onde ninguém fechou a porta.",
    description:
      "Ex-técnico expulso de uma operadora portuária. Conhece cada porta aberta e cada túnel escuro de Santa Bruma.",
    signatureSkill: "intrusao",
    attributes: { intelecto: 3, psique: 2, tecnica: 5, mascara: 2 },
    bonuses: { intrusao: 2, insonia: 1 },
    maxHealth: 5,
    maxMorale: 3,
  },
  {
    id: "camaleao",
    name: "Camaleão de Cais",
    subtitle: "Blefa melhor que um advogado, lê pessoas como páginas abertas.",
    description:
      "Consegue vestir a voz de um desconhecido em três mensagens e arrancar segredos antes de a vítima notar o anzol.",
    signatureSkill: "camaleao",
    attributes: { intelecto: 2, psique: 4, tecnica: 2, mascara: 4 },
    bonuses: { camaleao: 2, empatia: 1, insinuacao: 1 },
    maxHealth: 3,
    maxMorale: 5,
  },
  {
    id: "quebrado",
    name: "Jornalista Quebrado",
    subtitle: "Cheio de dívidas, paranoico — e a cidade inteira sussurra para você.",
    description:
      "Sobreviveu à enchente de 2021 com um gravador estragado e um pressentimento permanente. Santa Bruma conversa com você.",
    signatureSkill: "espirito",
    attributes: { intelecto: 3, psique: 5, tecnica: 2, mascara: 2 },
    bonuses: { espirito: 2, paranoia: 1, vontade: 1 },
    maxHealth: 3,
    maxMorale: 5,
  },
] as const;

export type ThoughtId =
  | "quatorze_enchente"
  | "cadastro_sincronizado"
  | "jornalismo_aluguel"
  | "preco_silencio"
  | "fantasma_cais"
  | "mascara_alheia"
  | "vigilia_salobra"
  | "codigo_sujo"
  | "olhos_comporta"
  | "ultimo_homem_pe"
  | "sabor_ferrugem";

export type ThoughtDef = Readonly<{
  id: ThoughtId;
  name: string;
  tagline: string;
  problemText: string;
  solutionText: string;
  phasesRequired: number;
  researchPenalty: Partial<Record<SkillId, number>>;
  completedBonus: Partial<Record<SkillId, number>>;
  perkLabel: string;
}>;

export const thoughts: readonly ThoughtDef[] = [
  {
    id: "quatorze_enchente",
    name: "Os Quatorze da Enchente",
    tagline: "Quando a água baixou, faltava gente na chamada.",
    problemText:
      "Os nomes riscados da Baixada não saem da sua cabeça. Toda vez que chove no vidro, você conta até quatorze.",
    solutionText:
      "Você entendeu: a água não apagou essas famílias — um script noturno terminou o serviço. Sua dor vira bússola.",
    phasesRequired: 2,
    researchPenalty: { vontade: -1 },
    completedBonus: { espirito: 2, empatia: 1, vontade: 1 },
    perkLabel: "+2 Espírito da Baixada, +1 Empatia, +1 Vontade · Dr. Otávio e Tereza confiam mais rápido.",
  },
  {
    id: "cadastro_sincronizado",
    name: "Cadastro Sincronizado",
    tagline: "Uma linha num banco de dados pode despejar uma rua inteira.",
    problemText:
      "Você começa a olhar cada aviso burocrático do portal Janela como uma sentença disfarçada.",
    solutionText:
      "A burocracia de Santa Bruma nunca erra por acaso: cada 'endereço inválido' aponta para um beneficiário real.",
    phasesRequired: 2,
    researchPenalty: { empatia: -1 },
    completedBonus: { forense: 2, paranoia: 1 },
    perkLabel: "+2 Forense, +1 Paranoia · +2 em testes de diff e auditoria do Janela.",
  },
  {
    id: "jornalismo_aluguel",
    name: "Jornalismo de Aluguel",
    tagline: "Quem paga a conta também escolhe o que fica fora da capa.",
    problemText:
      "Helena te contratou rápido demais e paga bônus demais por relatórios parciais. O cheiro de tinta não cobre o de enxofre.",
    solutionText:
      "Nenhuma redação quebrada sobrevive de anúncio de padaria. Você aprendeu a entregar meias-verdades para quem joga nos dois lados.",
    phasesRequired: 1,
    researchPenalty: { empatia: -1 },
    completedBonus: { paranoia: 2, insinuacao: 1 },
    perkLabel: "+2 Paranoia, +1 Insinuação · +2 ao enganar ou investigar Helena Prado.",
  },
  {
    id: "preco_silencio",
    name: "O Preço do Silêncio",
    tagline: "Todo segredo tem cotação no Cais Escuro.",
    problemText:
      "Aluguel vencendo, luz ameaçando cair, e você sentado sobre dados que valem milhares de reais.",
    solutionText:
      "Moral não paga fibra óptica. Você sabe exatamente quanto vale um dump limpo na mão certa.",
    phasesRequired: 1,
    researchPenalty: { vontade: -1 },
    completedBonus: { submundo: 2, eletroquimica: 1, vontade: -1 },
    perkLabel: "+2 Submundo, +1 Eletroquímica, -1 Vontade · Bicos e vendas a @ponte_zero rendem +R$ 100.",
  },
  {
    id: "fantasma_cais",
    name: "O Fantasma do Cais 4",
    tagline: "Ninguém dobra a mochila com cuidado antes de pular.",
    problemText:
      "O bilhete das 23h47 tem sintaxe limpa demais. Algo naquela encenação continua rangendo como ferro molhado.",
    solutionText:
      "Suicídios forjados sempre deixam a marca de quem não conhece a vítima. Você fareja montagens à distância.",
    phasesRequired: 1,
    researchPenalty: { insonia: -1 },
    completedBonus: { logica: 2, percepcao: 1 },
    perkLabel: "+2 Lógica, +1 Percepção · +2 ao confrontar álibis e provas falsas.",
  },
  {
    id: "mascara_alheia",
    name: "Pele Emprestada",
    tagline: "Com o aparelho certo, qualquer um acredita na sua voz.",
    problemText:
      "Você passa tempo demais lendo as conversas íntimas de Lia e Mauro. Às vezes esquece qual assinatura é a sua.",
    solutionText:
      "Cada pessoa tem três tiques verbais e um medo central. Domine os quatro e você vira quem precisar.",
    phasesRequired: 2,
    researchPenalty: { logica: -1 },
    completedBonus: { camaleao: 2, insinuacao: 2 },
    perkLabel: "+2 Camaleão, +2 Insinuação · Reduz risco de suspeita em dispositivos emprestados.",
  },
  {
    id: "vigilia_salobra",
    name: "Vigília Salobra",
    tagline: "A cidade só fala a verdade entre meia-noite e três da manhã.",
    problemText:
      "Seus olhos ardem no brilho do monitor enquanto o porto apita lá fora. Dormir parece rendição.",
    solutionText:
      "Você sincronizou seu relógio biológico à janela de manutenção dos servidores portuários.",
    phasesRequired: 1,
    researchPenalty: { percepcao: -1 },
    completedBonus: { insonia: 2, intrusao: 1 },
    perkLabel: "+2 Insônia, +1 Intrusão · Invasões noturnas geram -30% de Calor.",
  },
  {
    id: "codigo_sujo",
    name: "Arquitetura da Impunidade",
    tagline: "Sistemas provisórios sempre viram prisões permanentes.",
    problemText:
      "O portal Janela foi remendado por terceirizados com pressa. Cada atalho técnico esconde um crime político.",
    solutionText:
      "Onde há pressa corporativa há porta esquecida, token reciclado e backup não apagado.",
    phasesRequired: 2,
    researchPenalty: { retorica: -1 },
    completedBonus: { intrusao: 2, forense: 1 },
    perkLabel: "+2 Intrusão, +1 Forense · +15% de desconto implícito em calor ao pivotar VLANs.",
  },
  {
    id: "olhos_comporta",
    name: "47 Minutos de Água",
    tagline: "Uma válvula fechada é uma arma silenciosa.",
    problemText:
      "Você imagina a água subindo nos porões da Baixada enquanto alguém olhava um painel SCADA em sala seca.",
    solutionText:
      "Raiva fria é combustível melhor que desespero. Você não vai deixar o dossiê morrer na gaveta.",
    phasesRequired: 2,
    researchPenalty: { frieza: -1 },
    completedBonus: { vontade: 2, retorica: 2 },
    perkLabel: "+2 Vontade, +2 Retórica · Imune à primeira perda de Moral por ameaça de Viana.",
  },
  {
    id: "ultimo_homem_pe",
    name: "Protocolo Desvinculado",
    tagline: "Se o sistema tentar te apagar, apague o sistema primeiro.",
    problemText:
      "A sensação de que o seu próprio nome já está na fila do expurgo faz o pulso disparar.",
    solutionText:
      "Você já preparou rotas de fuga, proxies descartáveis e cópias frias. Ninguém te desconecta de Santa Bruma.",
    phasesRequired: 1,
    researchPenalty: { empatia: -1 },
    completedBonus: { frieza: 2, submundo: 1, intrusao: 1 },
    perkLabel: "+2 Frieza, +1 Submundo, +1 Intrusão · Reduz custo de neutralizar o Expurgo.",
  },
  {
    id: "sabor_ferrugem",
    name: "Sabor de Ferrugem e Malte",
    tagline: "Uísque barato e fumaça mantêm o pulso firme — até você tentar parar.",
    problemText:
      "Você já abriu o terceiro copo ou maço desta semana. O calor no estômago disfarça o medo, mas Vontade resmunga a cada gole.",
    solutionText:
      "Você aceitou o combustível sujo do cais: nervos blindados para blefar na cara do perigo, ao custo da serenidade.",
    phasesRequired: 1,
    researchPenalty: { logica: -1 },
    completedBonus: { eletroquimica: 2, frieza: 2, vontade: -1 },
    perkLabel: "+2 Eletroquímica, +2 Frieza, -1 Vontade · Uísque e Maço não tiram Fôlego ao consumir.",
  },
] as const;

export const thoughtMap: Record<ThoughtId, ThoughtDef> = Object.fromEntries(
  thoughts.map((t) => [t.id, t]),
) as Record<ThoughtId, ThoughtDef>;

export type GearId =
  | "fones_ruido"
  | "jaqueta_porto"
  | "teclado_mecanico"
  | "cracha_prefeitura"
  | "oculos_ambar"
  | "gravador_velho";

export type GearDef = Readonly<{
  id: GearId;
  name: string;
  slot: "mesa" | "vestuario" | "bolso";
  cost: number;
  description: string;
  modifiers: Partial<Record<SkillId, number>>;
}>;

export const gearCatalog: readonly GearDef[] = [
  {
    id: "fones_ruido",
    name: "Fones com Cancelamento",
    slot: "mesa",
    cost: 180,
    description: "Isola o chiado da chuva para ouvir detalhes no áudio e nos logs.",
    modifiers: { percepcao: 2, forense: 1, espirito: -1 },
  },
  {
    id: "jaqueta_porto",
    name: "Jaqueta Encerada do Porto",
    slot: "vestuario",
    cost: 160,
    description: "Cheira a óleo diesel e maresia. Impõe respeito no Cais Escuro.",
    modifiers: { submundo: 2, frieza: 1, retorica: -1 },
  },
  {
    id: "teclado_mecanico",
    name: "Teclado Mecânico de Desmanche",
    slot: "mesa",
    cost: 210,
    description: "Barulhento, preciso, feito para varar a madrugada no terminal.",
    modifiers: { intrusao: 2, insonia: 1, empatia: -1 },
  },
  {
    id: "cracha_prefeitura",
    name: "Crachá Laminado (Réplica)",
    slot: "bolso",
    cost: 220,
    description: "Ajuda a entrar no personagem burocrático ao forjar e-mails e ligações.",
    modifiers: { camaleao: 2, insinuacao: 1, vontade: -1 },
  },
  {
    id: "oculos_ambar",
    name: "Óculos Âmbar Antirreflexo",
    slot: "vestuario",
    cost: 150,
    description: "Corta o cansaço da tela e deixa contradições saltarem aos olhos.",
    modifiers: { logica: 1, percepcao: 1, insonia: 1 },
  },
  {
    id: "gravador_velho",
    name: "Gravador de Fita 2021",
    slot: "bolso",
    cost: 140,
    description: "Ainda tem o barulho da sirene da enchente na ponta da fita.",
    modifiers: { espirito: 2, empatia: 1, frieza: -1 },
  },
] as const;

export const gearMap: Record<GearId, GearDef> = Object.fromEntries(
  gearCatalog.map((g) => [g.id, g]),
) as Record<GearId, GearDef>;

export type ConsumableId = "cafe_cais" | "camomila" | "uisque_barato" | "cigarro_paraguaio";

export type ConsumableDef = Readonly<{
  id: ConsumableId;
  name: string;
  cost: number;
  description: string;
  healthDelta: number;
  moraleDelta: number;
  tempModifiers: Partial<Record<SkillId, number>>;
}>;

export const consumablesCatalog: readonly ConsumableDef[] = [
  {
    id: "cafe_cais",
    name: "Café Preto do Cais",
    cost: 35,
    description: "Amargo o bastante para ressuscitar um servidor. +2 Fôlego, +1 Intrusão e +1 Percepção neste turno.",
    healthDelta: 2,
    moraleDelta: 0,
    tempModifiers: { intrusao: 1, percepcao: 1 },
  },
  {
    id: "camomila",
    name: "Chá Forte & Ansiolítico",
    cost: 45,
    description: "Acalma o tremor nas mãos quando a verdade pesa demais. +2 Moral, +1 Vontade neste turno.",
    healthDelta: 0,
    moraleDelta: 2,
    tempModifiers: { vontade: 1, empatia: 1 },
  },
  {
    id: "uisque_barato",
    name: "Uísque de Contrabando",
    cost: 55,
    description: "Coragem líquida do porto. +1 Moral, +2 Frieza, +1 Eletroquímica, -1 Lógica neste turno.",
    healthDelta: -1,
    moraleDelta: 1,
    tempModifiers: { frieza: 2, eletroquimica: 1, logica: -1 },
  },
  {
    id: "cigarro_paraguaio",
    name: "Maço do Cais Escuro",
    cost: 40,
    description: "Fumaça densa enquanto o log corre. +1 Fôlego, +2 Camaleão, +1 Submundo neste turno.",
    healthDelta: 1,
    moraleDelta: 0,
    tempModifiers: { camaleao: 2, submundo: 1 },
  },
] as const;

export const consumableMap: Record<ConsumableId, ConsumableDef> =
  Object.fromEntries(consumablesCatalog.map((c) => [c.id, c])) as Record<
    ConsumableId,
    ConsumableDef
  >;

export type DifficultyLabel =
  | "Trivial"
  | "Fácil"
  | "Médio"
  | "Desafiador"
  | "Difícil"
  | "Heroico"
  | "Impossível";

export function difficultyLabel(target: number): DifficultyLabel {
  if (target <= 6) return "Trivial";
  if (target <= 8) return "Fácil";
  if (target <= 10) return "Médio";
  if (target <= 12) return "Desafiador";
  if (target <= 14) return "Difícil";
  if (target <= 16) return "Heroico";
  return "Impossível";
}

/** Exact probability (0..100) of succeeding a 2d6 + bonus >= target check (with 6+6 auto-success & 1+1 auto-fail). */
export function rollChance(target: number, totalBonus: number): number {
  let wins = 0;
  for (let d1 = 1; d1 <= 6; d1++) {
    for (let d2 = 1; d2 <= 6; d2++) {
      if (d1 === 1 && d2 === 1) continue;
      if (d1 === 6 && d2 === 6) {
        wins++;
        continue;
      }
      if (d1 + d2 + totalBonus >= target) wins++;
    }
  }
  return Math.round((wins / 36) * 100);
}

export type RollOutcome = "critico" | "sucesso" | "falha" | "desastre";

export type CheckModifier = Readonly<{
  label: string;
  value: number;
}>;

export type RollResult = Readonly<{
  d1: number;
  d2: number;
  skill: SkillId;
  skillValue: number;
  modifiers: readonly CheckModifier[];
  total: number;
  target: number;
  outcome: RollOutcome;
  success: boolean;
}>;

export function roll2d6(
  skill: SkillId,
  skillValue: number,
  target: number,
  modifiers: readonly CheckModifier[] = [],
  rng: () => number = Math.random,
): RollResult {
  const d1 = Math.floor(rng() * 6) + 1;
  const d2 = Math.floor(rng() * 6) + 1;
  const modSum = modifiers.reduce((sum, m) => sum + m.value, 0);
  const total = d1 + d2 + skillValue + modSum;
  let outcome: RollOutcome;
  if (d1 === 6 && d2 === 6) outcome = "critico";
  else if (d1 === 1 && d2 === 1) outcome = "desastre";
  else if (total >= target) outcome = "sucesso";
  else outcome = "falha";
  return {
    d1,
    d2,
    skill,
    skillValue,
    modifiers,
    total,
    target,
    outcome,
    success: outcome === "critico" || outcome === "sucesso",
  };
}
