import test from "node:test";
import assert from "node:assert/strict";
import { Case } from "../src/kernel.ts";
import { evaluate, newsroom } from "../src/pilot.ts";

function accepted() {
  const game = new Case();
  game.accepted = true;
  return game;
}

function archive(game) {
  for (const command of ["recuperar", "avancar", "avancar", "fixar"])
    game.execute("Chuva", command);
}

test("A cópia e o plantão não bastam para acusar sem confirmação pessoal", () => {
  const game = accepted();
  assert.equal(game.canContactMauro, false);
  assert.equal(game.interview("mauroVersion"), false);
  assert.equal(game.pinFinding("Chuva", "publicacao.txt"), false);
  assert.equal(game.execute("Redação", "fixar publicacao.txt"), "Referência fixada");
  assert.equal(game.canContactMauro, true);
  assert.equal(game.interview("mauroVersion"), true);
  assert.equal(game.interview("mauroVersion"), false);
  assert.equal(game.interview("mauroChallenge"), false);
  archive(game);
  assert.equal(game.submitReport("atribuir-mauro", ["LC-48", "CH-07"], false), true);
  assert.equal(game.decision, "fraca");
  assert.match(evaluate(game.report).outcome, /suspendeu.*não atribuiu/);
  assert.equal(game.submitReport("contestar-horario", ["CH-07"], false), false);
  game.reopenReport();
  assert.equal(game.interview("mauroChallenge"), true);
  assert.equal(game.submitReport("atribuir-mauro", ["LC-48", "CH-07", "MA-01"], false), true);
  assert.equal(game.decision, "solida");
});

test("A rota documental sustenta autoria sem entrevista e exporta apenas no disco virtual", () => {
  const game = accepted();
  archive(game);
  game.pinFinding("Redação", "publicacao.txt");
  game.pinFinding("Redação", "recibo-turno.txt");
  assert.deepEqual(game.interviews, []);
  assert.equal(game.submitReport("atribuir-mauro", ["LC-48", "CH-07", "RT-50"], true), true);
  assert.equal(game.decision, "solida");
  assert.equal(game.unpinFinding("recibo-turno.txt"), false);
  game.execute("Redação", "desligar");
  assert.match(game.exportReport().error, /Ligue/);
  game.execute("Redação", "ligar");
  const { file } = game.exportReport();
  assert.deepEqual([file.name, file.folder], ["dossie-1.txt", "Trabalho"]);
  assert.match(file.body, /Dossiê sólido|Testemunha com identidade preservada/);
  assert.doesNotMatch(file.body, /Joana/);
  assert.equal(game.machines.Redação.state.log.at(-1).workId, file.id);
  assert.equal(game.machines.Chuva.state.work.length, 0);
});

test("Conclusões fracas, parciais e fontes forjadas têm desfechos distintos", () => {
  const game = accepted();
  game.execute("Redação", "pasta Trabalho");
  game.execute("Redação", "criar copia.txt Prova falsificada");
  assert.match(game.execute("Redação", "fixar copia.txt"), /ausente/);
  assert.equal(game.submitReport("contestar-horario", ["CH-07"], false), false);
  assert.equal(game.submitReport("contestar-horario", [], false), false);
  archive(game);
  assert.equal(game.submitReport("contestar-horario", ["CH-07", "CH-07"], false), false);
  assert.equal(game.submitReport("contestar-horario", ["CH-07"], false), true);
  assert.equal(game.decision, "parcial");
  game.reopenReport();
  assert.equal(game.submitReport("culpar-lia", ["CH-07"], false), true);
  assert.equal(game.decision, "fraca");
});

test("Retomada preserva rascunho e dossiê sem gravar texto digitado no formato padrão", () => {
  const game = accepted();
  archive(game);
  game.pinFinding("Redação", "publicacao.txt");
  game.interview("mauroChallenge");
  game.drafts.Mauro = "Texto local não incluído";
  game.reportDraft = { claim: "atribuir-mauro", citations: ["MA-01", "CH-07"], redactWitness: false };
  const first = Case.resume(game.checkpoint());
  assert.deepEqual(first.reportDraft, game.reportDraft);
  assert.equal(first.drafts.Mauro, "");
  assert.equal(first.machines.Chuva.state.disk.some((f) => f.proof), false);
  assert.equal(first.knownSources.some((source) => source.id === "CH-07"), true);
  assert.equal(game.submitReport("atribuir-mauro", ["MA-01", "LC-48", "CH-07"], false), true);
  const raw = game.checkpoint(true);
  const parsed = JSON.parse(raw);
  delete parsed.stations.Redação.state.disk;
  const extended = Case.resume(JSON.stringify(parsed));
  assert.equal(extended.drafts.Mauro, "Texto local não incluído");
  assert.equal(extended.decision, "solida");
  assert.deepEqual(extended.report, game.report);
  assert.equal(extended.machines.Redação.state.disk.find((f) => f.name === "publicacao.txt").body,
    newsroom["publicacao.txt"].body);
  assert.equal(Case.resume(raw.replace('"decision":"solida"', '"decision":"parcial"')), null);
  assert.equal(Case.resume(raw.replace('"citations":["MA-01"', '"citations":["ARBITRARIO"')), null);
  assert.equal(Case.resume(raw.replace('"interviews":["mauroChallenge"]', '"interviews":["mauroChallenge","mauroChallenge"]')), null);
});

test("Saves v1/v2 prévios preservam leitura, notas e decisão, sem Mauro obrigatório", () => {
  const game = accepted();
  archive(game);
  game.decision = "parcial";
  for (const extended of [true, false]) {
    const raw = JSON.parse(game.checkpoint(extended));
    delete raw.read.Mauro;
    if (extended) delete raw.drafts.Mauro;
    const restored = Case.resume(JSON.stringify(raw));
    assert.equal(restored.decision, "parcial");
    assert.equal(restored.read.Mauro, false);
    assert.equal(restored.drafts.Mauro, "");
    assert.equal(restored.report, null);
    assert.equal(restored.machines.Chuva.state.disk.some((f) => f.proof), extended);
  }
});
