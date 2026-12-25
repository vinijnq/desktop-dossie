import test from "node:test";
import assert from "node:assert/strict";
import { createMistralNpcEngine, createOpenRouterNpcEngine } from "../src/main/ai.ts";
import { executeInvestigatorTool } from "../src/ai/investigator-tools.ts";
import { leadText } from "../src/ai/investigator.ts";
import { maxInvestigatorToolRounds } from "../src/ai/npc-bridge-contract.ts";

const revision = "file_estacao-local_revisao.txt";
const publication = "file_estacao-local_publicacao.txt";
const statement = "Lia revisou a planilha às 22h36.";
const finalContent = JSON.stringify({
  tone: "reflect",
  focus: "",
  findings: [{ index: 0, quote: statement }],
});

const turn = {
  kind: "investigator",
  playerMessage: statement,
  history: [],
  sources: [revision],
};

function completion(provider, model, toolCall) {
  const message = toolCall
    ? {
        role: "assistant",
        content: null,
        tool_calls: [{
          id: "call-1",
          type: "function",
          ...(provider === "mistral" ? { index: 0 } : {}),
          function: {
            name: "iris_read_source",
            arguments: provider === "mistral" ? { index: 0 } : "{\"index\":0}",
          },
        }],
      }
    : { role: "assistant", content: finalContent };
  const base = {
    id: `chatcmpl-${provider}-${toolCall ? "tool" : "final"}`,
    object: "chat.completion",
    created: 1700000000,
    model,
    choices: [{ index: 0, finish_reason: toolCall ? "tool_calls" : "stop", message }],
  };
  return Response.json(provider === "mistral"
    ? { ...base, usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 } }
    : { ...base, system_fingerprint: null });
}

async function verifyProviderToolLoop(provider) {
  const requests = [];
  const model = provider === "mistral" ? "mistral-5-flash" : "mistralai/mistral-5-flash";
  const fetcher = async (input, init) => {
    const req = input instanceof Request ? input : new Request(input, init);
    const body = await req.json();
    requests.push(body);
    return completion(provider, body.model, requests.length === 1);
  };
  const options = { apiKey: "test-key", model, fetcher };
  const engine = provider === "mistral"
    ? createMistralNpcEngine(options)
    : createOpenRouterNpcEngine(options);
  const result = await engine.respond(turn);

  assert.equal(result.source, provider);
  assert.deepEqual(result.accepted, [revision]);
  assert.equal(requests.length, 2);
  assert.equal(requests[0].response_format, undefined);
  assert.equal(requests[1].response_format, undefined);
  assert.deepEqual(
    requests[0].tools.map((tool) => tool.function.name),
    ["iris_list_sources", "iris_search_sources", "iris_read_source"],
  );
  const initialPayload = JSON.parse(requests[0].messages[1].content);
  assert.equal(initialPayload.sources[0].index, 0);
  assert.equal(Object.hasOwn(initialPayload.sources[0], "text"), false);
  const toolMessage = requests[1].messages.find((message) => message.role === "tool");
  assert.ok(toolMessage);
  assert.equal(toolMessage.tool_call_id, "call-1");
  const toolResult = JSON.parse(toolMessage.content);
  assert.equal(toolResult.ok, true);
  assert.equal(toolResult.source.index, 0);
  assert.match(toolResult.source.text, /22h36/);
}

test("Íris tools list, search and read only the sources selected for the turn", () => {
  const listed = JSON.parse(executeInvestigatorTool({ ...turn, sources: [revision, publication] }, "iris_list_sources", {}));
  assert.equal(listed.ok, true);
  assert.deepEqual(listed.sources.map((source) => source.index), [0, 1]);

  const found = JSON.parse(executeInvestigatorTool(turn, "iris_search_sources", { query: "22h36" }));
  assert.equal(found.ok, true);
  assert.ok(found.results.length > 0);
  assert.equal(found.results[0].index, 0);
  assert.match(found.results[0].excerpt, /22h36/);

  const read = JSON.parse(executeInvestigatorTool(turn, "iris_read_source", { index: 0 }));
  assert.equal(read.ok, true);
  assert.match(read.source.text, /22h36/);

  const outside = JSON.parse(executeInvestigatorTool(turn, "iris_read_source", { index: 1 }));
  assert.equal(outside.ok, false);
  const unknown = JSON.parse(executeInvestigatorTool(turn, "iris_unknown", {}));
  assert.equal(unknown.ok, false);
});

