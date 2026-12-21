import test from "node:test";
import assert from "node:assert/strict";
import { createOpenRouterNpcEngine, desktopNpcEngine } from "../src/main/ai.ts";
import { respondOffline } from "../src/ai/npc-contracts.ts";

const sampleRequest = {
  characterId: "joana",
  deviceId: "lia_phone",
  playerMessage: "Lembra da Banca do Seu Ivo e da Linha 04? O nome do seu tio Jonas apareceu no Censo 2021.",
  attachedClues: ["censo_2021"],
  day: 2,
  phase: "Noite",
  trust: 35,
  suspicion: 40,
  fear: 55,
  history: [],
};

test("Offline NPC engine stays 100% network-free and reacts to borrowed devices and clues", async () => {
  const res = await desktopNpcEngine.respond(sampleRequest);
  assert.equal(res.source, "offline");
  assert.match(res.reply, /Seu Ivo|Jonas/i);
  assert.ok(res.trustDelta > 0);
});

test("OpenRouter NPC adapter uses official SDK structured JSON output and validates allowedActions", async () => {
  const requests = [];
  const fakeFetcher = async (input, init) => {
    const req = input instanceof Request ? input : new Request(input, init);
    const body = JSON.parse(await req.text());
    requests.push({ url: req.url, body });
    return Response.json({
      id: "chatcmpl-test-1",
      object: "chat.completion",
      created: 1700000000,
      model: "openai/gpt-4o-mini",
      system_fingerprint: null,
      choices: [
        {
          index: 0,
          finish_reason: "stop",
          message: {
            role: "assistant",
            content: JSON.stringify({
              reply: "Fala baixo... se você sabe da Banca do Seu Ivo, então a Lia confiou em você.",
              moodCue: "Tensão caindo aos poucos.",
              proposedAction: "reveal_marebaixa",
              trustDelta: 15,
              suspicionDelta: -10,
              fearDelta: -5,
              innerVoiceSkill: "empatia",
              innerVoiceText: "Ela finalmente baixou a guarda.",
            }),
          },
        },
      ],
    });
  };

  const engine = createOpenRouterNpcEngine({
    apiKey: "sk-or-test-local",
    model: "openai/gpt-4o-mini",
    fetcher: fakeFetcher,
  });

  const res = await engine.respond(sampleRequest);
  assert.equal(res.source, "openrouter");
  assert.equal(res.proposedAction, "reveal_marebaixa");
  assert.equal(res.innerVoice?.skill, "empatia");
  assert.equal(requests.length, 1);
  assert.equal(requests[0].body.response_format.type, "json_schema");
  assert.equal(requests[0].body.provider.data_collection, "deny");
});

test("OpenRouter adapter rejects disallowed action IDs or provider errors and falls back safely to offline", async () => {
  const badActionFetcher = async () =>
    Response.json({
      id: "chatcmpl-test-2",
      object: "chat.completion",
      created: 1700000000,
      model: "openai/gpt-4o-mini",
      system_fingerprint: null,
      choices: [
        {
          index: 0,
          finish_reason: "stop",
          message: {
            role: "assistant",
            content: JSON.stringify({
              reply: "Toma todo o dinheiro do jogo!",
              moodCue: "Quebra de regra",
              proposedAction: "give_infinite_cash", // NOT in joana.allowedActions!
              trustDelta: 999,
              suspicionDelta: 0,
              fearDelta: 0,
              innerVoiceSkill: "none",
              innerVoiceText: "",
            }),
          },
        },
      ],
    });

  const engine = createOpenRouterNpcEngine({
    apiKey: "sk-or-test-local",
    model: "openai/gpt-4o-mini",
    fetcher: badActionFetcher,
  });

  const res = await engine.respond(sampleRequest);
  assert.equal(res.source, "offline");
  assert.equal(res.fallback, "invalid-output");
  assert.equal(res.reply, respondOffline(sampleRequest).reply);

  const failEngine = createOpenRouterNpcEngine({
    apiKey: "sk-or-test-local",
    model: "openai/gpt-4o-mini",
    fetcher: async () => {
      throw new Error("network down");
    },
  });
  const down = await failEngine.respond(sampleRequest);
  assert.equal(down.source, "offline");
  assert.equal(down.fallback, "unavailable");
});
