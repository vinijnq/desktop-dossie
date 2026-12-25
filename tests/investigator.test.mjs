import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../src/kernel.ts";
import { createNpcHostListener, readNpcTurnRequest } from "../src/main/npc-bridge.ts";
import { createOpenRouterNpcEngine } from "../src/main/ai.ts";
import {
  initiativeCooldownMs,
  initiativeReadingMs,
  maxInvestigatorHistory,
  maxInvestigatorSources,
  maxNpcHistoryEntryChars,
  maxNpcMessageChars,
} from "../src/ai/npc-bridge-contract.ts";

const revision = "file_estacao-local_revisao.txt";
const publication = "file_estacao-local_publicacao.txt";
const statement = "Lia revisou a planilha às 22h36.";

test("Browsing never awards evidence, and Íris only checks examined sources", async () => {
  const g = new Game("forense");
  g.startCampaign();
  const xp = g.xp;
  const before = [...g.discoveredClues];
  g.visitWebsite("nautica-dantas.sb");
  g.visitWebsite("clima-farol.sb");
  g.execute("estacao-local", "cat revisao.txt");
  g.readServerFile("estacao-local", "post-despedida-2347.eml");
  assert.deepEqual([...g.discoveredClues], before);
  assert.equal(g.xp, xp);
  for (const text of ["Lia revisou a planilha?", "Lia não revisou a planilha", "Lia", "Plantão-2 publicou a nota"]) {
    assert.deepEqual(await g.discuss(text, [revision, publication]), []);
  }
  assert.deepEqual(await g.discuss(statement, [revision]), ["revisao.txt"]);
  const after = g.xp;
  assert.deepEqual(await g.discuss(statement, [revision]), []);
  assert.equal(g.xp, after);
  const restored = Game.resume(g.checkpoint());
  assert.deepEqual(restored.investigatorHistory, g.investigatorHistory);
  assert.deepEqual(restored.examined, g.examined);
});

test("The AI sees selected public text only. Quotes and indices must belong to this turn", async () => {
  const g = new Game("forense");
  g.startCampaign();
  g.readServerFile("estacao-local", "revisao.txt");
  g.readServerFile("estacao-local", "publicacao.txt");
  const requests = [];
  const engine = createOpenRouterNpcEngine({
    model: "openai/gpt-4o-mini", apiKey: "sk-test",
    fetcher: async (input, init) => {
      const req = input instanceof Request ? input : new Request(input, init);
      requests.push(await req.json());
      return Response.json({
        id: "test", system_fingerprint: null, object: "chat.completion", created: 1700000000, model: "openai/gpt-4o-mini",
        choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: JSON.stringify({
          tone: "reflect", focus: "Lia revisou", findings: [
            { index: 0, quote: statement }, { index: 1, quote: "texto inventado pelo modelo" },
            { index: 99, quote: statement },
          ],
        }) } }],
      });
    },
  });
  assert.equal(readNpcTurnRequest({kind:"investigator", playerMessage: statement, history: [], sources: ["fake"]}), null);
  assert.deepEqual(await g.discuss(statement, [revision, publication], engine), ["revisao.txt"]);
  assert.equal(requests.length, 1);
  assert.doesNotMatch(JSON.stringify(requests[0]), /BAIXADA14|ComentarioOculto|lia_sos_decoded/);
  assert.doesNotMatch(g.investigatorHistory.at(-1).text, /Modo local|texto inventado/);
  assert.equal(g.discoveredClues.has("pub_plantao2"), false);
});

test("Íris accepts much longer messages, histories and source lists", () => {
  const request = readNpcTurnRequest({
    kind: "investigator",
    playerMessage: "x".repeat(maxNpcMessageChars + 1),
    history: Array.from({ length: maxInvestigatorHistory + 4 }, () => ({
      from: "player",
      text: "y".repeat(maxNpcHistoryEntryChars + 1),
    })),
    sources: Array.from({ length: maxInvestigatorSources }, () => revision),
  });

  assert.ok(request);
  assert.equal(request.playerMessage.length, maxNpcMessageChars);
  assert.equal(request.history.length, maxInvestigatorHistory);
  assert.equal(request.history[0].text.length, maxNpcHistoryEntryChars);
  assert.equal(request.sources.length, maxInvestigatorSources);
});

