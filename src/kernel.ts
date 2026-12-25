import { leadText, sources, type InvestigatorTurn } from "./ai/investigator.ts";
import { evidence, isEvidence, type Finding } from "./case/board.ts";
import {
  archetypeMap,
  archetypes,
  consumableMap,
  gearMap,
  roll2d6,
  rollChance,
  skillMap,
  skills,
  thoughtMap,
  type ArchetypeId,
  type CheckModifier,
  type ConsumableId,
  type GearId,
  type RollResult,
  type SkillId,
  type ThoughtId,
} from "./rpg/skills.ts";
import {
  characterMap,
  charactersCatalog,
  checkMap,
  dialogueChecksCatalog,
  quickTopicsCatalog,
} from "./case/characters.ts";
import {
  aliasOf,
  deviceOf,
  isLineId,
  lineContact,
  lineLabel,
  mailAliasesCatalog,
  mailLine,
  parseThreadKey,
  remoteDevicesCatalog,
  threadKey,
  type RemoteDeviceId,
} from "./case/devices.ts";
import {
  dayBeats,
  deductionChaptersCatalog,
  endingsCatalog,
  passiveChecksCatalog,
  sideGigsCatalog,
} from "./case/gigs_and_deduction.ts";
import {
  randomEventsCatalog,
  type RandomEventDef,
} from "./case/voices_and_events.ts";
import {
  innerMonologuesCatalog,
  type InnerMonologueDef,
} from "./case/absurd_monologues.ts";
export type { InnerMonologueDef } from "./case/absurd_monologues.ts";
import {
  intelDropMap,
  officeUpgradeMap,
  retainerMap,
  toolUpgradeMap,
  type IntelBuyerId,
  type OfficeUpgradeId,
  type RetainerId,
  type ToolUpgradeId,
} from "./case/economy.ts";
import {
  hashTargets,
  serverMap,
  serversCatalog,
  toolMap,
  toolsCatalog,
} from "./case/servers.ts";
import { websiteMap, websitesCatalog } from "./case/websites.ts";
import {
  phases,
  type CharacterId,
  type DeviceId,
  type DialogueCheckDef,
  type EndingId,
  type LineId,
  type Phase,
  type QuickTopicDef,
  type ServerFileDef,
  type ServerId,
  type ToolId,
} from "./case/types.ts";
import {
  CLUE_VOICE_FOLLOWUP_RANGE_MS,
  IMMEDIATE_DAY1_NPCS,
  STAGGERED_DAY1_ARRIVALS,
  computeReplyDelayMs,
  proactivePingsCatalog,
  randomIntRange,
  type ReplyKind,
  type ReplyTimingResult,
} from "./case/live_comms.ts";
import { worldEvents } from "./ai/world-context.ts";
import {
  defaultAiProvider,
  initiativeCooldownMs,
  initiativeReadingMs,
  maxInvestigatorDefaultSources,
  maxInvestigatorHistory,
  maxInvestigatorSources,
  maxInvestigatorStoredHistory,
  minInitiativeSources,
  maxNpcAttachedClues,
  maxNpcElsewhere,
  maxNpcElsewhereConversations,
  maxNpcElsewhereEntryChars,
  maxNpcHistory,
  maxNpcHistoryEntryChars,
  maxNpcMessageChars,
  maxNpcSubjectChars,
} from "./ai/npc-bridge-contract.ts";
import {
  respondOffline,
  type NpcEngine,
  type NpcHistoryEntry,
  type NpcTurnRequest,
  type NpcTurnResponse,
} from "./ai/npc-contracts.ts";

export { phases };
export type { AliasId } from "./case/types.ts";
export type {
  ArchetypeId,
  CharacterId,
  ConsumableId,
  DeviceId,
  EndingId,
  GearId,
  IntelBuyerId,
  LineId,
  OfficeUpgradeId,
  Phase,
  RandomEventDef,
  RetainerId,
  RollResult,
  ServerId,
  SkillId,
  ThoughtId,
  ToolId,
  ToolUpgradeId,
};

export const saveKey = "desktop-dossie.tabela-zero.v1";
export type SaveSlotId = "autosave" | "slot1" | "slot2" | "slot3";
export const saveSlotKey = (slot: SaveSlotId) =>
  slot === "autosave" ? `${saveKey}.autosave` : `${saveKey}.${slot}`;
export type GameSettings = {
  fontScale: "normal" | "large";
  sfxVol: number;
  rainVol: number;
  voiceVol: number;
  autoPlayVoice: boolean;
};
export type LedgerEntry = {
  id: number;
  day: number;
  phase: Phase;
  label: string;
  amount: number;
  balanceAfter: number;
};
export const folders = ["Fontes", "Trabalho", "Arquivo"] as const;
export type Folder = (typeof folders)[number];
export type Host = ServerId;

export type WorkFile = {
  id: number;
  name: string;
  body: string;
  folder: Exclude<Folder, "Fontes">;
};

export type MachineLog = {
  time: string;
  pid: number;
  text: string;
  clueId?: string;
  workId?: number;
};

export type MachineState = {
  folder: Folder;
  back: Folder[];
  forward: Folder[];
  work: WorkFile[];
  nextFile: number;
  online: boolean;
  nextPid: number;
  disk: ServerFileDef[];
  log: MachineLog[];
};

export type FluxEntry = {
  id: number;
  day: number;
  phase: Phase;
  kind: "passive" | "roll" | "thought" | "shivers" | "system";
  skill?: SkillId;
  title: string;
  text: string;
  roll?: RollResult;
  audioId?: string;
};

export type ChatMessage = {
  clueId?: string;
  id: string;
  from: "npc" | "player" | "owner" | "system";
  subject?: string;
  time: string;
  text: string;
  moodCue?: string;
  roll?: RollResult;
  audioId?: string;
  isVoiceNote?: boolean;
  audioLabel?: string;
  audioDuration?: string;
};

export type NpcRuntime = {
  trust: number;
  suspicion: number;
  fear: number;
  blocked: boolean;
  unread: boolean;
  // A borrowed line where the contact learned who is really writing.
  revealed?: boolean;
  messages: ChatMessage[];
};

export type ScheduledCommsItem =
  | {
      kind: "unlock_contact";
      triggered?: boolean;
      id: string;
      character: CharacterId;
      remainingMs: number;
    }
  | {
      kind: "initial_followup";
      id: string;
      character: CharacterId;
      messageId: string;
      remainingMs: number;
    }
  | {
      kind: "proactive_ping";
      id: string;
      pingId: string;
      character: CharacterId;
      remainingMs: number;
    };

export type DesktopNotification = {
  id: string;
  kind: "message" | "email" | "contact" | "alert" | "bico" | "thought";
  title: string;
  subtitle: string;
  preview: string;
  characterId?: CharacterId;
  channel?: string;
  line?: LineId;
  targetApp?: "Mensagens" | "Acesso Remoto" | "Correio" | "Bicos" | "Ficha RPG" | "Terminal" | "Loja" | "Íris";
  urgent?: boolean;
};

export type PreparedFreeMessage = {
  req: NpcTurnRequest;
  timing: ReplyTimingResult;
};

export type PendingDialogueCheck = {
  checkId: string;
  line: LineId;
  characterId: CharacterId;
  roll: RollResult;
  stamp: string;
};

export type { ReplyKind, ReplyTimingResult };

export type PinRelation =
  | "Hipótese"
  | "Confirma"
  | "Contradiz"
  | "Mesma Pessoa"
  | "Paga"
  | "Coage"
  | "Encobre";

export type PinCard = {
  id: string;
  title: string;
  source: string;
  excerpt: string;
  category: "prova" | "log" | "chat" | "site" | "nota";
  x: number;
  y: number;
};

export type PinLink = {
  id: string;
  from: string;
  to: string;
  relation: PinRelation;
};

const sourceClues = new Map<string, string>([
  ["card_briefing", "briefing_helena"],
  ["card_lia_sos", "lia_sos_decoded"],
  ["comparador_porto_07", "diff_r4_r5"],
  ["comparador_saude_2021", "otavio_diff_2021"],
]);
for (const server of serversCatalog) {
  for (const file of server.files) {
    if (file.clueId) sourceClues.set(`file_${server.id}_${file.name}`, file.clueId);
  }
}
for (const site of websitesCatalog) {
  for (const row of site.records) {
    if (row.clueId) sourceClues.set(`site_${site.domain}_${row.id}`, row.clueId);
  }
}
for (const gig of sideGigsCatalog) {
  const primary = gig.rewards.unlocksClues.find(isEvidence);
  if (primary) sourceClues.set(`card_${gig.id}`, primary);
}

export type ThoughtProgress = {
  status: "locked" | "available" | "researching" | "completed";
  phasesDone: number;
};

export type WhiteCheckLock = {
  locked: boolean;
  skillLevelAtFail: number;
  clueCountAtFail: number;
};

export type DossierRecipient = "mp" | "chuva" | "helena" | "viana_bribe";

const fold = (s: string) => s.normalize("NFC").toLowerCase();
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
const validName = (name: string) => /^[\p{L}\d][\p{L}\d._-]{0,47}$/u.test(name);
const folderByName = (name: string) =>
  folders.find((f) => fold(f) === fold(name));

export const terminalCommands = [
  ["ajuda", "Listar comandos disponíveis no terminal"],
  ["status", "Ver Dia, Turno, Calor, Proxy e host atual"],
  ["tools", "Inventário de utilitários CLI e apps instalados"],
  ["hosts", "Listar hosts descobertos, IPs, portas e estado"],
  ["scan", "Varrer rede / VLAN com NetMap (alias: nmap)"],
  ["connect", "HOST [SENHA] · Conectar/desbloquear servidor (alias: ssh)"],
  ["chaveiro", "[--list | ALVO PALAVRA] · Quebrar hash OSINT (CLI)"],
  ["proxy", "[status|on|off] · Tormenta ProxyChain 3 saltos (CLI)"],
  ["ghosttrace", "Apagar rastros e neutralizar Expurgo (alias: wipe-log)"],
  ["exif", "ARQUIVO|DOMINIO · Metadados EXIF e HTML oculto (CLI)"],
  ["listar", "Listar arquivos da pasta atual (alias: ls)"],
  ["pasta", "PASTA · Ir para Fontes, Trabalho ou Arquivo (alias: cd)"],
  ["voltar", "Voltar à pasta anterior"],
  ["ler", "ARQUIVO · Ler conteúdo (alias: cat)"],
  ["buscar", "TERMO · Buscar nesta pasta (alias: grep)"],
  ["diff", "ARQUIVO · Comparar versão com Comparador"],
  ["hexdump", "ARQUIVO · Decodificar hex com Espectro"],
  ["correlate", "HOST_A HOST_B · Cruzar logs com Traço"],
  ["clone", "mauro|corvo · Clonar token com Clonador"],
  ["spoof-ais", "Desviar Draga Maré-IX (em srv-draga-09.sb)"],
  ["expurgo-kill", "Neutralizar bloqueio civil (em srv-clara-ops.sb)"],
  ["criar", "NOME TEXTO · Criar nota em Trabalho/Arquivo"],
  ["editar", "NOME TEXTO · Editar nota local"],
  ["logs", "Listar eventos do servidor atual"],
  ["open", "APP · Abrir aplicativo gráfico instalado"],
  ["clear", "Limpar buffer do terminal (alias: limpar)"],
] as const;

export class VirtualMachine {
  id: ServerId;
  state: MachineState;
  clipboard?: WorkFile;

  constructor(id: ServerId) {
    const def = serverMap[id];
    this.id = id;
    this.state = {
      folder: "Fontes",
      back: [],
      forward: [],
      work: [],
      nextFile: 1,
      online: true,
      nextPid: 500,
      disk: [...def.files],
      log: def.logs.map((l) => ({ ...l })),
    };
  }

  navigate(folder: Folder) {
    if (!this.state.online || this.state.folder === folder) return;
    this.state.back = [...this.state.back.slice(-31), this.state.folder];
    this.state.forward = [];
    this.state.folder = folder;
  }

  history(forward: boolean) {
    if (!this.state.online) return;
    const next = (forward ? this.state.forward : this.state.back).pop();
    if (next) {
      (forward ? this.state.back : this.state.forward).push(this.state.folder);
      this.state.folder = next;
    }
  }

  get working() {
    return this.state.work.filter((f) => f.folder === this.state.folder);
  }

  record(text: string, clueId?: string, workId?: number) {
    const pid = this.state.nextPid++;
    const now = new Date();
    const t = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
    this.state.log.push({ time: t, pid, text, clueId, workId });
  }

  change(args: {
    op: "criar" | "editar" | "renomear" | "mover" | "copiar";
    name: string;
    target?: string;
    body?: string;
  }): { error: string; file?: WorkFile } {
    const s = this.state;
    if (!s.online) return { error: "Máquina desligada" };
    if (s.folder === "Fontes") return { error: "Fontes somente para leitura" };
    const { op, name, target = "", body = "" } = args;
    const source = this.working.find((f) => fold(f.name) === fold(name));
    if (op !== "criar" && !source) return { error: "Arquivo ausente" };
    const destFolder = op === "mover" ? folderByName(target) : s.folder;
    if (!destFolder || destFolder === "Fontes")
      return { error: "Pasta inválida (use Trabalho ou Arquivo)" };
    const finalName = op === "renomear" || op === "copiar" ? target : name;
    if (!validName(finalName))
      return { error: "Use até 48 letras, números, ., _ ou - sem espaços" };
    if (body.length > 4000) return { error: "Limite de 4.000 caracteres" };

    const collision = s.work.some(
      (f) =>
        f.folder === destFolder &&
        fold(f.name) === fold(finalName) &&
        f.id !== (op === "editar" || op === "renomear" || op === "mover" ? source?.id : -1),
    );
    if (collision && op !== "editar") return { error: "Já existe arquivo com esse nome" };

    if (op === "criar") {
      if (s.work.length >= 120) return { error: "Limite de 120 arquivos" };
      const file: WorkFile = {
        id: s.nextFile++,
        name: finalName,
        body,
        folder: destFolder,
      };
      s.work.push(file);
      this.record(`Criado ${destFolder}/${file.name}`, undefined, file.id);
      return { error: "", file };
    }
    if (op === "editar") {
      source!.body = body;
      this.record(`Editado ${source!.folder}/${source!.name}`, undefined, source!.id);
      return { error: "", file: source! };
    }
    if (op === "renomear") {
      const old = source!.name;
      source!.name = finalName;
      this.record(`Renomeado ${old} → ${finalName}`, undefined, source!.id);
      return { error: "", file: source! };
    }
    if (op === "mover") {
      source!.folder = destFolder;
      this.record(`Movido ${source!.name} → ${destFolder}`, undefined, source!.id);
      return { error: "", file: source! };
    }
    // copiar
    if (s.work.length >= 120) return { error: "Limite de 120 arquivos" };
    const copy: WorkFile = {
      id: s.nextFile++,
      name: finalName,
      body: source!.body,
      folder: destFolder,
    };
    s.work.push(copy);
    this.record(`Copiado ${source!.name} → ${copy.name}`, undefined, copy.id);
    return { error: "", file: copy };
  }

  copy(id: number) {
    const f = this.working.find((x) => x.id === id);
    if (!f) return false;
    this.clipboard = { ...f };
    return true;
  }

  paste(name = this.clipboard?.name) {
    if (!this.clipboard || !name) return { error: "Nada para colar" };
    return this.change({ op: "criar", name, body: this.clipboard.body });
  }
}

export class Game {
  // Campaign setup & clock
  started = false;
  archetype: ArchetypeId = "forense";
  day = 1;
  phaseIndex = 0; // 0 Manhã, 1 Tarde, 2 Noite
  ending: EndingId | null = null;
  crisisMode: "health" | "morale" | null = null;
  dailyModal: {
    day: number;
    headline: string;
    subhead: string;
    notes: string[];
  } | null = null;

  // RPG stats (Disco Elysium)
  baseSkills: Record<SkillId, number>;
  xp = 0;
  level = 1;
  skillPoints = 2; // Start with 2 free points to customize right away!
  health = 4;
  maxHealth = 4;
  morale = 4;
  maxMorale = 4;
  tempSkillMods: Partial<Record<SkillId, number>> = {};
  ownedGear: GearId[] = [];
  equippedGear: Partial<Record<"mesa" | "vestuario" | "bolso", GearId>> = {};
  consumables: Record<ConsumableId, number> = {
    cafe_cais: 1,
    camomila: 1,
    uisque_barato: 0,
    cigarro_paraguaio: 0,
  };
  thoughts: Record<ThoughtId, ThoughtProgress>;
  flux: FluxEntry[] = [];
  private nextFluxId = 1;
  triggeredPassives = new Set<string>();

  // Economy, Bills, Heat & Tools
  cash = 450;
  heat = 5;
  expurgoActive = false;
  proxyEnabled = false;
  proxyCharges = 0;
  billsPaid: Record<number, boolean> = {};
  unpaidBillCount = 0;
  ownedTools = new Set<ToolId>(["netmap"]);
  crackedHashes = new Set<string>();
  decodedFiles = new Set<string>();
  private forensicFindings = new Set<string>();
  completedGigs = new Set<string>();
  flags = new Set<string>();

  // World & Servers & Websites
  machines: Record<ServerId, VirtualMachine>;
  discoveredServers = new Set<ServerId>();
  unlockedServers = new Set<ServerId>();
  discoveredWebsites = new Set<string>();
  visitedWebsites = new Set<string>();
  discoveredClues = new Set<string>();
  unlockedDevices = new Set<DeviceId>();

  // Characters & Checks. `npcs` is the player's own line. Every borrowed
  // machine or forged address keeps a separate relationship in `threads`.
  npcs: Record<CharacterId, NpcRuntime>;
  threads: Record<string, NpcRuntime> = {};
  unlockedNpcs = new Set<CharacterId>();
  completedChecks = new Set<string>();
  failedRedChecks = new Set<string>();
  whiteCheckLocks: Record<string, WhiteCheckLock> = {};

  // Evidence board
  pinCards: PinCard[] = [];
  archivedCards: PinCard[] = [];
  examined = new Set<string>();
  investigatorHistory: NpcHistoryEntry[] = [];
  investigating = false;
  // Sources Íris already raised or discussed, so she never nags about them.
  irisRaised = new Set<string>();
  irisUnread = false;
  private irisCooldownMs = 0;
  private irisThinking = false;
  private initiativeRun = 0;
  pinLinks: PinLink[] = [];
  solvedChapters = new Set<string>();
  finalDelivery: {
    recipient: DossierRecipient;
    protectJoana: boolean;
    protectMauro: boolean;
    ending: EndingId;
  } | null = null;

  // Optional AI provider configuration (stays offline unless explicitly toggled on)
  aiConfig: { enabled: boolean; model: string; provider: "openrouter" | "mistral" } = {
    enabled: false,
    model: "", // Use the configured native default unless the player overrides it.
    provider: defaultAiProvider,
  };

  // Interactive Random Events, Inner Monologues, Tactile Forensics & QoL Settings
  activeEvent: RandomEventDef | null = null;
  seenEvents = new Set<string>();
  activeMonologue: InnerMonologueDef | null = null;
  queuedMonologues: string[] = [];
  seenMonologues = new Set<string>();
  personalMemories: string[] = [];
  comparadorSolved = new Set<string>();
  settings: GameSettings = {
    fontScale: "normal",
    sfxVol: 0.7,
    rainVol: 0.5,
    voiceVol: 0.85,
    autoPlayVoice: true,
  };
  askedTopics = new Set<string>();

  // Deep Economy: Ledger, Office & Tool Mk.II Upgrades, Retainers, Brokerage, Outages, Loan Shark, Vice
  ledger: LedgerEntry[] = [];
  private nextLedgerId = 1;
  officeUpgrades = new Set<OfficeUpgradeId>();
  toolUpgrades = new Set<ToolUpgradeId>();
  activeRetainers = new Set<RetainerId>();
  brokeredIntel = new Set<string>();
  fiberCut = false;
  pierWifiActive = false;
  powerSaverMode = false;
  loanPrincipal = 0;
  loanDue = 0;
  loanDefaulted = false;
  viceUses = 0;

  // Live dynamic comms & OS notifications
  scheduledComms: ScheduledCommsItem[] = [];
  triggeredPings = new Set<string>();
  pingCooldownMs = 0;
  pendingNotifications: DesktopNotification[] = [];
  private nextNotifId = 1;

  constructor(archetypeId: ArchetypeId = "forense") {
    this.baseSkills = Object.fromEntries(
      skills.map((s) => [s.id, 2]),
    ) as Record<SkillId, number>;
    this.thoughts = Object.fromEntries(
      Object.keys(thoughtMap).map((id) => [
        id,
        { status: "locked", phasesDone: 0 },
      ]),
    ) as Record<ThoughtId, ThoughtProgress>;
    this.machines = Object.fromEntries(
      serversCatalog.map((s) => [s.id, new VirtualMachine(s.id)]),
    ) as Record<ServerId, VirtualMachine>;
    const immediateSet = new Set<CharacterId>(IMMEDIATE_DAY1_NPCS);
    this.npcs = Object.fromEntries(
      charactersCatalog.map((c) => {
        const isImmediate = immediateSet.has(c.id);
        return [
          c.id,
          {
            trust: c.startingTrust,
            suspicion: c.startingSuspicion,
            fear: c.startingFear,
            blocked: false,
            unread:
              isImmediate && c.initialMessages.some((m) => m.device === "detetive"),
            messages: isImmediate
              ? c.initialMessages
                  .filter((m) => m.device === "detetive")
                  .map((m) => this.cloneInitialMessage(m))
              : [],
          },
        ];
      }),
    ) as Record<CharacterId, NpcRuntime>;

    for (const s of serversCatalog) {
      if (s.discoveredByDefault) this.discoveredServers.add(s.id);
      if (s.unlockedByDefault) this.unlockedServers.add(s.id);
    }
    for (const w of websitesCatalog) {
      if (w.discoveredByDefault) this.discoveredWebsites.add(w.domain);
    }
    this.unlockedDevices.add("detetive");
    this.unlockedDevices.add("lia_phone");
    for (const c of charactersCatalog) {
      if (immediateSet.has(c.id)) this.unlockedNpcs.add(c.id);
    }

    this.applyArchetype(archetypeId);
    this.unlockClue("briefing_helena", false);
    this.seedBoard();
  }

