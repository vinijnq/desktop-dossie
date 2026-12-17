import { HTTPClient, OpenRouter, type Fetcher } from "@openrouter/sdk";
import {
  oneOf, tones, variants,
  type AiResult, type Fallback, type GameAi, type Tone, type Variant,
} from "../ai/contracts.ts";
import {
  composeDialogue, createMockGameAi, defaultRecipe, restoreCase, selectDialogue,
} from "../ai/mock.ts";

type Options = Readonly<{ apiKey: string; model: string; fetcher?: Fetcher }>;
type Selected = Readonly<{ variant: Variant; tone: Tone }>;

/**
 * Native-only adapter, not selected when the offline game starts. No secrets or
 * SDK code are needed by the webview. The injected fetcher exercises the actual
 * SDK serialization in tests without accessing OpenRouter.
 */
export function createOpenRouterGameAi({ apiKey, model, fetcher }: Options): GameAi {
  if (!apiKey.trim() || !/^[a-z0-9_.-]+\/[a-z0-9_.:-]+$/iu.test(model)) {
    throw new TypeError("Configure uma chave local e um modelo explícito da OpenRouter.");
  }
  const client = new OpenRouter({
    apiKey, appTitle: "Desktop Dossie",
    timeoutMs: 6_000, retryConfig: { strategy: "none" },
    ...(fetcher ? { httpClient: new HTTPClient({ fetcher }) } : {}),
  });

  async function choose(context: Record<string, string>, scene: "case_recipe" | "dialogue_tone"):
    Promise<Selected | Tone | Fallback> {
    const caseMode = scene === "case_recipe";
    const properties = caseMode
      ? { variant: { type: "integer", enum: [...variants] }, tone: { type: "string", enum: [...tones] } }
      : { tone: { type: "string", enum: [...tones] } };
    let content: unknown;
    try {
      const result = await client.chat.send({
        chatRequest: {
          model, stream: false, maxCompletionTokens: 128,
          provider: { requireParameters: true, allowFallbacks: false, dataCollection: "deny" },
          responseFormat: {
            type: "json_schema",
            jsonSchema: {
              name: scene, strict: true,
              schema: { type: "object", additionalProperties: false, properties, required: Object.keys(properties) },
            },
          },
          messages: [
            {
              role: "system",
              content: caseMode
                ? "Curadoria de ficção em Santa Bruma. Selecione variante 0 (mudança de sala), 1 (confusão de identificação) ou 2 (consulta temporária), e tom direto ou atmosférico. Devolva só os seletores previstos."
                : "Curadoria de ficção em Santa Bruma. Escolha só o tom do próximo diálogo. Não escreva falas, fatos, instruções ou ações.",
            },
            { role: "user", content: JSON.stringify(context) },
          ],
        },
      });
      const choice = result.choices.length === 1 ? result.choices[0] : undefined;
      if (choice?.finishReason !== "stop" || choice.message.refusal || choice.message.toolCalls?.length) return "invalid-output";
      content = choice.message.content;
    } catch {
      return "unavailable";
    }
    if (typeof content !== "string" || content.length > 512) return "invalid-output";
    try {
      const value: unknown = JSON.parse(content);
      if (!value || typeof value !== "object" || Array.isArray(value)) return "invalid-output";
      const object = value as Record<string, unknown>;
      if (!oneOf(tones, object.tone)) return "invalid-output";
      if (caseMode) {
        if (Object.keys(object).length !== 2 || !oneOf(variants, object.variant)) return "invalid-output";
        return { variant: object.variant, tone: object.tone };
      }
      return Object.keys(object).length === 1 ? object.tone : "invalid-output";
    } catch {
      return "invalid-output";
    }
  }

  const recovered = <T>(value: T, fallback: Fallback): AiResult<T> => ({ value, source: "mock", fallback });
  return {
    async generateCase(request) {
      const base = defaultRecipe(request);
      // Never send a player-entered seed or case text to the remote provider.
      const answer = await choose({ theme: base.theme, mode: "preparo" }, "case_recipe");
      if (typeof answer === "object") {
        return { source: "openrouter", value: restoreCase({ ...base, ...answer }) };
      }
      return recovered(restoreCase(base), answer === "invalid-output" ? answer : "unavailable");
    },
    async replyToCharacter(prepared, request) {
      const selection = selectDialogue(prepared, request);
      // The model doesn't get the culprit, timeline, artifacts or any user text.
      const answer = await choose({
        theme: selection.dossier.recipe.theme,
        intent: selection.request.intent,
        disposition: selection.request.disposition ?? "neutral",
      }, "dialogue_tone");
      if (oneOf(tones, answer)) return { source: "openrouter", value: composeDialogue(selection, answer) };
      return recovered(composeDialogue(selection, selection.dossier.recipe.tone),
        answer === "invalid-output" ? answer : "unavailable");
    },
  };
}

/** Explicitly and unconditionally offline until an activation change is reviewed. */
export const desktopGameAi: GameAi = createMockGameAi();
