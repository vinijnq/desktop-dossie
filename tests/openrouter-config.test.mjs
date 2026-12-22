import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import test from "node:test";
import {
  isOpenRouterApiKey,
  npcBridgeConfig,
  npcBridgeStatus,
  npcBridgeTest,
  openRouterModelPresets,
} from "../src/ai/npc-bridge-contract.ts";
import { testOpenRouterConnection } from "../src/main/ai.ts";
import { createNpcHostListener } from "../src/main/npc-bridge.ts";
import { respondOffline } from "../src/ai/npc-contracts.ts";
import { createPlayServer } from "../scripts/play.mjs";

const sampleTurn = {
  characterId: "helena",
  deviceId: "detetive",
  playerMessage: "Onde a Lia deixou o celular reserva?",
  attachedClues: [],
  day: 1,
  phase: "Manhã",
  trust: 40,
  suspicion: 20,
  fear: 15,
  history: [],
};

test("OpenRouter presets and key validator enforce safe shapes", () => {
  assert.ok(openRouterModelPresets.length >= 4);
  for (const preset of openRouterModelPresets) {
    assert.match(preset.id, /^[a-z0-9_.-]+\/[a-z0-9_.:-]+$/i);
  }
  assert.equal(isOpenRouterApiKey("sk-or-v1-valid-key-123456"), true);
  assert.equal(isOpenRouterApiKey("short"), false);
  assert.equal(isOpenRouterApiKey("sk-or-v1 with space"), false);
  assert.equal(isOpenRouterApiKey(""), false);
});

test("testOpenRouterConnection reports latency on success and clear errors without leaking the key", async () => {
  const secretKey = "sk-or-v1-super-secret-do-not-leak-9999";
  const okResult = await testOpenRouterConnection({
    apiKey: secretKey,
    model: "openai/gpt-4o-mini",
    fetcher: async () =>
      Response.json({
        id: "chatcmpl-ping-1",
        object: "chat.completion",
        created: 1700000000,
        model: "openai/gpt-4o-mini",
        system_fingerprint: null,
        choices: [
          {
            index: 0,
            finish_reason: "stop",
            message: { role: "assistant", content: "OK" },
          },
        ],
      }),
  });
  assert.equal(okResult.ok, true);
  assert.equal(okResult.model, "openai/gpt-4o-mini");
  assert.ok(typeof okResult.latencyMs === "number" && okResult.latencyMs >= 1);
  assert.equal(okResult.message.includes(secretKey), false);

  const authFail = await testOpenRouterConnection({
    apiKey: secretKey,
    model: "openai/gpt-4o-mini",
    fetcher: async () => new Response("Unauthorized: " + secretKey, { status: 401 }),
  });
  assert.equal(authFail.ok, false);
  assert.match(authFail.message, /401\/403/);
  assert.equal(authFail.message.includes(secretKey), false);

  const badModel = await testOpenRouterConnection({
    apiKey: secretKey,
    model: "invalid model",
  });
  assert.equal(badModel.ok, false);
  assert.match(badModel.message, /provedor\/modelo/);
});

test("configurable native NPC host updates runtime config and tests connection without exposing keys", async () => {
  let storedKey = null;
  let storedModel = "openai/gpt-4o-mini";
  const emitted = [];

  const host = createNpcHostListener(
    storedModel,
    async (req) => respondOffline(req),
    (msg) => emitted.push(msg),
    {
      getStatus: () => ({
        model: storedModel,
        hasApiKey: Boolean(storedKey),
        hasEnvKey: false,
      }),
      setConfig: ({ apiKey, model }) => {
        if (apiKey === null) storedKey = null;
        else if (apiKey) storedKey = apiKey;
        if (model) storedModel = model;
        return {
          model: storedModel,
          hasApiKey: Boolean(storedKey),
          hasEnvKey: false,
        };
      },
      testConnection: async ({ apiKey, model }) => ({
        ok: Boolean(apiKey || storedKey),
        model: model || storedModel,
        message: "Ping OK",
        latencyMs: 42,
      }),
    },
  );

  const send = (detail) => host({ data: { detail } });
  await send({ type: npcBridgeStatus });
  const initStatus = emitted.pop();
  assert.deepEqual(initStatus, {
    type: npcBridgeStatus,
    model: "openai/gpt-4o-mini",
    hasApiKey: false,
    hasEnvKey: false,
    configurable: true,
  });

  await send({
    type: npcBridgeConfig,
    apiKey: "sk-or-v1-user-key-987654",
    model: "anthropic/claude-3.5-haiku",
  });
  const updatedStatus = emitted.pop();
  assert.equal(updatedStatus.hasApiKey, true);
  assert.equal(updatedStatus.model, "anthropic/claude-3.5-haiku");
  assert.equal(JSON.stringify(updatedStatus).includes("sk-or-v1-user-key-987654"), false);

  await send({ type: npcBridgeTest, id: "ping-1", model: "anthropic/claude-3.5-haiku" });
  const testReply = emitted.pop();
  assert.equal(testReply.ok, true);
  assert.equal(testReply.latencyMs, 42);

  await send({ type: npcBridgeConfig, apiKey: null });
  const clearedStatus = emitted.pop();
  assert.equal(clearedStatus.hasApiKey, false);
});