  private cloneInitialMessage(
    m: (typeof charactersCatalog)[number]["initialMessages"][number],
  ): ChatMessage {
    return {
      id: m.id,
      from: m.from,
      time: m.time,
      text: m.text,
      ...(m.audioId ? { audioId: m.audioId } : {}),
      ...(m.isVoiceNote ? { isVoiceNote: m.isVoiceNote } : {}),
      ...(m.audioLabel ? { audioLabel: m.audioLabel } : {}),
      ...(m.audioDuration ? { audioDuration: m.audioDuration } : {}),
    };
  }

  canUseLine(line: LineId): boolean {
    return aliasOf(line)
      ? this.ownedTools.has("correio")
      : this.unlockedDevices.has(line as DeviceId);
  }

  // A forged address can only write to people the investigator has met. A
  // borrowed machine brings its own address book.
  contactsOn(line: LineId): CharacterId[] {
    if (line === "detetive") return [...this.unlockedNpcs];
    return (deviceOf(line)?.contacts ??
      aliasOf(line)?.recipients.filter((c) => this.unlockedNpcs.has(c.character)) ??
      []
    ).map((c) => c.character);
  }

  thread(line: LineId, characterId: CharacterId): NpcRuntime {
    if (line === "detetive") return this.npcs[characterId];
    const key = threadKey(line, characterId);
    const existing = this.threads[key];
    if (existing) return existing;
    const contact = lineContact(line, characterId);
    if (!contact) throw new Error(`${characterId} is not reachable from ${line}`);
    const char = characterMap[characterId];
    const messages: ChatMessage[] = [
      ...char.initialMessages
        .filter((m) => m.device === line)
        .map((m) => this.cloneInitialMessage(m)),
      ...(contact.history ?? []).map((m) => ({ ...m })),
    ];
    const last = messages.at(-1);
    return (this.threads[key] = {
      trust: contact.stance?.trust ?? char.startingTrust,
      suspicion: contact.stance?.suspicion ?? char.startingSuspicion,
      fear: contact.stance?.fear ?? char.startingFear,
      blocked: false,
      unread: last?.from === "npc" && last.time.startsWith("Dia 1"),
      messages,
    });
  }

  unreadOn(line: LineId): number {
    if (!this.canUseLine(line)) return 0;
    return this.contactsOn(line).filter((id) => this.thread(line, id).unread).length;
  }

  get remoteUnread(): number {
    return remoteDevicesCatalog.reduce((n, d) => n + this.unreadOn(d.id), 0);
  }

  get mailUnread(): number {
    return mailAliasesCatalog.reduce((n, a) => n + this.unreadOn(mailLine(a.id)), 0);
  }

  checksOn(line: LineId, characterId: CharacterId): DialogueCheckDef[] {
    return dialogueChecksCatalog.filter(
      (chk) => chk.character === characterId && this.isCheckOffered(chk, line),
    );
  }

  private isCheckOffered(chk: DialogueCheckDef, line: LineId): boolean {
    return (
      (chk.lines ?? ["detetive"]).includes(line) &&
      (!chk.archetypeOnly || chk.archetypeOnly === this.archetype) &&
      (!chk.requiresClue || this.discoveredClues.has(chk.requiresClue)) &&
      (line === "detetive" ||
        !this.thread(line, chk.character).revealed ||
        Boolean(chk.revealsIdentity))
    );
  }

  // The contact stops answering this line only. Other lines are unaffected.
  private burnDisguise(line: LineId, characterId: CharacterId) {
    const state = this.thread(line, characterId);
    if (line === "detetive" || state.revealed || state.blocked) return;
    state.blocked = true;
    const name = characterMap[characterId].name.split(" ")[0];
    const speaker = lineContact(line, characterId)!.speakAs;
    state.messages.push({
      id: `burn-${Date.now()}-${Math.random()}`,
      from: "system",
      time: `Dia ${this.day} · ${this.phase}`,
      text: `${name} não acredita mais que você é ${speaker} e parou de responder.`,
    });
    this.pushFlux({
      kind: "system",
      skill: "camaleao",
      title: `Disfarce queimado · ${name}`,
      text: `${name} não responde mais a ${lineLabel(line)}. As outras linhas continuam abertas.`,
    });
  }

  get phase(): Phase {
    return phases[this.phaseIndex];
  }

  get currentBeat() {
    return dayBeats[Math.min(this.day - 1, dayBeats.length - 1)];
  }

  get totalCluesCount() {
    return this.discoveredClues.size;
  }

  applyArchetype(id: ArchetypeId) {
    const def = archetypes.find((a) => a.id === id) ?? archetypes[0];
    this.archetype = def.id;
    for (const s of skills) {
      const base = def.attributes[s.attribute];
      const extra = def.bonuses[s.id] ?? 0;
      this.baseSkills[s.id] = base + extra;
    }
    this.maxHealth = def.maxHealth;
    this.health = def.maxHealth;
    this.maxMorale = def.maxMorale;
    this.morale = def.maxMorale;

    if (!this.started) {
      this.ownedTools = new Set(["netmap"]);
      for (const tool of def.startingTools) this.ownedTools.add(tool);
      this.consumables = { cafe_cais: 1, camomila: 1, uisque_barato: 0 };
      for (const [cid, qty] of Object.entries(def.startingConsumables)) {
        const key = cid as ConsumableId;
        this.consumables[key] = (this.consumables[key] ?? 0) + (qty ?? 0);
      }
      for (const tid of Object.keys(this.thoughts) as ThoughtId[]) {
        this.thoughts[tid] = { status: "locked", phasesDone: 0 };
      }
      for (const tid of def.startingThoughts) {
        this.thoughts[tid] = { status: "available", phasesDone: 0 };
      }
      this.heat = 5 + (def.startingHeatBonus ?? 0);
    }

    const localDisk = this.machines["estacao-local"].state.disk;
    const personalName = "sobre-mim-sala-304.txt";
    const personalEntry = {
      name: personalName,
      folder: "Fontes" as const,
      kind: "nota" as const,
      summary: `Dossiê pessoal · ${def.epithet} (por que você está na Sala 304)`,
      content: def.personalFileText,
    };
    const existingIdx = localDisk.findIndex((f) => f.name === personalName);
    if (existingIdx >= 0) localDisk[existingIdx] = personalEntry;
    else localDisk.push(personalEntry);
  }

  get maxResearchingThoughts(): number {
    return this.officeUpgrades.has("ssd_ram_extra") ? 4 : 3;
  }

  getHeatSurgeMultiplier(): number {
    if (this.heat >= 60) return 1.5;
    if (this.heat >= 40) return 1.25;
    return 1.0;
  }

  getEffectivePrice(baseCost: number): number {
    const discount = archetypeMap[this.archetype].shopDiscount ?? 0;
    return Math.round(baseCost * this.getHeatSurgeMultiplier() * (1 - discount));
  }

  recordCash(delta: number, label: string) {
    if (delta === 0) return;
    this.cash = Math.max(0, this.cash + delta);
    this.ledger.unshift({
      id: this.nextLedgerId++,
      day: this.day,
      phase: this.phase,
      label,
      amount: delta,
      balanceAfter: this.cash,
    });
    if (this.ledger.length > 60) this.ledger.length = 60;
    if (this.started && this.cash < 180) {
      this.queueMonologue("mono_boleto_vermelho");
    }
  }

  startCampaign(archetypeId?: ArchetypeId, rng: () => number = Math.random) {
    if (archetypeId) this.applyArchetype(archetypeId);
    if (this.started) return;
    this.started = true;
    const def = archetypeMap[this.archetype];
    this.recordCash(300, "Adiantamento · Jornal da Volta (Helena Prado)");
    this.pushFlux({
      kind: "shivers",
      skill: "espirito",
      title: "Dia 1 · Manhã em Santa Bruma",
      text: dayBeats[0].shiversLine,
      audioId: "day_beat_1",
    });
    this.pushFlux({
      kind: "passive",
      skill: def.signatureSkill,
      title: `${def.epithet} · Expediente Aberto`,
      text: `Helena pagou R$ 300 adiantado e jogou o celular de Lia Vidal na sua mesa. Comece em Arquivos. Converse com Íris no Mural sobre o que descobriu.`,
    });
    this.queueMonologue(`mono_awake_${this.archetype}`);
    this.queueMonologue("mono_dinheiro_dignidade");
    this.scheduleInitialDay1Arrivals(rng);
    this.pingCooldownMs = 60_000;
  }

  private scheduleInitialDay1Arrivals(rng: () => number = Math.random) {
    for (const spec of STAGGERED_DAY1_ARRIVALS) {
      if (this.unlockedNpcs.has(spec.character)) continue;
      if (
        this.scheduledComms.some(
          (item) => item.kind === "unlock_contact" && item.character === spec.character,
        )
      ) {
        continue;
      }
      this.scheduledComms.push({
        kind: "unlock_contact",
        id: `unlock-${spec.character}`,
        character: spec.character,
        remainingMs: randomIntRange(spec.minDelayMs, spec.maxDelayMs, rng),
      });
    }
  }

  pushNotification(n: Omit<DesktopNotification, "id">) {
    this.pendingNotifications.push({
      id: `notif-${this.nextNotifId++}`,
      ...n,
    });
    if (this.pendingNotifications.length > 24) {
      this.pendingNotifications = this.pendingNotifications.slice(-24);
    }
  }

  drainNotifications(): DesktopNotification[] {
    if (!this.pendingNotifications.length) return [];
    const items = [...this.pendingNotifications];
    this.pendingNotifications = [];
    return items;
  }

  hasPendingVoiceFollowUp(characterId: CharacterId): boolean {
    return this.scheduledComms.some(
      (item) =>
        item.kind === "initial_followup" &&
        item.character === characterId &&
        item.remainingMs <= 8_000,
    );
  }

  private deliverContactOpening(
    characterId: CharacterId,
    opts?: {
      emitNotification?: boolean;
      immediateAllInitial?: boolean;
      urgent?: boolean;
      rng?: () => number;
    },
  ) {
    const char = characterMap[characterId];
    if (!char) return;
    const rng = opts?.rng ?? Math.random;
    const alreadyUnlocked = this.unlockedNpcs.has(characterId);
    const runtime = this.npcs[characterId];

    // Remove any pending unlock trigger for this contact.
    this.scheduledComms = this.scheduledComms.filter(
      (item) => !(item.kind === "unlock_contact" && item.character === characterId),
    );

    this.unlockedNpcs.add(characterId);
    const first = char.initialMessages[0];
    if (first && !runtime.messages.some((m) => m.id === first.id)) {
      runtime.messages.push(this.cloneInitialMessage(first));
    }

    const followUps = char.initialMessages.slice(1);
    if (opts?.immediateAllInitial) {
      for (const m of followUps) {
        if (!runtime.messages.some((existing) => existing.id === m.id)) {
          runtime.messages.push(this.cloneInitialMessage(m));
        }
      }
      this.scheduledComms = this.scheduledComms.filter(
        (item) => !(item.kind === "initial_followup" && item.character === characterId),
      );
    } else {
      const spec = STAGGERED_DAY1_ARRIVALS.find((s) => s.character === characterId);
      const range = spec?.voiceFollowUpRangeMs ?? CLUE_VOICE_FOLLOWUP_RANGE_MS;
      followUps.forEach((m, idx) => {
        if (runtime.messages.some((existing) => existing.id === m.id)) return;
        const alreadyScheduled = this.scheduledComms.some(
          (item) =>
            item.kind === "initial_followup" &&
            item.character === characterId &&
            item.messageId === m.id,
        );
        if (alreadyScheduled) return;
        this.scheduledComms.push({
          kind: "initial_followup",
          id: `followup-${characterId}-${m.id}`,
          character: characterId,
          messageId: m.id,
          remainingMs: randomIntRange(range[0], range[1], rng) + idx * 2_500,
        });
      });
    }

    runtime.unread = true;
    if (!alreadyUnlocked) {
      this.pushFlux({
        kind: "system",
        title: `Novo contato disponível: ${char.name}`,
        text: `Canal liberado em Mensagens (${char.role}).`,
      });
    }
    if (opts?.emitNotification !== false && first) {
      this.pushNotification({
        kind: char.channel === "email" ? "email" : "contact",
        title: char.name,
        subtitle:
          char.channel === "email"
            ? "Novo e-mail"
            : char.channel === "farol"
              ? "Sinal do Farol"
              : char.channel === "cais"
                ? "Cais Escuro"
                : "Nova mensagem",
        preview: first.text.slice(0, 120),
        characterId,
        channel: char.channel,
        targetApp: "Mensagens",
        urgent: opts?.urgent,
      });
    }
  }

  private deliverPhaseContact() {
    const due = STAGGERED_DAY1_ARRIVALS.find(spec =>
      !this.unlockedNpcs.has(spec.character) && (this.day > spec.autoArriveOnDay ||
        (this.day === spec.autoArriveOnDay && this.phaseIndex >= phases.indexOf(spec.autoArriveOnPhase))));
    if (due) this.deliverContactOpening(due.character, { immediateAllInitial: true });
  }

  private triggerIntroductions(
    ctx: { clueId?: string; site?: string; server?: ServerId },
  ) {
    for (const item of this.scheduledComms) {
      if (item.kind !== "unlock_contact") continue;
      const spec = STAGGERED_DAY1_ARRIVALS.find((s) => s.character === item.character);
      if (!spec) continue;
      const matched =
        (ctx.clueId && spec.accelerateOnClues?.includes(ctx.clueId)) ||
        (ctx.site && spec.accelerateOnSites?.includes(ctx.site)) ||
        (ctx.server && spec.accelerateOnServers?.includes(ctx.server));
      if (matched && !item.triggered) {
        item.triggered = true;
        item.remainingMs = Math.min(item.remainingMs, 9_000);
      }
    }
  }

  private flushPendingFollowUps(characterId?: CharacterId) {
    const remaining: ScheduledCommsItem[] = [];
    for (const item of this.scheduledComms) {
      if (
        item.kind === "initial_followup" &&
        (!characterId || item.character === characterId)
      ) {
        const char = characterMap[item.character];
        const msg = char?.initialMessages.find((m) => m.id === item.messageId);
        if (msg && !this.npcs[item.character].messages.some((m) => m.id === msg.id)) {
          this.npcs[item.character].messages.push(this.cloneInitialMessage(msg));
        }
        continue;
      }
      remaining.push(item);
    }
    this.scheduledComms = remaining;
  }

  tickDynamicComms(
    deltaMs: number,
    opts?: {
      // Conversation on screen, and those with a reply on the way (thread keys).
      viewing?: string | null;
      busyThreads?: ReadonlySet<string>;
      rng?: () => number;
    },
  ): DesktopNotification[] {
    if (!this.started || this.ending || deltaMs <= 0) {
      return this.drainNotifications();
    }
    const rng = opts?.rng ?? Math.random;
    this.pingCooldownMs = Math.max(0, this.pingCooldownMs - deltaMs);
    this.irisCooldownMs = Math.max(0, this.irisCooldownMs - deltaMs);

    const queue = this.scheduledComms;
    this.scheduledComms = [];
    const dueItems: ScheduledCommsItem[] = [];

    // Only one new conversation at a time. A phase change remains a fallback.
    let waiting = [...this.unlockedNpcs].some(id => id !== "helena" && id !== "joana" && this.npcs[id].unread);
    for (const item of queue) {
      if (item.kind === "unlock_contact") {
        if (!item.triggered || waiting || opts?.viewing || opts?.busyThreads?.size) {
          this.scheduledComms.push(item);
          continue;
        }
        waiting = true;
      }
      item.remainingMs -= deltaMs;
      if (item.remainingMs <= 0) {
        dueItems.push(item);
      } else {
        this.scheduledComms.push(item);
      }
    }

    for (const item of dueItems) {
      if (item.kind === "unlock_contact") {
        if (!this.unlockedNpcs.has(item.character)) {
          this.deliverContactOpening(item.character, { immediateAllInitial: true });
        }
        continue;
      }

      if (item.kind === "initial_followup") {
        const char = characterMap[item.character];
        const msg = char?.initialMessages.find((m) => m.id === item.messageId);
        if (!char || !msg) continue;
        const runtime = this.npcs[item.character];
        if (runtime.messages.some((m) => m.id === msg.id)) continue;
        runtime.messages.push(this.cloneInitialMessage(msg));
        const viewingNow = opts?.viewing === threadKey("detetive", item.character);
        if (!viewingNow) {
          runtime.unread = true;
          this.pushNotification({
            kind: char.channel === "email" ? "email" : "message",
            title: char.name,
            subtitle: msg.isVoiceNote
              ? `Nota de Voz${msg.audioDuration ? ` · ${msg.audioDuration}` : ""}`
              : char.channel === "email"
                ? "Novo e-mail"
                : "Nova mensagem",
            preview: msg.text.slice(0, 120),
            characterId: item.character,
            channel: char.channel,
            targetApp: "Mensagens",
          });
        }
        continue;
      }

      if (item.kind === "proactive_ping") {
        const ping = proactivePingsCatalog.find((p) => p.id === item.pingId);
        if (!ping) continue;
        const line = this.pingLine(item.character);
        if (opts?.busyThreads?.has(threadKey(line, item.character)) ||
            (!ping.urgent && (waiting || opts?.viewing || this.thread(line, item.character).unread))) {
          item.remainingMs = 4_000;
          this.scheduledComms.push(item);
          continue;
        }
        const char = characterMap[item.character];
        const runtime = this.thread(line, item.character);
        if (
          !char ||
          !runtime ||
          runtime.blocked ||
          !this.unlockedNpcs.has(item.character) ||
          this.triggeredPings.has(ping.id)
        ) {
          continue;
        }
        this.triggeredPings.add(ping.id);
        runtime.messages.push({
          id: `ping-${ping.id}`,
          from: "npc",
          time: `Dia ${this.day} · ${this.phase}`,
          text: ping.text,
          ...(ping.moodCue ? { moodCue: ping.moodCue } : {}),
        });
        if (ping.fluxTitle) {
          this.pushFlux({
            kind: "system",
            skill: ping.urgent ? "paranoia" : "percepcao",
            title: ping.fluxTitle,
            text: ping.text,
          });
        }
        const viewingNow = opts?.viewing === threadKey(line, item.character);
        if (!viewingNow) {
          runtime.unread = true;
          this.pushNotification({
            kind: char.channel === "email" ? "email" : "message",
            title: char.name,
            subtitle: ping.urgent
              ? "Alerta urgente"
              : char.channel === "email"
                ? "E-mail recebido"
                : char.channel === "farol"
                  ? "Rajada VHF"
                  : char.channel === "cais"
                    ? "Cais Escuro"
                    : "Mensagem",
            preview: ping.text.slice(0, 120),
            characterId: item.character,
            channel: char.channel,
            line,
            targetApp: line === "detetive" ? "Mensagens" : "Acesso Remoto",
            urgent: ping.urgent,
          });
        }
        this.pingCooldownMs = randomIntRange(60_000, 90_000, rng);
      }
    }

    const hasQueuedPing = this.scheduledComms.some((i) => i.kind === "proactive_ping");
    if (this.pingCooldownMs <= 0 && !hasQueuedPing) {
      const snap = {
        day: this.day,
        phase: this.phase,
        heat: this.heat,
        expurgoActive: this.expurgoActive,
        discoveredClues: this.discoveredClues,
        unlockedServers: this.unlockedServers,
        visitedWebsites: this.visitedWebsites,
        flags: this.flags,
        completedChecks: this.completedChecks,
      };
      const eligible = proactivePingsCatalog.filter(
        (p) =>
          (p.urgent || (!waiting && !opts?.viewing && !this.thread(this.pingLine(p.character), p.character).unread)) &&
          !this.triggeredPings.has(p.id) &&
          this.unlockedNpcs.has(p.character) &&
          !this.thread(this.pingLine(p.character), p.character).blocked &&
          !opts?.busyThreads?.has(threadKey(this.pingLine(p.character), p.character)) &&
          p.condition(snap),
      );
      if (eligible.length > 0) {
        const urgentPool = eligible.filter((p) => p.urgent);
        const pool = urgentPool.length > 0 ? urgentPool : eligible;
        const picked = pool[Math.floor(Math.max(0, Math.min(0.999999, rng())) * pool.length)];
        this.scheduledComms.push({
          kind: "proactive_ping",
          id: `ping-${picked.id}`,
          pingId: picked.id,
          character: picked.character,
          remainingMs: randomIntRange(picked.minDelayMs, picked.maxDelayMs, rng),
        });
      }
    }

    return this.drainNotifications();
  }

  // Joana only knows Lia's phone until the player talks to her directly.
  private pingLine(characterId: CharacterId): LineId {
    return characterId === "joana" && !this.npcs.joana.messages.length
      ? "lia_phone"
      : "detetive";
  }

  pushFlux(entry: Omit<FluxEntry, "id" | "day" | "phase">) {
    this.flux.unshift({
      id: this.nextFluxId++,
      day: this.day,
      phase: this.phase,
      ...entry,
    });
    if (this.flux.length > 80) this.flux.length = 80;
  }

