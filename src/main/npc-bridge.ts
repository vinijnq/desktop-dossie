import { sources } from "../ai/investigator.ts";
import { characterMap } from "../case/characters.ts";
import { isLineId, lineContact } from "../case/devices.ts";
import { phases } from "../case/types.ts";
import { worldEvents } from "../ai/world-context.ts";
import type { EngineTurn, NpcHistoryEntry, NpcTurnRequest, NpcTurnResponse } from "../ai/npc-contracts.ts";
import {
  defaultAiProvider,
  isAiProvider,
  isApiKeyForProvider,
  isNpcModel,
  isRecord,
  maxInvestigatorHistory,
  maxInvestigatorSources,
  maxNpcAttachedClues,
  maxNpcElsewhere,
  maxNpcElsewhereConversations,
  maxNpcElsewhereEntryChars,
  maxNpcHistory,
  maxNpcHistoryEntryChars,
  maxNpcMessageChars,
  maxNpcTimestampChars,
  npcBridgeConfig,
  npcBridgeEvent,
  npcBridgeStatus,
  npcBridgeTest,
  npcBridgeTurn,
  type AiProvider,
  type NativeNpcMessage,
} from "../ai/npc-bridge-contract.ts";

const integer = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;

function readHistory(raw: unknown, limit: number, charLimit = maxNpcHistoryEntryChars): NpcHistoryEntry[] | null {
  if (!Array.isArray(raw)) return null;
  const history: NpcHistoryEntry[] = [];
  for (const entry of raw.slice(-limit)) {
    if (
      !isRecord(entry) ||
      typeof entry.text !== "string" ||
      (entry.from !== "player" && entry.from !== "npc" && entry.from !== "owner")
    ) {
      return null;
    }
    history.push({
      from: entry.from,
      text: entry.text.slice(0, charLimit),
      ...(typeof entry.time === "string" ? { time: entry.time.slice(0, maxNpcTimestampChars) } : {}),
    });
  }
  return history;
}

// Only the free-text message shape crosses from the sandboxed view. Structured
// dialogue checks run in the local game engine and never cross this bridge.
export function readNpcTurnRequest(raw: unknown): EngineTurn | null {
  if (isRecord(raw) && raw.kind === "investigator") {
    const history = readHistory(raw.history, maxInvestigatorHistory);
    const initiative = raw.initiative === true;
    if (!history || typeof raw.playerMessage !== "string" || !(initiative || raw.playerMessage.trim()) ||
        !Array.isArray(raw.sources) || raw.sources.length > maxInvestigatorSources ||
        !raw.sources.every(key => typeof key === "string" && sources.has(key))) return null;
    const registered = Array.isArray(raw.registered) ? raw.registered : [];
    return {
      kind: "investigator",
      ...(initiative ? { initiative } : {}),
      playerMessage: initiative ? "" : raw.playerMessage.slice(0, maxNpcMessageChars),
      sources: raw.sources,
      registered: raw.sources.filter(key => registered.includes(key)),
      history,
    };
  }
  if (
    !isRecord(raw) ||
    typeof raw.characterId !== "string" ||
    !Object.hasOwn(characterMap, raw.characterId) ||
    !isLineId(raw.line) ||
    (raw.line !== "detetive" &&
      !lineContact(raw.line, raw.characterId as NpcTurnRequest["characterId"])) ||
    !phases.includes(raw.phase as NpcTurnRequest["phase"]) ||
    !integer(raw.day, 1, 7) ||
    !integer(raw.trust, 0, 100) ||
    !integer(raw.suspicion, 0, 100) ||
    !integer(raw.fear, 0, 100) ||
    typeof raw.playerMessage !== "string" ||
    !raw.playerMessage.trim() ||
    !Array.isArray(raw.attachedClues)
  ) {
    return null;
  }

  const attachedClues: string[] = [];
  for (const clue of raw.attachedClues.slice(-maxNpcAttachedClues)) {
    if (typeof clue !== "string" || !/^[a-z0-9_-]{1,96}$/iu.test(clue)) return null;
    attachedClues.push(clue);
  }
  const history = readHistory(raw.history, maxNpcHistory);
  if (!history) return null;

  const characterId = raw.characterId as NpcTurnRequest["characterId"];
  const elsewhere: NonNullable<NpcTurnRequest["elsewhere"]>[number][] = [];
  for (const other of Array.isArray(raw.elsewhere) ? raw.elsewhere.slice(0, maxNpcElsewhereConversations) : []) {
    const past = isRecord(other) ? readHistory(other.history, maxNpcElsewhere, maxNpcElsewhereEntryChars) : null;
    if (
      !past ||
      !isLineId(other.line) ||
      other.line === raw.line ||
      (other.line !== "detetive" && !lineContact(other.line, characterId))
    ) {
      return null;
    }
    elsewhere.push({
      line: other.line,
      ...(other.identityRevealed === true ? { identityRevealed: true } : {}),
      history: past,
    });
  }
  const events = (Array.isArray(raw.events) ? raw.events : []).filter(
    (id): id is string => typeof id === "string" && Object.hasOwn(worldEvents, id),
  );

  const validArchetype =
    raw.archetype === "forense" ||
    raw.archetype === "fantasma" ||
    raw.archetype === "camaleao" ||
    raw.archetype === "quebrado"
      ? raw.archetype
      : undefined;

  return {
    characterId,
    line: raw.line,
    ...(raw.identityRevealed === true ? { identityRevealed: true } : {}),
    ...(validArchetype ? { archetype: validArchetype } : {}),
    phase: raw.phase as NpcTurnRequest["phase"],
    day: raw.day,
    trust: raw.trust,
    suspicion: raw.suspicion,
    fear: raw.fear,
    playerMessage: raw.playerMessage.slice(0, maxNpcMessageChars),
    attachedClues,
    history,
    elsewhere,
    events,
  };
}

