import {
  defaultAiProvider,
  defaultModelForProvider,
  isAiProvider,
  isNpcModel,
  type AiProvider,
} from "../ai/npc-bridge-contract";

export const AI_KEY_STORAGE = "desktop-dossie.ai-key.v1";
export const AI_PREFS_STORAGE = "desktop-dossie.ai-prefs.v1";

// Legacy keys for backward compatibility
export const OPENROUTER_KEY_STORAGE = "desktop-dossie.openrouter-key.v1";
export const OPENROUTER_PREFS_STORAGE = "desktop-dossie.openrouter-prefs.v1";

export type AiStoredPrefs = {
  enabled: boolean;
  model: string;
  provider: AiProvider;
};

export type OpenRouterStoredPrefs = {
  enabled: boolean;
  model: string;
};

export function loadStoredAiKey(): string {
  try {
    return (localStorage.getItem(AI_KEY_STORAGE) ?? "").trim();
  } catch {
    return "";
  }
}

export function saveStoredAiKey(apiKey: string): void {
  try {
    const clean = apiKey.trim();
    if (!clean) localStorage.removeItem(AI_KEY_STORAGE);
    else localStorage.setItem(AI_KEY_STORAGE, clean);
  } catch {
    // Ignore storage quota or sandbox restrictions.
  }
}

export function clearStoredAiKey(): void {
  try {
    localStorage.removeItem(AI_KEY_STORAGE);
  } catch {
    // Ignore storage errors.
  }
}

export function loadStoredAiPrefs(): AiStoredPrefs | null {
  try {
    const raw = localStorage.getItem(AI_PREFS_STORAGE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AiStoredPrefs>;
    const provider = isAiProvider(parsed.provider) ? parsed.provider : defaultAiProvider;
    const model =
      typeof parsed.model === "string" && isNpcModel(parsed.model.trim(), provider)
        ? parsed.model.trim()
        : defaultModelForProvider(provider);
    return {
      enabled: Boolean(parsed.enabled),
      model,
      provider,
    };
  } catch {
    return null;
  }
}

export function saveStoredAiPrefs(prefs: AiStoredPrefs): void {
  try {
    localStorage.setItem(
      AI_PREFS_STORAGE,
      JSON.stringify({
        enabled: Boolean(prefs.enabled),
        model: prefs.model.trim(),
        provider: prefs.provider,
      }),
    );
  } catch {
    // Ignore storage errors.
  }
}

// Legacy OpenRouter-only functions for backward compatibility

export function loadStoredOpenRouterKey(): string {
  try {
    const aiKey = localStorage.getItem(AI_KEY_STORAGE);
    if (aiKey) return aiKey.trim();
    return (localStorage.getItem(OPENROUTER_KEY_STORAGE) ?? "").trim();
  } catch {
    return "";
  }
}

export function saveStoredOpenRouterKey(apiKey: string): void {
  saveStoredAiKey(apiKey);
}

export function clearStoredOpenRouterKey(): void {
  clearStoredAiKey();
  try {
    localStorage.removeItem(OPENROUTER_KEY_STORAGE);
  } catch {
    // Ignore storage errors.
  }
}

export function loadStoredOpenRouterPrefs(): OpenRouterStoredPrefs | null {
  const aiPrefs = loadStoredAiPrefs();
  if (aiPrefs) {
    return { enabled: aiPrefs.enabled, model: aiPrefs.model };
  }
  try {
    const raw = localStorage.getItem(OPENROUTER_PREFS_STORAGE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OpenRouterStoredPrefs>;
    const model =
      typeof parsed.model === "string" && isNpcModel(parsed.model.trim(), "openrouter")
        ? parsed.model.trim()
        : defaultModelForProvider("openrouter");
    return {
      enabled: Boolean(parsed.enabled),
      model,
    };
  } catch {
    return null;
  }
}

export function saveStoredOpenRouterPrefs(prefs: OpenRouterStoredPrefs): void {
  const existing = loadStoredAiPrefs();
  saveStoredAiPrefs({
    enabled: prefs.enabled,
    model: prefs.model,
    provider: existing?.provider ?? defaultAiProvider,
  });
}