  queueMonologue(id: string) {
    if (this.seenMonologues.has(id) || this.queuedMonologues.includes(id)) return;
    const def = innerMonologuesCatalog.find((m) => m.id === id);
    if (!def) return;
    if (def.archetypeOnly && def.archetypeOnly !== this.archetype) return;
    this.queuedMonologues.push(id);
  }

  openMonologue(preferredId?: string): InnerMonologueDef | null {
    const candidateId =
      preferredId ??
      this.queuedMonologues[0] ??
      innerMonologuesCatalog.find(
        (m) =>
          !this.seenMonologues.has(m.id) &&
          (!m.archetypeOnly || m.archetypeOnly === this.archetype) &&
          (!m.minDay || this.day >= m.minDay),
      )?.id;
    if (!candidateId) return null;
    const def = innerMonologuesCatalog.find((m) => m.id === candidateId);
    if (!def) return null;
    this.activeMonologue = def;
    this.queuedMonologues = this.queuedMonologues.filter((id) => id !== def.id);
    return def;
  }

  resolveMonologue(choiceId: string): { ok: boolean; text: string } {
    const mono = this.activeMonologue;
    if (!mono) return { ok: false, text: "Nenhum monólogo interno ativo." };
    const choice = mono.choices.find((c) => c.id === choiceId);
    if (!choice) return { ok: false, text: "Resposta interna inválida." };

    this.seenMonologues.add(mono.id);
    this.queuedMonologues = this.queuedMonologues.filter((id) => id !== mono.id);
    this.activeMonologue = null;

    if (choice.skillBonus) {
      if (choice.skillBonus.permanent) {
        this.baseSkills[choice.skillBonus.skill] = Math.min(
          10,
          this.baseSkills[choice.skillBonus.skill] + choice.skillBonus.amount,
        );
      } else {
        this.tempSkillMods[choice.skillBonus.skill] =
          (this.tempSkillMods[choice.skillBonus.skill] ?? 0) + choice.skillBonus.amount;
      }
    }
    if (choice.moraleDelta || choice.healthDelta) {
      this.adjustVitals(choice.healthDelta ?? 0, choice.moraleDelta ?? 0);
    }
    if (choice.heatDelta) {
      if (choice.heatDelta > 0) this.addHeat(choice.heatDelta);
      else this.heat = Math.max(0, this.heat + choice.heatDelta);
    }
    if (choice.cashDelta) this.recordCash(choice.cashDelta, `Monólogo · ${mono.title}`);
    if (choice.xp) this.gainXp(choice.xp);
    if (choice.unlocksThought) this.unlockThought(choice.unlocksThought);
    if (choice.unlocksClue) this.unlockClue(choice.unlocksClue, false);
    if (choice.unlocksServer) this.discoveredServers.add(choice.unlocksServer);
    if (choice.memoryEntry && !this.personalMemories.includes(choice.memoryEntry)) {
      this.personalMemories.unshift(choice.memoryEntry);
    }

    this.pushFlux({
      kind: "thought",
      skill: choice.replySkill,
      title: `Monólogo · ${mono.title}`,
      text: choice.replyText,
      audioId: `mono_reply_${mono.id}_${choice.id}`,
    });
    return { ok: true, text: choice.replyText };
  }

  getSkill(id: SkillId): number {
    let val = this.baseSkills[id] ?? 2;
    for (const gearId of Object.values(this.equippedGear)) {
      if (gearId && gearMap[gearId]?.modifiers[id]) {
        val += gearMap[gearId].modifiers[id]!;
      }
    }
    for (const [tid, prog] of Object.entries(this.thoughts) as [
      ThoughtId,
      ThoughtProgress,
    ][]) {
      const tdef = thoughtMap[tid];
      if (!tdef) continue;
      if (prog.status === "researching" && tdef.researchPenalty[id]) {
        val += tdef.researchPenalty[id]!;
      } else if (prog.status === "completed" && tdef.completedBonus[id]) {
        val += tdef.completedBonus[id]!;
      }
    }
    if (
      this.archetype === "forense" &&
      (id === "logica" || id === "forense") &&
      this.discoveredClues.size >= 2
    ) {
      val += 2;
    }
    if (this.archetype === "fantasma") {
      if (this.phase === "Noite" && (id === "intrusao" || id === "insonia")) val += 2;
      if (
        this.phase === "Manhã" &&
        (id === "empatia" || id === "retorica" || id === "camaleao" || id === "insinuacao")
      ) {
        val -= 1;
      }
    }
    if (this.archetype === "quebrado" && (id === "espirito" || id === "paranoia")) {
      val += 1;
    }
    if (this.tempSkillMods[id]) val += this.tempSkillMods[id]!;
    return Math.max(1, val);
  }

  gainXp(amount: number) {
    this.xp += amount;
    while (this.xp >= this.level * 100) {
      this.xp -= this.level * 100;
      this.level += 1;
      this.skillPoints += 1;
      this.pushFlux({
        kind: "system",
        title: `Nível ${this.level} alcançado!`,
        text: "Você ganhou +1 Ponto de Habilidade. Invista em uma voz na janela Ficha RPG (também destrava testes Brancos falhos daquela voz).",
      });
    }
  }

  upgradeSkill(id: SkillId): boolean {
    if (this.skillPoints <= 0 || this.baseSkills[id] >= 10) return false;
    this.skillPoints -= 1;
    this.baseSkills[id] += 1;
    // Unlock any failed White Checks of this skill!
    for (const chk of dialogueChecksCatalog) {
      if (chk.kind === "white" && chk.skill === id && this.whiteCheckLocks[chk.id]?.locked) {
        this.whiteCheckLocks[chk.id].locked = false;
      }
    }
    this.pushFlux({
      kind: "system",
      skill: id,
      title: `${skillMap[id].name} aumentou para ${this.getSkill(id)}`,
      text: skillMap[id].voice,
    });
    return true;
  }

  adjustVitals(healthDelta: number, moraleDelta: number) {
    if (
      moraleDelta < 0 &&
      this.thoughts.olhos_comporta.status === "completed" &&
      !this.flags.has("morale_shield_used")
    ) {
      this.flags.add("morale_shield_used");
      this.pushFlux({
        kind: "thought",
        skill: "vontade",
        title: "47 Minutos de Água (Proteção)",
        text: "A raiva fria segurou sua Moral intacta diante da pressão.",
      });
      moraleDelta = 0;
    }
    this.health = Math.max(0, Math.min(this.maxHealth, this.health + healthDelta));
    this.morale = Math.max(0, Math.min(this.maxMorale, this.morale + moraleDelta));
    if (this.health === 0) {
      this.crisisMode = "health";
      this.pushFlux({
        kind: "system",
        skill: "insonia",
        title: "CRISE DE FÔLEGO (0)",
        text: "Sua visão escureceu de exaustão. Tome Café ou descanse avançando o turno antes que o corpo desabe!",
      });
    } else if (this.morale === 0) {
      this.crisisMode = "morale";
      this.pushFlux({
        kind: "system",
        skill: "vontade",
        title: "CRISE DE MORAL (0)",
        text: "O peso de Santa Bruma quebrou sua linha de defesa. Use Chá & Ansiolítico ou Uísque agora para estabilizar!",
      });
    } else {
      this.crisisMode = null;
    }
  }

  addHeat(amount: number) {
    if (amount <= 0) return;
    let effective = amount;
    if (this.phase === "Noite") {
      effective = Math.round(effective * (this.thoughts.vigilia_salobra.status === "completed" ? 0.35 : 0.5));
      if (this.archetype === "fantasma") {
        effective = Math.round(effective * 0.6);
      }
      if (this.officeUpgrades.has("trava_porta")) {
        effective = Math.max(1, effective - 2);
      }
    } else if (this.activeRetainers.has("vpn_dedicada")) {
      effective = Math.round(effective * 0.6);
    }
    if (this.proxyEnabled && this.proxyCharges > 0) {
      effective = Math.round(effective * 0.45);
      this.proxyCharges -= 1;
      if (this.proxyCharges === 0) this.proxyEnabled = false;
    }
    this.heat = Math.min(100, this.heat + Math.max(2, effective));
    if (this.heat >= 35) this.queueMonologue("mono_calor_alto");
    if (this.heat >= 70 && !this.expurgoActive) {
      this.expurgoActive = true;
      this.queueMonologue("mono_expurgo_terror");
      this.unlockThought("ultimo_homem_pe");
      this.adjustVitals(0, -1);
      this.pushFlux({
        kind: "system",
        skill: "paranoia",
        title: "ALERTA CRÍTICO · EXPURGO ACIONADO!",
        text: "Carlos Viana rastreou seu IP! Seu cadastro no Janela entrou em bloqueio: gastos na loja congelados até rodar `GhostTrace` ou `expurgo-kill` em `srv-clara-ops.sb`!",
      });
      this.pushNotification({
        kind: "alert",
        title: "EXPURGO ACIONADO",
        subtitle: "Linha Clara · Bloqueio Civil",
        preview:
          "Carlos Viana rastreou seu IP. Rode GhostTrace ou expurgo-kill em srv-clara-ops.sb.",
        targetApp: "Terminal",
        urgent: true,
      });
    }
  }

  unlockThought(id: ThoughtId) {
    if (this.thoughts[id].status === "locked") {
      this.thoughts[id].status = "available";
      this.pushFlux({
        kind: "thought",
        title: `Novo Pensamento: ${thoughtMap[id].name}`,
        text: `${thoughtMap[id].tagline} Abra a Ficha RPG → Gabinete de Ideias para internalizar.`,
      });
    }
  }

  startThought(id: ThoughtId): boolean {
    const t = this.thoughts[id];
    const researchingCount = Object.values(this.thoughts).filter(
      (x) => x.status === "researching",
    ).length;
    if (!t || t.status !== "available" || researchingCount >= this.maxResearchingThoughts) return false;
    t.status = "researching";
    t.phasesDone = 0;
    this.pushFlux({
      kind: "thought",
      title: `Internalizando: ${thoughtMap[id].name}`,
      text: thoughtMap[id].problemText,
    });
    return true;
  }

  triggerPassiveChecks(trigger: string) {
    for (const pc of passiveChecksCatalog) {
      if (pc.trigger !== trigger || this.triggeredPassives.has(pc.id)) continue;
      if (pc.archetypeOnly && pc.archetypeOnly !== this.archetype) continue;
      // Passive checks in Disco Elysium succeed if (Skill + 6 >= difficulty)
      const val = this.getSkill(pc.skill);
      if (val + 6 >= pc.difficulty) {
        this.triggeredPassives.add(pc.id);
        this.pushFlux({
          kind: "passive",
          skill: pc.skill,
          title: `${skillMap[pc.skill].name} · Passivo`,
          text: pc.text,
          audioId: `passive_${pc.id}`,
        });
        if (pc.unlocksThought) this.unlockThought(pc.unlocksThought);
        if (pc.unlocksClue) this.unlockClue(pc.unlocksClue, false);
      }
    }
  }

  unlockClue(clueId: string, awardXp = true) {
    if (!clueId || this.discoveredClues.has(clueId)) return;
    this.discoveredClues.add(clueId);
    if (awardXp) this.gainXp(15);
    if (clueId === "censo_2021" || clueId === "valvula_2021" || clueId === "foto_2021_exif") {
      this.queueMonologue("mono_enchente_2021");
    }
    if (clueId === "helena_betrayal") {
      this.queueMonologue("mono_helena_traicao");
    }
    if (clueId === "mauro_blackmail" || clueId === "mauro_confession") {
      this.queueMonologue("mono_mauro_pai");
    }
    if (clueId === "lia_sos_decoded") {
      this.queueMonologue("mono_farol_sos");
    }
    if (
      clueId === "ais_blackout" ||
      clueId === "ais_farol_threat" ||
      clueId === "viana_watches_player"
    ) {
      this.queueMonologue("mono_draga_noite");
    }

    // Re-open white checks whose clue count increased!
    for (const [checkId, lock] of Object.entries(this.whiteCheckLocks)) {
      if (lock.locked && this.discoveredClues.size > lock.clueCountAtFail) {
        lock.locked = false;
      }
    }

    // Unlock characters gated on this clue
    for (const npc of charactersCatalog) {
      if (npc.unlockedByClue === clueId && !this.unlockedNpcs.has(npc.id)) {
        this.deliverContactOpening(npc.id, {
          immediateAllInitial: npc.id !== "lia",
          urgent: npc.id === "lia" || npc.id === "viana" || npc.id === "dario",
        });
      }
    }
    this.triggerIntroductions({ clueId });

    // Unlock servers / sites naturally from clues
    if (clueId === "staging_hint" || clueId === "diff_r4_r5") {
      this.discoveredServers.add("srv-jan-stage.sb");
      this.discoveredWebsites.add("mareviva-log.sb");
    }
    if (clueId === "lote_14b_mareviva") {
      this.discoveredWebsites.add("mareviva-log.sb");
      this.discoveredWebsites.add("webmail.sb");
    }
    if (clueId === "mareviva_exif" || clueId === "renato_osint") {
      this.discoveredWebsites.add("nautica-dantas.sb");
      this.discoveredServers.add("srv-draga-09.sb");
    }
    if (clueId === "vlan_map") {
      this.discoveredServers.add("srv-saude-sync.sb");
      this.unlockedServers.add("srv-saude-sync.sb");
      this.discoveredServers.add("srv-clara-ops.sb");
    }
    if (clueId === "farol_discovered" || clueId === "farol_raw") {
      this.discoveredWebsites.add("clima-farol.sb");
      this.discoveredServers.add("farol-tx.sb");
      this.unlockedServers.add("farol-tx.sb");
    }
    if (clueId === "lia_sos_decoded") {
      this.discoveredServers.add("mail.jornaldavolta.sb");
      this.discoveredServers.add("srv-clara-ops.sb");
      this.unlockedServers.add("srv-clara-ops.sb");
      this.unlockThought("jornalismo_aluguel");
    }
    if (clueId === "helena_mail_hint") {
      this.discoveredServers.add("mail.jornaldavolta.sb");
    }
    if (clueId === "otavio_coerced" || clueId === "mauro_blackmail") {
      this.discoveredWebsites.add("saude-baixada.sb");
    }
    if (clueId === "clara_ops_access") {
      this.discoveredServers.add("srv-clara-ops.sb");
      this.unlockedServers.add("srv-clara-ops.sb");
    }
    if (clueId === "mares_access") {
      this.discoveredServers.add("term-mares.sb");
      this.unlockedServers.add("term-mares.sb");
    }
    this.triggerPassiveChecks(`clue:${clueId}`);
    if (this.pinLinks.length) this.checkChapters();
  }

  triggerRandomEvent(rng: () => number = Math.random): RandomEventDef | null {
    if (this.ending || this.activeEvent) return null;
    const pool = randomEventsCatalog.filter(
      (ev) =>
        !this.seenEvents.has(ev.id) &&
        this.day >= ev.minDay &&
        this.day <= ev.maxDay &&
        (!ev.phases || ev.phases.includes(this.phase)),
    );
    if (!pool.length) return null;
    const picked = pool[Math.floor(rng() * pool.length) % pool.length];
    this.seenEvents.add(picked.id);
    this.activeEvent = picked;
    this.pushFlux({
      kind: "shivers",
      skill: picked.voice,
      title: `Evento · ${picked.title}`,
      text: picked.body,
      audioId: `event_${picked.id}`,
    });
    return picked;
  }

  resolveRandomEvent(
    choiceId: string,
    rng: () => number = Math.random,
  ): { ok: boolean; roll?: RollResult; text: string } {
    const ev = this.activeEvent;
    if (!ev) return { ok: false, text: "Nenhum evento ativo." };
    const choice = ev.choices.find((c) => c.id === choiceId);
    if (!choice) return { ok: false, text: "Opção inválida." };
    if (choice.costCash && this.cash < choice.costCash) {
      return { ok: false, text: `Saldo insuficiente (precisa de R$ ${choice.costCash}).` };
    }

    let roll: RollResult | undefined;
    let outcome = choice.outcome;
    let succeeded = true;

    if (choice.skillCheck) {
      roll = roll2d6(
        choice.skillCheck.skill,
        this.getSkill(choice.skillCheck.skill),
        choice.skillCheck.target,
        [],
        rng,
      );
      succeeded = roll.success;
      if (!roll.success && choice.failOutcome) {
        outcome = choice.failOutcome;
      }
    }

    if (outcome.cashDelta) this.recordCash(outcome.cashDelta, `Evento · ${ev.title}`);
    if (outcome.heatDelta) {
      if (outcome.heatDelta > 0) this.addHeat(outcome.heatDelta);
      else this.heat = Math.max(0, this.heat + outcome.heatDelta);
    }
    let moraleDelta = outcome.moraleDelta ?? 0;
    if (
      moraleDelta < 0 &&
      this.officeUpgrades.has("trava_porta") &&
      ev.id === "ev_visita_corredor_noite"
    ) {
      moraleDelta = 0;
    }
    if (outcome.healthDelta || moraleDelta) {
      this.adjustVitals(outcome.healthDelta ?? 0, moraleDelta);
    }
    if ("xp" in outcome && outcome.xp) this.gainXp(outcome.xp);
    if (outcome.unlocksClue) this.unlockClue(outcome.unlocksClue);
    if ("unlocksThought" in outcome && outcome.unlocksThought) {
      this.unlockThought(outcome.unlocksThought);
    }
    if ("unlocksServer" in outcome && outcome.unlocksServer) {
      this.discoveredServers.add(outcome.unlocksServer);
    }

    this.pushFlux({
      kind: roll ? "roll" : "passive",
      skill: choice.skillCheck?.skill ?? ev.voice,
      title: roll
        ? `${ev.title} · ${roll.outcome.toUpperCase()} (${roll.d1}+${roll.d2} → ${roll.total}/${roll.target})`
        : `${ev.title} · Resolvido`,
      text: outcome.text,
      roll,
    });
    this.activeEvent = null;
    return { ok: succeeded, roll, text: outcome.text };
  }

