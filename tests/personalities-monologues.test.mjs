import assert from "node:assert/strict";
import test from "node:test";
import { Game } from "../src/kernel.ts";
import { archetypes } from "../src/rpg/skills.ts";
import { createOpenRouterNpcEngine } from "../src/main/ai.ts";

test("all 4 absurd archetypes provide distinct starting loadouts, personal dossiers, perks, and flaws", async () => {
  // Forense: starts with exifscope, gets +2 logica/forense at 2+ clues, small-talk suspicion flaw
  const forense = new Game("forense");
  forense.startCampaign("forense");
  assert.equal(forense.ownedTools.has("exifscope"), true);
  const forenseFile = forense.machines["estacao-local"].state.disk.find((f) => f.name === "sobre-mim-sala-304.txt");
  assert.ok(forenseFile && forenseFile.content.includes("clipes galvanizados"));
  const beforeLogica = forense.getSkill("logica");
  forense.unlockClue("censo_2021", false);
  assert.equal(forense.getSkill("logica"), beforeLogica + 2);
  const suspBefore = forense.npcs.helena.suspicion;
  await forense.sendFreeMessage("helena", "oi tudo bem", { attachedClues: [] });
  assert.ok(forense.npcs.helena.suspicion >= suspBefore + 3);

  // Fantasma: starts with traco, codigo_sujo available, extra coffee, Night boost & Morning social penalty
  const fantasma = new Game("fantasma");
  fantasma.startCampaign("fantasma");
  assert.equal(fantasma.ownedTools.has("traco"), true);
  assert.equal(fantasma.thoughts.codigo_sujo.status, "available");
  assert.equal(fantasma.consumables.cafe_cais, 3);
  const morningEmpatia = fantasma.getSkill("empatia");
  const morningIntrusao = fantasma.getSkill("intrusao");
  fantasma.advancePhase("tarde", false);
  assert.equal(fantasma.getSkill("empatia"), morningEmpatia + 1);
  fantasma.advancePhase("noite", false);
  assert.equal(fantasma.getSkill("intrusao"), morningIntrusao + 2);

  // Camaleão: starts with correio, mascara_alheia available, 20% shop discount, +2 disguise bonus, ego penalty on fail
  const camaleao = new Game("camaleao");
  camaleao.startCampaign("camaleao");
  assert.equal(camaleao.ownedTools.has("correio"), true);
  assert.equal(camaleao.thoughts.mascara_alheia.status, "available");
  assert.equal(camaleao.getEffectivePrice(500), 400);
  camaleao.activeDevice = "lia_phone";
  const mods = camaleao.getCheckModifiers("chk_joana_impersonate");
  assert.ok(mods.modifiers.some((m) => m.label.includes("Palco de Mil Rostos")));
  const moraleBeforeFail = camaleao.morale;
  camaleao.attemptDialogueCheck("chk_joana_impersonate", false, () => 0); // snake eyes -> fail (-1 check + -1 ego flaw)
  assert.equal(camaleao.morale, moraleBeforeFail - 2);

  // Quebrado: starts with quatorze_enchente, uisque_barato, +10% initial heat (15%), community gig bonus
  const quebrado = new Game("quebrado");
  quebrado.startCampaign("quebrado");
  assert.equal(quebrado.thoughts.quatorze_enchente.status, "available");
  assert.equal(quebrado.consumables.uisque_barato, 1);
  assert.equal(quebrado.heat, 15);
  const quebradoFile = quebrado.machines["estacao-local"].state.disk.find((f) => f.name === "sobre-mim-sala-304.txt");
  assert.ok(quebradoFile && quebradoFile.content.includes("00419-2021"));
});

test("interactive Disco Elysium inner monologues open, resolve rewards & memories, and persist in checkpoints", () => {
  for (const arch of archetypes) {
    const game = new Game(arch.id);
    game.startCampaign(arch.id);
    assert.ok(game.queuedMonologues.includes(`mono_awake_${arch.id}`));
    const mono = game.openMonologue();
    assert.ok(mono && mono.id === `mono_awake_${arch.id}`);
    assert.ok(mono.lines.length >= 3);
    assert.ok(mono.choices.length >= 2);

    const xpBefore = game.xp;
    const res = game.resolveMonologue(mono.choices[0].id);
    assert.equal(res.ok, true);
    assert.equal(game.activeMonologue, null);
    assert.ok(game.seenMonologues.has(mono.id));
    assert.ok(game.xp > xpBefore);
    assert.equal(game.personalMemories.length, 1);

    // Persists cleanly through checkpoint/resume
    const restored = Game.resume(game.checkpoint());
    assert.ok(restored);
    assert.equal(restored.seenMonologues.has(mono.id), true);
    assert.deepEqual(restored.personalMemories, game.personalMemories);
  }
});

test("OpenRouter AI adapter injects the player's absurd archetype persona into the system prompt", async () => {
  let capturedSystem = "";
  const engine = createOpenRouterNpcEngine({
    apiKey: "sk-or-v1-persona-test-key",
    model: "mistralai/mistral-5-nano",
    fetcher: async (input, init) => {
      const req = input instanceof Request ? input : new Request(input, init);
      const body = JSON.parse(await req.text());
      capturedSystem = body.messages[0].content;
      return Response.json({
        id: "chatcmpl-persona",
        object: "chat.completion",
        created: 1700000000,
        model: "mistralai/mistral-5-nano",
        system_fingerprint: null,
        choices: [
          {
            index: 0,
            finish_reason: "stop",
            message: {
              role: "assistant",
              content: JSON.stringify({
                reply: "Olha, ator ou não, a Lia sumiu de verdade.",
                moodCue: "Impaciência seca.",
                proposedAction: "none",
                trustDelta: 0,
                suspicionDelta: 0,
                fearDelta: 0,
                innerVoiceSkill: "camaleao",
                innerVoiceText: "Ela claramente não assistiu O Robalo de Sartre.",
              }),
            },
          },
        ],
      });
    },
  });

  const res = await engine.respond({
    characterId: "helena",
    deviceId: "detetive",
    archetype: "camaleao",
    playerMessage: "Deixa comigo, vou entrar no personagem.",
    attachedClues: [],
    day: 1,
    phase: "Manhã",
    trust: 40,
    suspicion: 20,
    fear: 10,
    history: [],
  });
  assert.equal(res.source, "openrouter");
  assert.match(capturedSystem, /O Ator Falido de 14 CPFs Emocionais/);
});
