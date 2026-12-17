import assert from "node:assert/strict";
import test from "node:test";
import { themes, tones, variants } from "../src/ai/contracts.ts";
import {
  createMockGameAi, generateMockCase, mockReply, restoreCase,
} from "../src/ai/mock.ts";
import { createOpenRouterGameAi, desktopGameAi } from "../src/main/ai.ts";

const seed = "dossie-offline-518";
const req = { seed, theme: "arquivo" };
const recipe = { version: 1, seed, theme: "arquivo", variant: 0, tone: "direto" };
const answer = (content, finishReason = "stop", extra = {}) => Response.json({
  id: "fake-completion", model: "fixture/model", created: 0, object: "chat.completion", system_fingerprint: null,
  choices: [{ index: 0, finish_reason: finishReason, message: { role: "assistant", content, ...extra } }],
});

test("mock padrão não invoca rede mesmo se uma chave estiver no ambiente", async (t) => {
  t.mock.method(globalThis, "fetch", () => { throw new Error("não deveria acessar a rede"); });
  const initial = process.env.OPENROUTER_API_KEY;
  process.env.OPENROUTER_API_KEY = "fixture-not-a-secret";
  try {
    const first = await desktopGameAi.generateCase(req);
    const next = await createMockGameAi().generateCase(req);
    assert.equal(first.source, "mock");
    assert.deepEqual(first, next);
    assert.deepEqual(restoreCase(JSON.parse(JSON.stringify(first.value.recipe))), first.value);
    assert.equal(globalThis.fetch.mock.callCount(), 0);
  } finally {
    if (initial === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = initial;
  }
});

test("dezenas de receitas reproduzem duas rotas, fontes distintas e verdade congelada", () => {
  const endings = new Set();
  const titles = new Set();
  const seeds = [seed, "a".repeat(48), "com_hifen-01", "SEMENTE", "outro-conjunto"];
  const ids = new Set();
  for (const seed of seeds) for (const theme of themes) for (const variant of variants) for (const tone of tones) {
    const args = { version: 1, seed, theme, variant, tone };
    const prepared = restoreCase(args);
    assert.ok(!ids.has(prepared.id));
    ids.add(prepared.id);
    endings.add(prepared.resolution.hypothesisId);
    titles.add(prepared.title);
    assert.equal(prepared.routes.length, 2);
    const overlaps = prepared.routes[0].evidenceIds.filter((id) => prepared.routes[1].evidenceIds.includes(id));
    assert.deepEqual(overlaps, []);
    assert.ok(prepared.timeline.every((entry, i, list) => i === 0 || list[i - 1].minute < entry.minute));
    assert.ok(prepared.timeline.every((entry) => prepared.characters.some(({ id }) => entry.actorId === id)));
    assert.ok(prepared.hypotheses.some(({ id }) => id === prepared.resolution.hypothesisId));
    const byId = new Map(prepared.evidence.map((item) => [item.id, item]));
    for (const item of prepared.evidence) {
      assert.ok(prepared.timeline.some(({ id }) => item.eventId === id));
      assert.ok(prepared.characters.some(({ id, knowledge }) => id === item.observerId && knowledge.includes(item.id)));
    }
    const witnesses = [];
    for (const route of prepared.routes) {
      assert.ok(route.evidenceIds.every((id) => byId.has(id)));
      const material = route.evidenceIds.find((id) => prepared.resolution.evidenceIds.includes(id));
      assert.equal(byId.get(material).eventId, prepared.resolution.eventId);
      witnesses.push(byId.get(material).observerId);
    }
    assert.notEqual(...witnesses);
    const reply = mockReply(prepared, { caseId: prepared.id, characterId: "plantao", intent: "evidence", evidenceIds: ["memoria-de-plantao"] });
    assert.deepEqual(reply.referencedEvidenceIds, ["memoria-de-plantao"]);
    assert.deepEqual(restoreCase(args), prepared);
    assert.throws(() => { prepared.timeline[0].minute = 0; }, TypeError);
    assert.throws(() => { prepared.evidence.push({}); }, TypeError);
    assert.throws(() => { prepared.recipe.tone = "direto"; }, TypeError);
  }
  assert.equal(endings.size, 3);
  assert.equal(titles.size, 18);
  assert.equal(ids.size, 90);
});

test("fala respeita o que o personagem viu e o que o jogador realmente mostrou", () => {
  const dossier = restoreCase(recipe);
  const question = { caseId: dossier.id, characterId: "relato", intent: "evidence" };
  const forged = structuredClone(dossier);
  forged.characters.find(({ id }) => id === "relato").knowledge.push("registro-de-mesa");
  const blocked = mockReply(forged, { ...question, evidenceIds: ["registro-de-mesa", "pista-inventada"] });
  assert.deepEqual(blocked.referencedEvidenceIds, []);
  assert.doesNotMatch(blocked.text, /Transferência/);
  const valid = mockReply(dossier, { ...question, evidenceIds: ["aviso-inicial", "aviso-inicial"] });
  assert.deepEqual(valid.referencedEvidenceIds, ["aviso-inicial"]);
  assert.throws(() => mockReply(dossier, { ...question, caseId: "outro-caso" }), /fora deste caso/);
  assert.throws(() => mockReply(dossier, { ...question, characterId: "fora" }), /fora deste caso/);
  assert.throws(() => mockReply(dossier, { ...question, playerText: "texto livre" }), /inválidos/);
  assert.throws(() => generateMockCase({ seed: " " }), /semente/);
  assert.throws(() => restoreCase({ ...recipe, version: 999 }), /incompatível/);
});

test("adaptador usa serialização do SDK mas só transporta dados sintéticos enumerados", async (t) => {
  t.mock.method(globalThis, "fetch", () => { throw new Error("não deveria acessar a rede"); });
  const seen = [];
  const ai = createOpenRouterGameAi({ apiKey: "fixture-not-a-secret", model: "fixture/model",
    fetcher: async (request) => {
      assert.equal(request.url, "https://openrouter.ai/api/v1/chat/completions");
      assert.equal(request.headers.get("authorization"), "Bearer fixture-not-a-secret");
      const body = await request.json();
      seen.push(body);
      return answer(body.response_format.json_schema.name === "case_recipe"
        ? '{"variant":2,"tone":"atmosferico"}'
        : '{"tone":"direto"}');
    },
  });
  const generated = await ai.generateCase(req);
  assert.equal(generated.source, "openrouter");
  assert.equal(generated.value.recipe.variant, 2);
  assert.equal(generated.value.resolution.hypothesisId, "consulta");
  const result = await ai.replyToCharacter(generated.value, {
    caseId: generated.value.id, characterId: "plantao", intent: "greeting",
  });
  assert.equal(result.source, "openrouter");
  assert.equal(result.value.text, "Pode falar. Estou no plantão.");
  assert.equal(seen.length, 2);
  for (const body of seen) {
    assert.equal(body.max_completion_tokens, 128);
    assert.equal(body.provider.require_parameters, true);
    assert.equal(body.provider.allow_fallbacks, false);
    assert.equal(body.provider.data_collection, "deny");
    assert.equal(body.response_format.json_schema.strict, true);
    assert.equal(body.response_format.json_schema.schema.additionalProperties, false);
    assert.equal(body.tools, undefined);
    assert.equal(body.plugins, undefined);
    assert.doesNotMatch(JSON.stringify(body), new RegExp(seed));
  }
  assert.deepEqual(JSON.parse(seen[1].messages[1].content), {
    theme: "arquivo", intent: "greeting", disposition: "neutral",
  });
  assert.equal(globalThis.fetch.mock.callCount(), 0);
});

test("saída livre, chave extra, término incompleto ou erro do SDK volta ao mock", async () => {
  const scenarios = [
    ["invalid-output", () => answer('{"variant":7,"tone":"direto"}')],
    ["invalid-output", () => answer('{"variant":1,"tone":"direto","fala":"texto"}')],
    ["invalid-output", () => answer('{"variant":1,"tone":"direto"}', "length")],
    ["invalid-output", () => answer('{"variant":1,"tone":"direto"}', "stop", { refusal: "recusado" })],
    ["invalid-output", () => answer("texto livre fora do contrato")],
    ["unavailable", () => { throw new TypeError("falha de rede fictícia"); }],
    ["unavailable", () => new Response("ocupado", { status: 503 })],
  ];
  for (const [reason, respond] of scenarios) {
    let tries = 0;
    const ai = createOpenRouterGameAi({
      apiKey: "fixture", model: "fixture/model",
      fetcher: async () => { tries++; return respond(); },
    });
    assert.deepEqual(await ai.generateCase(req), { source: "mock", fallback: reason, value: generateMockCase(req) });
    assert.equal(tries, 1);
  }
});
