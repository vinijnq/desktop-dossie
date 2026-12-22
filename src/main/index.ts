import { BrowserWindow } from "electrobun/main";
import type { NpcTurnRequest, NpcTurnResponse } from "../ai/npc-contracts.ts";
import {
  defaultOpenRouterModel,
  isNpcModel,
  isOpenRouterApiKey,
} from "../ai/npc-bridge-contract.ts";
import {
  createOpenRouterNpcEngine,
  desktopNpcEngine,
  testOpenRouterConnection,
} from "./ai.ts";
import { createNpcHostListener, npcEventScript } from "./npc-bridge.ts";

const desktopUrl = "views://desktop/index.html";
const envApiKey = process.env.OPENROUTER_API_KEY?.trim() || "";
const envModelRaw = process.env.DOSSIE_OPENROUTER_MODEL?.trim() || defaultOpenRouterModel;
const envModel = isNpcModel(envModelRaw) ? envModelRaw : defaultOpenRouterModel;

let runtimeUserKey: string | null = null;
let runtimeModel = envModel;

function effectiveApiKey(): string | undefined {
  if (runtimeUserKey && isOpenRouterApiKey(runtimeUserKey)) return runtimeUserKey;
  if (envApiKey && isOpenRouterApiKey(envApiKey)) return envApiKey;
  return undefined;
}

export const activeNpcEngine =
  process.env.DOSSIE_OPENROUTER_ENABLED === "1" && effectiveApiKey()
    ? createOpenRouterNpcEngine({ apiKey: effectiveApiKey()!, model: runtimeModel })
    : desktopNpcEngine;

export async function handleNativeNpcTurn(
  req: NpcTurnRequest,
  modelOverride?: string,
): Promise<NpcTurnResponse> {
  const apiKey = effectiveApiKey();
  if (!apiKey) return desktopNpcEngine.respond(req);
  const model = modelOverride && isNpcModel(modelOverride) ? modelOverride : runtimeModel;
  return createOpenRouterNpcEngine({ apiKey, model }).respond(req);
}

export const mainWindow = new BrowserWindow({
  title: "Desktop Dossiê · Operação Tabela Zero",
  sandbox: true,
  url: desktopUrl,
  navigationRules: JSON.stringify(["^*", desktopUrl]),
  frame: { x: 40, y: 36, width: 1380, height: 840 },
});

const view = mainWindow.webview;
const listener = createNpcHostListener(
  runtimeModel,
  handleNativeNpcTurn,
  (message) => {
    view.executeJavascript(npcEventScript(message));
  },
  {
    getStatus: () => ({
      model: runtimeModel,
      hasApiKey: Boolean(effectiveApiKey()),
      hasEnvKey: Boolean(envApiKey && isOpenRouterApiKey(envApiKey)),
    }),
    setConfig: ({ apiKey, model }) => {
      if (apiKey === null) runtimeUserKey = null;
      else if (apiKey && isOpenRouterApiKey(apiKey)) runtimeUserKey = apiKey.trim();
      if (model && isNpcModel(model)) runtimeModel = model.trim();
      return {
        model: runtimeModel,
        hasApiKey: Boolean(effectiveApiKey()),
        hasEnvKey: Boolean(envApiKey && isOpenRouterApiKey(envApiKey)),
      };
    },
    testConnection: async ({ apiKey, model }) => {
      const keyToTest = apiKey || effectiveApiKey() || "";
      const modelToTest = model && isNpcModel(model) ? model : runtimeModel;
      return testOpenRouterConnection({ apiKey: keyToTest, model: modelToTest });
    },
  },
);
// This native event is dispatched by Electrobun 2.0.8, but omitted from
// BrowserView.on's union. Keep its typing workaround local to registration.
view.on("host-message" as Parameters<typeof view.on>[0], (event) => void listener(event));