test("OpenRouter Íris executes a tool call and sends the result back to the model", async () => {
  await verifyProviderToolLoop("openrouter");
});

test("Mistral Íris executes a tool call and sends the result back to the model", async () => {
  await verifyProviderToolLoop("mistral");
});

test("Íris tool loop stops at the round budget and falls back offline", async () => {
  const requests = [];
  const engine = createOpenRouterNpcEngine({
    apiKey: "test-key",
    model: "mistralai/mistral-5-flash",
    fetcher: async (input, init) => {
      const req = input instanceof Request ? input : new Request(input, init);
      const body = await req.json();
      requests.push(body);
      return completion("openrouter", body.model, true);
    },
  });
  const result = await engine.respond(turn);
  assert.equal(result.source, "offline");
  assert.equal(result.fallback, "unavailable");
  assert.equal(requests.length, maxInvestigatorToolRounds);
});

const finalResponse = (content) => Response.json({
  id: "final", object: "chat.completion", created: 1700000000, model: "mistralai/mistral-5-flash", system_fingerprint: null,
  choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: JSON.stringify(content) } }],
});

for (const provider of ["openrouter", "mistral"]) {
  test(`${provider} Íris still answers when the tool budget runs out`, async () => {
    const requests = [];
    const options = {
      apiKey: "test-key",
      model: provider === "mistral" ? "mistral-5-flash" : "mistralai/mistral-5-flash",
      fetcher: async (input, init) => {
        const req = input instanceof Request ? input : new Request(input, init);
        const body = await req.json();
        requests.push(body);
        return completion(provider, body.model, body.tool_choice !== "none");
      },
    };
    const engine = provider === "mistral" ? createMistralNpcEngine(options) : createOpenRouterNpcEngine(options);
    const result = await engine.respond(turn);
    assert.equal(result.source, provider);
    assert.deepEqual(result.accepted, [revision]);
    assert.equal(requests.length, maxInvestigatorToolRounds);
    assert.deepEqual(requests.map((r) => r.tool_choice), [...Array(maxInvestigatorToolRounds - 1).fill("auto"), "none"]);
  });
}

test("Íris leads use authored text and only documents from the turn", async () => {
  const ask = async (lead, extra = {}) => {
    const engine = createOpenRouterNpcEngine({
      apiKey: "test-key", model: "mistralai/mistral-5-flash",
      fetcher: async () => finalResponse({ tone: "discuss", focus: "", findings: [], lead }),
    });
    return (await engine.respond({ ...turn, initiative: true, playerMessage: "", sources: [revision, publication], ...extra })).lead;
  };
  const compare = await ask({ angle: "compare", sources: [0, 1] });
  assert.equal(leadText(compare), "Ponha “revisao.txt” ao lado de “publicacao.txt”. Onde os dois concordam e onde se contradizem?");
  const fallback = { angle: "reading", sources: [revision] };
  for (const bad of [undefined, "Lia está viva", { angle: "spoiler", sources: [0] }, { angle: "time", sources: [9] }, { angle: "compare", sources: [0, 0] }]) {
    assert.deepEqual(await ask(bad), fallback);
  }
  assert.equal(await ask(null), undefined);
  // Settled documents and repeated steps are skipped.
  assert.deepEqual(await ask({ angle: "time", sources: [0] }, { registered: [revision] }), { angle: "reading", sources: [publication] });
  assert.deepEqual(await ask({ angle: "compare", sources: [0, 1] }, { history: [{ from: "npc", text: leadText(compare) }] }), fallback);
});
