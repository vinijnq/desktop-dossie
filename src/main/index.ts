import { BrowserWindow } from "electrobun/main";
import type { NpcTurnRequest, NpcTurnResponse } from "../ai/npc-contracts.ts";
import { isNpcModel } from "../ai/npc-bridge-contract.ts";
import { createOpenRouterNpcEngine, desktopNpcEngine } from "./ai.ts";
import { createNpcHostListener, npcEventScript } from "./npc-bridge.ts";

const desktopUrl = "views://desktop/index.html";
const apiKey = process.env.OPENROUTER_API_KEY?.trim();
const configuredModel = process.env.DOSSIE_OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini";
const nativeConfig =
  process.env.DOSSIE_OPENROUTER_ENABLED === "1" && apiKey && isNpcModel(configuredModel)
    ? { apiKey, model: configuredModel }
    : undefined;

export const activeNpcEngine = nativeConfig
  ? createOpenRouterNpcEngine(nativeConfig)
  : desktopNpcEngine;

export async function handleNativeNpcTurn(
  req: NpcTurnRequest,
  modelOverride?: string,
): Promise<NpcTurnResponse> {
  if (nativeConfig && modelOverride && modelOverride !== nativeConfig.model) {
    return createOpenRouterNpcEngine({ ...nativeConfig, model: modelOverride }).respond(req);
  }
  return activeNpcEngine.respond(req);
}

export const mainWindow = new BrowserWindow({
  title: "Desktop Dossiê · Operação Tabela Zero",
  sandbox: true,
  url: desktopUrl,
  navigationRules: JSON.stringify(["^*", desktopUrl]),
  frame: { x: 40, y: 36, width: 1380, height: 840 },
});

if (nativeConfig) {
  const view = mainWindow.webview;
  const listener = createNpcHostListener(nativeConfig.model, handleNativeNpcTurn, (message) => {
    view.executeJavascript(npcEventScript(message));
  });
  // This native event is dispatched by Electrobun 2.0.8, but omitted from
  // BrowserView.on's union. Keep its typing workaround local to registration.
  view.on("host-message" as Parameters<typeof view.on>[0], (event) => void listener(event));
}
