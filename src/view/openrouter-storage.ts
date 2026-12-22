import { defaultOpenRouterModel, isNpcModel } from "../ai/npc-bridge-contract";

export const OPENROUTER_KEY_STORAGE = "desktop-dossie.openrouter-key.v1";
export const OPENROUTER_PREFS_STORAGE = "desktop-dossie.openrouter-prefs.v1";

export type OpenRouterStoredPrefs = {
  enabled: boolean;
  model: string;
};

export function loadStoredOpenRouterKey(): string {
  try {
    return (localStorage.getItem(OPENROUTER_KEY_STORAGE) ?? "").trim();
  } catch {
    return "";
  }
}

export function saveStoredOpenRouterKey(apiKey: string): void {
  try {
    const clean = apiKey.trim();
    if (!clean) localStorage.removeItem(OPENROUTER_KEY_STORAGE);
    else localStorage.setItem(OPENROUTER_KEY_STORAGE, clean);
  } catch {
    // Ignore storage quota or sandbox restrictions.
  }
}

export function clearStoredOpenRouterKey(): void {
  try {
    localStorage.removeItem(OPENROUTER_KEY_STORAGE);
  } catch {
    // Ignore storage errors.
  }
}

export function loadStoredOpenRouterPrefs(): OpenRouterStoredPrefs | null {
  try {
    const raw = localStorage.getItem(OPENROUTER_PREFS_STORAGE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OpenRouterStoredPrefs>;
    const model =
      typeof parsed.model === "string" && isNpcModel(parsed.model.trim())
        ? parsed.model.trim()
        : defaultOpenRouterModel;
    return {
      enabled: Boolean(parsed.enabled),
      model,
    };
  } catch {
    return null;
  }
}

export function saveStoredOpenRouterPrefs(prefs: OpenRouterStoredPrefs): void {
  try {
    localStorage.setItem(
      OPENROUTER_PREFS_STORAGE,
      JSON.stringify({
        enabled: Boolean(prefs.enabled),
        model: prefs.model.trim(),
      }),
    );
  } catch {
    // Ignore storage errors.
  }
}
