import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../src/kernel.ts";
import { characterMap, dialogueChecksCatalog } from "../src/case/characters.ts";
import {
  lineContact,
  mailAliasesCatalog,
  mailLine,
  remoteDevicesCatalog,
} from "../src/case/devices.ts";
import { respondOffline } from "../src/ai/npc-contracts.ts";
import { readNpcTurnRequest } from "../src/main/npc-bridge.ts";
import { createOpenRouterNpcEngine } from "../src/main/ai.ts";

const start = (archetype = "camaleao") => {
  const g = new Game(archetype);
  g.startCampaign(archetype, () => 0.5);
  return g;
};

const everyLine = [
  ...remoteDevicesCatalog.map((d) => [d.id, d.contacts]),
  ...mailAliasesCatalog.map((a) => [mailLine(a.id), a.recipients]),
];

test("each line keeps its own history, stance and unread state for the same person", async () => {
  const g = start();
  g.ownedTools.add("correio");
  g.unlockedNpcs.add("mauro");
  assert.equal(g.npcs.joana.messages.length, 0, "Joana never wrote to the investigator");
  assert.ok(g.thread("lia_phone", "joana").messages.some((m) => m.from === "owner"));

  const own = structuredClone(g.npcs.mauro);
  const phone = structuredClone(g.thread("lia_phone", "mauro"));
  await g.sendFreeMessage("mauro", "Preciso do registro do seu turno.", {
    line: "mail:compliance",
    subject: "Nota 07",
  });
  assert.deepEqual(g.npcs.mauro, own);
  assert.deepEqual(g.thread("lia_phone", "mauro"), phone);
  const mail = g.thread("mail:compliance", "mauro").messages;
  assert.deepEqual(mail.map((m) => m.subject), ["Nota 07", "Re: Nota 07"]);
});

test("a reply sees only the history of its own line, without the message being answered", () => {
  const g = start();
  g.prepareFreeMessage("helena", "SEGREDO DA MINHA LINHA");
  const { req } = g.prepareFreeMessage("helena", "Oi, Helena", { line: "lia_phone" });
  assert.equal(req.line, "lia_phone");
  assert.equal(req.history.some((m) => m.text.includes("SEGREDO")), false);
  assert.equal(req.history.some((m) => m.text === "Oi, Helena"), false);
  assert.ok(req.history.some((m) => m.from === "owner"));
});

test("locked machines and forged mail are refused by the kernel, not only by the UI", () => {
  const g = start("forense");
  assert.equal(g.prepareFreeMessage("sergio", "Oi", { line: "mauro_session" }), null);
  assert.equal(g.prepareFreeMessage("sergio", "Oi", { line: "mail:compliance" }), null);
  assert.equal(g.prepareFreeMessage("rui", "Oi", { line: "lia_phone" }), null);
  assert.equal(g.startDialogueCheck("chk_joana_impersonate").ok, false);
  g.ownedTools.add("correio");
  assert.equal(g.startDialogueCheck("chk_sergio_phish", "mail:helena").ok, false);
  assert.equal(g.startDialogueCheck("chk_sergio_phish", "mail:compliance").ok, true);
});

test("a burned disguise closes one line and leaves the others open", () => {
  const g = start();
  g.attemptDialogueCheck("chk_joana_impersonate", "lia_phone", () => 0);
  const phone = g.thread("lia_phone", "joana");
  assert.equal(phone.blocked, true);
  assert.equal(phone.messages.at(-1).from, "system");
  assert.equal(g.prepareFreeMessage("joana", "Espera", { line: "lia_phone" }), null);
  assert.equal(g.npcs.joana.blocked, false);
  assert.equal(g.attemptDialogueCheck("chk_joana_honest", "detetive", () => 0.99).ok, true);
});