  advancePhase(reason = "Tempo avançado", triggerEvents = true): string {
    if (this.ending) return "Campanha encerrada.";
    this.tempSkillMods = {};

    // Progress researching thoughts
    for (const [tid, prog] of Object.entries(this.thoughts) as [
      ThoughtId,
      ThoughtProgress,
    ][]) {
      if (prog.status !== "researching") continue;
      prog.phasesDone += 1;
      const tdef = thoughtMap[tid];
      if (prog.phasesDone >= tdef.phasesRequired) {
        prog.status = "completed";
        this.gainXp(25);
        this.pushFlux({
          kind: "thought",
          title: `Pensamento Internalizado: ${tdef.name}`,
          text: `${tdef.solutionText} (${tdef.perkLabel})`,
          audioId: `thought_${tid}`,
        });
        this.pushNotification({
          kind: "thought",
          title: `Ideia internalizada: ${tdef.name}`,
          subtitle: "Gabinete de Ideias",
          preview: tdef.perkLabel,
          targetApp: "Ficha RPG",
        });
      }
    }

    if (this.phaseIndex < 2) {
      this.phaseIndex += 1;
      this.deliverPhaseContact();
      // Nighttime perks & upgrades
      if (this.phase === "Noite") {
        this.queueMonologue("mono_cafe_madrugada");
        if (this.getSkill("insonia") >= 4) {
          this.unlockThought("vigilia_salobra");
        }
        if (this.toolUpgrades.has("tormenta_v2") && this.ownedTools.has("proxychain")) {
          this.proxyCharges += 1;
          this.proxyEnabled = true;
          this.pushFlux({
            kind: "system",
            skill: "intrusao",
            title: "Tormenta Mk.II · Rotação Noturna",
            text: "+1 carga gratuita de ProxyChain adicionada automaticamente.",
          });
        }
        if (this.officeUpgrades.has("antena_yagi")) {
          this.gainXp(15);
          if (this.day >= 3) this.discoveredServers.add("farol-tx.sb");
          this.pushFlux({
            kind: "passive",
            skill: "percepcao",
            title: "Antena Yagi · Escuta da Barra Sul",
            text: "Sua antena direcional captou rajadas curtas VHF no canal — movimentação portuária registrada (+15 XP).",
          });
        }
      }
      this.pushFlux({
        kind: "system",
        title: `Dia ${this.day} · ${this.phase}`,
        text: `${reason}. ${this.phase === "Noite" ? "Janela de manutenção noturna aberta (Calor reduzido em servidores!)." : "Expediente ativo em Santa Bruma."}`,
      });
      if (triggerEvents && this.started && !this.activeEvent && !this.dailyModal) {
        this.triggerRandomEvent();
      }
      return `Dia ${this.day} · ${this.phase}`;
    }

    // End of Day transition!
    this.flushPendingFollowUps();
    const notes: string[] = [];
    const currentBeat = this.currentBeat;
    if (currentBeat.billDue && !this.billsPaid[this.day]) {
      const amount = this.billAmount(this.day);
      if (amount === 0 || this.cash >= amount) {
        this.settleBill(this.day, amount, `Boleto · ${currentBeat.billDue.label}`);
        notes.push(amount === 0
          ? "Calor baixo no Dia 6: taxa de cobertura zerada!"
          : `Conta paga automaticamente: ${currentBeat.billDue.label} (-R$ ${amount}).`);
      } else {
        this.unpaidBillCount += 1;
        this.adjustVitals(-1, -1);
        notes.push(`BOLETO EM ATRASO: ${currentBeat.billDue.label} (R$ ${amount}). -1 Fôlego, -1 Moral.`);
        if (this.day === 3) {
          this.fiberCut = true;
          notes.push("FIBRA CORTADA: Sem acesso remoto até pagar reconexão (R$ 140) ou usar o Wi-Fi público do Cais (+Calor)!");
        }
        if (this.day === 5) {
          this.powerSaverMode = true;
          notes.push("MODO ECONOMIA DE BATERIA: Força bruta no Chaveiro desabilitada até quitar energia!");
        }
      }
    }

    // Loan Shark due on Day 6 midnight!
    if (this.day === 6 && this.loanDue > 0) {
      if (this.cash >= this.loanDue) {
        const paid = this.loanDue;
        this.recordCash(-paid, "Quitação Empréstimo · @ponte_zero");
        this.loanDue = 0;
        this.loanPrincipal = 0;
        notes.push(`Empréstimo de @ponte_zero quitado automaticamente (-R$ ${paid}).`);
      } else {
        this.loanDefaulted = true;
        this.addHeat(25);
        this.adjustVitals(0, -1);
        notes.push("CALOTE NO CAIS ESCURO: Loja bloqueada por @ponte_zero e +25% Calor (Dário foi avisado) até quitar R$ 700!");
      }
    }

    // Day 7 midnight -> Time's up!
    if (this.day >= 7) {
      this.ending = "desvinculado";
      return "Meia-noite do Dia 7 — prazo encerrado.";
    }

    this.day += 1;
    this.phaseIndex = 0;
    this.deliverPhaseContact();
    // Sleep recovers +1 Health (+1 extra if Cafeteira Elétrica installed)
    const morningHealth = this.officeUpgrades.has("cafeteira_mesa") ? 2 : 1;
    this.health = Math.min(this.maxHealth, this.health + morningHealth);
    if (this.officeUpgrades.has("cafeteira_mesa")) {
      notes.push("Cafeteira Elétrica: café fresco na mesa (+1 Fôlego extra).");
    }
    this.crisisMode = null;

    // Charge active daily retainers each morning
    for (const rid of [...this.activeRetainers]) {
      const rdef = retainerMap[rid];
      if (this.cash >= rdef.dailyCost) {
        this.recordCash(-rdef.dailyCost, `Assinatura Diária · ${rdef.name}`);
        if (rid === "olheiros_cais") {
          this.heat = Math.max(0, this.heat - 6);
          notes.push(`Olheiros do Cais (-R$ ${rdef.dailyCost}): rua vigiada e -6% Calor.`);
        } else {
          notes.push(`VPN Dedicada renovada (-R$ ${rdef.dailyCost}).`);
        }
      } else {
        this.activeRetainers.delete(rid);
        notes.push(`Assinatura cancelada por falta de saldo: ${rdef.name}.`);
      }
    }

    // Scripted world escalations by day
    if (this.day === 2) {
      this.queueMonologue("mono_objetos_mesa");
    }
    if (this.day === 3) {
      this.queueMonologue("mono_espelho_profissao");
      notes.push("Bico 'Endereço Inválido' (Tereza) e 'O Bode Expiatório de 2023' (Camila) disponíveis.");
      this.pushNotification({
        kind: "bico",
        title: "Novos Bicos disponíveis",
        subtitle: "Dia 3 · Mural de Contratos",
        preview: "'Endereço Inválido' (Tereza) e 'O Bode Expiatório de 2023' (Camila).",
        targetApp: "Bicos",
      });
      if (this.discoveredClues.has("copia_ch07") && !this.flags.has("helena_bonus_paid")) {
        notes.push("Helena Prado aguarda relatório parcial (bônus de R$ 400 disponível em Mensagens — mas pense bem no que contar).");
      }
    }
    if (this.day === 4) {
      notes.push("Bico 'Lista de Espera' aberto. Rumores no Posto Central da Baixada.");
      this.discoveredWebsites.add("saude-baixada.sb");
      this.pushNotification({
        kind: "bico",
        title: "Novo Bico disponível",
        subtitle: "Dia 4 · Saúde Baixada",
        preview: "'Lista de Espera' aberto no mural de Bicos.",
        targetApp: "Bicos",
      });
    }
    if (this.day === 5) {
      notes.push("Anomalia detectada no Farol Velho (`clima-farol.sb` / Bico 'Sinal Morto no Cais').");
      this.discoveredWebsites.add("clima-farol.sb");
      this.discoveredServers.add("farol-tx.sb");
      this.unlockedServers.add("farol-tx.sb");
      if (!this.unlockedNpcs.has("viana")) {
        this.deliverContactOpening("viana", { emitNotification: false });
      }
      this.npcs.viana.unread = true;
      if (!this.npcs.viana.messages.some((m) => m.id === "via-voice-bribe")) {
        this.npcs.viana.messages.push({
          id: "via-voice-bribe",
          from: "npc",
          time: "Dia 5 · 08h05",
          text: "Investigador, vamos economizar energia nós dois. Quatro mil reais limpos na sua conta hoje antes das seis. Você fecha o relatório como incidente isolado, paga o aluguel da Sala 304 e nunca mais precisa olhar pro canal quando chove. O relógio está correndo.",
          audioId: "via_voice_bribe",
          isVoiceNote: true,
          audioLabel: "Nota de Voz · Carlos Viana (Proposta)",
          audioDuration: "0:17",
        });
      }
      this.flags.add("viana_bribe_available");
      this.queueMonologue("mono_viana_suborno");
      this.triggerPassiveChecks("event:viana_bribe");
      notes.push("Carlos Viana entrou em contato oferecendo R$ 4.000 pelo seu silêncio.");
      this.pushNotification({
        kind: "email",
        title: "Carlos Viana",
        subtitle: "Proposta urgente · Nota de Voz",
        preview: "Quatro mil reais limpos na sua conta hoje antes das seis. O relógio está correndo.",
        characterId: "viana",
        channel: "email",
        targetApp: "Mensagens",
        urgent: true,
      });
      this.pushNotification({
        kind: "bico",
        title: "Novo Bico disponível",
        subtitle: "Dia 5 · Farol Velho",
        preview: "'Sinal Morto no Cais' aberto — anomalia detectada no transmissor.",
        targetApp: "Bicos",
      });
    }
    if (this.day === 6) {
      this.queueMonologue("mono_dia6_vespera");
      notes.push("ALERTA: Draga Maré-IX agendou varredura do Farol Velho para esta Noite!");
      if (this.heat >= 60 && !this.expurgoActive) {
        this.expurgoActive = true;
        this.queueMonologue("mono_expurgo_terror");
        notes.push("EXPURGO ATIVADO: Viana bloqueou seu cadastro civil! Neutralize com GhostTrace ou `expurgo-kill`.");
        this.pushNotification({
          kind: "alert",
          title: "EXPURGO ACIONADO",
          subtitle: "Linha Clara · Bloqueio Civil",
          preview: "Viana bloqueou seu cadastro civil! Neutralize com GhostTrace ou expurgo-kill.",
          targetApp: "Terminal",
          urgent: true,
        });
      }
    }
    if (this.day === 7) {
      if (!this.flags.has("lia_saved") && !this.discoveredClues.has("lia_rescued")) {
        notes.push("O transmissor do Farol Velho silenciou durante a madrugada...");
      } else {
        notes.push("A Draga Maré-IX caiu na isca da Doca Norte — Lia segue segura no Farol!");
      }
      notes.push("DIA FINAL: Entregue o Dossiê no Mural antes da meia-noite.");
    }

    const nextBeat = this.currentBeat;
    this.dailyModal = {
      day: this.day,
      headline: nextBeat.headline,
      subhead: nextBeat.subhead,
      notes,
    };
    this.pushFlux({
      kind: "shivers",
      skill: "espirito",
      title: `Dia ${this.day} · Manhã em Santa Bruma`,
      text: nextBeat.shiversLine,
      audioId: `day_beat_${this.day}`,
    });
    return `Dia ${this.day} · Manhã`;
  }

  buyTool(id: ToolId): { ok: boolean; message: string } {
    if (this.loanDefaulted) {
      return { ok: false, message: "Loja bloqueada por @ponte_zero até quitar a dívida do Cais Escuro!" };
    }
    if (this.expurgoActive && id !== "ghosttrace") {
      return { ok: false, message: "Conta congelada pelo Expurgo! Apenas GhostTrace pode ser adquirido no mercado paralelo." };
    }
    if (this.ownedTools.has(id)) return { ok: false, message: "Ferramenta já instalada." };
    const def = toolMap[id];
    const cost = this.getEffectivePrice(def.cost);
    if (this.cash < cost) return { ok: false, message: `Saldo insuficiente (precisa de R$ ${cost}).` };
    this.recordCash(-cost, `Ferramenta · ${def.name}`);
    this.ownedTools.add(id);
    if (id === "proxychain") {
      this.proxyCharges += 3;
      this.proxyEnabled = true;
    }
    this.gainXp(15);
    this.pushFlux({
      kind: "system",
      skill: "intrusao",
      title: `Ferramenta instalada: ${def.name}`,
      text: def.usageHint,
    });
    return { ok: true, message: `${def.name} instalada (-R$ ${cost}).` };
  }

  buyToolUpgrade(id: ToolUpgradeId): { ok: boolean; message: string } {
    if (this.loanDefaulted) {
      return { ok: false, message: "Loja bloqueada por dívida pendente com @ponte_zero." };
    }
    if (this.expurgoActive) return { ok: false, message: "Conta congelada pelo Expurgo." };
    const def = toolUpgradeMap[id];
    if (!this.ownedTools.has(def.baseTool)) {
      return { ok: false, message: `Instale primeiro a ferramenta base (${toolMap[def.baseTool].name}).` };
    }
    if (this.toolUpgrades.has(id)) return { ok: false, message: "Melhoria Mk.II já instalada." };
    const cost = this.getEffectivePrice(def.cost);
    if (this.cash < cost) return { ok: false, message: `Saldo insuficiente (precisa de R$ ${cost}).` };
    this.recordCash(-cost, `Upgrade Mk.II · ${def.name}`);
    this.toolUpgrades.add(id);
    this.gainXp(25);
    this.pushFlux({
      kind: "system",
      skill: "intrusao",
      title: `Upgrade Instalado: ${def.name}`,
      text: def.effectLabel,
    });
    return { ok: true, message: `${def.name} instalada (-R$ ${cost}).` };
  }

  buyOfficeUpgrade(id: OfficeUpgradeId): { ok: boolean; message: string } {
    if (this.expurgoActive) return { ok: false, message: "Conta congelada pelo Expurgo." };
    if (this.officeUpgrades.has(id)) return { ok: false, message: "Melhoria já instalada no escritório." };
    const def = officeUpgradeMap[id];
    if (this.cash < def.cost) return { ok: false, message: `Saldo insuficiente (precisa de R$ ${def.cost}).` };
    this.recordCash(-def.cost, `Escritório · ${def.name}`);
    this.officeUpgrades.add(id);
    this.gainXp(25);
    this.pushFlux({
      kind: "system",
      skill: "espirito",
      title: `Sala 304 Atualizada: ${def.name}`,
      text: def.effectLabel,
    });
    return { ok: true, message: `${def.name} instalada (-R$ ${def.cost}).` };
  }

  toggleRetainer(id: RetainerId): { ok: boolean; message: string } {
    const def = retainerMap[id];
    if (this.activeRetainers.has(id)) {
      this.activeRetainers.delete(id);
      return { ok: true, message: `Assinatura '${def.name}' cancelada.` };
    }
    if (this.expurgoActive) return { ok: false, message: "Conta congelada pelo Expurgo." };
    if (this.cash < def.dailyCost) {
      return { ok: false, message: `Saldo insuficiente para o primeiro dia (R$ ${def.dailyCost}).` };
    }
    this.recordCash(-def.dailyCost, `Assinatura (1º dia) · ${def.name}`);
    this.activeRetainers.add(id);
    return { ok: true, message: `${def.name} ativada (-R$ ${def.dailyCost}/dia).` };
  }

  brokerIntel(intelId: string, buyer: IntelBuyerId): { ok: boolean; message: string } {
    const drop = intelDropMap[intelId];
    if (!drop) return { ok: false, message: "Pacote de inteligência inválido." };
    if (!this.discoveredClues.has(drop.requiredClue)) {
      return { ok: false, message: "Você ainda não coletou esta prova na investigação." };
    }
    if (this.brokeredIntel.has(intelId)) {
      return { ok: false, message: "Este pacote já foi distribuído." };
    }
    const offer = drop.offers[buyer];
    this.brokeredIntel.add(intelId);
    const thoughtBonus =
      buyer === "rui" && this.thoughts.preco_silencio.status === "completed" ? 100 : 0;
    const totalCash = offer.cash + thoughtBonus;
    if (totalCash > 0) {
      this.recordCash(totalCash, `Corretora (${offer.label}) · ${drop.title}`);
    }
    if (offer.heatDelta > 0) this.addHeat(offer.heatDelta);
    else if (offer.heatDelta < 0) this.heat = Math.max(0, this.heat + offer.heatDelta);
    if (offer.moraleDelta) this.adjustVitals(0, offer.moraleDelta);
    this.gainXp(offer.xp);

    this.pushFlux({
      kind: "passive",
      skill: buyer === "rui" ? "submundo" : buyer === "nina" ? "empatia" : "retorica",
      title: `Intel Repassada → ${offer.label}`,
      text: offer.note,
    });
    return {
      ok: true,
      message: `${offer.note}${totalCash > 0 ? ` (+R$ ${totalCash})` : ""} (+${offer.xp} XP)`,
    };
  }

  takeLoan(): { ok: boolean; message: string } {
    if (this.loanDue > 0) {
      return { ok: false, message: `Você já tem uma dívida ativa de R$ ${this.loanDue} com @ponte_zero.` };
    }
    this.loanPrincipal = 500;
    this.loanDue = 700;
    this.recordCash(500, "Empréstimo de Emergência · @ponte_zero (40% juros · vence Dia 6)");
    this.unlockThought("preco_silencio");
    this.pushFlux({
      kind: "passive",
      skill: "eletroquimica",
      title: "Empréstimo no Cais Escuro (+R$ 500)",
      text: "Rui entrega as notas molhadas: 'Setecentos reais na minha mão até a Noite do Dia 6. Não testa minha paciência.'",
    });
    return { ok: true, message: "R$ 500 creditados. Pague R$ 700 até a Noite do Dia 6!" };
  }

  repayLoan(): { ok: boolean; message: string } {
    if (this.loanDue <= 0) return { ok: false, message: "Nenhuma dívida ativa." };
    if (this.cash < this.loanDue) {
      return { ok: false, message: `Precisa de R$ ${this.loanDue} para quitar o empréstimo.` };
    }
    const due = this.loanDue;
    this.recordCash(-due, "Quitação Empréstimo · @ponte_zero");
    this.loanDue = 0;
    this.loanPrincipal = 0;
    this.loanDefaulted = false;
    return { ok: true, message: `Dívida de R$ ${due} quitada! Acesso ao Cais Escuro regularizado.` };
  }

  payReconnectFiber(): { ok: boolean; message: string } {
    if (!this.fiberCut) return { ok: false, message: "Sua fibra está ativa normalmente." };
    if (this.cash < 140) return { ok: false, message: "Precisa de R$ 140 para religar a fibra." };
    this.recordCash(-140, "Taxa de Religação · Fibra Óptica Sala 304");
    this.fiberCut = false;
    this.pierWifiActive = false;
    return { ok: true, message: "Fibra óptica religada! Acesso remoto seguro restaurado." };
  }

  togglePierWifi(): { ok: boolean; message: string } {
    if (!this.fiberCut) return { ok: false, message: "Fibra ativa — não precisa do Wi-Fi público." };
    this.pierWifiActive = !this.pierWifiActive;
    return {
      ok: true,
      message: this.pierWifiActive
        ? "Conectado ao Wi-Fi aberto do Cais (acesso restaurado, mas conexões geram +6% Calor extra)."
        : "Desconectado do Wi-Fi aberto do Cais.",
    };
  }

  payEmergencyPower(): { ok: boolean; message: string } {
    if (!this.powerSaverMode) return { ok: false, message: "Energia da Sala 304 normal." };
    if (this.cash < 160) return { ok: false, message: "Precisa de R$ 160 para religar a rede elétrica." };
    this.recordCash(-160, "Religação Elétrica · Sala 304");
    this.powerSaverMode = false;
    return { ok: true, message: "Energia restabelecida — Chaveiro liberado em potência total!" };
  }

  refillProxy(): { ok: boolean; message: string } {
    if (this.loanDefaulted) return { ok: false, message: "Loja bloqueada por dívida com @ponte_zero." };
    if (!this.ownedTools.has("proxychain")) return { ok: false, message: "Compre Tormenta ProxyChain primeiro." };
    const cost = this.getEffectivePrice(100);
    if (this.cash < cost) return { ok: false, message: `Precisa de R$ ${cost} para recarregar 3 saltos.` };
    this.recordCash(-cost, "Recarga Tormenta ProxyChain (+3 saltos)");
    this.proxyCharges += 3;
    this.proxyEnabled = true;
    return { ok: true, message: `+3 cargas de ProxyChain adicionadas (-R$ ${cost}).` };
  }

  buyGear(id: GearId): { ok: boolean; message: string } {
    if (this.loanDefaulted) return { ok: false, message: "Loja bloqueada por dívida com @ponte_zero." };
    if (this.expurgoActive) return { ok: false, message: "Conta congelada pelo Expurgo." };
    if (this.ownedGear.includes(id)) return { ok: false, message: "Item já adquirido." };
    const g = gearMap[id];
    const cost = this.getEffectivePrice(g.cost);
    if (this.cash < cost) return { ok: false, message: `Saldo insuficiente (R$ ${cost}).` };
    this.recordCash(-cost, `Equipamento · ${g.name}`);
    this.ownedGear.push(id);
    this.equippedGear[g.slot] = id;
    return { ok: true, message: `${g.name} equipado (-R$ ${cost}).` };
  }

  toggleEquipGear(id: GearId) {
    if (!this.ownedGear.includes(id)) return;
    const g = gearMap[id];
    this.equippedGear[g.slot] = this.equippedGear[g.slot] === id ? undefined : id;
  }

  buyConsumable(id: ConsumableId): { ok: boolean; message: string } {
    const c = consumableMap[id];
    if (this.cash < c.cost) return { ok: false, message: `Precisa de R$ ${c.cost}.` };
    this.recordCash(-c.cost, `Consumível · ${c.name}`);
    this.consumables[id] = (this.consumables[id] ?? 0) + 1;
    return { ok: true, message: `Comprou ${c.name}.` };
  }

  useConsumable(id: ConsumableId): { ok: boolean; message: string } {
    if ((this.consumables[id] ?? 0) <= 0) return { ok: false, message: "Sem unidades no estoque." };
    const c = consumableMap[id];
    this.consumables[id] -= 1;
    const isVice = id === "uisque_barato" || id === "cigarro_paraguaio";
    const healthDelta =
      isVice && c.healthDelta < 0 && this.thoughts.sabor_ferrugem.status === "completed"
        ? 0
        : c.healthDelta;
    this.adjustVitals(healthDelta, c.moraleDelta);
    for (const [k, v] of Object.entries(c.tempModifiers) as [SkillId, number][]) {
      this.tempSkillMods[k] = (this.tempSkillMods[k] ?? 0) + v;
    }
    if (isVice) {
      this.viceUses += 1;
      if (this.viceUses >= 3) {
        this.unlockThought("sabor_ferrugem");
      }
    }
    this.pushFlux({
      kind: "system",
      skill: "eletroquimica",
      title: `Usou ${c.name}`,
      text: c.description,
    });
    return { ok: true, message: `${c.name} consumido.` };
  }

  billAmount(day: number): number {
    // The closing-night coverage waiver depends on the heat on Day 6 itself.
    if (day === 6 && this.day === 6 && this.heat < 40) return 0;
    return dayBeats[day - 1]?.billDue?.amount ?? 0;
  }

  private settleBill(day: number, amount: number, ledgerLabel: string) {
    if (amount > 0) this.recordCash(-amount, ledgerLabel);
    this.billsPaid[day] = true;
    if (day === 3) {
      this.fiberCut = false;
      this.pierWifiActive = false;
    }
    if (day === 5) this.powerSaverMode = false;
  }

  payBillNow(day: number): { ok: boolean; message: string } {
    const bill = dayBeats[day - 1]?.billDue;
    if (!bill || this.billsPaid[day]) return { ok: false, message: "Nenhuma conta pendente para este dia." };
    const amount = this.billAmount(day);
    if (amount > 0 && this.cash < amount) return { ok: false, message: `Saldo insuficiente (R$ ${amount}).` };
    this.settleBill(day, amount, `Boleto Pago · ${bill.label}`);
    return {
      ok: true,
      message: amount === 0 ? `${bill.label}: isenção por Calor baixo aplicada!` : `${bill.label} paga!`,
    };
  }

  // --- Hacking & Forensic Tool Operations ---

  scanNetwork(fromHost: ServerId): string[] {
    const found: string[] = [];
    for (const s of serversCatalog) {
      if (this.discoveredServers.has(s.id)) continue;
      if (
        (fromHost === "estacao-local" && (s.id === "term-mares.sb" || s.id === "srv-jan-stage.sb")) ||
        (fromHost === "term-mares.sb" && s.id === "farol-tx.sb") ||
        (fromHost === "srv-jan-stage.sb" && (s.id === "srv-saude-sync.sb" || s.id === "srv-clara-ops.sb")) ||
        (fromHost === "chuva-node.sb" && (s.id === "srv-jan-stage.sb" || s.id === "mail.jornaldavolta.sb"))
      ) {
        this.discoveredServers.add(s.id);
        found.push(`${s.id} (${s.ip}) — portas: ${s.ports.join(", ")}`);
      }
    }
    if (fromHost === "srv-jan-stage.sb" && this.unlockedServers.has("srv-jan-stage.sb")) {
      this.unlockClue("vlan_map");
    }
    if (found.length) {
      this.gainXp(15);
      this.pushFlux({
        kind: "passive",
        skill: "intrusao",
        title: `NetMap a partir de ${fromHost}`,
        text: `Novos alvos mapeados na rede: ${found.join(" | ")}`,
      });
    }
    return found;
  }

