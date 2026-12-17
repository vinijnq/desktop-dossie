// Canonical records for the authored pilot. Nothing a character says can
// rewrite one of these records. The report grader never reads free-form text.
export const newsroom = {
  "revisao.txt": {
    id: "RE-36",
    time: "22h36",
    label: "Histórico de edição",
    body: "22h36 · Lia revisou porto-07.ods na pasta interna. Ação registrada: edição.",
    establish: "Lia editou na pasta interna; editar e publicar são ações distintas.",
  },
  "publicacao.txt": {
    id: "LC-48",
    time: "22h48",
    label: "Registro de publicação",
    body: "22h48 · Nota 07 · operação PUBLICAR · conta Plantão 2 · anexo porto-07.ods. Estação reservada a Mauro neste turno; a conta não identifica quem estava no teclado.",
    establish: "A conta Plantão 2 publicou o anexo, mas a conta não identifica a pessoa.",
  },
  "recibo-turno.txt": {
    id: "RT-50",
    time: "22h50",
    label: "Recibo da mesa",
    body: "22h50 · Joana, da mesa de fechamento: “Eu revisei a nota ao lado dele. Vi Mauro confirmar a publicação. Depois ele me mostrou o anexo errado.” Recibo da conferência: nota 07 / porto-07.ods.",
    establish: "Uma testemunha confirma quem publicou a nota com o anexo errado.",
  },
  "plantao.txt": {
    id: "PL-14",
    time: "23h14",
    label: "Renovação do link",
    body: "23h14 · Novo link para porto-07.ods. Conta de plantão. Operação: renovar.",
    establish: "Às 23h14 houve renovação do link, não a primeira publicação.",
  },
} as const;
export type Finding = keyof typeof newsroom;
export function isFinding(name: unknown): name is Finding {
  return typeof name === "string" && Object.hasOwn(newsroom, name);
}

export const archivedCopy = {
  id: "CH-07",
  time: "22h53",
  label: "Cópia arquivada",
  body: "22h53 · Página pública da Linha Clara · Obras do cais · Anexo disponível: porto-07.ods",
  establish: "O anexo estava público 21 minutos antes do horário da acusação.",
} as const;

const recordedAdmission = {
  id: "MA-01",
  time: "Depoimento posterior",
  label: "Admissão de Mauro",
  establish: "Mauro reconheceu ter publicado a nota com o anexo errado.",
} as const;

export const interviews = {
  liaTimeline: {
    who: "Lia",
    label: "Perguntar o que aconteceu",
    question: "O que você fez antes de a nota aparecer?",
    answer: "Revisei a planilha na pasta interna às 22h36. Eu não vi a primeira publicação; Revisão registra edição, não quem mandou o arquivo pra fora.",
  },
  liaTrust: {
    who: "Lia",
    label: "Perguntar sobre outra fonte",
    question: "Quem consegue confirmar o que viu no plantão?",
    answer: "A Joana conferia as notas junto à mesa de fechamento. Procure o recibo do turno na Redação; eu não vou falar em nome dela.",
  },
  ninaTimeline: {
    who: "Nina",
    label: "Verificar o horário",
    question: "Que horário está gravado na cópia?",
    answer: "22h53 é quando a página pública foi arquivada. Não troque esse horário pelo relógio da estação que faz a extração agora.",
  },
  ninaLimit: {
    who: "Nina",
    label: "Perguntar o que a cópia prova",
    question: "A cópia registra quem publicou?",
    answer: "Não. Ela prova que alguém já tinha publicado a nota, mas o autor não aparece. Compare com um registro da Redação.",
  },
  mauroVersion: {
    who: "Mauro",
    label: "Pedir a versão do plantão",
    question: "Como você chegou às 23h14 e ao nome de Lia?",
    answer: "O link que eu vi é das 23h14 e o nome dela está na revisão. Não tenho como dizer mais com o que você me mostrou.",
  },
  mauroChallenge: {
    who: "Mauro",
    label: "Confrontar com CH-07 e LC-48",
    question: "Temos a cópia pública das 22h53 e a publicação das 22h48 pela conta do plantão. O que ocorreu de fato?",
    answer: "Fui eu que confirmei a nota. Só depois vi que o arquivo preso a ela era o interno. Às 23h14 fiz outro link, não foi a primeira publicação.",
  },
} as const;

export type Interview = keyof typeof interviews;
export type Reader = (typeof interviews)[Interview]["who"];
export const readers = ["Lia", "Nina", "Mauro"] as const;

export function isInterview(id: unknown): id is Interview {
  return typeof id === "string" && Object.hasOwn(interviews, id);
}

export const sources = [
  newsroom["revisao.txt"],
  newsroom["publicacao.txt"],
  newsroom["recibo-turno.txt"],
  archivedCopy,
  newsroom["plantao.txt"],
  recordedAdmission,
] as const;
export type SourceId = (typeof sources)[number]["id"];

export const claims = {
  "culpar-lia": "Lia publicou às 23h14",
  "contestar-horario": "O anexo já era público",
  "atribuir-mauro": "Mauro publicou o anexo",
} as const;
export type Claim = keyof typeof claims;
export function isClaim(claim: unknown): claim is Claim {
  return typeof claim === "string" && Object.hasOwn(claims, claim);
}

export type Report = {
  readonly claim: Claim;
  readonly citations: readonly SourceId[];
  readonly redactWitness: boolean;
};

export function evaluate({ claim, citations }: Report) {
  const has = (id: SourceId) => citations.includes(id);
  const early = has("CH-07") || has("LC-48");
  if (claim === "culpar-lia")
    return {
      grade: "fraca",
      title: "Conclusão fraca",
      outcome: "O editor devolveu o dossiê e não publicou a acusação.",
      reason: "O histórico de Lia registra edição interna. Nenhuma fonte sustenta que ela publicou às 23h14.",
    } as const;
  if (claim === "atribuir-mauro") {
    if (has("CH-07") && has("LC-48") && (has("RT-50") || has("MA-01")))
      return {
        grade: "solida",
        title: "Dossiê sólido",
        outcome: "O Jornal da Volta corrigiu a acusação e publicou a reconstrução do plantão.",
        reason: "A cópia confirma a publicação anterior. O registro liga a publicação ao plantão; a testemunha ou a admissão liga a ação a Mauro.",
      } as const;
    return {
      grade: "fraca",
      title: "Autoria não demonstrada",
      outcome: early
        ? "O editor suspendeu a acusação a Lia, mas não atribuiu a publicação a Mauro."
        : "O editor não publicou. As fontes enviadas não sustentam essa atribuição.",
      reason: "Cruze a cópia arquivada (CH-07), o registro do plantão (LC-48) e uma confirmação pessoal (RT-50 ou MA-01).",
    } as const;
  }
  if (early)
    return {
      grade: "parcial",
      title: "Dossiê parcial",
      outcome: "O jornal suspendeu a acusação a Lia. A autoria segue em aberto.",
      reason: "Há registro de que o anexo estava público antes das 23h14, sem atribuir a publicação a uma pessoa.",
    } as const;
  return {
    grade: "fraca",
    title: "Horário não demonstrado",
    outcome: "O editor pediu uma fonte com o horário da publicação.",
    reason: "A renovação do link é uma operação diferente. Inclua uma fonte que comprove a publicação anterior.",
  } as const;
}
