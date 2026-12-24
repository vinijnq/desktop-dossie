import { useSyncExternalStore } from "react";
import type { Game } from "../kernel";

export const appearances = [
  ["auto", "Acompanhar o turno"],
  ["claro", "Clara"],
  ["escuro", "Escura"],
] as const;

export const accents = [
  ["mare", "Maré"],
  ["farol", "Farol"],
  ["boia", "Boia"],
  ["liquen", "Líquen"],
] as const;

export type DeskPrefs = {
  appearance: (typeof appearances)[number][0];
  accent: (typeof accents)[number][0];
  compact: boolean;
};

const key = "bruma.prefs";
const compactKey = "bruma.layout.compact";

const one = <T extends string>(options: readonly (readonly [T, string])[], value: unknown): T =>
  options.find(([id]) => id === value)?.[0] ?? options[0][0];

function read(): DeskPrefs {
  let stored: Record<string, unknown> = {};
  let compact = false;
  try {
    stored = JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
    compact = localStorage.getItem(compactKey) === "true";
  } catch {}
  return {
    appearance: one(appearances, stored.appearance),
    accent: one(accents, stored.accent),
    compact,
  };
}

let prefs = read();
const listeners = new Set<() => void>();

export function setDeskPrefs(change: Partial<DeskPrefs>) {
  prefs = { ...prefs, ...change };
  try {
    const { compact, ...rest } = prefs;
    localStorage.setItem(key, JSON.stringify(rest));
    localStorage.setItem(compactKey, String(compact));
  } catch {}
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useDeskPrefs = () => useSyncExternalStore(subscribe, () => prefs);

// Menus are portaled to the body, so the theme hangs on the root element.
export function applyAppearance(game: Game, { appearance, accent }: DeskPrefs) {
  const root = document.documentElement;
  const night = !game.started || game.phase === "Noite";
  root.dataset.appearance = appearance === "auto" ? (night ? "escuro" : "claro") : appearance;
  root.dataset.accent = accent;
  root.dataset.phase = night ? "noite" : game.phase === "Tarde" ? "tarde" : "manha";
}
