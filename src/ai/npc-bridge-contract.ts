import type { EngineTurn, NpcTurnResponse } from "./npc-contracts.ts";

export const npcBridgeEvent = "dossie:npc-reply";
export const npcBridgeStatus = "dossie:npc-status";
export const npcBridgeTurn = "dossie:npc-turn";
export const npcBridgeConfig = "dossie:npc-config";
export const npcBridgeTest = "dossie:npc-test";

export const maxNpcHistory = 300;
export const maxNpcElsewhere = 32;
export const maxNpcElsewhereConversations = 32;
export const maxNpcAttachedClues = 1_000;
export const maxNpcMessageChars = 20_000;
export const maxNpcHistoryEntryChars = 4_000;
export const maxNpcElsewhereEntryChars = 1_000;
export const maxNpcSubjectChars = 2_000;
export const maxNpcTimestampChars = 256;
export const maxNpcReplyTokens = 131_072;
export const npcReplyTimeoutMs = 300_000;
export const npcBridgeGraceMs = 10_000;
export const maxNpcReplyChars = 20_000;
export const maxNpcMoodCueChars = 2_000;
export const maxNpcInnerVoiceChars = 4_000;
export const maxInvestigatorHistory = 128;
export const maxInvestigatorStoredHistory = 2_000;
export const maxInvestigatorSources = 32;
export const maxInvestigatorDefaultSources = 16;
export const maxInvestigatorSourceChars = 40_000;
export const maxInvestigatorFocusChars = 2_000;
export const maxInvestigatorToolRounds = 8;
export const maxInvestigatorToolCalls = 24;
export const maxInvestigatorSearchResults = 16;
export const maxInvestigatorToolQueryChars = 500;
export const maxInvestigatorToolExcerptChars = 4_000;
// Íris speaks first once this many opened sources are waiting for a reading.
export const minInitiativeSources = 2;
export const initiativeReadingMs = 20_000;
export const initiativeCooldownMs = 150_000;
export const maxAiTestTokens = 256;
export const aiTestTimeoutMs = 60_000;
export const maxAiRequestBodyBytes = 64 * 1024 * 1024;

export type AiProvider = "openrouter" | "mistral";

export const defaultAiProvider: AiProvider = "openrouter";
export const defaultOpenRouterModel = "mistralai/mistral-5-flash";
export const defaultMistralModel = "mistral-5-flash";

export function defaultModelForProvider(provider: AiProvider): string {
  return provider === "mistral" ? defaultMistralModel : defaultOpenRouterModel;
}

export type ModelPreset = Readonly<{
  id: string;
  label: string;
  badge: string;
  cost: "$" | "$$" | "$$$";
  summary: string;
}>;

export const openRouterModelPresets: readonly ModelPreset[] = [
  {
    id: "mistralai/mistral-5-flash",
    label: "Mistral 5 Flash",
    badge: "Padrão",
    cost: "$$",
    summary: "Contexto de 1M tokens, raciocínio avançado e saída de até 256K tokens.",
  },
  {
    id: "mistralai/mistral-5-nano",
    label: "Mistral 5 Nano",
    badge: "Econômico",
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

export const mistralModelPresets: readonly ModelPreset[] = [
  {
    id: "mistral-5-flash",
    label: "Mistral 5 Flash",
    badge: "Padrão",
    cost: "$$",
    summary: "Contexto de 1M tokens, raciocínio avançado e saída de até 256K tokens.",
  },
  {
    id: "mistral-small-latest",
    label: "Mistral Small",
    badge: "Econômico",
    cost: "$",
    summary: "Ultrarrápido e econômico, ideal para diálogos ágeis em JSON.",
  },
  {
    id: "mistral-medium-latest",
    label: "Mistral Medium",
    badge: "Equilíbrio",
    cost: "$$",
    summary: "Bom equilíbrio entre qualidade e custo para narrativas complexas.",
  },
  {
    id: "mistral-large-latest",
    label: "Mistral Large",
    badge: "Premium",
    cost: "$$$",
    summary: "Máxima capacidade de raciocínio para interrogatórios difíceis.",
  },
  {
    id: "open-mistral-nemo",
    label: "Mistral Nemo",
    badge: "Open Weights",
    cost: "$",
    summary: "Modelo aberto de 12B, rápido e eficiente para diálogos cotidianos.",
  },
];

export function modelPresetsForProvider(provider: AiProvider): readonly ModelPreset[] {
  return provider === "mistral" ? mistralModelPresets : openRouterModelPresets;
}

export type NativeNpcMessage =
  | {
      type: typeof npcBridgeStatus;
      model: string;
      provider?: AiProvider;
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

export function isAiProvider(value: unknown): value is AiProvider {
  return value === "openrouter" || value === "mistral";
}

export function isNpcModel(value: unknown, provider?: AiProvider): value is string {
  if (typeof value !== "string" || value.length > 128) return false;
  if (provider === "mistral") {
    return /^[a-z0-9_-]+$/iu.test(value);
  }
  return /^[a-z0-9_.-]+\/[a-z0-9_.:-]+$/iu.test(value);
}

export function isOpenRouterApiKey(value: unknown): value is string {
  return typeof value === "string" && /^\S{8,256}$/.test(value.trim());
}

export function isMistralApiKey(value: unknown): value is string {
  return typeof value === "string" && /^\S{8,256}$/.test(value.trim());
}

export function isApiKeyForProvider(value: unknown, provider: AiProvider): value is string {
  return provider === "mistral" ? isMistralApiKey(value) : isOpenRouterApiKey(value);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export type NativeNpcTurn = {
  type: typeof npcBridgeTurn;
  id: string;
  request: EngineTurn;
  model?: string;
  provider?: AiProvider;
};

export type NativeNpcConfigUpdate = {
  type: typeof npcBridgeConfig;
  apiKey?: string | null;
  model?: string;
  provider?: AiProvider;
};

export type NativeNpcTestRequest = {
  type: typeof npcBridgeTest;
  id: string;
  apiKey?: string;
  model?: string;
  provider?: AiProvider;
};