  connectServer(id: ServerId, password = ""): { ok: boolean; message: string } {
    const def = serverMap[id];
    if (!def) return { ok: false, message: "Servidor desconhecido." };
    if (id !== "estacao-local" && this.fiberCut && !this.pierWifiActive) {
      return {
        ok: false,
        message: "FIBRA CORTADA: Sem conexão remota! Pague a religação (R$ 140) ou ative o Wi-Fi público do Cais em Loja → Boletos.",
      };
    }
    this.discoveredServers.add(id);

    if (def.pivotFrom && !this.unlockedServers.has(def.pivotFrom)) {
      return { ok: false, message: `Acesso bloqueado: exige pivot prévio em ${def.pivotFrom}.` };
    }

    if (!this.unlockedServers.has(id)) {
      const cleanPass = norm(password.trim());
      const passMatch =
        !!cleanPass &&
        (def.passwordClues?.some((p) => norm(p) === cleanPass) ?? false);
      const clueMatch = !!(def.requiredClue && this.discoveredClues.has(def.requiredClue));

      if (!passMatch && !clueMatch) {
        this.addHeat(Math.ceil(def.heatCost / 2));
        return { ok: false, message: `Credenciais inválidas para ${id}. Dica: ${def.accessHint}` };
      }
      this.unlockedServers.add(id);
      this.addHeat(def.heatCost + (this.fiberCut && this.pierWifiActive ? 6 : 0));
      this.gainXp(35);
      this.machines[id].record(`Sessão remota estabelecida (${this.proxyEnabled ? "via Tormenta" : this.pierWifiActive ? "Wi-Fi Público Cais" : "IP direto"})`);
      if (id === "srv-jan-stage.sb") this.unlockClue("staging_creds");
      if (id === "srv-draga-09.sb") this.unlockClue("draga_creds");
      if (id === "mail.jornaldavolta.sb") this.unlockClue("helena_mail_creds");
      if (id === "srv-clara-ops.sb") this.unlockClue("clara_ops_access");
      if (id === "term-mares.sb") this.unlockClue("mares_access");
      this.triggerIntroductions({ server: id });
      return { ok: true, message: `Conectado com sucesso em ${id} (${def.ip}).` };
    }

    this.triggerIntroductions({ server: id });
    return { ok: true, message: `Sessão ativa em ${id}.` };
  }

  readServerFile(host: ServerId, fileName: string): { ok: boolean; file?: ServerFileDef; error?: string } {
    if (!this.unlockedServers.has(host)) {
      return { ok: false, error: `Conecte-se primeiro em ${host}.` };
    }
    const f = this.machines[host].state.disk.find((x) => fold(x.name) === fold(fileName));
    if (!f) return { ok: false, error: "Arquivo não encontrado." };
    if (f.lockedByHash && !this.crackedHashes.has(f.lockedByHash)) {
      return {
        ok: false,
        file: f,
        error: `Arquivo cifrado! Use a ferramenta Chaveiro no alvo '${f.lockedByHash}' (dica: salt de Lia ou código 2FA).`,
      };
    }
    this.examine(`file_${host}_${f.name}`);
    if (!f.clueId) this.triggerPassiveChecks(`file:${f.name}`);
    return { ok: true, file: f };
  }

  examine(key: string) {
    const source = sources.get(key);
    if (!source || (source.day ?? 1) > this.day) return;
    if (source.file && source.host) {
      const host = source.host;
      if (!this.unlockedServers.has(host)) return;
      const file = this.machines[host].state.disk.find(f => f.name === source.file);
      if (!file || (file.lockedByHash && !this.crackedHashes.has(file.lockedByHash))) return;
    }
    this.examined.delete(key);
    this.examined.add(key);
    // Leave time to read before Íris says anything about it.
    this.irisCooldownMs = Math.max(this.irisCooldownMs, initiativeReadingMs);
  }

  private isRegistered(key: string) {
    const clue = sources.get(key)?.clue;
    return !!clue && this.discoveredClues.has(clue);
  }

  // Opened, relevant, and not yet talked about. Most recent first.
  private unraisedSources() {
    return [...this.examined].reverse().filter(
      (key) => sources.get(key)?.clue && !this.isRegistered(key) && !this.irisRaised.has(key),
    );
  }

  get initiativeReady() {
    return this.started && !this.ending && !this.investigating && !this.irisThinking &&
      !this.irisUnread && this.irisCooldownMs <= 0 &&
      this.unraisedSources().length >= minInitiativeSources;
  }

  // Íris starts the conversation. She only points at opened documents: nothing
  // is registered and no XP is given here. Resolves to whether she spoke.
  async takeInitiative(engine?: NpcEngine, viewing = () => false): Promise<boolean> {
    if (!this.initiativeReady) return false;
    const unraised = this.unraisedSources();
    const others = [...this.examined].reverse().filter((key) => !unraised.includes(key));
    const keys = [...unraised, ...others].slice(0, maxInvestigatorDefaultSources);
    const turn = this.investigatorTurn("", keys, true);
    const run = ++this.initiativeRun;
    this.irisThinking = true;
    try {
      let result: NpcTurnResponse;
      try {
        result = engine ? await engine.respond(turn) : respondOffline(turn);
      } catch {
        result = respondOffline(turn);
      }
      // The player spoke first, or the case closed, while she was reading.
      if (run !== this.initiativeRun || this.ending) return false;
      for (const key of turn.sources) this.irisRaised.add(key);
      this.irisCooldownMs = initiativeCooldownMs;
      if (!result.lead || result.lead.sources.every((key) => this.isRegistered(key))) return false;
      const text = leadText(result.lead);
      this.addInvestigatorReply(text, engine, result);
      if (!viewing()) {
        this.irisUnread = true;
        this.pushNotification({ kind: "message", title: "Íris", subtitle: "Mural", preview: text, targetApp: "Íris" });
      }
      return true;
    } finally {
      this.irisThinking = false;
    }
  }

  private investigatorTurn(playerMessage: string, keys: string[], initiative = false): InvestigatorTurn {
    const selected = keys.filter(key => this.examined.has(key) && sources.has(key)).slice(0, maxInvestigatorSources);
    return {
      kind: "investigator", playerMessage,
      ...(initiative ? { initiative } : {}),
      history: this.investigatorHistory.slice(-maxInvestigatorHistory).map((entry) => ({
        ...entry,
        text: entry.text.slice(0, maxNpcHistoryEntryChars),
      })),
      sources: selected,
      registered: selected.filter((key) => this.isRegistered(key)),
    };
  }

  private addInvestigatorReply(text: string, engine: NpcEngine | undefined, result: NpcTurnResponse) {
    this.investigatorHistory.push({ from: "npc", text: (engine && result.source === "offline" ? "Modo local · " : "") + text });
    this.investigatorHistory = this.investigatorHistory.slice(-maxInvestigatorStoredHistory);
  }

  async discuss(text: string, keys: string[], engine?: NpcEngine) {
    const playerMessage = text.trim().slice(0, maxNpcMessageChars);
    if (this.investigating || !playerMessage || this.ending) return;
    const turn = this.investigatorTurn(playerMessage, keys);
    this.initiativeRun++;
    for (const key of turn.sources) this.irisRaised.add(key);
    this.investigating = true;
    this.investigatorHistory.push({ from: "player", text: playerMessage });
    try {
      let result: NpcTurnResponse;
      try {
        result = engine ? await engine.respond(turn) : respondOffline(turn);
      } catch {
        result = respondOffline(turn);
      }
      const registered: string[] = [];
      for (const key of turn.sources) {
        if (this.ending || !result.accepted?.includes(key)) continue;
        const source = sources.get(key)!;
        if (!source.clue || this.discoveredClues.has(source.clue)) continue;
        this.unlockClue(source.clue);
        if (source.host) this.triggerIntroductions({ server: source.host });
        if (source.file) this.triggerPassiveChecks(`file:${source.file}`);
        registered.push(source.title);
      }
      const message = [
        result.reply,
        ...(registered.length ? ["Registrei no caso · " + registered.join(" · ")] : []),
        ...(result.lead && !this.ending ? [leadText(result.lead)] : []),
      ].join("\n");
      this.addInvestigatorReply(message, engine, result);
      return registered;
    } finally {
      this.investigating = false;
    }
  }

  private awardForensicXp(finding: string, xp: number) {
    if (this.forensicFindings.has(finding)) return;
    this.forensicFindings.add(finding);
    const archBonus = this.archetype === "forense" ? 15 : 0;
    this.gainXp(xp + archBonus);
  }

  inspectFileExif(host: ServerId, fileName: string): { ok: boolean; exif?: Record<string, string>; message: string } {
    if (!this.ownedTools.has("exifscope")) {
      return { ok: false, message: "Compre `ExifScope` na Loja do Cais Escuro para ler metadados ocultos." };
    }
    const res = this.readServerFile(host, fileName);
    if (!res.ok || !res.file) return { ok: false, message: res.error ?? "Arquivo ausente." };
    if (!res.file.exif) return { ok: false, message: "Nenhum metadado EXIF oculto neste arquivo." };
    const name = res.file.name;
    if (name === "post-despedida-2347.eml") this.unlockClue("spoofed_suicide");
    if (name === "cftv-cais-04.log") this.unlockClue("cam_reboot");
    if (name === "contrato-mv14.pdf") this.unlockClue("contrato_mv14");
    this.awardForensicXp(`file:exif:${host}/${name}`, 15);
    return { ok: true, exif: res.file.exif, message: `EXIF extraído de ${name}.` };
  }

  runDiff(host: ServerId, fileName: string): { ok: boolean; diff?: ServerFileDef["diffAgainst"]; message: string } {
    if (!this.ownedTools.has("comparador")) {
      return { ok: false, message: "Compre `Comparador` na Loja para fazer diff de versões." };
    }
    const res = this.readServerFile(host, fileName);
    if (!res.ok || !res.file?.diffAgainst) {
      return { ok: false, message: "Não há versão contrastante registrada para este arquivo." };
    }
    this.unlockClue("diff_r4_r5");
    this.awardForensicXp(`file:diff:${host}/${res.file.name}`, 20);
    return { ok: true, diff: res.file.diffAgainst, message: "Diferença cirúrgica isolada!" };
  }

  crackHash(targetId: string, rawInput: string): { ok: boolean; message: string } {
    if (!this.ownedTools.has("chaveiro")) {
      return { ok: false, message: "Compre `Chaveiro` na Loja do Cais Escuro." };
    }
    if (this.powerSaverMode) {
      return {
        ok: false,
        message: "MODO ECONOMIA DE BATERIA: Chaveiro bloqueado por falta de energia! Quite o boleto do Dia 5 ou pague religação (R$ 160) em Loja → Boletos.",
      };
    }
    const target = hashTargets.find((h) => h.id === targetId);
    if (!target) return { ok: false, message: "Alvo de hash inválido." };
    if (this.crackedHashes.has(targetId)) return { ok: true, message: target.decryptedPreview };
    const clean = norm(rawInput).replace(/[^a-z0-9_-]/g, "");
    const hit = target.acceptedKeywords.some((kw) => clean.includes(norm(kw).replace(/[^a-z0-9_-]/g, "")));
    if (!hit) {
      if (!this.toolUpgrades.has("chaveiro_v2")) this.addHeat(4);
      return {
        ok: false,
        message: `Lista não quebrou o hash${this.toolUpgrades.has("chaveiro_v2") ? " (Mk.II: 0% Calor)" : ""}. Dica: ${target.hint}`,
      };
    }
    this.crackedHashes.add(targetId);
    this.unlockClue(target.unlocksClue);
    if (target.unlocksServer) {
      this.discoveredServers.add(target.unlocksServer);
      this.unlockedServers.add(target.unlocksServer);
    }
    this.gainXp(40);
    this.pushFlux({
      kind: "passive",
      skill: "intrusao",
      title: `Chaveiro · Hash quebrado`,
      text: target.decryptedPreview,
    });
    return { ok: true, message: target.decryptedPreview };
  }

  decodeWithEspectro(host: ServerId, fileName: string): { ok: boolean; decoded?: string; message: string } {
    if (!this.ownedTools.has("espectro")) {
      return { ok: false, message: "Compre `Espectro` na Loja para decodificar dumps hexadecimais." };
    }
    const res = this.readServerFile(host, fileName);
    if (!res.ok || !res.file?.decodedText) {
      return { ok: false, message: "Nenhum sinal oculto detectado neste arquivo." };
    }
    this.decodedFiles.add(`${host}/${fileName}`);
    if (fileName === "farol-telemetria.bin") {
      this.unlockClue("lia_sos_decoded");
      this.pinCard({
        id: "card_lia_sos",
        title: "SOS DECODIFICADO · LIA VIVA!",
        source: "farol-tx.sb / Espectro",
        excerpt: res.file.decodedText,
        category: "log",
      });
      this.pushFlux({
        kind: "shivers",
        skill: "espirito",
        title: "LIA ESTÁ VIVA NO FAROL VELHO!",
        text: "Os oitenta e cinco bytes se alinham na tela como um grito no nevoeiro: NÃO CONFIE NA HELENA. SALT=BAIXADA14. O Canal do Farol acabou de abrir em Mensagens!",
      });
    }
    this.awardForensicXp(`file:espectro:${host}/${fileName}`, 45);
    return { ok: true, decoded: res.file.decodedText, message: res.file.decodedText };
  }

  correlateServers(a: ServerId, b: ServerId): { ok: boolean; report: string } {
    if (!this.ownedTools.has("traco")) {
      return { ok: false, report: "Compre `Traço` na Loja para correlacionar logs entre servidores." };
    }
    const pair = [a, b].sort().join("+");
    if (pair.includes("term-mares.sb")) {
      this.unlockClue("clock_skew");
      this.unlockClue("cam_reboot");
      this.awardForensicXp("traco:correlate:term-mares", 25);
      return {
        ok: true,
        report:
          "CORRELAÇÃO TRAÇO · DESVIO CRÍTICO DETECTADO:\n" +
          "• Portão B (term-mares.sb): +14 min adiantado vs. Rádio Oficial NTP.\n" +
          "• Mauro Costa (TC-8841) embarcou na Barca 22h40 às 22h38 reais (NÃO às 22h52).\n" +
          "• IP 187.44.91.12 (VPN Mauro) renovou o link às 23h14 e derrubou CAM-CAIS-04 às 23h32.",
      };
    }
    if (pair.includes("srv-jan-stage.sb")) {
      this.unlockClue("scrub_r5_log");
      this.unlockClue("spoofed_suicide");
      this.awardForensicXp("traco:correlate:srv-jan-stage", 25);
      return {
        ok: true,
        report:
          "CORRELAÇÃO TRAÇO · TRÊS ORIGENS DISTINTAS:\n" +
          "• 22h48 (Publicação r4): 10.14.2.19 (TERM-04 LAN — Joana na conta Plantão-2)\n" +
          "• 23h09 (scrub_r5.sh): cviana via srv-clara-ops.sb\n" +
          "• 23h14 (Renovação r5): 187.44.91.12 (VPN Residencial de Mauro)\n" +
          "• 23h47 (Post 'suicídio' de Lia): 10.14.8.44 (Anexo do Cais · SIM clonado!)",
      };
    }
    return {
      ok: true,
      report: `Logs de ${a} e ${b} alinhados sem anomalias novas. Experimente cruzar \`term-mares.sb\` ou \`srv-jan-stage.sb\`.`,
    };
  }

  // --- Tactile Hands-On Forensic Puzzles ---

  tuneEspectroAudio(freqHz: number): { ok: boolean; clarity: number; message: string; decoded?: string } {
    if (!this.ownedTools.has("espectro")) {
      return { ok: false, clarity: 0, message: "Compre `Espectro` na Loja para filtrar faixas de áudio." };
    }
    const dist = Math.abs(freqHz - 140);
    const tol = this.toolUpgrades.has("espectro_v2") ? 15 : 5;
    const clarity = Math.max(0, Math.min(100, Math.round(100 - dist * 1.4)));
    if (dist <= tol) {
      const res = this.decodeWithEspectro("estacao-local", "transcricao-audio-lia.txt");
      this.unlockClue("audio_lia_2122");
      this.queueMonologue("mono_espectro_buzina");
      if (this.toolUpgrades.has("espectro_v2")) this.gainXp(10);
      return {
        ok: true,
        clarity: 100,
        decoded: res.decoded,
        message: `Filtro notch travado em ${freqHz}Hz — buzina da barca removida! Sussurro isolado: ${res.decoded}`,
      };
    }
    const dir = freqHz < 140 ? "subir" : "baixar";
    return {
      ok: false,
      clarity,
      message: `Estática da buzina em ${freqHz}Hz (clareza ${clarity}%). Tente ${dir} a frequência do filtro notch.`,
    };
  }

  sliceEspectroHex(offsetHex: number): { ok: boolean; preview: string; decoded?: string; message: string } {
    if (!this.ownedTools.has("espectro")) {
      return { ok: false, preview: "", message: "Compre `Espectro` na Loja para fatiar pacotes binários." };
    }
    if (!this.unlockedServers.has("farol-tx.sb")) {
      return { ok: false, preview: "", message: "Conecte-se primeiro em `farol-tx.sb` para carregar `farol-telemetria.bin`." };
    }
    if (offsetHex === 0x40) {
      const res = this.decodeWithEspectro("farol-tx.sb", "farol-telemetria.bin");
      return {
        ok: res.ok,
        preview: res.decoded ?? "",
        decoded: res.decoded,
        message: `Offset 0x40 isolado (85 bytes ASCII válidos)! ${res.decoded ?? ""}`,
      };
    }
    if (offsetHex < 0x40) {
      return {
        ok: false,
        preview: `0x${offsetHex.toString(16).padStart(2, "0")}: [CABEÇALHO METEOROLÓGICO BINÁRIO · VENTO 28KT SE · PRESSÃO 1008hPa]`,
        message: `Offset 0x${offsetHex.toString(16).padStart(2, "0")} ainda está dentro dos 64 bytes do cabeçalho padrão.`,
      };
    }
    return {
      ok: false,
      preview: `0x${offsetHex.toString(16).padStart(2, "0")}: ...F4C_56454C484F (quadro ASCII truncado no meio da mensagem)`,
      message: `Offset 0x${offsetHex.toString(16).padStart(2, "0")} passou do início do payload oculto — recue para o fim exato do cabeçalho de 64 bytes.`,
    };
  }

  alignTracoOffset(minutesOffset: number): { ok: boolean; shiftedMauro: string; message: string } {
    if (!this.ownedTools.has("traco")) {
      return { ok: false, shiftedMauro: "22:52:09", message: "Compre `Traço` na Loja para calibrar desvios de relógio." };
    }
    // Base local Portão B time for Mauro TC-8841 is 22:52:09 (1372 min)
    const totalMin = 22 * 60 + 52 + minutesOffset;
    const hh = String(Math.floor(((totalMin % 1440) + 1440) % 1440 / 60)).padStart(2, "0");
    const mm = String(((totalMin % 60) + 60) % 60).padStart(2, "0");
    const shiftedMauro = `${hh}:${mm}:09`;
    if (minutesOffset === -14) {
      this.unlockClue("clock_skew");
      this.unlockClue("catraca_mauro");
      this.awardForensicXp("traco:align:-14", 30);
      this.pushFlux({
        kind: "passive",
        skill: "forense",
        title: "Traço · Desvio +14 min comprovado!",
        text: "Com ajuste de -14 min, toda a fila do Portão B alinha no segundo exato com o rádio da Capitania: Mauro (TC-8841) embarcou às 22:38:09 — dez minutos antes do vazamento!",
      });
      return {
        ok: true,
        shiftedMauro,
        message: `SINCRO PERFEITA (${minutesOffset} min)! Portão B 22:52:09 → ${shiftedMauro} UTC-3, batendo exatamente com a prancha da Barca 22h40!`,
      };
    }
    return {
      ok: false,
      shiftedMauro,
      message: `Ajuste ${minutesOffset >= 0 ? "+" : ""}${minutesOffset} min → TC-8841 fica em ${shiftedMauro} (ainda fora da janela oficial 22:38:09 do rádio do porto).`,
    };
  }

  flagComparadorLine(targetId: "porto_07" | "saude_2021", lineIdx: number): { ok: boolean; message: string } {
    if (!this.ownedTools.has("comparador")) {
      return { ok: false, message: "Compre `Comparador` na Loja para auditar diferenças linha a linha." };
    }
    if (targetId === "porto_07") {
      if (lineIdx === 2 || lineIdx === 3) {
        this.comparadorSolved.add("porto_07");
        this.unlockClue("diff_r4_r5");
        this.unlockClue("copia_ch07");
        this.awardForensicXp("comparador:porto_07", 25);
        return {
          ok: true,
          message: "ADULTERAÇÃO CONFIRMADA: Linha 14 (R$ 4,2M → Maré Viva / Lote 14-B) e o comentário sobre `tabela_zero` foram removidos em `scrub_r5` às 23h09!",
        };
      }
      return { ok: false, message: "Esta linha permaneceu idêntica entre r4 e r5 — procure a linha removida ou sobrescrita." };
    }
    // saude_2021
    if (lineIdx === 1 || lineIdx === 2) {
      this.comparadorSolved.add("saude_2021");
      this.unlockClue("otavio_diff_2021");
      this.awardForensicXp("comparador:saude_2021", 25);
      return {
        ok: true,
        message: "FALSIFICAÇÃO CONFIRMADA: os 14 óbitos oficiais de 2021 foram reescritos para '0 óbitos · 14 famílias deslocadas (ENDEREÇO INVÁLIDO)'!",
      };
    }
    return { ok: false, message: "Esta linha do cabeçalho não foi adulterada — clique na linha onde os números de 2021 sumiram." };
  }

