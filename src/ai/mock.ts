import {
  readCaseRecipe, readCaseRequest, readDialogueRequest, themes, tones, variants,
  type CaseRecipe, type Character, type Dialogue, type DialogueRequest, type Evidence,
  type GameAi, type GenerateCaseRequest, type PreparedCase, type Theme, type Tone,
} from "./contracts.ts";

type Setting = Readonly<{ item: string; venue: string; client: string; concern: string }>;
const settings: Record<Theme, readonly [Setting, Setting, Setting]> = {
  arquivo: [
    { item: "o caderno de fotografias", venue: "Jornal da Volta", client: "a editora", concern: "uma edição comemorativa" },
    { item: "a caixa de recortes", venue: "Biblioteca do Farol", client: "o bibliotecário", concern: "uma mostra de história do bairro" },
    { item: "o álbum de cartazes", venue: "Casa do Estuário", client: "a curadora", concern: "uma exposição de rua" },
  ],
  evento: [
    { item: "a lista de expositores", venue: "Feira da Barca", client: "a coordenadora", concern: "a abertura da feira" },
    { item: "o mapa de assentos", venue: "Teatro da Doca", client: "o produtor", concern: "a estreia da peça" },
    { item: "a programação impressa", venue: "Festival da Chuva", client: "a produtora", concern: "a apresentação da noite" },
  ],
  colecao: [
    { item: "a miniatura de barco", venue: "Memorial do Porto", client: "a responsável pelo acervo", concern: "uma visita escolar" },
    { item: "a coleção de selos", venue: "Clube do Píer", client: "o arquivista", concern: "a abertura da sala" },
    { item: "o sino de cerâmica", venue: "Galeria da Enseada", client: "a responsável pela mostra", concern: "a inauguração da galeria" },
  ],
};
const casts = [
  ["Lia Vidal", "Nina Barros", "Mauro Costa"],
  ["Bia Lopes", "Rui Castro", "Joana Alves"],
  ["Camila Rocha", "Davi Reis", "Rosa Martins"],
] as const;
const transfers = [
  { cause: "uma troca de mesas no salão", destination: "a bancada lateral" },
  { cause: "um ensaio antes da abertura", destination: "a sala de preparação" },
  { cause: "uma conferência do acervo", destination: "a mesa do plantão" },
] as const;

function hash(seed: string): number {
  let result = 2166136261;
  for (const character of seed) result = Math.imul(result ^ character.charCodeAt(0), 16777619);
  return result >>> 0;
}

export function defaultRecipe(value: GenerateCaseRequest): CaseRecipe {
  const request = readCaseRequest(value);
  return readCaseRecipe({
    version: 1, seed: request.seed,
    theme: request.theme ?? themes[hash(request.seed + ":theme") % themes.length],
    variant: variants[hash(request.seed + ":variant") % variants.length],
    tone: tones[hash(request.seed + ":tone") % tones.length],
  });
}

