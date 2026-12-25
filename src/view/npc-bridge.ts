import type { NpcEngine, NpcHistoryEntry, EngineTurn, NpcTurnResponse } from "../ai/npc-contracts.ts";
import {
  aiTestTimeoutMs,
  defaultAiProvider,
  defaultModelForProvider,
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
  npcBridgeConfig,
  npcBridgeGraceMs,
  npcBridgeEvent,
  npcBridgeStatus,
  npcBridgeTest,
  npcBridgeTurn,
  npcReplyTimeoutMs,
  type AiProvider,
  type NativeNpcConfigUpdate,
  type NativeNpcTestRequest,
  type NativeNpcTurn,
} from "../ai/npc-bridge-contract.ts";
import { loadStoredAiKey } from "./openrouter-storage";

export type BridgeTestResult = {
  ok: boolean;
  message: string;
  model?: string;
  latencyMs?: number;
};

export type NativeBridge = {
  mode: "electrobun" | "local-server";
  model: string;
  provider: AiProvider;
  hasApiKey: boolean;
  hasEnvKey: boolean;
  configurable: boolean;
  engineFor: (model?: string, apiKey?: string, provider?: AiProvider) => NpcEngine;
  syncConfig: (config: { apiKey?: string | null; model?: string; provider?: AiProvider }) => void;
  testConnection: (opts: { apiKey?: string; model?: string; provider?: AiProvider }) => Promise<BridgeTestResult>;
};

let nativeBridge: NativeBridge | undefined;
const subscribers = new Set<() => void>();

function notify() {
  subscribers.forEach((listener) => listener());
}

export const getNativeNpcBridge = () => nativeBridge;

// The live engine for this game's settings, or undefined to play offline.
export function liveEngine({ enabled, model, provider }: { enabled: boolean; model: string; provider: AiProvider }) {
  return enabled && nativeBridge?.hasApiKey
    ? nativeBridge.engineFor(model.trim() || undefined, undefined, provider)
    : undefined;
}

export function subscribeNativeNpcBridge(listener: () => void) {
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
  };
}

const trimHistory = (history: readonly NpcHistoryEntry[], limit: number, charLimit = maxNpcHistoryEntryChars) =>
  history.slice(-limit).map(({ from, text, time }) => ({
    from,
    text: text.slice(0, charLimit),
    time,
  }));

function sanitizeRequest(request: EngineTurn): EngineTurn {
  if ("kind" in request) {
    return {
      ...request,
      playerMessage: request.playerMessage.slice(0, maxNpcMessageChars),
      history: trimHistory(request.history, maxInvestigatorHistory),
      sources: request.sources.slice(0, maxInvestigatorSources),
    };
  }
  return {
    ...request,
    playerMessage: request.playerMessage.slice(0, maxNpcMessageChars),
    attachedClues: request.attachedClues.slice(-maxNpcAttachedClues),
    history: trimHistory(request.history, maxNpcHistory),
    elsewhere: request.elsewhere?.slice(0, maxNpcElsewhereConversations).map((other) => ({
      ...other,
      history: trimHistory(other.history, maxNpcElsewhere, maxNpcElsewhereEntryChars),
    })),
  };
}

function initLocalHttpBridge() {
  const meta = document.querySelector('meta[name="dossie-local-bridge"]');
  if (meta?.getAttribute("content") !== "1") return;

  let currentModel = defaultModelForProvider(defaultAiProvider);
  let currentProvider: AiProvider = defaultAiProvider;
  let hasEnvKey = false;

  const hasAnyKey = () => Boolean(hasEnvKey || isApiKeyForProvider(loadStoredAiKey(), currentProvider));

  function publish() {
    nativeBridge = {
      mode: "local-server",
      model: currentModel,
      provider: currentProvider,
      hasApiKey: hasAnyKey(),
      hasEnvKey,
      configurable: true,
      engineFor: (modelOverride, apiKeyOverride, providerOverride) => ({
        async respond(request: EngineTurn): Promise<NpcTurnResponse> {
          const provider = providerOverride ?? currentProvider;
          const key = (apiKeyOverride ?? loadStoredAiKey()).trim();
          const model =
            modelOverride && isNpcModel(modelOverride, provider)
              ? modelOverride
              : currentModel;
          const headers: Record<string, string> = {
            "Content-Type": "application/json",
          };
          if (isApiKeyForProvider(key, provider)) headers["X-AI-Key"] = key;

          const res = await fetch("/api/npc", {
            method: "POST",
            headers,
            body: JSON.stringify({
              request: sanitizeRequest(request),
              model,
              provider,
            }),
          });
          if (!res.ok) throw new Error("Ponte local de IA indisponível.");
          const data = (await res.json()) as { response?: NpcTurnResponse | null };
          if (!data.response) throw new Error("Resposta inválida da ponte local.");
          return data.response;
        },
      }),
      syncConfig: ({ model, provider }) => {
        if (provider && isAiProvider(provider)) currentProvider = provider;
        if (model && isNpcModel(model, currentProvider)) currentModel = model.trim();
        publish();
      },
      testConnection: async ({ apiKey, model, provider }) => {
        const prov = provider ?? currentProvider;
        const key = (apiKey ?? loadStoredAiKey()).trim();
        const modelToTest = model && isNpcModel(model, prov) ? model.trim() : currentModel;
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (isApiKeyForProvider(key, prov)) headers["X-AI-Key"] = key;

        try {
          const res = await fetch("/api/ai/test", {
            method: "POST",
            headers,
            body: JSON.stringify({ model: modelToTest, provider: prov }),
          });
          const data = (await res.json()) as BridgeTestResult;
          return {
            ok: Boolean(data.ok),
            message:
              typeof data.message === "string"
                ? data.message
                : "Falha ao testar conexão com a IA.",
            model: data.model ?? modelToTest,
            latencyMs: data.latencyMs,
          };
        } catch {
          return {
            ok: false,
            model: modelToTest,
            message: "Não foi possível contactar o servidor local (npm run play).",
          };
        }
      },
    };
    notify();
  }

  publish();

  void fetch("/api/ai/status")
    .then((res) => (res.ok ? res.json() : null))
    .then((data: unknown) => {
      if (!isRecord(data)) return;
      if (isAiProvider(data.defaultProvider)) currentProvider = data.defaultProvider;
      if (isNpcModel(data.defaultModel, currentProvider)) currentModel = data.defaultModel;
      hasEnvKey = Boolean(data.hasEnvKey);
      publish();
    })
    .catch(() => {
      // Keep local bridge active with defaults.
    });
}

