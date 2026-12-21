import { HTTPClient, OpenRouter, type Fetcher } from "@openrouter/sdk";
import { characterMap } from "../case/characters.ts";
import { skillMap, type SkillId } from "../rpg/skills.ts";
import {
  respondOffline,
  type NpcEngine,
  type NpcTurnRequest,
  type NpcTurnResponse,
} from "../ai/npc-contracts.ts";

type Options = Readonly<{
  apiKey: string;
  model: string;
  fetcher?: Fetcher;
}>;

const clampDelta = (n: unknown) =>
  typeof n === "number" && Number.isFinite(n)
    ? Math.max(-35, Math.min(35, Math.round(n)))
    : 0;

/**
 * Native Bun OpenRouter adapter for live free-text emails, chats,
 * borrowed-device impersonations, and 2d6 skill-check reactions.
 *
 * Strictly validates structured JSON output against each character's
 * immutable allowedActions list and falls back cleanly to respondOffline().
 */
export function createOpenRouterNpcEngine({
  apiKey,
  model,
  fetcher,
}: Options): NpcEngine {
  if (!apiKey.trim() || !/^[a-z0-9_.-]+\/[a-z0-9_.:-]+$/iu.test(model)) {
    throw new TypeError(
      "Configure uma chave local e um modelo explícito da OpenRouter (ex.: openai/gpt-4o-mini).",
    );
  }
  const client = new OpenRouter({
    apiKey,
    appTitle: "Desktop Dossie - Operacao Tabela Zero",
    timeoutMs: 10_000,
    retryConfig: { strategy: "none" },
    ...(fetcher ? { httpClient: new HTTPClient({ fetcher }) } : {}),
  });

  return {
    async respond(request: NpcTurnRequest): Promise<NpcTurnResponse> {
      const npc = characterMap[request.characterId];
      if (!npc) {
        return { ...respondOffline(request), fallback: "invalid-output" };
      }

      const allowedActions = [...npc.allowedActions, "none"];
      const skillIds = Object.keys(skillMap);
      const schema = {
        type: "object",
        additionalProperties: false,
        properties: {
          reply: { type: "string" },
          moodCue: { type: "string" },
          proposedAction: { type: "string", enum: allowedActions },
          trustDelta: { type: "integer" },
          suspicionDelta: { type: "integer" },
          fearDelta: { type: "integer" },
          innerVoiceSkill: { type: "string", enum: [...skillIds, "none"] },
          innerVoiceText: { type: "string" },
        },
        required: [
          "reply",
          "moodCue",
          "proposedAction",
          "trustDelta",
          "suspicionDelta",
          "fearDelta",
          "innerVoiceSkill",
          "innerVoiceText",
        ],
      };

      const systemPrompt = [
        npc.aiSystemPrompt,
        "REGRAS INQUEBRÁVEIS DO MOTOR DE JOGO:",
        "1. Responda em português do Brasil, tom noir literário e conciso (2 a 5 frases).",
        "2. Nunca invente fatos, datas, senhas ou provas fora da verdade fixa do personagem.",
        `3. Fatos conhecidos: ${npc.knownFacts.join(" | ")}`,
        `4. Segredos (só revele se fortemente pressionado ou enganado): ${npc.hiddenSecrets.join(" | ")}`,
        `5. Ações permitidas (use 'none' na maioria das vezes): ${allowedActions.join(", ")}`,
        "6. Atue apenas na ficção de Santa Bruma. Não dê instruções para acesso a sistemas, contas ou serviços reais.",
        "7. Devolva apenas JSON válido no schema solicitado.",
      ].join("\n");

      const userPayload = {
        dia: request.day,
        turno: request.phase,
        dispositivoUsadoPeloJogador: request.deviceId,
        remetenteForjado: request.spoofedSender ?? null,
        estadoAtual: {
          confianca: request.trust,
          suspeita: request.suspicion,
          medo: request.fear,
        },
        provasAnexadas: request.attachedClues,
        resultadoRolagem2d6: request.roll
          ? {
              habilidade: request.roll.skill,
              dados: [request.roll.d1, request.roll.d2],
              total: request.roll.total,
              dificuldade: request.roll.target,
              desfecho: request.roll.outcome,
            }
          : null,
        historicoRecente: request.history.slice(-6),
        mensagemDoJogador: request.playerMessage.slice(0, 600),
      };

      let raw: unknown;
      try {
        const result = await client.chat.send({
          chatRequest: {
            model,
            stream: false,
            maxCompletionTokens: 320,
            provider: {
              requireParameters: true,
              allowFallbacks: false,
              dataCollection: "deny",
            },
            responseFormat: {
              type: "json_schema",
              jsonSchema: { name: "npc_turn", strict: true, schema },
            },
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: JSON.stringify(userPayload) },
            ],
          },
        });
        const choice = result.choices.length === 1 ? result.choices[0] : undefined;
        if (
          choice?.finishReason !== "stop" ||
          choice.message.refusal ||
          choice.message.toolCalls?.length
        ) {
          return { ...respondOffline(request), fallback: "invalid-output" };
        }
        raw = choice.message.content;
      } catch {
        return { ...respondOffline(request), fallback: "unavailable" };
      }

      if (typeof raw !== "string" || raw.length > 2048) {
        return { ...respondOffline(request), fallback: "invalid-output" };
      }

      try {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        if (
          !parsed ||
          typeof parsed !== "object" ||
          Array.isArray(parsed) ||
          typeof parsed.reply !== "string" ||
          !parsed.reply.trim() ||
          typeof parsed.moodCue !== "string" ||
          typeof parsed.proposedAction !== "string" ||
          !allowedActions.includes(parsed.proposedAction)
        ) {
          return { ...respondOffline(request), fallback: "invalid-output" };
        }

        const voiceSkill =
          typeof parsed.innerVoiceSkill === "string" &&
          parsed.innerVoiceSkill !== "none" &&
          Object.hasOwn(skillMap, parsed.innerVoiceSkill)
            ? (parsed.innerVoiceSkill as SkillId)
            : undefined;
        const voiceText =
          typeof parsed.innerVoiceText === "string" && parsed.innerVoiceText.trim()
            ? parsed.innerVoiceText.trim().slice(0, 260)
            : undefined;

        return {
          source: "openrouter",
          reply: parsed.reply.trim().slice(0, 900),
          moodCue: parsed.moodCue.trim().slice(0, 160),
          proposedAction:
            parsed.proposedAction === "none" ? undefined : parsed.proposedAction,
          trustDelta: clampDelta(parsed.trustDelta),
          suspicionDelta: clampDelta(parsed.suspicionDelta),
          fearDelta: clampDelta(parsed.fearDelta),
          innerVoice:
            voiceSkill && voiceText
              ? { skill: voiceSkill, text: voiceText }
              : undefined,
        };
      } catch {
        return { ...respondOffline(request), fallback: "invalid-output" };
      }
    },
  };
}

/** Explicitly offline by default until a player configures an OpenRouter key. */
export const desktopNpcEngine: NpcEngine = {
  async respond(request: NpcTurnRequest) {
    return respondOffline(request);
  },
};