const time = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, "0")}h${String(minute % 60).padStart(2, "0")}`;

const genitive = (phrase: string) => phrase.startsWith("a ") ? "da " + phrase.slice(2) : "do " + phrase.slice(2);

function freezeTree<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const entry of Object.values(value)) freezeTree(entry);
    Object.freeze(value);
  }
  return value;
}

/** A versão e a receita escolhida viajam no save; restaurar nunca consulta provedor. */
export function restoreCase(value: unknown): PreparedCase {
  const recipe = readCaseRecipe(value);
  const { theme, tone, seed, variant } = recipe;
  const id = `v1-${seed.toLowerCase().replaceAll("_", "-")}-${theme}-${variant}-${tone}-${hash(seed).toString(36)}`;
  const setting = settings[theme][variant];
  const offset = hash(seed + ":cast") % casts.length;
  const [custodian, witness, reporter] = casts[offset];
  const { cause, destination } = transfers[(hash(seed + ":move") + variant) % transfers.length];
  const minute = 540 + (hash(seed + ":time") % 90);
  const arc = [
    {
      id: "transferencia", eventId: "mudanca",
      actualClaim: "O objeto foi transferido; o aviso veio de uma busca incompleta.",
      event: `Transferiu ${setting.item} para ${destination} durante ${cause}.`,
      record: `Transferência ${genitive(setting.item)} para ${destination}, durante ${cause}.`,
      account: `${witness} viu ${custodian} levar ${setting.item} para ${destination}.`,
      destination: `A ficha ${genitive(destination)} lista ${setting.item} entre os itens recebidos.`,
      report: `${reporter} procurou no local habitual e saiu antes de conferir a segunda sala.`,
    },
    {
      id: "identificacao", eventId: "etiqueta",
      actualClaim: "O objeto não saiu; o aviso usou um nome antigo do inventário.",
      event: `Trocou a etiqueta ${genitive(setting.item)} ao fechar o inventário; o objeto ficou no mesmo lugar.`,
      record: `Etiqueta nova para ${setting.item}, sem mudança de prateleira.`,
      account: `${witness} viu ${custodian} corrigir a etiqueta ${genitive(setting.item)} sem mover o objeto.`,
      destination: `A ficha associa o nome antigo ao novo e conserva o mesmo endereço da estante.`,
      report: `${reporter} trouxe um índice antigo e não encontrou o nome na etiqueta atual.`,
    },
    {
      id: "consulta", eventId: "emprestimo",
      actualClaim: "O objeto está em consulta temporária autorizada, com devolução prevista no fechamento.",
      event: `Entregou ${setting.item} à equipe de consulta, com retorno marcado para as 17h.`,
      record: `Consulta autorizada ${genitive(setting.item)} até as 17h. O recibo foi entregue ao plantão.`,
      account: `${witness} acompanhou a consulta ${genitive(setting.item)} e conferiu a devolução prevista para as 17h.`,
      destination: `O recibo lista ${setting.item} na mesa de consulta, ainda no prédio.`,
      report: `${reporter} encontrou a reserva vazia e não perguntou ao plantão sobre empréstimos.`,
    },
  ][variant];
  const evidence: Evidence[] = [
    {
      id: "registro-de-mesa", title: "Livro de conferência", source: "arquivo",
      body: `${time(minute + 12)}. ${arc.record}`,
      eventId: arc.eventId, observerId: "custodia",
    },
    {
      id: "memoria-de-plantao", title: "Relato do plantão", source: "conversa",
      body: `${time(minute + 12)}. ${arc.account}`,
      eventId: arc.eventId, observerId: "plantao",
    },
    {
      id: "aviso-inicial", title: "Aviso de ausência", source: "conversa",
      body: `${time(minute + 27)}. ${arc.report}`,
      eventId: "aviso", observerId: "relato",
    },
    {
      id: "recibo-de-chegada", title: "Ficha de destino", source: "arquivo",
      body: `${time(minute + 16)}. ${arc.destination}`,
      eventId: "chegada", observerId: "plantao",
    },
  ];
  const characters: Character[] = [
    { id: "custodia", name: custodian, job: "Custódia do acervo", knowledge: ["registro-de-mesa"] },
    { id: "plantao", name: witness, job: "Plantão no salão", knowledge: ["memoria-de-plantao", "recibo-de-chegada"] },
    { id: "relato", name: reporter, job: "Organização", knowledge: ["aviso-inicial"] },
  ];
  const result = freezeTree<PreparedCase>({
    id, recipe,
    title: tone === "direto" ? `O registro fora do lugar · ${setting.venue}` : `Quando a sala ficou vazia · ${setting.venue}`,
    briefing: `${setting.venue}: ${setting.client} precisa localizar ${setting.item} antes de ${setting.concern}. A primeira versão é simples: alguém procurou no lugar de sempre e voltou de mãos vazias.`,
    characters,
    timeline: [
      { id: "plantao", minute, actorId: "plantao", activity: "A equipe recebeu o turno da manhã." },
      { id: arc.eventId, minute: minute + 12, actorId: "custodia", activity: arc.event },
      { id: "chegada", minute: minute + 16, actorId: "plantao", activity: "Confirmou o local no registro de plantão." },
      { id: "aviso", minute: minute + 27, actorId: "relato", activity: "Relatou a ausência antes de conferir o registro de plantão." },
    ],
    evidence,
    routes: [
      { id: "arquivo", title: "Livro e ficha de destino", evidenceIds: ["registro-de-mesa", "recibo-de-chegada"] },
      { id: "conversa", title: "Aviso e testemunha do plantão", evidenceIds: ["aviso-inicial", "memoria-de-plantao"] },
    ],
    hypotheses: [
      { id: "extravio", claim: "O objeto saiu do local sem aviso nem registro." },
      { id: arc.id, claim: arc.actualClaim },
    ],
    resolution: {
      hypothesisId: arc.id, eventId: arc.eventId, evidenceIds: ["registro-de-mesa", "memoria-de-plantao"],
    },
  });
  const decisive = new Set(result.resolution.evidenceIds);
  const evidenceIds = new Set(result.evidence.map(({ id }) => id));
  const eventIds = new Set(result.timeline.map(({ id }) => id));
  const independentSources = result.routes.map((route) => result.evidence.find(
    (item) => route.evidenceIds.includes(item.id) && decisive.has(item.id) &&
      item.eventId === result.resolution.eventId,
  )?.observerId);
  if (!result.hypotheses.some(({ id }) => id === result.resolution.hypothesisId) ||
      result.routes.length !== 2 || independentSources.some((id) => !id) ||
      new Set(independentSources).size !== 2 ||
      result.routes.some((route) => route.evidenceIds.some((id) => !evidenceIds.has(id))) ||
      result.evidence.some(({ eventId }) => !eventIds.has(eventId))) {
    throw new Error("Não foi possível construir duas rotas independentes para este caso.");
  }
  return result;
}
export function generateMockCase(request: GenerateCaseRequest): PreparedCase {
  return restoreCase(defaultRecipe(request));
}

export function selectDialogue(prepared: PreparedCase, value: DialogueRequest) {
  const request = readDialogueRequest(value);
  // Use only reconstructed fiction, never accept an altered character knowledge table.
  const dossier = restoreCase(prepared.recipe);
  const character = dossier.characters.find((entry) => entry.id === request.characterId);
  if (request.caseId !== dossier.id || !character) throw new TypeError("Personagem fora deste caso.");
  const allowed = new Set(character.knowledge);
  const selected = new Set(request.evidenceIds);
  const references = dossier.evidence.filter(({ id }) => allowed.has(id) && selected.has(id));
  return { dossier, request, character, references };
}

export function composeDialogue(selection: ReturnType<typeof selectDialogue>, tone: Tone): Dialogue {
  const { dossier, request, character, references } = selection;
  const relevant = request.intent === "evidence" ? references[0] : undefined;
  const lines = {
    greeting: ["Pode falar. Estou no plantão.", "Pode falar. Ainda estou fechando a pasta da manhã."],
    timeline: ["Posso conferir o que ficou anotado.", "Não vou cravar de cabeça. Vamos pelo que ficou anotado."],
    evidence: ["Não consigo confirmar esse material.", "Não vou endossar um documento que não acompanhei."],
    rapport: ["Prefiro ficar no que eu sei.", "Se a gente separar lembrança de registro, consigo ajudar."],
    followup: ["Já contei o que posso afirmar.", "Se aparecer outro registro, eu olho. Por enquanto é isso."],
  }[request.intent];
  return freezeTree({
    caseId: dossier.id, characterId: character.id,
    text: relevant ? `Isso eu reconheço. ${relevant.body}`
      : request.disposition === "wary" && request.intent !== "greeting"
        ? "Prefiro não falar além do que conferi."
        : lines[tone === "direto" ? 0 : 1],
    referencedEvidenceIds: relevant ? [relevant.id] : [],
  });
}
export function mockReply(prepared: PreparedCase, request: DialogueRequest): Dialogue {
  const selection = selectDialogue(prepared, request);
  return composeDialogue(selection, selection.dossier.recipe.tone);
}
export function createMockGameAi(): GameAi {
  return {
    async generateCase(request) { return { source: "mock", value: generateMockCase(request) }; },
    async replyToCharacter(prepared, request) { return { source: "mock", value: mockReply(prepared, request) }; },
  };
}