  cloneDevice(target: Exclude<RemoteDeviceId, "lia_phone">): { ok: boolean; message: string } {
    if (!this.ownedTools.has("clonador")) {
      return { ok: false, message: "Compre `Clonador` na Loja do Cais Escuro." };
    }
    if (target === "mauro_session") {
      if (!this.unlockedServers.has("srv-jan-stage.sb")) {
        return { ok: false, message: "Invada `srv-jan-stage.sb` primeiro para capturar `sessao-plantao2.tok`." };
      }
      if (this.unlockedDevices.has(target)) return { ok: true, message: "Esta sessão já está no Acesso Remoto." };
      this.unlockedDevices.add("mauro_session");
      this.unlockClue("mauro_session_cloned");
      this.gainXp(35);
      return { ok: true, message: "Sessão Plantão-2 gravada. A estação de Mauro já abre no Acesso Remoto." };
    }
    if (!this.unlockedServers.has("srv-draga-09.sb")) {
      return { ok: false, message: "Invada `srv-draga-09.sb` primeiro para capturar `burner-corvo.key`." };
    }
    if (this.unlockedDevices.has(target)) return { ok: true, message: "Esta chave já está no Acesso Remoto." };
    this.unlockedDevices.add("corvo_burner");
    this.unlockClue("corvo_burner_cloned");
    this.gainXp(45);
    return { ok: true, message: "Chave de @corvo_mar gravada. O rádio de Dário já abre no Acesso Remoto." };
  }

  runGhostTrace(host?: ServerId): { ok: boolean; message: string } {
    if (!this.ownedTools.has("ghosttrace")) {
      return { ok: false, message: "Compre `GhostTrace` na Loja do Cais Escuro." };
    }
    const drop = this.toolUpgrades.has("ghosttrace_v2") ? 55 : 35;
    this.heat = Math.max(0, this.heat - drop);
    if (this.expurgoActive) {
      this.expurgoActive = false;
      this.flags.add("expurgo_neutralized");
      this.gainXp(30);
      return { ok: true, message: `Rastros limpos${host ? ` em ${host}` : ""} (-${drop}% Calor) e bloqueio EXPURGO neutralizado! Calor: ${this.heat}%.` };
    }
    return { ok: true, message: `Logs de invasão limpos${host ? ` em ${host}` : ""} (-${drop}% Calor). Calor caiu para ${this.heat}%.` };
  }

  spoofAisDivert(): { ok: boolean; message: string } {
    if (!this.unlockedServers.has("srv-draga-09.sb")) {
      return { ok: false, message: "Conecte-se em `srv-draga-09.sb` primeiro." };
    }
    this.flags.add("lia_saved");
    this.unlockClue("lia_rescued");
    this.gainXp(75);
    this.pushFlux({
      kind: "shivers",
      skill: "espirito",
      title: "DRAGA MARÉ-IX DESVIADA VIA AIS!",
      text: "Você injetou um falso alerta da Capitania no console da draga. A Maré-IX desligou a varredura do Farol Velho e rumou para a Doca Norte. Lia está fora de perigo!",
    });
    return { ok: true, message: "Sinal AIS injetado! Draga Maré-IX desviada para a Doca Norte — Lia está a salvo." };
  }

  // --- Websites ---

  visitWebsite(domain: string) {
    const site = websiteMap[domain];
    if (!site) return null;
    this.discoveredWebsites.add(domain);
    this.visitedWebsites.add(domain);
    this.triggerIntroductions({ site: domain });
    this.triggerPassiveChecks(`site:${domain}`);
    return site;
  }

  inspectWebsite(domain: string): { ok: boolean; comment?: string; exif?: Record<string, string>; message: string } {
    if (!this.ownedTools.has("exifscope")) {
      return { ok: false, message: "Compre `ExifScope` na Loja para inspecionar HTML oculto e EXIF de sites." };
    }
    const site = websiteMap[domain];
    if (!site) return { ok: false, message: "Site não encontrado." };
    if (site.clueOnInspect) this.unlockClue(site.clueOnInspect);
    if (site.htmlComment || Object.keys(site.exif ?? {}).length > 0) {
      this.awardForensicXp(`site:exif:${site.domain}`, 15);
    }
    return {
      ok: true,
      comment: site.htmlComment,
      exif: site.exif,
      message: site.htmlComment || site.exif ? "Metadados e comentários extraídos!" : "Nenhum comentário oculto neste site.",
    };
  }

  diffWebsite(domain: string): { ok: boolean; message: string } {
    if (!this.ownedTools.has("comparador")) {
      return { ok: false, message: "Compre `Comparador` na Loja para comparar páginas com o Arquivo da Chuva." };
    }
    const site = websiteMap[domain];
    if (!site?.archivedSnapshot) return { ok: false, message: "Sem snapshot arquivado para este domínio." };
    if (site.clueOnDiff) this.unlockClue(site.clueOnDiff);
    this.awardForensicXp(`site:diff:${site.domain}`, 20);
    return { ok: true, message: site.archivedSnapshot.diffHighlight ?? "Diferenças destacadas." };
  }

  // --- Terminal Command Interpreter ---