test("suspicion at its limit burns a disguise, unless the investigator came clean", async () => {
  const g = start();
  g.thread("lia_phone", "mauro").suspicion = 99;
  await g.sendFreeMessage("mauro", "oi", { line: "lia_phone" });
  assert.equal(g.thread("lia_phone", "mauro").blocked, true);

  g.attemptDialogueCheck("chk_joana_honest", "lia_phone", () => 0);
  const joana = g.thread("lia_phone", "joana");
  assert.equal(joana.revealed, true);
  assert.equal(g.checksOn("lia_phone", "joana").some((c) => c.id === "chk_joana_impersonate"), false);
  joana.suspicion = 99;
  const { req } = g.prepareFreeMessage("joana", "oi", { line: "lia_phone" });
  assert.equal(req.identityRevealed, true);
  g.commitFreeMessageReply("joana", req, { ...respondOffline(req), suspicionDelta: 30 });
  assert.equal(joana.blocked, false);
});

test("the model can only end a conversation it already distrusts", () => {
  const g = start();
  const reply = (suspicion) => {
    const state = g.thread("lia_phone", "joana");
    state.suspicion = suspicion;
    const { req } = g.prepareFreeMessage("joana", "oi", { line: "lia_phone" });
    g.commitFreeMessageReply("joana", req, {
      source: "openrouter", reply: "Tchau.", moodCue: "", proposedAction: "block_user",
      trustDelta: 0, suspicionDelta: 0, fearDelta: 0,
    });
    return state.blocked;
  };
  assert.equal(reply(40), false);
  assert.equal(reply(80), true);
});

test("catalogs: every contact answers offline, every check names a reachable line", () => {
  const ids = new Set();
  for (const [line, contacts] of everyLine) {
    for (const contact of contacts) {
      for (const m of contact.history ?? []) {
        assert.equal(ids.has(m.id), false, m.id);
        ids.add(m.id);
      }
      const request = {
        line, characterId: contact.character, playerMessage: "zzz", attachedClues: [],
        day: 1, phase: "Noite", trust: 30, suspicion: 30, fear: 30, history: [],
      };
      const generic = respondOffline({ ...request, line: "detetive" }).reply;
      assert.notEqual(respondOffline(request).reply, generic, `${line}/${contact.character}`);
      const { proposedAction } = respondOffline(request);
      if (proposedAction) assert.ok(characterMap[contact.character].allowedActions.includes(proposedAction));
      assert.ok(readNpcTurnRequest(request));
    }
  }
  assert.equal(readNpcTurnRequest({
    line: "lia_phone", characterId: "rui", playerMessage: "oi", attachedClues: [],
    day: 1, phase: "Noite", trust: 1, suspicion: 1, fear: 1, history: [],
  }), null);
  for (const chk of dialogueChecksCatalog) {
    const offered = chk.lines ?? ["detetive"];
    for (const line of offered) {
      if (line !== "detetive") assert.ok(lineContact(line, chk.character), `${chk.id} ${line}`);
    }
    for (const mod of chk.modifiers) if (mod.line) assert.ok(offered.includes(mod.line), chk.id);
  }
});

test("the model is told who it believes is writing, and gets the whole conversation", async () => {
  let body;
  const engine = createOpenRouterNpcEngine({
    apiKey: "sk-or-test-local",
    model: "openai/gpt-4o-mini",
    fetcher: async (input, init) => {
      body = JSON.parse(await new Request(input, init).text());
      return new Response("{}", { status: 500 });
    },
  });
  const g = start();
  const { req } = g.prepareFreeMessage("mauro", "Oi", { line: "lia_phone" });
  await engine.respond(req);
  const [system, user] = body.messages.map((m) => m.content);
  assert.match(system, /QUEM ESTÁ ESCREVENDO PARA VOCÊ: Lia Vidal/);
  assert.match(system, /NÃO sabe que é um impostor/);
  const payload = JSON.parse(user);
  assert.equal(payload.remetente, "Lia Vidal");
  assert.equal(payload.historicoDaConversa.length, 6);
  assert.deepEqual(new Set(payload.historicoDaConversa.map((m) => m.de)), new Set(["Mauro", "Lia Vidal"]));
  assert.ok(payload.anotacoesDoInvestigador[0].startsWith("Lia Vidal:"));
});