test("Unpinning cuts attached wires, preserves notes and allows restoring even the original cards", () => {
  const g = new Game();
  g.startCampaign();
  g.pinCard({ id: "memo", category: "nota", title: "Teoria", source: "Eu", excerpt: "Uma ideia" });
  g.addPinLink("memo", "card_client");
  g.unpinCard("card_client");
  g.unpinCard("memo");
  const saved = Game.resume(g.checkpoint());
  assert.ok(saved.pinLinks.every(l => ![l.from,l.to].includes("card_client")));
  assert.ok(!saved.pinCards.some(c => c.id === "card_client"));
  assert.equal(saved.archivedCards.length, 2);
  for (const card of saved.archivedCards) saved.pinCard(card);
  assert.equal(saved.archivedCards.length, 0);
  assert.equal(saved.pinCards.find(c => c.id === "memo").excerpt, "Uma ideia");
  assert.equal(saved.pinLinks.length, 1);
});

function openTwoSources() {
  const g = new Game("forense");
  g.startCampaign();
  g.readServerFile("estacao-local", "revisao.txt");
  g.readServerFile("estacao-local", "publicacao.txt");
  return g;
}

test("Íris speaks first after reading time, once, without awarding anything", async () => {
  const g = openTwoSources();
  const before = [g.xp, g.discoveredClues.size];
  assert.equal(await g.takeInitiative(), false);
  g.tickDynamicComms(initiativeReadingMs);
  assert.equal(await g.takeInitiative(), true);
  assert.match(g.investigatorHistory.at(-1).text, /“publicacao\.txt”/);
  assert.deepEqual([g.xp, g.discoveredClues.size], before);
  assert.equal(g.drainNotifications().filter((n) => n.targetApp === "Íris").length, 1);

  const restored = Game.resume(g.checkpoint());
  assert.equal(restored.irisUnread, true);
  restored.irisUnread = false;
  restored.tickDynamicComms(initiativeCooldownMs);
  assert.equal(restored.initiativeReady, false, "the same documents never trigger a second call");
});

test("Talking to Íris cancels an initiative still in flight", async () => {
  const g = openTwoSources();
  g.tickDynamicComms(initiativeReadingMs);
  let finish;
  const pending = g.takeInitiative({ respond: () => new Promise((resolve) => { finish = resolve; }) });
  assert.deepEqual(await g.discuss(statement, [revision, publication]), ["revisao.txt"]);
  assert.match(g.investigatorHistory.at(-1).text, /Registrei no caso · revisao\.txt\n.*“publicacao\.txt”/);
  const length = g.investigatorHistory.length;
  finish({ source: "openrouter", reply: "", lead: { angle: "time", sources: [publication] } });
  assert.equal(await pending, false);
  assert.equal(g.investigatorHistory.length, length);
  assert.equal(g.irisUnread, false);
});

test("A turn Íris starts crosses the bridge without blocking the player's", async () => {
  const initiative = { kind: "investigator", initiative: true, playerMessage: "", history: [], sources: [revision], registered: [revision, "fake"] };
  assert.deepEqual(readNpcTurnRequest(initiative).registered, [revision]);
  assert.equal(readNpcTurnRequest({ ...initiative, initiative: false }), null);
  const delivered = [];
  const waiting = [];
  const host = createNpcHostListener("a/b", () => new Promise((resolve) => waiting.push(resolve)), (m) => delivered.push(m));
  const send = (id, request) => host({ data: { detail: { type: "dossie:npc-turn", id, request } } });
  const turns = [send("iris", initiative), send("player", { ...initiative, initiative: false, playerMessage: statement })];
  assert.equal(waiting.length, 2);
  await send("again", initiative);
  assert.deepEqual(delivered, [{ type: "dossie:npc-turn", id: "again", response: null }]);
  waiting.forEach((resolve) => resolve({ source: "offline", reply: "" }));
  await Promise.all(turns);
});
