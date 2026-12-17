export const themes = ["arquivo", "evento", "colecao"] as const;
export const intents = ["greeting", "timeline", "evidence", "rapport", "followup"] as const;
export const dispositions = ["neutral", "wary", "open"] as const;
export const tones = ["direto", "atmosferico"] as const;
export const variants = [0, 1, 2] as const;

export type Theme = typeof themes[number];
export type Tone = typeof tones[number];
export type Variant = typeof variants[number];
export type Intent = typeof intents[number];
export type Disposition = typeof dispositions[number];
export type Origin = "mock" | "openrouter";
export type Fallback = "unavailable" | "invalid-output";
export type AiResult<T> = Readonly<{ source: Origin; value: T; fallback?: Fallback }>;

export type GenerateCaseRequest = Readonly<{ seed: string; theme?: Theme }>;
export type CaseRecipe = Readonly<{
  version: 1; seed: string; theme: Theme; variant: Variant; tone: Tone;
}>;
export type DialogueRequest = Readonly<{
  caseId: string;
  characterId: string;
  intent: Intent;
  disposition?: Disposition;
  evidenceIds?: readonly string[];
}>;
export type TimelineEvent = Readonly<{
  id: string; minute: number; actorId: string; activity: string;
}>;
export type Character = Readonly<{
  id: string; name: string; job: string; knowledge: readonly string[];
}>;
export type Evidence = Readonly<{
  id: string; title: string; body: string; source: "arquivo" | "conversa";
  eventId: string; observerId: string;
}>;
export type Route = Readonly<{ id: string; title: string; evidenceIds: readonly string[] }>;
export type PreparedCase = Readonly<{
  id: string; recipe: CaseRecipe; title: string; briefing: string;
  characters: readonly Character[];
  timeline: readonly TimelineEvent[];
  evidence: readonly Evidence[];
  routes: readonly Route[];
  hypotheses: readonly Readonly<{ id: string; claim: string }>[];
  resolution: Readonly<{ hypothesisId: string; eventId: string; evidenceIds: readonly string[] }>;
}>;
export type Dialogue = Readonly<{
  caseId: string; characterId: string; text: string;
  referencedEvidenceIds: readonly string[];
}>;
export interface GameAi {
  generateCase(request: GenerateCaseRequest): Promise<AiResult<PreparedCase>>;
  replyToCharacter(prepared: PreparedCase, request: DialogueRequest): Promise<AiResult<Dialogue>>;
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function exact(value: Record<string, unknown>, keys: readonly string[]) {
  return Object.keys(value).every((key) => keys.includes(key));
}
export function oneOf<T extends string | number>(
  options: readonly T[], value: unknown,
): value is T {
  return options.some((option) => option === value);
}
function isId(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9-]{0,95}$/u.test(value);
}
function isSeed(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,47}$/iu.test(value);
}

export function readCaseRequest(value: unknown): GenerateCaseRequest {
  if (!record(value) || !exact(value, ["seed", "theme"]) || !isSeed(value.seed) ||
      (value.theme !== undefined && !oneOf(themes, value.theme))) {
    throw new TypeError("Use uma semente de até 48 letras, números, hífens ou sublinhados e um tema disponível.");
  }
  return value.theme === undefined ? { seed: value.seed } : { seed: value.seed, theme: value.theme };
}

export function readCaseRecipe(value: unknown): CaseRecipe {
  if (!record(value) || !exact(value, ["version", "seed", "theme", "variant", "tone"]) ||
      value.version !== 1 || !isSeed(value.seed) || !oneOf(themes, value.theme) ||
      !oneOf(variants, value.variant) || !oneOf(tones, value.tone)) {
    throw new TypeError("Receita de caso incompatível ou inválida.");
  }
  return Object.freeze({
    version: 1, seed: value.seed, theme: value.theme, variant: value.variant, tone: value.tone,
  });
}

export function readDialogueRequest(value: unknown): DialogueRequest {
  if (!record(value) || !exact(value, ["caseId", "characterId", "intent", "disposition", "evidenceIds"]) ||
      !isId(value.caseId) || !isId(value.characterId) || !oneOf(intents, value.intent) ||
      (value.disposition !== undefined && !oneOf(dispositions, value.disposition)) ||
      (value.evidenceIds !== undefined &&
        (!Array.isArray(value.evidenceIds) || value.evidenceIds.length > 8 ||
         !value.evidenceIds.every((id: unknown) => isId(id))))) {
    throw new TypeError("Intenção, personagem ou evidências inválidos.");
  }
  const evidenceIds = value.evidenceIds as string[] | undefined;
  return {
    caseId: value.caseId, characterId: value.characterId, intent: value.intent,
    disposition: value.disposition ?? "neutral",
    evidenceIds: [...new Set(evidenceIds ?? [])],
  };
}