  execute(host: ServerId, rawInput: string): string {
    const input = rawInput.trim();
    if (!input) return "";
    const [cmdRaw, arg = "", ...rest] = input.split(/\s+/);
    const cmd = fold(cmdRaw);
    const m = this.machines[host];

    if (cmd === "ajuda" || cmd === "help") {
      return terminalCommands.map(([c, h]) => `${c.padEnd(14)}${h}`).join("\n");
    }
    if (cmd === "status") {
      return [
        `Dia ${this.day} · ${this.phase} · Saldo: R$ ${this.cash} · Calor: ${this.heat}%`,
        `Fôlego: ${this.health}/${this.maxHealth} · Moral: ${this.morale}/${this.maxMorale}`,
        `Host: ${host} (${serverMap[host].ip}) · ProxyChain: ${this.proxyEnabled ? `ATIVO (${this.proxyCharges} cargas)` : "DESLIGADO"}`,
        this.expurgoActive ? "ALERTA: EXPURGO ATIVO!" : "Cadastro civil: normal",
      ].join("\n");
    }
    if (cmd === "tools" || cmd === "ferramentas") {
      const cliTools = toolsCatalog.filter((t) => t.interfaceMode === "cli");
      const appTools = toolsCatalog.filter((t) => t.interfaceMode === "app");
      const intTools = toolsCatalog.filter((t) => t.interfaceMode === "integrated");
      const fmt = (t: (typeof toolsCatalog)[number]) => {
        const owned = this.ownedTools.has(t.id);
        const state = owned ? "[INSTALADA]" : `[LOJA R$ ${this.getEffectivePrice(t.cost)}]`;
        const hint = t.interfaceMode === "cli" ? `cmd: ${t.cliCommand}` : t.appName ? `app: ${t.appName}` : "em Mensagens";
        return `  ${state.padEnd(14)} ${t.name.padEnd(42)} (${hint})`;
      };
      return [
        "[CLI · SOMENTE TERMINAL]",
        ...cliTools.map(fmt),
        "",
        "[GUI · APLICATIVOS INDEPENDENTES]",
        ...appTools.map(fmt),
        "",
        "[MÓDULO INTEGRADO]",
        ...intTools.map(fmt),
      ].join("\n");
    }
    if (cmd === "hosts" || (cmd === "nmap" && (arg === "--hosts" || arg === "-l"))) {
      const discovered = serversCatalog.filter((s) => this.discoveredServers.has(s.id));
      const rows = discovered.map((s) => {
        const unlocked = this.unlockedServers.has(s.id);
        const tag = s.id === host ? "*" : " ";
        const state = unlocked ? "[ABERTO]  " : "[TRANCADO]";
        return `${tag} ${state} ${s.id.padEnd(23)} ${s.ip.padEnd(15)} ${s.zone.padEnd(12)} portas: ${s.ports.join(", ")}`;
      });
      return [`HOSTS DESCOBERTOS (${discovered.length}/${serversCatalog.length}):`, ...rows].join("\n");
    }
    if (cmd === "scan" || cmd === "nmap" || cmd === "netmap") {
      const found = this.scanNetwork(host);
      if (found.length) {
        return [
          `[*] NetMap scan em ${host} (${serverMap[host].ip})...`,
          `[+] Novos nós descobertos (${found.length}):`,
          ...found.map((line) => `    ${line}`),
        ].join("\n");
      }
      return [
        `[*] NetMap scan em ${host} (${serverMap[host].ip}) concluído.`,
        `Nenhum novo nó alcançável diretamente de ${host}. Portas locais: ${serverMap[host].ports.join(", ")}.`,
      ].join("\n");
    }
    if (cmd === "proxy" || cmd === "tormenta" || cmd === "proxychain") {
      const sub = fold(arg);
      if (!this.ownedTools.has("proxychain")) {
        return "[-] Tormenta ProxyChain não instalado. Compre na Loja do Cais Escuro (R$ 300).";
      }
      if (sub === "status" || sub === "-s") {
        const mk2 = this.toolUpgrades.has("tormenta_v2") ? "Mk.II (+1 carga/Noite)" : "v1.0";
        return [
          `[*] Tormenta ProxyChain ${mk2}`,
          `    Estado:  ${this.proxyEnabled ? "ATIVO" : "DESLIGADO"}`,
          `    Cargas:  ${this.proxyCharges}`,
          `    Rota:    ${this.proxyEnabled ? "127.0.0.1 -> 185.220.101.4 -> 198.51.100.88 -> saída-sb" : "direta (sem máscara)"}`,
          `    Calor:   ${this.proxyEnabled ? "-55% por invasão" : "100% exposto"}`,
        ].join("\n");
      }
      if (sub === "on" || sub === "enable" || sub === "1") {
        if (this.proxyCharges <= 0) return "[-] Sem cargas de proxy. Recarregue na Loja (R$ 100).";
        this.proxyEnabled = true;
        return `[+] Tormenta ProxyChain ATIVO (${this.proxyCharges} cargas · 3 saltos mascarados).`;
      }
      if (sub === "off" || sub === "disable" || sub === "0") {
        this.proxyEnabled = false;
        return "[*] Tormenta ProxyChain DESLIGADO. Conexões sairão pelo IP real.";
      }
      if (this.proxyCharges <= 0) return "Sem cargas de proxy. Recarregue na Loja (R$ 100).";
      this.proxyEnabled = !this.proxyEnabled;
      return `Tormenta ProxyChain ${this.proxyEnabled ? "ATIVADO" : "DESLIGADO"} (${this.proxyCharges} cargas).`;
    }
    if (cmd === "connect" || cmd === "ssh") {
      const target = serversCatalog.find((s) => fold(s.id) === fold(arg) || s.ip === arg);
      if (!target) return `Host '${arg}' não encontrado. Hosts conhecidos: ${[...this.discoveredServers].join(", ")}`;
      const res = this.connectServer(target.id, rest.join(" "));
      return res.ok ? `[+] ${res.message}` : `[-] ${res.message}`;
    }
    if (cmd === "chaveiro" || cmd === "crack" || cmd === "john") {
      if (!this.ownedTools.has("chaveiro")) {
        return "[-] Chaveiro não instalado. Compre `Chaveiro · Quebrador OSINT` na Loja do Cais Escuro (R$ 350).";
      }
      const visible = hashTargets.filter(
        (t) => this.discoveredServers.has(t.server) || this.crackedHashes.has(t.id),
      );
      if (!arg || arg === "--list" || arg === "-l" || arg === "list") {
        if (!visible.length) {
          return "[*] Nenhum hash capturado ainda. Faça `scan` no NetMap ou explore sites/arquivos para descobrir alvos cifrados.";
        }
        const mk2 = this.toolUpgrades.has("chaveiro_v2") ? "Mk.II (0% Calor em erro)" : "v1.0";
        return [
          `[*] Chaveiro OSINT ${mk2} — Hashes capturados (${visible.length}):`,
          ...visible.map((t) => {
            const cracked = this.crackedHashes.has(t.id);
            return [
              `  ${cracked ? "[ABERTO] " : "[CIFRADO]"} ${t.id.padEnd(20)} ${t.server}`,
              `            ${t.hashPreview}`,
              `            ${cracked ? t.decryptedPreview : `Dica: ${t.hint}`}`,
            ].join("\n");
          }),
          "",
          "Uso: chaveiro <id|servidor> <palavra-chave>",
        ].join("\n");
      }
      const needle = norm(arg);
      const target =
        hashTargets.find((h) => norm(h.id) === needle) ??
        hashTargets.find((h) => norm(h.id).includes(needle) || norm(h.server).includes(needle));
      if (!target) {
        return `[-] Alvo de hash '${arg}' não encontrado. Execute 'chaveiro --list' para ver os alvos.`;
      }
      const word = rest.join(" ");
      if (!word) {
        return `[-] Informe uma palavra-chave OSINT.\nUso: chaveiro ${target.id} <palavra-chave>\nDica: ${target.hint}`;
      }
      const res = this.crackHash(target.id, word);
      return res.ok
        ? `[*] Testando '${word}' em ${target.id} (${target.server})...\n[+] CRACKED! ${res.message}`
        : `[*] Testando '${word}' em ${target.id} (${target.server})...\n[-] ${res.message}`;
    }
    if (cmd === "exif" || cmd === "exifscope") {
      if (!this.ownedTools.has("exifscope")) {
        return "[-] ExifScope não instalado. Compre na Loja do Cais Escuro (R$ 250).";
      }
      if (!arg || arg === "--list" || arg === "-l") {
        const exifFiles = this.unlockedServers.has(host)
          ? m.state.disk.filter((f) => f.exif).map((f) => `  ${f.name}`)
          : [];
        const sites = [...this.discoveredWebsites].map((d) => `  ${d}`);
        return [
          `[*] ExifScope CLI — Uso: exif <arquivo|dominio.sb>`,
          `Arquivos com metadados em ${host}:`,
          ...(exifFiles.length ? exifFiles : ["  (nenhum neste host ou host bloqueado)"]),
          `Sites descobertos:`,
          ...sites,
        ].join("\n");
      }
      const cleanDomain = arg.trim().replace(/^https?:\/\//i, "").replace(/^onion:\/\//i, "").replace(/\/.*$/, "");
      if (websiteMap[cleanDomain]) {
        const res = this.inspectWebsite(cleanDomain);
        if (!res.ok) return `[-] ${res.message}`;
        const out = [`[*] ExifScope · ${cleanDomain}`];
        if (res.comment) out.push(`HTML comment:\n  ${res.comment}`);
        if (res.exif) {
          out.push("EXIF / Metadados:");
          for (const [k, v] of Object.entries(res.exif)) out.push(`  ${k.padEnd(18)} ${v}`);
        }
        if (!res.comment && !res.exif) out.push(res.message);
        return out.join("\n");
      }
      if (!this.unlockedServers.has(host)) {
        return `Sem acesso autenticado em ${host}. Use: connect ${host} SENHA`;
      }
      const res = this.inspectFileExif(host, arg);
      if (!res.ok) return `[-] ${res.message}`;
      return [
        `[*] ExifScope · ${host}/${arg}`,
        ...Object.entries(res.exif!).map(([k, v]) => `  ${k.padEnd(18)} ${v}`),
      ].join("\n");
    }
    if (cmd === "ghosttrace" || cmd === "wipe-log") {
      const res = this.runGhostTrace(host);
      if (!res.ok) return `[-] ${res.message}`;
      return [
        `[*] GhostTrace em ${host}...`,
        `    scrub /var/log/auth.log   [OK]`,
        `    scrub /var/log/syslog     [OK]`,
        `    scrub /var/log/audit.log  [OK]`,
        `[+] ${res.message}`,
      ].join("\n");
    }
    if (!this.unlockedServers.has(host)) {
      return `Sem acesso autenticado em ${host}. Use: connect ${host} SENHA`;
    }
    if (cmd === "pasta" || cmd === "cd") {
      if (!arg) return m.state.folder;
      if (arg === "..") {
        m.history(false);
        return m.state.folder;
      }
      const dest = folderByName(arg);
      if (!dest) return "Pastas: " + folders.join(", ");
      m.navigate(dest);
      return m.state.folder;
    }
    if (cmd === "voltar") {
      m.history(false);
      return m.state.folder;
    }
    if (cmd === "listar" || cmd === "ls") {
      if (m.state.folder === "Fontes") {
        return m.state.disk
          .map((f) => `${f.name}${f.lockedByHash && !this.crackedHashes.has(f.lockedByHash) ? " [CIFRADO]" : ""}`)
          .join("\n");
      }
      return m.working.map((f) => f.name).join("\n") || "Pasta vazia";
    }
    if (cmd === "ler" || cmd === "cat") {
      if (m.state.folder !== "Fontes") {
        return m.working.find((f) => fold(f.name) === fold(arg))?.body ?? "Arquivo ausente";
      }
      const res = this.readServerFile(host, arg);
      if (!res.ok || !res.file) return res.error!;
      return res.file.body;
    }
    if (cmd === "buscar" || cmd === "grep") {
      const q = norm([arg, ...rest].join(" ").trim());
      if (!q) return "Informe um termo de busca.";
      const hits = [
        ...m.state.disk.filter((f) => norm(f.name + " " + f.body).includes(q)).map((f) => `Fontes/${f.name}`),
        ...m.state.work.filter((f) => norm(f.name + " " + f.body).includes(q)).map((f) => `${f.folder}/${f.name}`),
      ];
      return hits.length ? hits.join("\n") : "Nenhum resultado.";
    }
    if (cmd === "diff") {
      const res = this.runDiff(host, arg);
      if (!res.ok) return res.message;
      return `${res.diff!.label}\n--- ARQUIVADO ---\n${res.diff!.original}\n--- AO VIVO ---\n${res.diff!.altered}`;
    }
    if (cmd === "hexdump") {
      const res = this.decodeWithEspectro(host, arg);
      return res.ok ? `SINAL DECODIFICADO:\n${res.decoded}` : res.message;
    }
    if (cmd === "correlate") {
      const targetA = serversCatalog.find((s) => fold(s.id) === fold(arg))?.id ?? host;
      const targetB = serversCatalog.find((s) => fold(s.id) === fold(rest[0] ?? ""))?.id ?? "estacao-local";
      return this.correlateServers(targetA, targetB).report;
    }
    if (cmd === "clone") {
      if (fold(arg).includes("mauro")) return this.cloneDevice("mauro_session").message;
      if (fold(arg).includes("corvo") || fold(arg).includes("dario")) return this.cloneDevice("corvo_burner").message;
      return "Use: clone mauro  ou  clone corvo";
    }
    if (cmd === "spoof-ais") {
      if (host !== "srv-draga-09.sb") return "Este comando só funciona conectado em `srv-draga-09.sb`.";
      const res = this.spoofAisDivert();
      return res.ok ? `[*] TX NMEA/AIS !AIVDM,1,1,,B,177KQJ5000G?tO\`K>RA1wUbN0TKH,0*5C\n[+] ${res.message}` : `[-] ${res.message}`;
    }
    if (cmd === "expurgo-kill") {
      if (host !== "srv-clara-ops.sb") return "Conecte-se em `srv-clara-ops.sb` para executar `expurgo-kill`.";
      this.expurgoActive = false;
      this.heat = Math.max(0, this.heat - 40);
      this.flags.add("expurgo_neutralized");
      return "[*] Enviando SIGTERM para daemon expurgo-script.sh...\n[+] EXPURGO DESARMADO DIRETAMENTE NO COFRE OPS! Seu cadastro civil está salvo.";
    }
    if (cmd === "logs") {
      return m.state.log.map((l) => `${l.time}  #${l.pid}  ${l.text}`).reverse().join("\n");
    }
    if (["criar", "editar", "copiar", "mover", "renomear"].includes(cmd)) {
      if (!arg) return "Informe o nome do arquivo.";
      const res = m.change({
        op: cmd as "criar" | "editar" | "copiar" | "mover" | "renomear",
        name: arg,
        target: rest.join(" "),
        body: rest.join(" "),
      });
      return res.error || `Salvo: ${res.file!.folder}/${res.file!.name}`;
    }
    return `Comando desconhecido: '${cmdRaw}' · digite 'ajuda'`;
  }

  // --- Characters, Borrowed Devices & 2d6 Checks ---

  getCheckModifiers(checkId: string, line: LineId = "detetive"): { modifiers: CheckModifier[]; totalBonus: number; chance: number; locked: boolean; completed: boolean } {
    const chk = checkMap[checkId];
    const skillVal = this.getSkill(chk.skill);
    const mods: CheckModifier[] = [];
    for (const rule of chk.modifiers) {
      let ok = true;
      if (rule.clue && !this.discoveredClues.has(rule.clue)) ok = false;
      if (rule.tool && !this.ownedTools.has(rule.tool)) ok = false;
      if (rule.thought && this.thoughts[rule.thought].status !== "completed") ok = false;
      if (rule.line && line !== rule.line) ok = false;
      if (rule.phase && this.phase !== rule.phase) ok = false;
      if (ok) mods.push({ label: rule.label, value: rule.value });
    }
    if (this.archetype === "camaleao" && line !== "detetive" && !chk.revealsIdentity) {
      mods.push({ label: "Palco de Mil Rostos (Disfarce)", value: 2 });
    }
    const modSum = mods.reduce((s, m) => s + m.value, 0);
    const totalBonus = skillVal + modSum;
    const locked =
      (chk.kind === "red" && this.failedRedChecks.has(checkId)) ||
      (chk.kind === "white" && !!this.whiteCheckLocks[checkId]?.locked);
    return {
      modifiers: mods,
      totalBonus,
      chance: rollChance(chk.target, totalBonus),
      locked,
      completed: this.completedChecks.has(checkId),
    };
  }

  getReplyTiming(
    characterId: CharacterId,
    kind: ReplyKind,
    rng: () => number = Math.random,
  ): ReplyTimingResult {
    const char = characterMap[characterId];
    return computeReplyDelayMs(
      char.channel,
      char.activePhases,
      this.phase,
      char.name.split(" ")[0],
      char.handle,
      kind,
      rng,
    );
  }

  private emitReplyNotification(
    characterId: CharacterId,
    preview: string,
    line: LineId = "detetive",
  ) {
    const char = characterMap[characterId];
    if (!char) return;
    this.thread(line, characterId).unread = true;
    this.pushNotification({
      kind: char.channel === "email" || aliasOf(line) ? "email" : "message",
      title: char.name,
      subtitle:
        line !== "detetive"
          ? `Para ${lineLabel(line)}`
          : char.channel === "email"
            ? "Respondeu por e-mail"
            : char.channel === "farol"
              ? "Rajada VHF"
              : char.channel === "cais"
                ? "Cais Escuro"
                : "Respondeu",
      preview: preview.slice(0, 120),
      characterId,
      channel: char.channel,
      line,
      targetApp: aliasOf(line) ? "Correio" : deviceOf(line) ? "Acesso Remoto" : "Mensagens",
    });
  }

  startDialogueCheck(
    checkId: string,
    line: LineId = "detetive",
    rng: () => number = Math.random,
  ):
    | { ok: false; message: string }
    | { ok: true; pending: PendingDialogueCheck; roll: RollResult; timing: ReplyTimingResult } {
    const chk = checkMap[checkId];
    if (!chk) return { ok: false, message: "Teste inválido." };
    if (!this.canUseLine(line) || !this.isCheckOffered(chk, line)) {
      return { ok: false, message: "Esta abordagem não funciona por esta linha." };
    }
    const npcState = this.thread(line, chk.character);
    if (npcState.blocked) return { ok: false, message: "Este contato encerrou a conversa." };
    const info = this.getCheckModifiers(checkId, line);
    if (info.completed) return { ok: false, message: "Teste já vencido." };
    if (info.locked) {
      return {
        ok: false,
        message:
          chk.kind === "red"
            ? "Teste Vermelho irreversível — tente outra rota forense."
            : "Teste Branco travado — suba esta habilidade ou descubra uma nova pista para tentar novamente.",
      };
    }

    const roll = roll2d6(
      chk.skill,
      this.getSkill(chk.skill),
      chk.target,
      info.modifiers,
      rng,
    );

    const stamp = `Dia ${this.day} · ${this.phase}`;
    npcState.unread = false;
    npcState.messages.push({
      id: `chk-ask-${Date.now()}-${Math.random()}`,
      from: "player",
      time: stamp,
      text: chk.prompt,
      roll,
    });

    if (chk.revealsIdentity && line !== "detetive") npcState.revealed = true;

    const timing = this.getReplyTiming(chk.character, "check", rng);
    return {
      ok: true,
      pending: { checkId, line, characterId: chk.character, roll, stamp },
      roll,
      timing,
    };
  }

  finishDialogueCheck(
    pending: PendingDialogueCheck,
    opts?: { suppressNotification?: boolean },
  ): { ok: boolean; roll: RollResult; message: string } {
    const { checkId, line, roll, stamp } = pending;
    const chk = checkMap[checkId];
    const npcState = this.thread(line, pending.characterId);
    if (!chk || !npcState) {
      return { ok: false, roll, message: "Teste inválido." };
    }

    if (roll.success) {
      this.completedChecks.add(checkId);
      const s = chk.onSuccess;
      npcState.messages.push({
        id: `chk-ans-${Date.now()}-${Math.random()}`,
        from: "npc",
        time: stamp,
        text: s.reply,
        clueId: s.unlocksClue,
        moodCue: s.moodCue,
        audioId: `chk_${checkId}_win`,
      });
      if (s.trustDelta) npcState.trust = Math.max(0, Math.min(100, npcState.trust + s.trustDelta));
      if (s.suspicionDelta) npcState.suspicion = Math.max(0, Math.min(100, npcState.suspicion + s.suspicionDelta));
      if (s.fearDelta) npcState.fear = Math.max(0, Math.min(100, npcState.fear + s.fearDelta));
      const bonusMorale =
        this.archetype === "camaleao" && (chk.skill === "camaleao" || chk.skill === "insinuacao")
          ? 1
          : 0;
      if (s.moraleDelta || bonusMorale) this.adjustVitals(0, (s.moraleDelta ?? 0) + bonusMorale);
      if (s.unlocksClue) this.unlockClue(s.unlocksClue);
      if (s.unlocksServer) {
        this.discoveredServers.add(s.unlocksServer);
        this.unlockedServers.add(s.unlocksServer);
      }
      if (s.unlocksDevice) this.unlockedDevices.add(s.unlocksDevice);
      if (s.unlocksThought) this.unlockThought(s.unlocksThought);
      if (s.flag) this.flags.add(s.flag);
      if (s.xp) this.gainXp(s.xp);
      this.pushFlux({
        kind: "roll",
        skill: s.innerVoice.skill,
        title: `${skillMap[chk.skill].name} · ${roll.outcome.toUpperCase()} (${roll.d1}+${roll.d2} → ${roll.total}/${roll.target})`,
        text: s.innerVoice.text,
        roll,
      });
      if (!opts?.suppressNotification) {
        this.emitReplyNotification(pending.characterId, s.reply, line);
      }
      return { ok: true, roll, message: s.reply };
    }

    // Failure branch (fail-forward!)
    const f = chk.onFailure;
    if (chk.kind === "red") {
      this.failedRedChecks.add(checkId);
    } else {
      this.whiteCheckLocks[checkId] = {
        locked: true,
        skillLevelAtFail: this.baseSkills[chk.skill],
        clueCountAtFail: this.discoveredClues.size,
      };
    }
    npcState.messages.push({
      id: `chk-fail-${Date.now()}-${Math.random()}`,
      from: "npc",
      time: stamp,
      text: f.reply,
      moodCue: f.moodCue,
      audioId: `chk_${checkId}_fail`,
    });
    if (f.trustDelta) npcState.trust = Math.max(0, Math.min(100, npcState.trust + f.trustDelta));
    if (f.suspicionDelta) npcState.suspicion = Math.max(0, Math.min(100, npcState.suspicion + f.suspicionDelta));
    if (f.fearDelta) npcState.fear = Math.max(0, Math.min(100, npcState.fear + f.fearDelta));
    if (f.heatDelta) this.addHeat(f.heatDelta);
    const egoPenalty =
      this.archetype === "camaleao" && (chk.skill === "camaleao" || chk.skill === "insinuacao")
        ? -1
        : 0;
    if (f.moraleDelta || egoPenalty) this.adjustVitals(0, (f.moraleDelta ?? 0) + egoPenalty);
    if (egoPenalty < 0) {
      this.pushFlux({
        kind: "passive",
        skill: "camaleao",
        title: "Síndrome do Protagonista (-1 Moral)",
        text: "A plateia percebeu o texto ensaiado! Meu ego teatral está sangrando no linóleo da Sala 304!",
      });
    }
    if (f.blocksOnRedFail && line === "detetive") npcState.blocked = true;
    else if (f.blocksOnRedFail || npcState.suspicion >= 100) {
      this.burnDisguise(line, pending.characterId);
    }
    this.pushFlux({
      kind: "roll",
      skill: f.innerVoice.skill,
      title: `${skillMap[chk.skill].name} · ${roll.outcome.toUpperCase()} (${roll.d1}+${roll.d2} → ${roll.total}/${roll.target})`,
      text: f.innerVoice.text,
      roll,
    });
    if (!opts?.suppressNotification) {
      this.emitReplyNotification(pending.characterId, f.reply, line);
    }
    return { ok: false, roll, message: f.reply };
  }

  attemptDialogueCheck(
    checkId: string,
    line: LineId = "detetive",
    rng: () => number = Math.random,
  ): { ok: boolean; roll?: RollResult; message: string } {
    const started = this.startDialogueCheck(checkId, line, rng);
    if (!started.ok) return started;
    return this.finishDialogueCheck(started.pending, { suppressNotification: true });
  }

  getQuickTopics(characterId: CharacterId): QuickTopicDef[] {
    return quickTopicsCatalog.filter((t) => {
      if (t.character !== characterId) return false;
      if (this.askedTopics.has(t.id)) return false;
      if (t.minDay && this.day < t.minDay) return false;
      if (t.requiresClue && !this.discoveredClues.has(t.requiresClue)) return false;
      return true;
    });
  }

  startQuickTopic(
    topicId: string,
    rng: () => number = Math.random,
  ):
    | { ok: false; reply: string }
    | { ok: true; topic: QuickTopicDef; timing: ReplyTimingResult } {
    const topic = quickTopicsCatalog.find((t) => t.id === topicId);
    if (!topic) return { ok: false, reply: "Tópico inválido." };
    if (this.askedTopics.has(topicId)) return { ok: false, reply: "Tópico já perguntado." };
    const npcState = this.npcs[topic.character];
    if (npcState.blocked) return { ok: false, reply: "Este contato encerrou a conversa." };

    this.askedTopics.add(topicId);
    npcState.unread = false;
    const stamp = `Dia ${this.day} · ${this.phase}`;
    npcState.messages.push({
      id: `qt-ask-${topicId}-${Date.now()}`,
      from: "player",
      time: stamp,
      text: topic.prompt,
    });
    return {
      ok: true,
      topic,
      timing: this.getReplyTiming(topic.character, "quick_topic", rng),
    };
  }

  finishQuickTopic(
    topicId: string,
    opts?: { suppressNotification?: boolean },
  ): { ok: boolean; reply: string; audioId?: string } {
    const topic = quickTopicsCatalog.find((t) => t.id === topicId);
    if (!topic) return { ok: false, reply: "Tópico inválido." };
    const npcState = this.npcs[topic.character];
    const stamp = `Dia ${this.day} · ${this.phase}`;
    npcState.messages.push({
      id: `qt-ans-${topicId}-${Date.now()}`,
      from: "npc",
      time: stamp,
      text: topic.reply,
      moodCue: topic.moodCue,
      audioId: topic.audioId,
    });

    if (topic.trustDelta) npcState.trust = Math.max(0, Math.min(100, npcState.trust + topic.trustDelta));
    if (topic.suspicionDelta) {
      npcState.suspicion = Math.max(0, Math.min(100, npcState.suspicion + topic.suspicionDelta));
    }
    if (topic.fearDelta) npcState.fear = Math.max(0, Math.min(100, npcState.fear + topic.fearDelta));
    if (topic.unlocksClue) this.unlockClue(topic.unlocksClue);
    if (topic.unlocksThought) this.unlockThought(topic.unlocksThought);
    if (topic.xp) this.gainXp(topic.xp);
    if (topic.innerVoice) {
      this.pushFlux({
        kind: "passive",
        skill: topic.innerVoice.skill,
        title: `${skillMap[topic.innerVoice.skill].name} · ${characterMap[topic.character].name.split(" ")[0]}`,
        text: topic.innerVoice.text,
        ...(topic.innerVoice.audioId ? { audioId: topic.innerVoice.audioId } : {}),
      });
    }
    if (!opts?.suppressNotification) {
      this.emitReplyNotification(topic.character, topic.reply);
    }
    return { ok: true, reply: topic.reply, audioId: topic.audioId };
  }

  askQuickTopic(topicId: string): { ok: boolean; reply: string; audioId?: string } {
    const started = this.startQuickTopic(topicId);
    if (!started.ok) return started;
    return this.finishQuickTopic(topicId, { suppressNotification: true });
  }

  private spokenHistory(messages: readonly ChatMessage[]): NpcHistoryEntry[] {
    return messages.flatMap((m) =>
      m.from === "system" ? [] : [{ from: m.from, text: m.text, time: m.time }],
    );
  }

  // A character remembers everyone they talked to, including talks on machines
  // the player hasn't reached. Unopened ones are read from the catalog so that
  // no thread is created for them.
  private conversationsElsewhere(line: LineId, characterId: CharacterId) {
    const lines: LineId[] = [
      "detetive",
      ...remoteDevicesCatalog.map((d) => d.id),
      ...mailAliasesCatalog.map((a) => mailLine(a.id)),
    ];
    return lines.flatMap((other) => {
      const contact = lineContact(other, characterId);
      if (other === line || (other !== "detetive" && !contact)) return [];
      const state =
        other === "detetive" ? this.npcs[characterId] : this.threads[threadKey(other, characterId)];
      const history = state
        ? this.spokenHistory(state.messages)
        : (contact?.history ?? []).map(({ from, text, time }) => ({ from, text, time }));
      if (!history.length) return [];
      return [{ line: other, ...(state?.revealed ? { identityRevealed: true } : {}), history }];
    });
  }

  private livedEvents(): string[] {
    return Object.keys(worldEvents).filter(
      (id) =>
        this.flags.has(id) ||
        this.completedChecks.has(id) ||
        (id === "expurgo_active" && this.expurgoActive),
    );
  }

  prepareFreeMessage(
    characterId: CharacterId,
    text: string,
    opts?: {
      attachedClues?: readonly string[];
      line?: LineId;
      subject?: string;
      rng?: () => number;
    },
  ): PreparedFreeMessage | null {
    const clean = text.trim().slice(0, maxNpcMessageChars);
    if (!clean) return null;
    const line = opts?.line ?? "detetive";
    if (line !== "detetive" && (!this.canUseLine(line) || !this.contactsOn(line).includes(characterId))) {
      return null;
    }
    const npcState = this.thread(line, characterId);
    if (npcState.blocked) return null;

    if (line === "lia_phone") {
      this.queueMonologue("mono_celular_lia");
    }

    const stamp = `Dia ${this.day} · ${this.phase}`;
    npcState.unread = false;
    const subject = opts?.subject?.trim().slice(0, maxNpcSubjectChars);
    const history = this.spokenHistory(npcState.messages);
    npcState.messages.push({
      id: `usr-${Date.now()}-${Math.random()}`,
      from: "player",
      ...(subject ? { subject } : {}),
      time: stamp,
      text: clean,
    });

    const playerMessage = (subject ? `Assunto: ${subject}\n\n${clean}` : clean).slice(0, maxNpcMessageChars);
    const req: NpcTurnRequest = {
      characterId,
      line,
      ...(npcState.revealed ? { identityRevealed: true } : {}),
      archetype: this.archetype,
      playerMessage,
      attachedClues: (opts?.attachedClues ?? [...this.discoveredClues]).slice(-maxNpcAttachedClues),
      day: this.day,
      phase: this.phase,
      trust: npcState.trust,
      suspicion: npcState.suspicion,
      fear: npcState.fear,
      history: history.slice(-maxNpcHistory).map((entry) => ({
        ...entry,
        text: entry.text.slice(0, maxNpcHistoryEntryChars),
      })),
      elsewhere: this.conversationsElsewhere(line, characterId)
        .slice(0, maxNpcElsewhereConversations)
        .map((other) => ({
          ...other,
          history: other.history.slice(-maxNpcElsewhere).map((entry) => ({
            ...entry,
            text: entry.text.slice(0, maxNpcElsewhereEntryChars),
          })),
        })),
      events: this.livedEvents(),
    };

    const timing = this.getReplyTiming(characterId, "free", opts?.rng);
    return { req, timing };
  }

  commitFreeMessageReply(
    characterId: CharacterId,
    req: NpcTurnRequest,
    res: NpcTurnResponse,
    opts?: { suppressNotification?: boolean },
  ): NpcTurnResponse {
    const npcState = this.thread(req.line, characterId);
    const lastSubject = npcState.messages.findLast((m) => m.from === "player")?.subject;
    const stamp = `Dia ${req.day} · ${req.phase}`;
    const forenseSmallTalkPenalty =
      this.archetype === "forense" && req.attachedClues.length < 2 ? 3 : 0;
    npcState.trust = Math.max(0, Math.min(100, npcState.trust + res.trustDelta));
    npcState.suspicion = Math.max(
      0,
      Math.min(100, npcState.suspicion + res.suspicionDelta + forenseSmallTalkPenalty),
    );
    npcState.fear = Math.max(0, Math.min(100, npcState.fear + res.fearDelta));

    npcState.messages.push({
      id: `npc-${Date.now()}-${Math.random()}`,
      from: "npc",
      ...(lastSubject ? { subject: `Re: ${lastSubject.replace(/^Re:\s*/i, "")}` } : {}),
      time: stamp,
      text: res.reply,
      moodCue: res.moodCue,
    });

    if (forenseSmallTalkPenalty > 0) {
      this.pushFlux({
        kind: "passive",
        skill: "logica",
        title: "Alergia a Conversa Fiada (+3 Suspeita)",
        text: "Você acabou de pedir confirmação de fuso horário UTC no meio de uma frase sem provas. Pessoas normais acham isso assustador.",
      });
    }

    if (res.innerVoice) {
      this.pushFlux({
        kind: "passive",
        skill: res.innerVoice.skill,
        title: `${skillMap[res.innerVoice.skill].name} · Conversa com ${characterMap[characterId].name.split(" ")[0]}`,
        text: res.innerVoice.text,
      });
    }

    // Engine-validated action execution
    if (res.proposedAction && characterMap[characterId].allowedActions.includes(res.proposedAction)) {
      if (res.proposedAction === "block_user") {
        if (npcState.suspicion >= 75) this.burnDisguise(req.line, characterId);
      } else this.applyValidatedNpcAction(res.proposedAction, req.line);
    }
    if (npcState.suspicion >= 100) this.burnDisguise(req.line, characterId);
    if (!opts?.suppressNotification) {
      this.emitReplyNotification(characterId, res.reply, req.line);
    }
    return res;
  }

  async sendFreeMessage(
    characterId: CharacterId,
    text: string,
    opts?: {
      attachedClues?: readonly string[];
      line?: LineId;
      subject?: string;
      engine?: NpcEngine;
    },
  ): Promise<NpcTurnResponse | null> {
    const prep = this.prepareFreeMessage(characterId, text, {
      attachedClues: opts?.attachedClues,
      line: opts?.line,
      subject: opts?.subject,
    });
    if (!prep) return null;

    let res: NpcTurnResponse;
    try {
      res = opts?.engine ? await opts.engine.respond(prep.req) : respondOffline(prep.req);
    } catch {
      res = { ...respondOffline(prep.req), fallback: "unavailable" };
    }
    return this.commitFreeMessageReply(characterId, prep.req, res, {
      suppressNotification: true,
    });
  }

  private applyValidatedNpcAction(action: string, line: LineId) {
    // Money is offered to the investigator, never to the person being impersonated.
    if (line !== "detetive" && (action === "pay_advance" || action === "offer_bribe")) return;
    switch (action) {
      case "pay_advance":
        if (!this.flags.has("helena_bonus_paid") && this.discoveredClues.has("copia_ch07")) {
          this.flags.add("helena_bonus_paid");
          this.recordCash(400, "Bônus Parcial · Jornal da Volta (Helena)");
          this.addHeat(6); // Reporting to Helena subtly tips off Viana!
          this.pushFlux({
            kind: "passive",
            skill: "paranoia",
            title: "Bônus de Helena recebido (+R$ 400)",
            text: "O dinheiro caiu rápido demais. E estranhamente o seu Calor subiu logo depois de atualizar a editora...",
          });
        }
        break;
      case "reveal_ferry_card":
        this.unlockClue("catraca_mauro");
        this.discoveredServers.add("term-mares.sb");
        break;
      case "reveal_staging_hint":
        this.unlockClue("staging_hint");
        this.unlockClue("censo_2021");
        break;
      case "send_mateus_receipt":
        this.unlockClue("mateus_receipt");
        break;
      case "slip_viana_ownership":
        this.unlockClue("viana_dantas_kinship");
        break;
      case "confirm_salt":
        this.unlockClue("clara_ops_access");
        break;
      case "offer_bribe":
        this.flags.add("viana_bribe_available");
        this.triggerPassiveChecks("event:viana_bribe");
        break;
      case "warn_viana":
      case "increase_heat":
        this.addHeat(12);
        break;
      case "tip_night_window":
        this.unlockThought("vigilia_salobra");
        break;
    }
  }

  // --- Side-Gigs ---

  submitSideGig(
    gigId: string,
    optionId: string,
    resolutionId?: string,
  ): { ok: boolean; feedback: string } {
    const gig = sideGigsCatalog.find((g) => g.id === gigId);
    if (!gig) return { ok: false, feedback: "Bico inválido." };
    if (this.completedGigs.has(gigId)) return { ok: false, feedback: "Bico já concluído." };
    if (this.day < gig.dayAvailable) {
      return { ok: false, feedback: `Disponível a partir do Dia ${gig.dayAvailable}.` };
    }
    const opt = gig.options.find((o) => o.id === optionId);
    if (!opt) return { ok: false, feedback: "Escolha uma conclusão." };
    if (!opt.correct) {
      this.adjustVitals(0, -1);
      return { ok: false, feedback: `${opt.feedback} (-1 Moral)` };
    }

    const res =
      gig.resolutions?.find((r) => r.id === resolutionId) ?? gig.resolutions?.[0];

    this.completedGigs.add(gigId);
    const thoughtBonus = this.thoughts.preco_silencio.status === "completed" ? 100 : 0;
    const totalPay = Math.max(0, gig.payout + thoughtBonus + (res?.cashDelta ?? 0));
    const totalXp = gig.xp + (res?.xpBonus ?? 0);
    this.recordCash(totalPay, `Bico · ${gig.title}${res ? ` (${res.tone})` : ""}`);
    this.gainXp(totalXp);
    if (res?.heatDelta) {
      if (res.heatDelta > 0) this.addHeat(res.heatDelta);
      else this.heat = Math.max(0, this.heat + res.heatDelta);
    }
    if (res?.moraleDelta) this.adjustVitals(0, res.moraleDelta);
    if (this.archetype === "quebrado" && res?.tone === "comunidade") {
      this.adjustVitals(0, 1);
    }

    for (const c of gig.rewards.unlocksClues) this.unlockClue(c, false);
    for (const s of gig.rewards.unlocksServers ?? []) {
      this.discoveredServers.add(s);
      if (s === "term-mares.sb" || s === "farol-tx.sb") this.unlockedServers.add(s);
    }
    for (const w of gig.rewards.unlocksWebsites ?? []) this.discoveredWebsites.add(w);
    if (gig.rewards.unlocksThought) this.unlockThought(gig.rewards.unlocksThought);

    this.pinCard({
      id: `card_${gig.id}`,
      title: `Bico: ${gig.title}`,
      source: gig.client,
      excerpt: gig.rewards.debriefNote,
      category: "prova",
    });

    if (res) {
      this.pushFlux({
        kind: "passive",
        skill: res.tone === "submundo" ? "submundo" : res.tone === "comunidade" ? "empatia" : "logica",
        title: `Desfecho · ${gig.title}`,
        text: res.feedback,
      });
    }

    this.advancePhase(`Bico concluído: ${gig.title} (+R$ ${totalPay})`);
    const resLine = res ? ` ${res.feedback}` : "";
    return {
      ok: true,
      feedback: `${opt.feedback}${resLine} (+R$ ${totalPay}, +${totalXp} XP)`,
    };
  }

  // The four items in the brief are available before the first discovery.
  // Older saves retain every existing pin, its position and the player's wires.
  private seedBoard(restore = false) {
    const add = (id: string, title: string, source: string, excerpt: string, x: number, y: number) =>
      this.pinCard({ id, title, source, excerpt, category: "prova", ...(restore ? {} : { x, y }) });
    const { briefing_helena: lia, scene, farewell } = evidence;
    add("card_briefing", lia.title, lia.source, lia.excerpt, 277, 133);
    add("card_scene", scene.title, scene.source, scene.excerpt, 35, 56);
    add("card_client", "Helena Prado", "Jornal da Volta", "Editora-chefe. Pediu que eu descobrisse o que aconteceu com Lia em sete dias.", 519, 48);
    add("card_farewell", farewell.title, farewell.source, farewell.excerpt, 508, 304);
    if (!restore) {
      this.addPinLink("card_briefing", "card_scene", "Confirma");
      this.addPinLink("card_client", "card_briefing", "Confirma");
    }
  }


  isChapterUnlocked(chapterId: string): boolean {
    const ch = deductionChaptersCatalog.find((c) => c.id === chapterId);
    if (!ch) return false;
    if (!ch.unlockAnyClues || ch.unlockAnyClues.length === 0) return true;
    if (this.solvedChapters.has(chapterId)) return true;
    return ch.unlockAnyClues.some((c) => this.discoveredClues.has(c));
  }

  // Resolve provenance from the source record, never from editable text.
  // This also recognizes pre-board saves, which only stored the pin ID.
  pinEvidenceId(card: PinCard) {
    if (card.category === "nota") return;
    if (card.id === "card_scene") return "scene";
    if (card.id === "card_farewell") return "farewell";
    let id = sourceClues.get(card.id);
    if (card.id.startsWith("clue:")) id = card.id.slice(5);
    if (card.category === "chat") {
      for (const npc of Object.keys(this.npcs)) {
        if (!card.id.startsWith(`chat_${npc}_`)) continue;
        const borrowed = Object.entries(this.threads).flatMap(([key, state]) =>
          key.endsWith(`/${npc}`) ? [state] : [],
        );
        id = [this.npcs[npc as CharacterId], ...borrowed]
          .flatMap((state) => state.messages)
          .find((m) => card.id === `chat_${npc}_${m.id}`)?.clueId;
        break;
      }
    }
    return id && isEvidence(id) && this.discoveredClues.has(id) ? id : undefined;
  }

  // Some discoveries (a passive observation, a comparison, a conversation)
  // have no physical source file. They can be pinned from the evidence tray.
  get unpinnedEvidence() {
    const pinned = new Set(this.pinCards.map((card) => this.pinEvidenceId(card)));
    return [...this.discoveredClues].filter(isEvidence).filter((id) => !pinned.has(id));
  }

  pinDiscovery(id: string) {
    if (!isEvidence(id) || !this.unpinnedEvidence.includes(id)) return;
    const { title, source, excerpt } = evidence[id];
    const pinId = "clue:" + id;
    this.pinCard({ id: pinId, title, source, excerpt, category: "prova" });
    return pinId;
  }

  pinCard(card: Omit<PinCard, "x" | "y"> & { x?: number; y?: number }) {
    if (this.pinCards.some((c) => c.id === card.id)) return;
    this.archivedCards = this.archivedCards.filter(c => c.id !== card.id);
    let x = card.x;
    let y = card.y;
    if (x == null || y == null) {
      // Search open spaces first. The board grows by rows, including after
      // manual rearrangement, instead of clamping every new card to row four.
      let i = 0;
      do {
        x = 32 + (i % 3) * 240;
        y = 48 + Math.floor(i / 3) * 238 + (i % 3 === 1 ? 42 : 0);
        i++;
      } while (this.pinCards.some((c) => Math.abs(c.x - x!) < 218 && Math.abs(c.y - y!) < 226));
    }
    this.pinCards.push({ ...card, x, y });
  }

  unpinCard(id: string) {
    const card = this.pinCards.find(c => c.id === id);
    if (!card) return;
    this.archivedCards.push(card);
    this.pinCards = this.pinCards.filter(c => c.id !== id);
    this.pinLinks = this.pinLinks.filter(link => link.from !== id && link.to !== id);
  }

  moveCard(id: string, x: number, y: number) {
    const c = this.pinCards.find((p) => p.id === id);
    if (c) {
      c.x = Math.max(14, Math.round(x));
      c.y = Math.max(22, Math.round(y));
    }
  }

  matchingWire(finding: Finding) {
    const pins = new Map(this.pinCards.map((c) => [c.id, this.pinEvidenceId(c)]));
    return this.pinLinks.find((link) => {
      const a = pins.get(link.from);
      const b = pins.get(link.to);
      return a && b && (
        (finding.left.includes(a) && finding.right.includes(b)) ||
        (finding.left.includes(b) && finding.right.includes(a))
      );
    });
  }

  addPinLink(from: string, to: string, relation: PinRelation = "Hipótese") {
    if (from === to || !this.pinCards.some((c) => c.id === from) || !this.pinCards.some((c) => c.id === to)) return;
    if (this.pinLinks.some((l) => (l.from === from && l.to === to) || (l.to === from && l.from === to))) return;
    const link = { id: `lnk-${Date.now()}-${Math.random()}`, from, to, relation };
    this.pinLinks.push(link);
    return this.checkChapters(link);
  }

  private checkChapters(link?: PinLink) {
    for (const ch of deductionChaptersCatalog) {
      if (this.solvedChapters.has(ch.id) || !this.isChapterUnlocked(ch.id)) continue;
      const finding = link && ch.findings.find((f) => this.matchingWire(f) === link);
      if (link && !finding) continue;
      if (ch.findings.every((f) => this.matchingWire(f))) {
        this.solvedChapters.add(ch.id);
        this.gainXp(ch.xpReward);
        if (this.solvedChapters.size >= 3) {
          this.queueMonologue("mono_mural_quase_la");
        }
        this.pushFlux({
          kind: "system",
          skill: "logica",
          title: `Capítulo ${ch.number} concluído · +${ch.xpReward} XP`,
          text: ch.title,
        });
      }
      if (finding) return { chapter: ch, finding };
    }
    return { chapter: null, finding: null };
  }

  removePinLink(id: string) {
    this.pinLinks = this.pinLinks.filter((l) => l.id !== id);
  }

  deliverFinalDossier(opts: {
    recipient: DossierRecipient;
    protectJoana: boolean;
    protectMauro: boolean;
  }): EndingId {
    const { recipient, protectJoana, protectMauro } = opts;
    let ending: EndingId;
    const solvedCount = this.solvedChapters.size;
    const liaSaved = this.flags.has("lia_saved") || this.discoveredClues.has("lia_rescued");

    if (recipient === "viana_bribe") {
      this.recordCash(4000, "Acordo de Silêncio · Carlos Viana");
      ending = "acordo_mare";
    } else if (this.expurgoActive && solvedCount < 4) {
      ending = "desvinculado";
    } else if (recipient === "helena" && !this.solvedChapters.has("cap_5")) {
      ending = "edicao_controlada";
    } else if (solvedCount >= 4) {
      if (!liaSaved) {
        ending = "verdade_cinzas";
      } else if (!protectJoana || !protectMauro) {
        ending = "sem_protecao";
      } else {
        ending = "luz_no_cais";
      }
    } else {
      ending = recipient === "helena" ? "edicao_controlada" : "desvinculado";
    }

    this.finalDelivery = { recipient, protectJoana, protectMauro, ending };
    this.ending = ending;
    return ending;
  }

  // --- Save / Resume ---

  checkpoint(): string {
    return JSON.stringify({
      version: 1,
      started: this.started,
      archetype: this.archetype,
      day: this.day,
      phaseIndex: this.phaseIndex,
      ending: this.ending,
      baseSkills: this.baseSkills,
      xp: this.xp,
      level: this.level,
      skillPoints: this.skillPoints,
      health: this.health,
      maxHealth: this.maxHealth,
      morale: this.morale,
      maxMorale: this.maxMorale,
      ownedGear: this.ownedGear,
      equippedGear: this.equippedGear,
      consumables: this.consumables,
      tempSkillMods: this.tempSkillMods,
      thoughts: this.thoughts,
      flux: this.flux.slice(0, 40),
      triggeredPassives: [...this.triggeredPassives],
      seenEvents: [...this.seenEvents],
      queuedMonologues: [...this.queuedMonologues],
      seenMonologues: [...this.seenMonologues],
      personalMemories: [...this.personalMemories],
      comparadorSolved: [...this.comparadorSolved],
      settings: this.settings,
      askedTopics: [...this.askedTopics],
      ledger: this.ledger.slice(0, 40),
      officeUpgrades: [...this.officeUpgrades],
      toolUpgrades: [...this.toolUpgrades],
      activeRetainers: [...this.activeRetainers],
      brokeredIntel: [...this.brokeredIntel],
      fiberCut: this.fiberCut,
      pierWifiActive: this.pierWifiActive,
      powerSaverMode: this.powerSaverMode,
      loanPrincipal: this.loanPrincipal,
      loanDue: this.loanDue,
      loanDefaulted: this.loanDefaulted,
      viceUses: this.viceUses,
      cash: this.cash,
      heat: this.heat,
      expurgoActive: this.expurgoActive,
      proxyEnabled: this.proxyEnabled,
      proxyCharges: this.proxyCharges,
      billsPaid: this.billsPaid,
      unpaidBillCount: this.unpaidBillCount,
      ownedTools: [...this.ownedTools],
      crackedHashes: [...this.crackedHashes],
      decodedFiles: [...this.decodedFiles],
      forensicFindings: [...this.forensicFindings],
      completedGigs: [...this.completedGigs],
      flags: [...this.flags],
      discoveredServers: [...this.discoveredServers],
      unlockedServers: [...this.unlockedServers],
      discoveredWebsites: [...this.discoveredWebsites],
      visitedWebsites: [...this.visitedWebsites],
      discoveredClues: [...this.discoveredClues],
      unlockedDevices: [...this.unlockedDevices],
      npcs: this.npcs,
      threads: this.threads,
      unlockedNpcs: [...this.unlockedNpcs],
      scheduledComms: this.scheduledComms.map((item) => ({ ...item })),
      triggeredPings: [...this.triggeredPings],
      pingCooldownMs: this.pingCooldownMs,
      completedChecks: [...this.completedChecks],
      failedRedChecks: [...this.failedRedChecks],
      whiteCheckLocks: this.whiteCheckLocks,
      pinCards: this.pinCards,
      archivedCards: this.archivedCards,
      examined: [...this.examined],
      investigatorHistory: this.investigatorHistory,
      irisRaised: [...this.irisRaised],
      irisUnread: this.irisUnread,
      pinLinks: this.pinLinks,
      solvedChapters: [...this.solvedChapters],
      finalDelivery: this.finalDelivery,
      workFiles: Object.fromEntries(
        serversCatalog.map((s) => [s.id, this.machines[s.id].state.work]),
      ),
    });
  }

  // Saves from before borrowed lines had their own history kept every device
  // and forged sender in one conversation per character.
  private splitSharedThreads() {
    type OldMessage = ChatMessage & { device?: DeviceId; spoofedSender?: string };
    for (const char of charactersCatalog) {
      const own = this.npcs[char.id];
      const kept: ChatMessage[] = [];
      let last: { device?: DeviceId; line: LineId } = { line: "detetive" };
      for (const old of own.messages as OldMessage[]) {
        const { device, spoofedSender, ...rest } = old;
        const message: ChatMessage =
          (rest.from as string) === "lia_past" ? { ...rest, from: "owner" } : rest;
        const alias = mailAliasesCatalog.find((a) => a.address === spoofedSender);
        let line: LineId = alias ? mailLine(alias.id) : (device ?? "detetive");
        if (message.from === "player") last = { device, line };
        else if (device === last.device) line = last.line;
        if (!isLineId(line) || !lineContact(line, char.id)) {
          kept.push(message);
          continue;
        }
        const isNew = !this.threads[threadKey(line, char.id)];
        const moved = this.thread(line, char.id);
        if (isNew) {
          moved.trust = own.trust;
          moved.suspicion = own.suspicion;
          moved.fear = own.fear;
          moved.blocked = own.blocked;
          moved.unread = own.unread;
        }
        if (!moved.messages.some((m) => m.id === message.id)) moved.messages.push(message);
      }
      own.messages = kept;
      if (!kept.length) Object.assign(own, { blocked: false, unread: false });
    }
  }

  static resume(raw: string): Game | null {
    try {
      const data = JSON.parse(raw);
      if (!data || data.version !== 1 || typeof data.day !== "number") return null;
      const g = new Game(data.archetype ?? "forense");
      g.started = !!data.started;
      g.day = Math.max(1, Math.min(7, data.day));
      g.phaseIndex = Math.max(0, Math.min(2, data.phaseIndex ?? 0));
      g.ending = data.ending && data.ending in endingsCatalog ? data.ending : null;
      if (data.baseSkills) Object.assign(g.baseSkills, data.baseSkills);
      g.xp = data.xp ?? 0;
      g.level = data.level ?? 1;
      g.skillPoints = data.skillPoints ?? 0;
      g.health = data.health ?? g.maxHealth;
      g.maxHealth = data.maxHealth ?? g.maxHealth;
      g.morale = data.morale ?? g.maxMorale;
      g.maxMorale = data.maxMorale ?? g.maxMorale;
      g.ownedGear = Array.isArray(data.ownedGear) ? data.ownedGear : [];
      g.equippedGear = data.equippedGear ?? {};
      if (data.consumables) Object.assign(g.consumables, data.consumables);
      for (const { id } of skills) {
        const modifier: unknown = data.tempSkillMods?.[id];
        if (typeof modifier === "number" && Number.isSafeInteger(modifier) && modifier !== 0) {
          g.tempSkillMods[id] = modifier;
        }
      }
      if (data.thoughts) Object.assign(g.thoughts, data.thoughts);
      g.flux = Array.isArray(data.flux) ? data.flux : [];
      g.triggeredPassives = new Set(data.triggeredPassives ?? []);
      g.seenEvents = new Set(data.seenEvents ?? []);
      g.queuedMonologues = Array.isArray(data.queuedMonologues) ? data.queuedMonologues : [];
      g.seenMonologues = new Set(data.seenMonologues ?? []);
      g.personalMemories = Array.isArray(data.personalMemories) ? data.personalMemories : [];
      g.comparadorSolved = new Set(data.comparadorSolved ?? []);
      if (data.settings) {
        Object.assign(g.settings, data.settings);
        if (typeof g.settings.voiceVol !== "number" || !Number.isFinite(g.settings.voiceVol)) {
          g.settings.voiceVol = 0.85;
        }
        if (typeof g.settings.autoPlayVoice !== "boolean") {
          g.settings.autoPlayVoice = true;
        }
      }
      g.askedTopics = new Set(Array.isArray(data.askedTopics) ? data.askedTopics : []);
      g.ledger = Array.isArray(data.ledger) ? data.ledger : [];
      g.nextLedgerId = Math.max(0, ...g.ledger.map((e: LedgerEntry) => e.id)) + 1;
      g.officeUpgrades = new Set(data.officeUpgrades ?? []);
      g.toolUpgrades = new Set(data.toolUpgrades ?? []);
      g.activeRetainers = new Set(data.activeRetainers ?? []);
      g.brokeredIntel = new Set(data.brokeredIntel ?? []);
      g.fiberCut = !!data.fiberCut;
      g.pierWifiActive = !!data.pierWifiActive;
      g.powerSaverMode = !!data.powerSaverMode;
      g.loanPrincipal = data.loanPrincipal ?? 0;
      g.loanDue = data.loanDue ?? 0;
      g.loanDefaulted = !!data.loanDefaulted;
      g.viceUses = data.viceUses ?? 0;
      g.cash = data.cash ?? 450;
      g.heat = data.heat ?? 5;
      g.expurgoActive = !!data.expurgoActive;
      g.proxyEnabled = !!data.proxyEnabled;
      g.proxyCharges = data.proxyCharges ?? 0;
      g.billsPaid = data.billsPaid ?? {};
      g.unpaidBillCount = data.unpaidBillCount ?? 0;
      g.ownedTools = new Set(data.ownedTools ?? ["netmap"]);
      g.crackedHashes = new Set(data.crackedHashes ?? []);
      g.decodedFiles = new Set(data.decodedFiles ?? []);
      g.forensicFindings = new Set(Array.isArray(data.forensicFindings)
        ? data.forensicFindings.filter((key: unknown): key is string => typeof key === "string")
        : []);
      g.completedGigs = new Set(data.completedGigs ?? []);
      g.flags = new Set(data.flags ?? []);
      g.discoveredServers = new Set(data.discoveredServers ?? g.discoveredServers);
      g.unlockedServers = new Set(data.unlockedServers ?? g.unlockedServers);
      g.discoveredWebsites = new Set(data.discoveredWebsites ?? g.discoveredWebsites);
      g.visitedWebsites = new Set(data.visitedWebsites ?? []);
      g.discoveredClues = new Set(data.discoveredClues ?? g.discoveredClues);
      g.unlockedDevices = new Set(data.unlockedDevices ?? g.unlockedDevices);
      if (data.npcs) Object.assign(g.npcs, data.npcs);
      if (data.threads) {
        for (const [key, state] of Object.entries(data.threads)) {
          const saved = state as NpcRuntime | null;
          if (parseThreadKey(key) && Array.isArray(saved?.messages)) g.threads[key] = saved!;
        }
      } else g.splitSharedThreads();
      g.unlockedNpcs = new Set(data.unlockedNpcs ?? g.unlockedNpcs);
      g.scheduledComms = Array.isArray(data.scheduledComms)
        ? data.scheduledComms.filter((item: unknown): item is ScheduledCommsItem => {
            if (!item || typeof item !== "object") return false;
            const rec = item as Record<string, unknown>;
            if (typeof rec.id !== "string" || typeof rec.character !== "string") return false;
            if (!(rec.character in characterMap)) return false;
            if (typeof rec.remainingMs !== "number" || !Number.isFinite(rec.remainingMs)) {
              return false;
            }
            if (rec.kind === "unlock_contact") return true;
            if (rec.kind === "initial_followup") return typeof rec.messageId === "string";
            if (rec.kind === "proactive_ping") return typeof rec.pingId === "string";
            return false;
          })
        : [];
      g.triggeredPings = new Set(
        Array.isArray(data.triggeredPings)
          ? data.triggeredPings.filter((id: unknown): id is string => typeof id === "string")
          : [],
      );
      g.pingCooldownMs =
        typeof data.pingCooldownMs === "number" && Number.isFinite(data.pingCooldownMs)
          ? Math.max(0, data.pingCooldownMs)
          : 12_000;
      g.completedChecks = new Set(data.completedChecks ?? []);
      g.failedRedChecks = new Set(data.failedRedChecks ?? []);
      g.whiteCheckLocks = data.whiteCheckLocks ?? {};
      g.pinCards = Array.isArray(data.pinCards) ? data.pinCards : g.pinCards;
      g.pinLinks = Array.isArray(data.pinLinks) ? data.pinLinks : [];
      if (Array.isArray(data.archivedCards)) g.archivedCards = data.archivedCards;
      else g.seedBoard(true);
      if (Array.isArray(data.examined)) for (const key of data.examined) g.examine(key);
      if (Array.isArray(data.investigatorHistory)) g.investigatorHistory = data.investigatorHistory.slice(-maxInvestigatorStoredHistory);
      g.irisRaised = new Set(Array.isArray(data.irisRaised) ? data.irisRaised : []);
      g.irisUnread = data.irisUnread === true;
      g.solvedChapters = new Set(data.solvedChapters ?? []);
      g.finalDelivery = data.finalDelivery ?? null;
      if (data.workFiles) {
        for (const s of serversCatalog) {
          if (Array.isArray(data.workFiles[s.id])) {
            g.machines[s.id].state.work = data.workFiles[s.id];
            g.machines[s.id].state.nextFile =
              Math.max(0, ...data.workFiles[s.id].map((f: WorkFile) => f.id)) + 1;
          }
        }
      }
      return g;
    } catch {
      return null;
    }
  }
}
