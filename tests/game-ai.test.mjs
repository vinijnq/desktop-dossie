import test from "node:test";
import assert from "node:assert/strict";
import {
  createMistralNpcEngine,
  createNpcEngine,
  createOpenRouterNpcEngine,
  desktopNpcEngine,
} from "../src/main/ai.ts";
import { respondOffline } from "../src/ai/npc-contracts.ts";
import {
  maxNpcAttachedClues,
  maxNpcElsewhere,
  maxNpcElsewhereConversations,
  maxNpcElsewhereEntryChars,
  maxNpcHistory,
  maxNpcHistoryEntryChars,
  maxNpcMessageChars,
  maxNpcReplyChars,
  maxNpcReplyTokens,
} from "../src/ai/npc-bridge-contract.ts";

const sampleRequest = {
  characterId: "joana",
  line: "lia_phone",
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
  assert.equal(requests[0].body.max_completion_tokens, maxNpcReplyTokens);

  // Íris answers through the same structured output and needs the same room.
  await engine.respond({ kind: "investigator", playerMessage: "Lia revisou a planilha.", history: [], sources: [] });
  assert.equal(requests[1].body.max_completion_tokens, maxNpcReplyTokens);
});

test("Mistral NPC adapter uses official SDK structured JSON output and validates allowedActions", async () => {
  const requests = [];
  const fakeFetcher = async (input, init) => {
    const req = input instanceof Request ? input : new Request(input, init);
    const body = JSON.parse(await req.text());
    requests.push({ url: req.url, body });
    return Response.json({
      id: "chatcmpl-mistral-test-1",
      object: "chat.completion",
      created: 1700000000,
      model: "mistral-5-flash",
      usage: { prompt_tokens: 100, completion_tokens: 50, total_tokens: 150 },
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

  const engine = createMistralNpcEngine({
    apiKey: "mistral-test-local",
    model: "mistral-5-flash",
    fetcher: fakeFetcher,
  });

  const res = await engine.respond(sampleRequest);
  assert.equal(res.source, "mistral");
  assert.equal(res.proposedAction, "reveal_marebaixa");
  assert.equal(res.innerVoice?.skill, "empatia");
  assert.equal(requests.length, 1);
  assert.equal(requests[0].body.response_format.type, "json_schema");
  assert.equal(requests[0].body.max_tokens, maxNpcReplyTokens);

  // Íris answers through the same structured output and needs the same room.
  await engine.respond({ kind: "investigator", playerMessage: "Lia revisou a planilha.", history: [], sources: [] });
  assert.equal(requests[1].body.max_tokens, maxNpcReplyTokens);
});

test("createNpcEngine factory dispatches to the correct provider", async () => {
  const openrouterEngine = createNpcEngine("openrouter", {
    apiKey: "sk-or-test",
    model: "openai/gpt-4o-mini",
    fetcher: async () => {
      throw new Error("should not be called");
    },
  });
  assert.ok(openrouterEngine);

  const mistralEngine = createNpcEngine("mistral", {
    apiKey: "mistral-test",
    model: "mistral-5-flash",
    fetcher: async () => {
      throw new Error("should not be called");
    },
  });
  assert.ok(mistralEngine);
});

test("A long but valid reply is trimmed instead of replaced by the offline line", async () => {
  const engine = createOpenRouterNpcEngine({
    apiKey: "sk-or-test-local",
    model: "openai/gpt-4o-mini",
    fetcher: async () => Response.json({
      id: "chatcmpl-long",
      object: "chat.completion",
      created: 1700000000,
      model: "openai/gpt-4o-mini",
      system_fingerprint: null,
      choices: [{
        index: 0,
        finish_reason: "stop",
        message: {
          role: "assistant",
          content: JSON.stringify({
            reply: "Fala baixo. ".repeat(maxNpcReplyChars),
            moodCue: "Tensa",
            proposedAction: "none",
            trustDelta: 0,
            suspicionDelta: 0,
            fearDelta: 0,
            innerVoiceSkill: "none",
            innerVoiceText: "",
          }),
        },
      }],
    }),
  });
  const res = await engine.respond(sampleRequest);
  assert.equal(res.source, "openrouter");
  assert.equal(res.reply.length, maxNpcReplyChars);
});

test("Mistral adapter also trims long replies", async () => {
  const engine = createMistralNpcEngine({
    apiKey: "mistral-test-local",
    model: "mistral-5-flash",
    fetcher: async () => Response.json({
      id: "chatcmpl-mistral-long",
      object: "chat.completion",
      created: 1700000000,
      model: "mistral-5-flash",
      usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
      choices: [{
        index: 0,
        finish_reason: "stop",
        message: {
          role: "assistant",
          content: JSON.stringify({
            reply: "Fala baixo. ".repeat(maxNpcReplyChars),
            moodCue: "Tensa",
            proposedAction: "none",
            trustDelta: 0,
            suspicionDelta: 0,
            fearDelta: 0,
            innerVoiceSkill: "none",
            innerVoiceText: "",
          }),
        },
      }],
    }),
  });
  const res = await engine.respond(sampleRequest);
  assert.equal(res.source, "mistral");
  assert.equal(res.reply.length, maxNpcReplyChars);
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

test("Mistral adapter rejects disallowed action IDs or provider errors and falls back safely to offline", async () => {
  const badActionFetcher = async () =>
    Response.json({
      id: "chatcmpl-mistral-test-2",
      object: "chat.completion",
      created: 1700000000,
      model: "mistral-5-flash",
      usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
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

  const engine = createMistralNpcEngine({
    apiKey: "mistral-test-local",
    model: "mistral-5-flash",
    fetcher: badActionFetcher,
  });

  const res = await engine.respond(sampleRequest);
  assert.equal(res.source, "offline");
  assert.equal(res.fallback, "invalid-output");
  assert.equal(res.reply, respondOffline(sampleRequest).reply);

  const failEngine = createMistralNpcEngine({
    apiKey: "mistral-test-local",
    model: "mistral-5-flash",
    fetcher: async () => {
      throw new Error("network down");
    },
  });
  const down = await failEngine.respond(sampleRequest);
  assert.equal(down.source, "offline");
  assert.equal(down.fallback, "unavailable");
});

test("native NPC event validates local turn shape and falls back on errors without secrets", async () => {
  const { createNpcHostListener, npcEventScript } = await import("../src/main/npc-bridge.ts");
  const calls = [];
  const emitted = [];
  const model = "openai/gpt-4o-mini";
  const host = createNpcHostListener(model, async (req, override) => {
    calls.push({ req, override });
    if (req.playerMessage === "falha simulada") throw new Error("private");
    return { ...respondOffline(req), reply: 'Mensagem com "aspas", nova\nlinha e acento.' };
  }, (message) => emitted.push(message));

  const event = (detail) => ({ data: { detail } });
  await host(event({ type: "dossie:npc-status" }));
  const status = emitted.pop();
  assert.equal(status.type, "dossie:npc-status");
  assert.equal(status.model, model);
  assert.equal(status.provider, "openrouter");

  for (const bad of [
    { request: { ...sampleRequest, characterId: "constructor" } },
    { request: { ...sampleRequest, phase: "amanhã" } },
    { request: sampleRequest, model: "bad model" },
    { request: { ...sampleRequest, history: [{ from: "system", text: "Not a local turn" }] } },
  ]) {
    await host(event({ type: "dossie:npc-turn", id: "test-1", ...bad }));
    assert.deepEqual(emitted.pop(), { type: "dossie:npc-turn", id: "test-1", response: null });
  }
  assert.equal(calls.length, 0);

  const playerMessage = "oi".repeat(maxNpcMessageChars);
  await host(event({
    type: "dossie:npc-turn", id: "test-2", model,
    request: { ...sampleRequest, playerMessage, apiKey: "not forwarded" },
  }));
  assert.equal(calls.length, 1);
  assert.equal(calls[0].req.playerMessage.length, maxNpcMessageChars);
  assert.equal(Object.hasOwn(calls[0].req, "apiKey"), false);
  assert.equal(calls[0].override, model);

  const result = emitted.pop();
  let delivered;
  const window = { dispatchEvent: (event) => { delivered = event; } };
  new Function("window", npcEventScript(result))(window);
  assert.equal(delivered.type, "dossie:npc-reply");
  assert.deepEqual(delivered.detail, result);

  await host(event({
    type: "dossie:npc-turn", id: "test-3",
    request: { ...sampleRequest, playerMessage: "falha simulada" },
  }));
  assert.deepEqual(emitted.pop(), { type: "dossie:npc-turn", id: "test-3", response: null });
});

test("AI bridge accepts very large contexts and enforces the shared higher caps", async () => {
  const { readNpcTurnRequest } = await import("../src/main/npc-bridge.ts");
  const longText = (size) => "x".repeat(size + 1);
  const request = readNpcTurnRequest({
    ...sampleRequest,
    playerMessage: longText(maxNpcMessageChars),
    attachedClues: Array.from({ length: maxNpcAttachedClues + 10 }, (_, i) => `clue_${i}`),
    history: Array.from({ length: maxNpcHistory + 10 }, () => ({
      from: "player",
      text: longText(maxNpcHistoryEntryChars),
    })),
    elsewhere: Array.from({ length: maxNpcElsewhereConversations + 2 }, () => ({
      line: "detetive",
      history: Array.from({ length: maxNpcElsewhere + 2 }, () => ({
        from: "npc",
        text: longText(maxNpcElsewhereEntryChars),
      })),
    })),
  });

  assert.ok(request);
  assert.equal(request.playerMessage.length, maxNpcMessageChars);
  assert.equal(request.attachedClues.length, maxNpcAttachedClues);
  assert.equal(request.history.length, maxNpcHistory);
  assert.equal(request.history[0].text.length, maxNpcHistoryEntryChars);
  assert.equal(request.elsewhere.length, maxNpcElsewhereConversations);
  assert.equal(request.elsewhere[0].history.length, maxNpcElsewhere);
  assert.equal(request.elsewhere[0].history[0].text.length, maxNpcElsewhereEntryChars);
});

test("a lost native turn falls back exactly once and does not freeze the campaign dialogue", async () => {
  const { Game } = await import("../src/kernel.ts");
  const game = new Game("forense");
  game.startCampaign();
  const before = game.npcs.helena.messages.length;
  const response = await game.sendFreeMessage("helena", "Sobre o relatório do jornal", {
    engine: { async respond() { throw new Error("Falha de transporte"); } },
  });
  assert.equal(response.source, "offline");
  assert.equal(response.fallback, "unavailable");
  assert.equal(game.npcs.helena.messages.length, before + 2);
});