type Respond = (request: EngineTurn, model?: string, provider?: AiProvider) => Promise<NpcTurnResponse>;

export type NpcHostOptions = {
  getStatus: () => { model: string; provider: AiProvider; hasApiKey: boolean; hasEnvKey: boolean };
  setConfig?: (update: { apiKey?: string | null; model?: string; provider?: AiProvider }) => {
    model: string;
    provider: AiProvider;
    hasApiKey: boolean;
    hasEnvKey: boolean;
  };
  testConnection?: (opts: { apiKey?: string; model?: string; provider?: AiProvider }) => Promise<{
    ok: boolean;
    message: string;
    model?: string;
    latencyMs?: number;
  }>;
};

// This is not a general RPC endpoint. It accepts a single validated turn at a
// time from the bundled view; no file reads or arbitrary host actions. A turn
// Íris starts by herself has its own slot, so it never blocks the player's.
export function createNpcHostListener(
  model: string,
  respond: Respond,
  deliver: (message: NativeNpcMessage) => void,
  options?: NpcHostOptions,
  defaultProvider: AiProvider = defaultAiProvider,
) {
  const busy = new Set<"player" | "initiative">();

  return async (event: unknown) => {
    if (!isRecord(event) || !isRecord(event.data) || !isRecord(event.data.detail)) return;
    const data = event.data.detail;
    if (data.type === npcBridgeStatus) {
      if (options) {
        const status = options.getStatus();
        deliver({
          type: npcBridgeStatus,
          model: status.model,
          provider: status.provider,
          hasApiKey: status.hasApiKey,
          hasEnvKey: status.hasEnvKey,
          configurable: Boolean(options.setConfig),
        });
      } else {
        deliver({ type: npcBridgeStatus, model, provider: defaultProvider });
      }
      return;
    }

    if (data.type === npcBridgeConfig && options?.setConfig) {
      const provider = isAiProvider(data.provider) ? data.provider : defaultProvider;
      const nextApiKey =
        data.apiKey === null
          ? null
          : isApiKeyForProvider(data.apiKey, provider)
            ? data.apiKey.trim()
            : undefined;
      const nextModel = isNpcModel(data.model, provider) ? data.model.trim() : undefined;
      const nextProvider = isAiProvider(data.provider) ? data.provider : undefined;
      const status = options.setConfig({
        ...(nextApiKey !== undefined ? { apiKey: nextApiKey } : {}),
        ...(nextModel !== undefined ? { model: nextModel } : {}),
        ...(nextProvider !== undefined ? { provider: nextProvider } : {}),
      });
      deliver({
        type: npcBridgeStatus,
        model: status.model,
        provider: status.provider,
        hasApiKey: status.hasApiKey,
        hasEnvKey: status.hasEnvKey,
        configurable: true,
      });
      return;
    }

    if (
      data.type === npcBridgeTest &&
      options?.testConnection &&
      typeof data.id === "string" &&
      /^[a-z0-9-]{1,64}$/i.test(data.id)
    ) {
      const id = data.id;
      const provider = isAiProvider(data.provider) ? data.provider : defaultProvider;
      const keyOverride = isApiKeyForProvider(data.apiKey, provider) ? data.apiKey.trim() : undefined;
      const modelOverride = isNpcModel(data.model, provider) ? data.model.trim() : undefined;
      try {
        const result = await options.testConnection({
          apiKey: keyOverride,
          model: modelOverride,
          provider,
        });
        deliver({
          type: npcBridgeTest,
          id,
          ok: result.ok,
          message: result.message,
          model: result.model,
          latencyMs: result.latencyMs,
        });
      } catch {
        deliver({
          type: npcBridgeTest,
          id,
          ok: false,
          message: "Falha ao testar conexão com a IA.",
        });
      }
      return;
    }

    if (
      data.type !== npcBridgeTurn ||
      typeof data.id !== "string" ||
      !/^[a-z0-9-]{1,64}$/i.test(data.id)
    ) {
      return;
    }

    const id = data.id;
    const provider = isAiProvider(data.provider) ? data.provider : defaultProvider;
    const request = readNpcTurnRequest(data.request);
    const slot = request && "kind" in request && request.initiative ? "initiative" : "player";
    if (busy.has(slot) || !request || (data.model !== undefined && !isNpcModel(data.model, provider))) {
      deliver({ type: npcBridgeTurn, id, response: null });
      return;
    }

    busy.add(slot);
    let response: NpcTurnResponse | null = null;
    try {
      response = await respond(request, data.model, provider);
    } catch {
      // The renderer will use the offline engine when native transport or SDK fails.
    } finally {
      busy.delete(slot);
    }
    deliver({ type: npcBridgeTurn, id, response });
  };
}

export function npcEventScript(message: NativeNpcMessage): string {
  // Serialize the payload as data inside a quoted JS literal, never as source.
  const jsonString = JSON.stringify(JSON.stringify(message));
  return `window.dispatchEvent(new CustomEvent(${JSON.stringify(npcBridgeEvent)}, { detail: JSON.parse(${jsonString}) }));`;
}

