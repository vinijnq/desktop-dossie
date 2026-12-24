import type { EngineTurn, NpcTurnResponse } from "./npc-contracts.ts";

export const npcBridgeEvent = "dossie:npc-reply";
export const npcBridgeStatus = "dossie:npc-status";
export const npcBridgeTurn = "dossie:npc-turn";
export const npcBridgeConfig = "dossie:npc-config";
export const npcBridgeTest = "dossie:npc-test";

// How many earlier messages of the open conversation reach the model.
export const maxNpcHistory = 60;
// And from each of the character's other conversations.
export const maxNpcElsewhere = 14;
// Reasoning models spend this budget thinking before they write the JSON, and a
// reply cut short is discarded, so leave room and time for both.
export const maxNpcReplyTokens = 8_192;
export const npcReplyTimeoutMs = 60_000;

export const defaultOpenRouterModel = "mistralai/mistral-5-nano";

export type OpenRouterModelPreset = Readonly<{
  id: string;
  label: string;
  badge: string;
  cost: "$" | "$$" | "$$$";
  summary: string;
}>;

export const openRouterModelPresets: readonly OpenRouterModelPreset[] = [
  {
    id: "mistralai/mistral-5-nano",
    label: "Mistral 5 Nano",
    badge: "Padrão",
    cost: "$",
    summary: "Ultrarrápido, super econômico e ótimo para diálogos ágeis em JSON.",
  },
  {
    id: "openai/gpt-4o-mini",
    label: "GPT-4o Mini",
    badge: "Versátil",
    cost: "$",
    summary: "Muito confiável em JSON estruturado e obediência às pistas.",
  },
  {
    id: "google/gemini-2.5-flash",
    label: "Gemini 2.5 Flash",
    badge: "Ágil",
    cost: "$",
    summary: "Baixa latência e excelente fluência em português do Brasil.",
  },
  {
    id: "anthropic/claude-3.5-haiku",
    label: "Claude 3.5 Haiku",
    badge: "Noir",
    cost: "$$",
    summary: "Diálogos cortantes, subtexto denso e ritmo literário.",
  },
  {
    id: "anthropic/claude-sonnet-4",
    label: "Claude Sonnet 4",
    badge: "Premium",
    cost: "$$$",
    summary: "Máxima nuance psicológica para interrogatórios difíceis.",
  },
  {
    id: "meta-llama/llama-3.3-70b-instruct",
    label: "Llama 3.3 70B",
    badge: "Open Weights",
    cost: "$",
    summary: "Modelo aberto de alto desempenho com bom custo-benefício.",
  },
];

export type NativeNpcMessage =
  | {
      type: typeof npcBridgeStatus;
      model: string;
      hasApiKey?: boolean;
      hasEnvKey?: boolean;
      configurable?: boolean;
    }
  | { type: typeof npcBridgeTurn; id: string; response: NpcTurnResponse | null }
  | {
      type: typeof npcBridgeTest;
      id: string;
      ok: boolean;
      message: string;
      model?: string;
      latencyMs?: number;
    };

export function isNpcModel(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 128 &&
    /^[a-z0-9_.-]+\/[a-z0-9_.:-]+$/iu.test(value)
  );
}

export function isOpenRouterApiKey(value: unknown): value is string {
  return typeof value === "string" && /^\S{8,256}$/.test(value.trim());
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export type NativeNpcTurn = {
  type: typeof npcBridgeTurn;
  id: string;
  request: EngineTurn;
  model?: string;
};

export type NativeNpcConfigUpdate = {
  type: typeof npcBridgeConfig;
  apiKey?: string | null;
  model?: string;
};

export type NativeNpcTestRequest = {
  type: typeof npcBridgeTest;
  id: string;
  apiKey?: string;
  model?: string;
};