export function initNativeNpcBridge() {
  // The documented event-only transport is present in Electrobun even with
  // sandbox enabled; browsers outside `npm run play` have no bridge and stay
  // strictly offline with zero network requests.
  const host = window as Window & { __electrobunSendToHost?: (message: unknown) => void };
  if (typeof host.__electrobunSendToHost !== "function") {
    initLocalHttpBridge();
    return;
  }

  const send = host.__electrobunSendToHost.bind(host);
  const sessionId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  const pendingTurns = new Map<string, (value: NpcTurnResponse | null) => void>();
  const pendingTests = new Map<string, (value: BridgeTestResult) => void>();
  let nextId = 0;
  let syncedInitialKey = false;

  function respond(request: EngineTurn, model?: string, provider?: AiProvider): Promise<NpcTurnResponse> {
    return new Promise((resolve, reject) => {
      const id = `${sessionId}-${++nextId}`;
      const timeout = setTimeout(() => pendingTurns.get(id)?.(null), npcReplyTimeoutMs + npcBridgeGraceMs);
      const message: NativeNpcTurn = {
        type: npcBridgeTurn,
        id,
        request: sanitizeRequest(request),
        model,
        provider,
      };
      pendingTurns.set(id, (response) => {
        pendingTurns.delete(id);
        clearTimeout(timeout);
        if (response) resolve(response);
        else reject(new Error("Ponte do NPC indisponível."));
      });
      try {
        send(message);
      } catch {
        pendingTurns.get(id)?.(null);
      }
    });
  }

  function syncConfig(config: { apiKey?: string | null; model?: string; provider?: AiProvider }) {
    const message: NativeNpcConfigUpdate = {
      type: npcBridgeConfig,
      ...(config.apiKey !== undefined ? { apiKey: config.apiKey } : {}),
      ...(config.model !== undefined ? { model: config.model } : {}),
      ...(config.provider !== undefined ? { provider: config.provider } : {}),
    };
    try {
      send(message);
    } catch {
      // Ignore host send error.
    }
  }

  function testConnection(opts: { apiKey?: string; model?: string; provider?: AiProvider }): Promise<BridgeTestResult> {
    return new Promise((resolve) => {
      const id = `${sessionId}-t-${++nextId}`;
      const timeout = setTimeout(() => {
        pendingTests.get(id)?.({
          ok: false,
          message: "Tempo esgotado aguardando resposta da IA.",
        });
      }, aiTestTimeoutMs + npcBridgeGraceMs);
      const message: NativeNpcTestRequest = {
        type: npcBridgeTest,
        id,
        apiKey: opts.apiKey,
        model: opts.model,
        provider: opts.provider,
      };
      pendingTests.set(id, (result) => {
        pendingTests.delete(id);
        clearTimeout(timeout);
        resolve(result);
      });
      try {
        send(message);
      } catch {
        pendingTests.get(id)?.({
          ok: false,
          message: "Ponte nativa indisponível para teste.",
        });
      }
    });
  }

  window.addEventListener(npcBridgeEvent, (event) => {
    const msg: unknown = (event as CustomEvent).detail;
    if (!isRecord(msg)) return;
    if (msg.type === npcBridgeStatus && typeof msg.model === "string") {
      const model = msg.model;
      const provider = isAiProvider(msg.provider) ? msg.provider : defaultAiProvider;
      const configurable = Boolean(msg.configurable);
      const hasApiKey = typeof msg.hasApiKey === "boolean" ? msg.hasApiKey : true;
      const hasEnvKey = Boolean(msg.hasEnvKey);
      nativeBridge = {
        mode: "electrobun",
        model,
        provider,
        hasApiKey,
        hasEnvKey,
        configurable,
        engineFor: (modelOverride, _apiKeyOverride, providerOverride) => ({
          respond: (request) => respond(request, modelOverride, providerOverride ?? provider),
        }),
        syncConfig,
        testConnection,
      };
      if (configurable && !syncedInitialKey) {
        syncedInitialKey = true;
        const storedKey = loadStoredAiKey();
        if (isApiKeyForProvider(storedKey, provider)) {
          syncConfig({ apiKey: storedKey, provider });
        }
      }
      notify();
    } else if (msg.type === npcBridgeTurn && typeof msg.id === "string") {
      pendingTurns.get(msg.id)?.((msg.response ?? null) as NpcTurnResponse | null);
    } else if (msg.type === npcBridgeTest && typeof msg.id === "string") {
      pendingTests.get(msg.id)?.({
        ok: Boolean(msg.ok),
        message:
          typeof msg.message === "string"
            ? msg.message
            : "Falha ao testar conexão com a IA.",
        model: typeof msg.model === "string" ? msg.model : undefined,
        latencyMs: typeof msg.latencyMs === "number" ? msg.latencyMs : undefined,
      });
    }
  });

  try {
    send({ type: npcBridgeStatus });
  } catch {
    /* stay offline */
  }
}