test("threads survive a checkpoint, and old shared histories are split by line", async () => {
  const g = start();
  await g.sendFreeMessage("joana", "Jo?", { line: "lia_phone" });
  const restored = Game.resume(g.checkpoint());
  assert.deepEqual(restored.threads, g.threads);

  const old = JSON.parse(g.checkpoint());
  delete old.threads;
  const m = (id, from, device, extra = {}) => ({ id, from, device, time: "Dia 1", text: id, ...extra });
  old.npcs.joana = {
    trust: 44, suspicion: 50, fear: 60, blocked: true, unread: false,
    messages: [m("joa-past-1", "lia_past", "lia_phone"), m("u1", "player", "lia_phone"), m("n1", "npc", "lia_phone")],
  };
  old.npcs.sergio.messages = [
    m("s1", "npc", "detetive"),
    m("s2", "player", "detetive", { spoofedSender: "compliance@linhaclara.sb" }),
    m("s3", "npc", "detetive"),
    m("s4", "player", "detetive"),
    m("s5", "npc", "detetive"),
  ];
  const split = Game.resume(JSON.stringify(old));
  const phone = split.thread("lia_phone", "joana");
  assert.equal(phone.trust, 44);
  assert.equal(phone.blocked, true);
  assert.deepEqual(phone.messages.slice(-2).map((x) => x.id), ["u1", "n1"]);
  assert.equal(phone.messages.filter((x) => x.id === "joa-past-1").length, 1);
  assert.equal(split.npcs.joana.blocked, false);
  assert.deepEqual(split.npcs.sergio.messages.map((x) => x.id), ["s1", "s4", "s5"]);
  assert.deepEqual(split.thread("mail:compliance", "sergio").messages.map((x) => x.id), ["s2", "s3"]);
});

async function promptFor(req) {
  let body;
  await createOpenRouterNpcEngine({
    apiKey: "sk-or-test-local",
    model: "openai/gpt-4o-mini",
    fetcher: async (input, init) => {
      body = JSON.parse(await new Request(input, init).text());
      return new Response("{}", { status: 500 });
    },
  }).respond(readNpcTurnRequest(JSON.parse(JSON.stringify(req))));
  return { system: body.messages[0].content, payload: JSON.parse(body.messages[1].content) };
}

test("a character remembers other conversations as other people, without opening locked machines", async () => {
  const g = start();
  await g.sendFreeMessage("joana", "Sou o investigador.");
  await g.sendFreeMessage("joana", "Jo, sou eu.", { line: "lia_phone" });
  const { req } = g.prepareFreeMessage("joana", "Oi de novo", { line: "lia_phone" });
  assert.equal(Object.keys(g.threads).some((key) => key.startsWith("mauro_session")), false);

  const { payload } = await promptFor(req);
  const own = payload.outrasConversasSuas.find((c) => c.com.startsWith("O investigador"));
  assert.ok(own.mensagens.some((m) => m.texto === "Sou o investigador."));
  assert.ok(payload.outrasConversasSuas.some((c) => c.com.startsWith("Mauro Costa")));
  assert.equal(JSON.stringify(own).includes("Jo, sou eu."), false);
  assert.ok(payload.historicoDaConversa.some((m) => m.texto === "Jo, sou eu." && m.de === "Lia Vidal"));
});

test("the briefing follows the calendar and only tells people what they lived", async () => {
  const g = start();
  const ask = (id) => promptFor(g.prepareFreeMessage(id, "oi").req);
  g.flags.add("viana_bribe_available");
  const early = await ask("dario");
  assert.doesNotMatch(early.system, /rajada serial/);
  assert.equal(early.payload.noticiasPublicas.length, 1);
  assert.deepEqual((await ask("mauro")).payload.acontecimentos, []);
  assert.equal((await ask("viana")).payload.acontecimentos.length, 1);
  g.day = 5;
  const late = await ask("dario");
  assert.match(late.system, /rajada serial/);
  assert.equal(late.payload.noticiasPublicas.length, 5);
  assert.deepEqual((await ask("lia")).payload.noticiasPublicas, []);
});

test("the host drops unknown events and rejects conversations the character could not have had", () => {
  const { req } = start().prepareFreeMessage("joana", "oi");
  assert.deepEqual(readNpcTurnRequest({ ...req, events: ["constructor", "joana_ally"] }).events, ["joana_ally"]);
  for (const line of ["corvo_burner", "detetive", "nope"]) {
    assert.equal(readNpcTurnRequest({ ...req, elsewhere: [{ line, history: [] }] }), null, line);
  }
});