test("scripts/play.mjs local server serves assets, patches CSP safely, guards origins, and bridges OpenRouter", async () => {
  const dir = mkdtempSync(join(tmpdir(), "dossie-play-test-"));
  const fakeBundle = join(dir, "index.js");
  writeFileSync(fakeBundle, "console.log('bundle');");

  const capturedHeaders = [];
  const mockFetcher = async (input, init) => {
    const req = input instanceof Request ? input : new Request(input, init);
    const body = JSON.parse(await req.text());
    capturedHeaders.push({
      auth: req.headers.get("authorization"),
      model: body.model,
    });
    const isStructured = body.response_format?.type === "json_schema";
    return Response.json({
      id: "chatcmpl-local-play",
      object: "chat.completion",
      created: 1700000000,
      model: body.model,
      system_fingerprint: null,
      choices: [
        {
          index: 0,
          finish_reason: "stop",
          message: {
            role: "assistant",
            content: isStructured
              ? JSON.stringify({
                  reply: "Ela deixou o aparelho reserva na redação antes da meia-noite.",
                  moodCue: "Voz tensa, mas direta.",
                  proposedAction: "none",
                  trustDelta: 4,
                  suspicionDelta: 0,
                  fearDelta: 0,
                  innerVoiceSkill: "logica",
                  innerVoiceText: "O horário bate com o boletim do cais.",
                })
              : "OK",
          },
        },
      ],
    });
  };

  const server = createPlayServer({
    bundlePath: fakeBundle,
    env: {},
    fetcher: mockFetcher,
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Serves patched index.html with local bridge meta and self connect-src
    const htmlRes = await fetch(baseUrl + "/");
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /connect-src 'self'/);
    assert.match(html, /name="dossie-local-bridge" content="1"/);

    // 2. Serves bundle & static portrait asset, rejects traversal
    const jsRes = await fetch(baseUrl + "/index.js");
    assert.equal(jsRes.status, 200);
    const imgRes = await fetch(baseUrl + "/assets/portrait_helena.jpg");
    assert.equal(imgRes.status, 200);
    assert.equal(imgRes.headers.get("content-type"), "image/jpeg");
    const badPathRes = await fetch(baseUrl + "/../package.json");
    assert.equal(badPathRes.status, 404);

    // 3. Status endpoint reports local-server without leaking keys
    const statusRes = await fetch(baseUrl + "/api/openrouter/status");
    assert.equal(statusRes.status, 200);
    const statusJson = await statusRes.json();
    assert.equal(statusJson.mode, "local-server");
    assert.equal(statusJson.hasEnvKey, false);
    assert.equal(statusJson.defaultModel, "mistralai/mistral-5-nano");

    // 4. Rejects cross-origin POST attempts
    const foreignRes = await fetch(baseUrl + "/api/openrouter/test", {
      method: "POST",
      headers: {
        Origin: "https://evil.example",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: "openai/gpt-4o-mini" }),
    });
    assert.equal(foreignRes.status, 403);

    // 5. Connection test uses header key + chosen model
    const testRes = await fetch(baseUrl + "/api/openrouter/test", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-OpenRouter-Key": "sk-or-v1-browser-test-key",
      },
      body: JSON.stringify({ model: "google/gemini-2.5-flash" }),
    });
    assert.equal(testRes.status, 200);
    const testJson = await testRes.json();
    assert.equal(testJson.ok, true);
    assert.equal(testJson.model, "google/gemini-2.5-flash");

    // 6. NPC endpoint bridges OpenRouter when key provided, and falls back offline without key
    const npcLiveRes = await fetch(baseUrl + "/api/npc", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-OpenRouter-Key": "sk-or-v1-browser-test-key",
      },
      body: JSON.stringify({
        model: "anthropic/claude-3.5-haiku",
        request: sampleTurn,
      }),
    });
    assert.equal(npcLiveRes.status, 200);
    const npcLiveJson = await npcLiveRes.json();
    assert.equal(npcLiveJson.response.source, "openrouter");
    assert.equal(capturedHeaders.at(-1).model, "anthropic/claude-3.5-haiku");
    assert.equal(capturedHeaders.at(-1).auth, "Bearer sk-or-v1-browser-test-key");

    const npcOfflineRes = await fetch(baseUrl + "/api/npc", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "openai/gpt-4o-mini", request: sampleTurn }),
    });
    assert.equal(npcOfflineRes.status, 200);
    const npcOfflineJson = await npcOfflineRes.json();
    assert.equal(npcOfflineJson.response.source, "offline");
    assert.equal(npcOfflineJson.response.fallback, "unavailable");
  } finally {
    await new Promise((resolve) => server.close(resolve));
    rmSync(dir, { recursive: true, force: true });
  }
});
