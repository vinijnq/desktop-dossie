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
  // A theme token: the light and dark palettes each define the four.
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
    color: "var(--intelecto)",
    tagline: "Razão fria, metadados, leis e contradições temporais.",
  },
  {
    id: "psique",
    name: "Psiquê",
    color: "var(--psique)",
    tagline: "Empatia, suspeita, nervo moral e o pulso úmido de Santa Bruma.",
  },
  {
    id: "tecnica",
    name: "Técnica",
    color: "var(--tecnica)",
    tagline: "Intrusão de rede, sangue-frio, madrugadas e vícios de mesa.",
  },
  {
    id: "mascara",
    name: "Máscara",
    color: "var(--mascara)",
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
  epithet: string;
  subtitle: string;
  description: string;
  originTitle: string;
  whyThisProfession: string;
  debtSummary: string;
  perkTitle: string;
  perkDesc: string;
  flawTitle: string;
  flawDesc: string;
  aiPersonaPrompt: string;
  startingTools: readonly ("exifscope" | "traco" | "correio")[];
  startingThoughts: readonly ThoughtId[];
  startingConsumables: Partial<Record<"cafe_cais" | "camomila" | "uisque_barato", number>>;
  startingHeatBonus?: number;
  shopDiscount?: number;
  personalFileText: string;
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
    epithet: "O Auditor Messiânico do Excel",
    subtitle: "Exonerado por um laudo de 412 páginas sobre 18 centavos em clipes de papel.",
    description:
      "Você tem certeza moral de que o universo é uma planilha corrompida por gente preguiçosa. Pessoas mentem, choram e esquecem; carimbos UTC e hashes SHA-256 nunca vão te abandonar num domingo chuvoso.",
    originTitle: "Demitido por Excesso de Exatidão (2024)",
    whyThisProfession:
      "Você era auditor-chefe de contas municipais até protocolar um parecer de 412 páginas provando que o gabinete superfaturou 18 centavos em clipes de papel — e, no mesmo mês, perdeu o casamento depois de entregar à sua ex-esposa um gráfico de dispersão comparando os horários das justificativas dela em UTC. Sem emprego formal e com três parcelas do apartamento atrasadas, alugou a Sala 304 acima de uma lavanderia portuária para vender 'auditoria independente' a quem pagar antes do corte da luz.",
    debtSummary: "Condomínio atrasado, cartão bloqueado e R$ 450 na conta antes do adiantamento de Helena.",
    perkTitle: "Obsessão de Carimbo UTC",
    perkDesc:
      "Começa com ExifScope grátis. Toda perícia (EXIF, Diff, Traço, Espectro) dá +15 XP extras e você recebe +2 em Lógica e Forense quando já tem 2+ provas na mesa.",
    flawTitle: "Alergia a Conversa Fiada",
    flawDesc:
      "Conversas livres sem provas anexadas irritam seu interlocutor (+3 Suspeita extra) — você não consegue evitar corrigir fuso horário no meio da frase.",
    aiPersonaPrompt:
      "O jogador é um ex-auditor obcecado por planilhas, timestamps UTC e precisão patológica que foi demitido por excesso de rigor e faliu. Reaja à pedanteria forense dele; a voz interna dele é analítica, neurótica e hilariamente literal.",
    startingTools: ["exifscope"],
    startingThoughts: [],
    startingConsumables: {},
    personalFileText: [
      "================================================================",
      "  DOSSIÊ PESSOAL · SALA 304 (NÃO ARQUIVAR NO PORTAL JANELA)",
      "================================================================",
      "TITULAR: Ex-Auditor Forense · Registro Profissional SUSPENSO",
      "ENDEREÇO: Sala 304, Edifício Gaivota (acima da Lavanderia Bruma)",
      "",
      "[AVISO DE COBRANÇA — CONDOMÍNIO & FIBRA]",
      "Saldo em conta (07h00): R$ 450,00.",
      "Boleto da Sala 304 vence na Noite do Dia 3 (R$ 600,00).",
      "Motivo da mudança de carreira:",
      "  1) Exoneração sumária após laudo #412-B (superfaturamento de",
      "     R$ 0,18/caixa em clipes galvanizados na Secretaria de Obras).",
      "  2) Divórcio litigioso após apresentação da planilha",
      "     'Inconsistencias_Domingo_UTC-3.ods' na terapia de casal.",
      "  3) Recusa unânime de 19 escritórios de contabilidade em Santa Bruma.",
      "",
      "[NOTA COLADA NO MONITOR]",
      "Regra nº 1 da nova profissão: NÃO peça o fuso horário do cliente",
      "nos primeiros cinco minutos. Helena Prado vai depositar R$ 300.",
      "Aceite, pague a luz, prove que você não ficou louco — o mundo",
      "inteiro é que está sem integridade referencial.",
    ].join("\n"),
    signatureSkill: "forense",
    attributes: { intelecto: 5, psique: 2, tecnica: 3, mascara: 2 },
    bonuses: { forense: 2, logica: 1 },
    maxHealth: 4,
    maxMorale: 4,
  },
  {
    id: "fantasma",
    name: "Fantasma da Rede",
    epithet: "O Rato de Fibra Óptica das 3h",
    subtitle: "Demitido por minerar cripto nos semáforos do porto durante a procissão.",
    description:
      "Dorme num colchonete atrás de dois racks barulhentos, conversa com daemons Linux pelo primeiro nome e acredita sinceramente que a luz do sol é um ataque DDoS contra a espécie humana.",
    originTitle: "O Incidente dos Semáforos da Procissão (2025)",
    whyThisProfession:
      "Você era engenheiro de NOC da operadora portuária até o aluguel atrasar três meses e a pensão virar mandado. Teve a ideia 'genial' de rodar um minerador silencioso nos controladores de semáforo da Avenida do Cais — que superaqueceram e travaram 14 cruzamentos no amarelo piscante durante a procissão de Nossa Senhora dos Navegantes. Expulso sem rescisão e com um processo na mesa, virou mercenário digital na Sala 304 porque quebrar servidor mal configurado paga a fibra antes do amanhecer.",
    debtSummary: "Processo da operadora, dois meses de luz atrasada e um roteador TP-Link que parece te julgar.",
    perkTitle: "Vampiro de Sub-rede",
    perkDesc:
      "Começa com Traço grátis, o pensamento Código Sujo desbloqueado e 2x Café extras. À Noite, invasões geram -40% de Calor e você ganha +2 em Intrusão e Insônia.",
    flawTitle: "Fotofobia Social",
    flawDesc:
      "Pela Manhã seu cérebro ainda não compilou: -1 em testes sociais (Empatia, Retórica, Camaleão, Insinuação) enquanto o sol estiver alto.",
    aiPersonaPrompt:
      "O jogador é um ex-engenheiro de rede insone e esquisitão que foi demitido por minerar criptomoeda em semáforos municipais e fala em jargão de terminal. Reaja ao jeito noturno e antissocial dele; a voz interna dele é febril, cínica e obcecada por máquinas.",
    startingTools: ["traco"],
    startingThoughts: ["codigo_sujo"],
    startingConsumables: { cafe_cais: 2 },
    personalFileText: [
      "================================================================",
      "  /home/sala304/README_POR_QUE_ESTOU_AQUI.txt",
      "================================================================",
      "OPERADOR: Ex-Engenheiro NOC · Banido da Sub-rede Portuária",
      "UPTIME PESSOAL: 31 horas sem sono REM · 2 racks roncando no canto",
      "",
      "[HISTÓRICO DE DEMISSÃO POR JUSTA CAUSA]",
      "Data: 14/08/2025 (Procissão de Nossa Senhora dos Navegantes).",
      "Incidente: Script 'farol_miner.sh' alocou 98% da CPU nos 14",
      "controladores de semáforo da Av. do Cais para pagar a conta de luz.",
      "Resultado: Congestionamento histórico de 4h, 1 padre irritado,",
      "zero rescisão e um processo de R$ 18.000 parcelado em desespero.",
      "",
      "[ESTADO FINANCEIRO ATUAL]",
      "Conta bancária: R$ 450,00. Café coado: estoque estratégico.",
      "Por que virar investigador freelance?",
      "Porque RH nenhum contrata quem derrubou o trânsito de uma",
      "procissão, mas jornalistas e desesperados pagam bem por quem",
      "sabe entrar onde o administrador deixou a porta 22 aberta.",
      "Nota: Evite falar com seres humanos antes das 13h.",
    ].join("\n"),
    signatureSkill: "intrusao",
    attributes: { intelecto: 3, psique: 2, tecnica: 5, mascara: 2 },
    bonuses: { intrusao: 2, insonia: 1 },
    maxHealth: 5,
    maxMorale: 3,
  },
  {
    id: "camaleao",
    name: "Camaleão de Cais",
    epithet: "O Ator Falido de 14 CPFs Emocionais",
    subtitle: "Faliu montando uma peça de 5 horas sobre um peixe existencialista.",
    description:
      "Cada pessoa que você engana é uma plateia que finalmente te aplaude. Você consegue virar auditor, primo distante ou analista desesperado em três mensagens — só não sabe mais quem você é quando o monitor apaga.",
    originTitle: "O Fiasco de 'O Robalo de Sartre' (2024)",
    whyThisProfession:
      "Depois de largar a venda de consórcios de lancha, você estourou quatro cartões de crédito a 14% ao mês para produzir e estrelar 'O Robalo de Sartre' — um monólogo existencialista de cinco horas no teatro do cais que vendeu exatamente 7 ingressos (4 eram sua mãe e suas tias). Afundado em dívidas com um agiota do porto, descobriu que fingir ser outra pessoa em e-mails e telefones emprestados paga infinitamente mais do que teatro experimental.",
    debtSummary: "Quatro cartões estourados, dívida teatral com juros portuários e um ego do tamanho do cais.",
    perkTitle: "Palco de Mil Rostos",
    perkDesc:
      "Começa com Correio Mascarado grátis e Pele Emprestada desbloqueado. Ganha +2 em testes com dispositivo emprestado/forjado, 20% de desconto na Loja e +1 Moral ao vencer blefes.",
    flawTitle: "Síndrome do Protagonista",
    flawDesc:
      "Falhar em qualquer teste de Camaleão ou Insinuação estilhaça seu ego teatral (-1 Moral adicional e surto dramático no Fluxo Mental).",
    aiPersonaPrompt:
      "O jogador é um ex-ator teatral falido e vaidoso que trata a investigação inteira como um palco dramático e adora assumir disfarces. Reaja ao charme exagerado ou suspeito dele; a voz interna dele é teatral, melodramática e absurdamente convencida.",
    startingTools: ["correio"],
    startingThoughts: ["mascara_alheia"],
    startingConsumables: {},
    shopDiscount: 0.2,
    personalFileText: [
      "================================================================",
      "  DIÁRIO DE CAMARIM · SALA 304 (OU: POR QUE ACEITEI R$ 300)",
      "================================================================",
      "ARTISTA: Ex-Diretor/Protagonista de 'O Robalo de Sartre' (2024)",
      "CRÍTICA DO JORNAL DA VOLTA: 'Uma agressão de 5 horas à ictiologia.'",
      "",
      "[BALANÇO DA RUÍNA]",
      "Aluguel do Teatro da Barra + cenário de papel machê: R$ 26.400,00.",
      "Bilheteria total (3 noites): R$ 140,00 (7 pagantes, 4 parentes).",
      "Juros do cartão rotativo + empréstimo no cais: impagável com arte.",
      "",
      "[A DESCOBERTA DA NOVA CARREIRA]",
      "Quando o cobrador bateu na sua porta, você atendeu fingindo ser",
      "o advogado do próprio inquilino e convenceu o sujeito a voltar",
      "mês que vem. Foi a melhor atuação da sua vida — e ali nasceu a",
      "agência de investigação da Sala 304.",
      "Hoje Helena Prado te contratou para achar uma garota sumida.",
      "Iluminação ruim, cachê baixo, roteiro sombrio. Você vai brilhar.",
    ].join("\n"),
    signatureSkill: "camaleao",
    attributes: { intelecto: 2, psique: 4, tecnica: 2, mascara: 4 },
    bonuses: { camaleao: 2, empatia: 1, insinuacao: 1 },
    maxHealth: 3,
    maxMorale: 5,
  },
  {
    id: "quebrado",
    name: "Jornalista Quebrado",
    epithet: "O Profeta Encharcado da Sala 304",
    subtitle: "Processado pelo Porto Sul em 2021; agora até as paredes úmidas falam com você.",
    description:
      "Um gravador cassete quebrado, um caderno mofado, uma conta penhorada e um pressentimento permanente no estômago. Santa Bruma conversa com você pelas goteiras, pelas buzinas das barcas e pelos nomes que o mar devolve.",
    originTitle: "O Escândalo da Coletiva de Novembro (2021)",
    whyThisProfession:
      "Você era o melhor repórter de rua de Santa Bruma até a noite da enchente de 2021. Na coletiva oficial do dia seguinte, subiu na mesa molhado de lama gritando ao vivo que a água da Baixada tinha cheiro de óleo hidráulico da Comporta 3 — sem conseguir provar na hora. O Porto Sul te processou por calúnia, seu jornal te demitiu na sexta-feira e a Justiça penhorou seu carro. Hoje você faz bicos investigativos na Sala 304 para pagar o caderninho do Seu Ivo — e porque sabe, nos ossos, que a história de 2021 voltou pra cobrar a conta.",
    debtSummary: "Conta penhorada pelo Porto Sul, caderninho vencido no Seu Ivo e 5 anos de insônia molhada.",
    perkTitle: "Antena da Maré",
    perkDesc:
      "Começa com Os Quatorze da Enchente disponível + 1x Uísque Barato extra e +2 em Espírito da Baixada e Paranoia. Ganha +1 Moral em rotas da Comunidade e sussurros proféticos extras.",
    flawTitle: "Marca do Processo de 2021",
    flawDesc:
      "O jurídico do Porto Sul já tem seu nome na parede (+10% Calor inicial) e seu corpo está em frangalhos (Fôlego máx. 3).",
    aiPersonaPrompt:
      "O jogador é um ex-jornalista quebrado, místico e paranoico que foi arruinado por acusar o Porto Sul em 2021 e ouve pressentimentos poéticos e malucos vindos da cidade e da chuva. A voz interna dele alterna entre poesia assombrosa sobre Santa Bruma e paranoia hilária.",
    startingTools: [],
    startingThoughts: ["quatorze_enchente"],
    startingConsumables: { uisque_barato: 1 },
    startingHeatBonus: 10,
    personalFileText: [
      "================================================================",
      "  CADERNO ENCHARCADO · POR QUE AINDA ESTOU NA SALA 304",
      "================================================================",
      "NOME: Ex-Repórter Especial (Demitido em 22/11/2021)",
      "PATRIMÔNIO: 1 gravador cassete travado, 1 goteira e R$ 450,00",
      "",
      "[AUTOS DO PROCESSO Nº 00419-2021 · PORTO SUL vs. VOCÊ]",
      "Acusação: 'Perturbação de coletiva de imprensa e imputação",
      "caluniosa de fechamento doloso da Comporta 3 durante tempestade.'",
      "Resultado: Carro leiloado, carteira de imprensa recolhida,",
      "bloqueio judicial no salário e dívida de R$ 210 no café do Seu Ivo.",
      "",
      "[POR QUE VOCÊ VIROU DETETIVE DE ALUGUEL]",
      "Nenhuma redação assina teu crachá com o departamento jurídico",
      "de Carlos Viana respirando na nuca — exceto Helena Prado quando",
      "precisa de alguém descartável para segurar uma bomba por R$ 300.",
      "Mas você sentiu o cheiro da lama ontem à noite no Cais 4.",
      "A cidade está falando de novo. E desta vez você tem um teclado.",
    ].join("\n"),
    signatureSkill: "espirito",
    attributes: { intelecto: 3, psique: 5, tecnica: 2, mascara: 2 },
    bonuses: { espirito: 2, paranoia: 1, vontade: 1 },
    maxHealth: 3,
    maxMorale: 5,
  },
] as const;

export const archetypeMap: Record<ArchetypeId, ArchetypeDef> = Object.fromEntries(
  archetypes.map((a) => [a.id, a]),
) as Record<ArchetypeId, ArchetypeDef>;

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
