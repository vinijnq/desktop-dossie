import { BrowserWindow } from "electrobun/main";
import type { NpcTurnRequest, NpcTurnResponse } from "../ai/npc-contracts.ts";
import { createOpenRouterNpcEngine, desktopNpcEngine } from "./ai.ts";

// Opt-in native OpenRouter engine: stays strictly offline unless explicitly enabled.
export const activeNpcEngine =
  process.env.DOSSIE_OPENROUTER_ENABLED === "1" &&
  process.env.OPENROUTER_API_KEY
    ? createOpenRouterNpcEngine({
        apiKey: process.env.OPENROUTER_API_KEY,
        model: process.env.DOSSIE_OPENROUTER_MODEL || "openai/gpt-4o-mini",
      })
    : desktopNpcEngine;

/**
 * Native IPC handler contract for OpenRouter / offline NPC turns.
 * Webview requests pass structured NpcTurnRequest payloads; all network calls
 * remain isolated in the Bun main process (never in the sandboxed webview).
 */
export async function handleNativeNpcTurn(
  req: NpcTurnRequest,
  modelOverride?: string,
): Promise<NpcTurnResponse> {
  if (
    process.env.DOSSIE_OPENROUTER_ENABLED === "1" &&
    process.env.OPENROUTER_API_KEY &&
    modelOverride
  ) {
    const customEngine = createOpenRouterNpcEngine({
      apiKey: process.env.OPENROUTER_API_KEY,
      model: modelOverride,
    });
    return customEngine.respond(req);
  }
  return activeNpcEngine.respond(req);
}

export const mainWindow = new BrowserWindow({
  title: "Desktop Dossiê · Operação Tabela Zero",
  sandbox: true,
  url: "views://desktop/index.html",
  frame: { x: 40, y: 36, width: 1380, height: 840 },
});
