import type { ArchetypeId, SkillId, ThoughtId } from "../rpg/skills.ts";

export type Phase = "Manhã" | "Tarde" | "Noite";
export const phases: readonly Phase[] = ["Manhã", "Tarde", "Noite"] as const;

export type DeviceId = "detetive" | "lia_phone" | "mauro_session" | "corvo_burner";

export type AliasId = "compliance" | "cviana" | "helena" | "moreau" | "promotoria";
// The line a message is sent from: a machine, or a forged address.
export type LineId = DeviceId | `mail:${AliasId}`;

export type ToolId =
  | "netmap"
  | "comparador"
  | "exifscope"
  | "chaveiro"
  | "proxychain"
  | "traco"
  | "espectro"
  | "correio"
  | "clonador"
  | "ghosttrace";

export type ServerId =
  | "estacao-local"
  | "chuva-node.sb"
  | "term-mares.sb"
  | "farol-tx.sb"
  | "mail.jornaldavolta.sb"
  | "srv-jan-stage.sb"
  | "srv-saude-sync.sb"
  | "srv-draga-09.sb"
  | "srv-clara-ops.sb";

export type CharacterId =
  | "helena"
  | "lia"
  | "mauro"
  | "joana"
  | "nina"
  | "viana"
  | "dario"
  | "otavio"
  | "sergio"
  | "tereza"
  | "rui"
  | "renato";

export type PassiveCheckDef = Readonly<{
  id: string;
  trigger: string; // e.g., "file:porto-07_r4.ods", "site:janela.santabruma.sb", "clue:clock_skew"
  skill: SkillId;
  difficulty: number;
  text: string;
  archetypeOnly?: ArchetypeId;
  unlocksThought?: ThoughtId;
  unlocksClue?: string;
}>;

export type ToolDef = Readonly<{
  id: ToolId;
  name: string;
  subtitle: string;
  cost: number;
  starter?: boolean;
  interfaceMode: "app" | "cli" | "integrated";
  appName?: string;
  cliCommand?: string;
  description: string;
  usageHint: string;
}>;

export type ServerFileDef = Readonly<{
  name: string;
  folder: "Fontes" | "Trabalho" | "Arquivo";
  body: string;
  access: "livre" | "protegido" | "sistema";
  clueId?: string;
  audioId?: string;
  audioLabel?: string;
  audioDuration?: string;
  exif?: Record<string, string>;
  hexPayload?: string;
  decodedText?: string;
  diffAgainst?: { label: string; original: string; altered: string };
  lockedByHash?: string; // hash target id for Chaveiro
}>;

export type ServerLogDef = Readonly<{
  time: string;
  pid: number;
  text: string;
  clueId?: string;
  skewMinutes?: number;
}>;

export type ServerDef = Readonly<{
  id: ServerId;
  name: string;
  ip: string;
  zone: "Local" | "Público" | "Municipal" | "Corporativo" | "Restrito";
  description: string;
  ports: readonly string[];
  pivotFrom?: ServerId;
  discoveredByDefault?: boolean;
  unlockedByDefault?: boolean;
  heatCost: number; // Daytime base heat; Night is halved
  accessHint: string;
  passwordClues?: readonly string[]; // valid passwords/tokens that unlock via Terminal or Chaveiro
  requiredClue?: string; // e.g., sergio_2fa or staging_creds
  requiredTool?: ToolId;
  files: readonly ServerFileDef[];
  logs: readonly ServerLogDef[];
}>;

export type HashTargetDef = Readonly<{
  id: string;
  label: string;
  server: ServerId;
  hashPreview: string;
  hint: string;
  acceptedKeywords: readonly string[]; // case-insensitive substrings / combinations
  unlocksClue: string;
  unlocksServer?: ServerId;
  decryptedPreview: string;
}>;

export type WebsiteSnapshot = Readonly<{
  date: string;
  title: string;
  body: string;
  diffHighlight?: string;
}>;

export type WebsiteRecord = Readonly<{
  id: string;
  title: string;
  meta: string;
  body: string;
  clueId?: string;
  minDay?: number;
  tags: readonly string[];
}>;

export type WebsiteDef = Readonly<{
  domain: string;
  title: string;
  category: "Portal" | "Arquivo" | "Imprensa" | "Porto" | "Empresa" | "Submundo" | "Pessoal" | "Saúde" | "Clima" | "Webmail";
  tagline: string;
  searchable: boolean;
  searchPlaceholder?: string;
  htmlComment?: string;
  exif?: Record<string, string>;
  liveBody: string;
  records: readonly WebsiteRecord[];
  archivedSnapshot?: WebsiteSnapshot;
  clueOnVisit?: string;
  clueOnInspect?: string;
  clueOnDiff?: string;
  discoveredByDefault?: boolean;
}>;

