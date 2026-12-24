import { BrowserWindow } from "electrobun/main";
import type { EngineTurn, NpcTurnResponse } from "../ai/npc-contracts.ts";
import {
  defaultAiProvider,
  defaultModelForProvider,
  isAiProvider,
  isApiKeyForProvider,
  isNpcModel,
  type AiProvider,
} from "../ai/npc-bridge-contract.ts";
import {
  createNpcEngine,
  desktopNpcEngine,
  testConnection,
} from "./ai.ts";
import { createNpcHostListener, npcEventScript } from "./npc-bridge.ts";

const desktopUrl = "views://desktop/index.html";

const envOpenRouterKey = process.env.OPENROUTER_API_KEY?.trim() || "";
const envMistralKey = process.env.MISTRAL_API_KEY?.trim() || "";
const envProviderRaw = process.env.DOSSIE_AI_PROVIDER?.trim() || defaultAiProvider;
const envProvider: AiProvider = isAiProvider(envProviderRaw) ? envProviderRaw : defaultAiProvider;
const envModelRaw = process.env.DOSSIE_AI_MODEL?.trim() || defaultModelForProvider(envProvider);
const envModel = isNpcModel(envModelRaw, envProvider) ? envModelRaw : defaultModelForProvider(envProvider);

function envKeyForProvider(provider: AiProvider): string {
  return provider === "mistral" ? envMistralKey : envOpenRouterKey;
}

let runtimeUserKey: string | null = null;
let runtimeModel = envModel;
let runtimeProvider: AiProvider = envProvider;

function effectiveApiKey(provider: AiProvider): string | undefined {
  if (runtimeUserKey && isApiKeyForProvider(runtimeUserKey, provider)) return runtimeUserKey;
  const envKey = envKeyForProvider(provider);
  if (envKey && isApiKeyForProvider(envKey, provider)) return envKey;
  return undefined;
}

export const activeNpcEngine =
  process.env.DOSSIE_AI_ENABLED === "1" && effectiveApiKey(runtimeProvider)
    ? createNpcEngine(runtimeProvider, { apiKey: effectiveApiKey(runtimeProvider)!, model: runtimeModel })
    : desktopNpcEngine;

export async function handleNativeNpcTurn(
  req: EngineTurn,
  modelOverride?: string,
  providerOverride?: AiProvider,
): Promise<NpcTurnResponse> {
  const provider = providerOverride ?? runtimeProvider;
  const apiKey = effectiveApiKey(provider);
  if (!apiKey) return desktopNpcEngine.respond(req);
  const model = modelOverride && isNpcModel(modelOverride, provider) ? modelOverride : runtimeModel;
  return createNpcEngine(provider, { apiKey, model }).respond(req);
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
      provider: runtimeProvider,
      hasApiKey: Boolean(effectiveApiKey(runtimeProvider)),
      hasEnvKey: Boolean(envKeyForProvider(runtimeProvider) && isApiKeyForProvider(envKeyForProvider(runtimeProvider), runtimeProvider)),
    }),
    setConfig: ({ apiKey, model, provider }) => {
      if (provider && isAiProvider(provider)) runtimeProvider = provider;
      if (apiKey === null) runtimeUserKey = null;
      else if (apiKey && isApiKeyForProvider(apiKey, runtimeProvider)) runtimeUserKey = apiKey.trim();
      if (model && isNpcModel(model, runtimeProvider)) runtimeModel = model.trim();
      return {
        model: runtimeModel,
        provider: runtimeProvider,
        hasApiKey: Boolean(effectiveApiKey(runtimeProvider)),
        hasEnvKey: Boolean(envKeyForProvider(runtimeProvider) && isApiKeyForProvider(envKeyForProvider(runtimeProvider), runtimeProvider)),
      };
    },
    testConnection: async ({ apiKey, model, provider }) => {
      const prov = provider ?? runtimeProvider;
      const keyToTest = apiKey || effectiveApiKey(prov) || "";
      const modelToTest = model && isNpcModel(model, prov) ? model : runtimeModel;
      return testConnection(prov, { apiKey: keyToTest, model: modelToTest });
    },
  },
  runtimeProvider,
);
// This native event is dispatched by Electrobun 2.0.8, but omitted from
// BrowserView.on's union. Keep its typing workaround local to registration.
view.on("host-message" as Parameters<typeof view.on>[0], (event) => void listener(event));
