import type { NpcEngine, NpcHistoryEntry, EngineTurn, NpcTurnResponse } from "../ai/npc-contracts.ts";
import {
  defaultOpenRouterModel,
  isNpcModel,
  isOpenRouterApiKey,
  isRecord,
  maxNpcElsewhere,
  maxNpcHistory,
  npcBridgeConfig,
  npcBridgeEvent,
  npcBridgeStatus,
  npcBridgeTest,
  npcBridgeTurn,
  npcReplyTimeoutMs,
  type NativeNpcConfigUpdate,
  type NativeNpcTestRequest,
  type NativeNpcTurn,
} from "../ai/npc-bridge-contract.ts";
import { loadStoredOpenRouterKey } from "./openrouter-storage";

export type BridgeTestResult = {
  ok: boolean;
  message: string;
  model?: string;
  latencyMs?: number;
};

export type NativeBridge = {
  mode: "electrobun" | "local-server";
  model: string;
  hasApiKey: boolean;
  hasEnvKey: boolean;
  configurable: boolean;
  engineFor: (model?: string, apiKey?: string) => NpcEngine;
  syncConfig: (config: { apiKey?: string | null; model?: string }) => void;
  testConnection: (opts: { apiKey?: string; model?: string }) => Promise<BridgeTestResult>;
};

let nativeBridge: NativeBridge | undefined;
const subscribers = new Set<() => void>();

function notify() {
  subscribers.forEach((listener) => listener());
}

export const getNativeNpcBridge = () => nativeBridge;
export function subscribeNativeNpcBridge(listener: () => void) {
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
  };
}

const trimHistory = (history: readonly NpcHistoryEntry[], limit: number) =>
  history.slice(-limit).map(({ from, text, time }) => ({ from, text: text.slice(0, 600), time }));

function sanitizeRequest(request: EngineTurn): EngineTurn {
  if ("kind" in request) return request;
  return {
    ...request,
    playerMessage: request.playerMessage.slice(0, 600),
    attachedClues: request.attachedClues.slice(-120),
    history: trimHistory(request.history, maxNpcHistory),
    elsewhere: request.elsewhere?.map((other) => ({
      ...other,
      history: trimHistory(other.history, maxNpcElsewhere),
    })),
  };
}

function initLocalHttpBridge() {
  const meta = document.querySelector('meta[name="dossie-local-bridge"]');
  if (meta?.getAttribute("content") !== "1") return;

  let currentModel = defaultOpenRouterModel;
  let hasEnvKey = false;

  const hasAnyKey = () => Boolean(hasEnvKey || isOpenRouterApiKey(loadStoredOpenRouterKey()));

  function publish() {
    nativeBridge = {
      mode: "local-server",
      model: currentModel,
      hasApiKey: hasAnyKey(),
      hasEnvKey,
      configurable: true,
      engineFor: (modelOverride, apiKeyOverride) => ({
        async respond(request: EngineTurn): Promise<NpcTurnResponse> {
          const key = (apiKeyOverride ?? loadStoredOpenRouterKey()).trim();
          const model =
            modelOverride && isNpcModel(modelOverride) ? modelOverride : currentModel;
          const headers: Record<string, string> = {
            "Content-Type": "application/json",
          };
          if (isOpenRouterApiKey(key)) headers["X-OpenRouter-Key"] = key;

          const res = await fetch("/api/npc", {
            method: "POST",
            headers,
            body: JSON.stringify({
              request: sanitizeRequest(request),
              model,
            }),
          });
          if (!res.ok) throw new Error("Ponte local OpenRouter indisponível.");
          const data = (await res.json()) as { response?: NpcTurnResponse | null };
          if (!data.response) throw new Error("Resposta inválida da ponte local.");
          return data.response;
        },
      }),
      syncConfig: ({ model }) => {
        if (model && isNpcModel(model)) currentModel = model.trim();
        publish();
      },
      testConnection: async ({ apiKey, model }) => {
        const key = (apiKey ?? loadStoredOpenRouterKey()).trim();
        const modelToTest = model && isNpcModel(model) ? model.trim() : currentModel;
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (isOpenRouterApiKey(key)) headers["X-OpenRouter-Key"] = key;

        try {
          const res = await fetch("/api/openrouter/test", {
            method: "POST",
            headers,
            body: JSON.stringify({ model: modelToTest }),
          });
          const data = (await res.json()) as BridgeTestResult;
          return {
            ok: Boolean(data.ok),
            message:
              typeof data.message === "string"
                ? data.message
                : "Falha ao testar conexão com a OpenRouter.",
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

  void fetch("/api/openrouter/status")
    .then((res) => (res.ok ? res.json() : null))
    .then((data: unknown) => {
      if (!isRecord(data)) return;
      if (isNpcModel(data.defaultModel)) currentModel = data.defaultModel;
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

  function respond(request: EngineTurn, model?: string): Promise<NpcTurnResponse> {
    return new Promise((resolve, reject) => {
      const id = `${sessionId}-${++nextId}`;
      const timeout = setTimeout(() => pendingTurns.get(id)?.(null), npcReplyTimeoutMs + 2_000);
      const message: NativeNpcTurn = {
        type: npcBridgeTurn,
        id,
        request: sanitizeRequest(request),
        model,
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

  function syncConfig(config: { apiKey?: string | null; model?: string }) {
    const message: NativeNpcConfigUpdate = {
      type: npcBridgeConfig,
      ...(config.apiKey !== undefined ? { apiKey: config.apiKey } : {}),
      ...(config.model !== undefined ? { model: config.model } : {}),
    };
    try {
      send(message);
    } catch {
      // Ignore host send error.
    }
  }

  function testConnection(opts: { apiKey?: string; model?: string }): Promise<BridgeTestResult> {
    return new Promise((resolve) => {
      const id = `${sessionId}-t-${++nextId}`;
      const timeout = setTimeout(() => {
        pendingTests.get(id)?.({
          ok: false,
          message: "Tempo esgotado aguardando resposta da OpenRouter.",
        });
      }, 12_000);
      const message: NativeNpcTestRequest = {
        type: npcBridgeTest,
        id,
        apiKey: opts.apiKey,
        model: opts.model,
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
    if (msg.type === npcBridgeStatus && isNpcModel(msg.model)) {
      const model = msg.model;
      const configurable = Boolean(msg.configurable);
      const hasApiKey = typeof msg.hasApiKey === "boolean" ? msg.hasApiKey : true;
      const hasEnvKey = Boolean(msg.hasEnvKey);
      nativeBridge = {
        mode: "electrobun",
        model,
        hasApiKey,
        hasEnvKey,
        configurable,
        engineFor: (modelOverride) => ({
          respond: (request) => respond(request, modelOverride),
        }),
        syncConfig,
        testConnection,
      };
      if (configurable && !syncedInitialKey) {
        syncedInitialKey = true;
        const storedKey = loadStoredOpenRouterKey();
        if (isOpenRouterApiKey(storedKey)) {
          syncConfig({ apiKey: storedKey });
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
            : "Falha ao testar conexão com a OpenRouter.",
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