export type CheckModifierRule = Readonly<{
  label: string;
  value: number;
  clue?: string;
  tool?: ToolId;
  thought?: ThoughtId;
  line?: LineId;
  phase?: Phase;
}>;

export type DialogueCheckDef = Readonly<{
  id: string;
  character: CharacterId;
  kind: "white" | "red";
  skill: SkillId;
  target: number;
  label: string;
  prompt: string;
  archetypeOnly?: ArchetypeId;
  // Lines this check can be attempted from. Defaults to the player's own.
  lines?: readonly LineId[];
  // The prompt itself tells the contact who is really writing.
  revealsIdentity?: boolean;
  requiresTool?: ToolId;
  requiresClue?: string;
  modifiers: readonly CheckModifierRule[];
  onSuccess: {
    reply: string;
    moodCue: string;
    toneCue?: string;
    innerVoice: { skill: SkillId; text: string };
    unlocksClue?: string;
    unlocksServer?: ServerId;
    unlocksDevice?: DeviceId;
    unlocksThought?: ThoughtId;
    trustDelta?: number;
    suspicionDelta?: number;
    fearDelta?: number;
    moraleDelta?: number;
    xp?: number;
    flag?: string;
  };
  onFailure: {
    reply: string;
    moodCue: string;
    toneCue?: string;
    innerVoice: { skill: SkillId; text: string };
    trustDelta?: number;
    suspicionDelta?: number;
    fearDelta?: number;
    heatDelta?: number;
    moraleDelta?: number;
    blocksOnRedFail?: boolean;
    warnsViana?: boolean;
  };
}>;

export type QuickTopicDef = Readonly<{
  id: string;
  character: CharacterId;
  label: string;
  prompt: string;
  requiresClue?: string;
  minDay?: number;
  reply: string;
  moodCue: string;
  toneCue?: string;
  audioId: string;
  innerVoice?: { skill: SkillId; text: string; audioId?: string };
  trustDelta?: number;
  suspicionDelta?: number;
  fearDelta?: number;
  unlocksClue?: string;
  unlocksThought?: ThoughtId;
  xp?: number;
}>;

export type CharacterDef = Readonly<{
  id: CharacterId;
  name: string;
  handle: string;
  role: string;
  avatarColor: string;
  activePhases: readonly Phase[];
  channel: "mensagens" | "email" | "cais" | "farol";
  unlockedByDefault?: boolean;
  unlockedByClue?: string;
  startingTrust: number;
  startingSuspicion: number;
  startingFear: number;
  aiSystemPrompt: string;
  knownFacts: readonly string[];
  hiddenSecrets: readonly string[];
  allowedActions: readonly string[];
  initialMessages: readonly Readonly<{
    id: string;
    from: "npc" | "player" | "owner";
    device: DeviceId;
    time: string;
    text: string;
    attachmentClue?: string;
    audioId?: string;
    isVoiceNote?: boolean;
    audioLabel?: string;
    audioDuration?: string;
  }>[];
}>;

export type SideGigResolution = Readonly<{
  id: string;
  label: string;
  tone: "limpo" | "submundo" | "comunidade";
  cashDelta?: number;
  heatDelta?: number;
  moraleDelta?: number;
  xpBonus?: number;
  feedback: string;
}>;

export type SideGigDef = Readonly<{
  id: string;
  dayAvailable: number;
  title: string;
  client: string;
  payout: number;
  xp: number;
  summary: string;
  briefing: string;
  recommendedTools: readonly ToolId[];
  question: string;
  options: readonly Readonly<{ id: string; label: string; correct: boolean; feedback: string }>[];
  resolutions?: readonly SideGigResolution[];
  requiredClues?: readonly string[];
  rewards: {
    unlocksClues: readonly string[];
    unlocksServers?: readonly ServerId[];
    unlocksWebsites?: readonly string[];
    unlocksThought?: ThoughtId;
    debriefNote: string;
  };
}>;

export type DeductionChapterDef = Readonly<{
  id: string;
  number: string;
  title: string;
  summary: string;
  findings: readonly import("./board.ts").Finding[];
  xpReward: number;
  unlockAnyClues?: readonly string[];
  lockedTeaser?: string;
}>;

export type EndingId =
  | "luz_no_cais"
  | "verdade_cinzas"
  | "sem_protecao"
  | "edicao_controlada"
  | "acordo_mare"
  | "desvinculado";

export type EndingDef = Readonly<{
  id: EndingId;
  title: string;
  tone: "triunfo" | "pirrico" | "frio" | "armadilha" | "corrupto" | "tragedia";
  headline: string;
  epilogue: readonly string[];
}>;
