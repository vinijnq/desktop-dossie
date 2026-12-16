import test from "node:test";
import assert from "node:assert/strict";
import { Case } from "../src/kernel.ts";

test("Pastas, histórico, fontes protegidas e colisões por estação", () => {
  const game = new Case();
  const run = (cmd) => game.execute("Chuva", cmd);
  const m = game.machines.Chuva;
  const original = structuredClone(m.state.disk);
  for (const cmd of [
    "editar lote.sb texto",
    "criar fake.txt",
    "renomear indice.txt novo",
    "copiar lote.sb fora",
    "mover indice.txt Trabalho",
  ])
    assert.match(run(cmd), /somente para leitura/);
  assert.equal(run("buscar 22h53"), "Nenhum resultado");
  assert.equal(run("pasta Trabalho"), "Trabalho");
  assert.match(run("criar ../errado.txt teste"), /Use até/);
  assert.match(run("criar nota.txt Revisão do cais"), /Salvo/);
  assert.match(run("criar NOTA.txt outra"), /Já existe/);
  assert.equal(run("ler nota.txt"), "Revisão do cais");
  run("editar nota.txt Revisão de Lia");
  run("copiar nota.txt segunda.txt");
  run("renomear segunda.txt eco.txt");
  assert.match(run("mover eco.txt Fontes"), /Escolha/);
  run("mover eco.txt Arquivo");
  assert.equal(run("buscar Lia"), "nota.txt");
  run("pasta Arquivo");
  assert.equal(run("ler eco.txt"), "Revisão de Lia");
  run("criar nota.txt destino");
  assert.match(run("mover nota.txt Trabalho"), /Já existe/);
  assert.equal(run("voltar"), "Trabalho");
  m.history(true);
  assert.equal(m.state.folder, "Arquivo");
  assert.deepEqual(m.state.disk, original);
  assert.equal(game.machines.Redação.state.work.length, 0);
  assert.equal(game.machines.Redação.state.folder, "Fontes");
  run("desligar");
  assert.match(m.change({ op: "criar", name: "outra" }).error, /desligada/);
  assert.equal(m.exportLog([0]), undefined);
});
test("Relatório acompanha o PID, pausa e snapshot sem modificar a prova", () => {
  const game = new Case();
  game.accepted = true;
  const run = (cmd) => game.execute("Chuva", cmd);
  const m = game.machines.Chuva;
  run("pasta Trabalho");
  run("criar nota.txt Farol");
  assert.match(run("cancelar 1"), /protegida/);
  assert.match(run("pausar 2"), /protegida/);
  assert.match(run("catalogar"), /PID 3/);
  run("avancar");
  run("pausar 3");
  run("salvar");
  for (let i = 0; i < 4; i++) run("avancar");
  assert.equal(m.state.work.length, 1);
  run("retomar 3");
  run("cancelar 3");
  run("avancar");
  run("avancar");
  assert.equal(m.state.work.length, 1);
  run("restaurar");
  run("retomar 3");
  run("avancar");
  run("avancar");
  const event = m.state.log.at(-1);
  assert.equal(event.pid, 3);
  assert.match(m.working.find((f) => f.id === event.workId).body, /nota.txt/);
  const exported = m.exportLog([m.state.log.length - 1]);
  assert.match(exported.body, /#3/);
  assert.doesNotMatch(exported.body, /Inicialização/);
  run("criar copia.txt texto");
  assert.match(run("fixar"), /ausente/);
  run("recuperar");
  run("avancar");
  run("pausar 4");
  run("recuperar");
  run("avancar");
  assert.equal(m.state.processes.length, 4);
  run("retomar 4");
  run("avancar");
  run("fixar");
  assert.match(game.board[0].file.body, /22h53/);
  assert.equal(run("ler copia.txt"), "texto");
});
test("Checkpoint versionado só contém progresso editorial", () => {
  const game = new Case();
  const run = (cmd) => game.execute("Chuva", cmd);
  game.accepted = true;
  game.read.Lia = true;
  game.findings.push("revisao.txt");
  run("pasta Trabalho");
  run("criar segredo.txt texto-local");
  run("recuperar");
  run("avancar");
  run("avancar");
  run("fixar");
  game.decision = "parcial";
  const raw = game.checkpoint();
  assert.doesNotMatch(raw, /segredo|texto-local|porto-07/);
  const restored = Case.resume(raw);
  assert.deepEqual(restored.board, game.board);
  assert.equal(restored.decision, "parcial");
  assert.deepEqual(restored.findings, game.findings);
  assert.deepEqual(restored.read, game.read);
  assert.equal(restored.machines.Chuva.state.work.length, 0);
  for (const bad of [
    "x",
    raw.replace('"version":1', '"version":2'),
    raw.replace("revisao.txt", "nota.txt"),
  ])
    assert.equal(Case.resume(bad), null);
});

test("Catálogo e extração concorrentes, links estáveis e limite de exportação", () => {
  const g = new Case();
  g.accepted = true;
  const run = (cmd) => g.execute("Chuva", cmd);
  const m = g.machines.Chuva;
  run("pasta Trabalho");
  run("criar nota.txt barco");
  run("criar catalogo-3.txt ocupado");
  const original = m.state.log.at(-2);
  run("renomear nota.txt teste.txt");
  run("mover teste.txt Arquivo");
  assert.match(original.text, /Trabalho\/nota.txt/);
  assert.equal(
    m.state.work.find((f) => f.id === original.workId).folder,
    "Arquivo",
  );
  run("catalogar");
  run("recuperar");
  run("pausar 3");
  run("avancar");
  run("avancar");
  assert.equal(m.state.disk.at(-1).proof, "CH-07");
  assert.equal(m.state.work.length, 2);
  run("retomar 3");
  for (let n = 0; n < 3; n++) run("avancar");
  assert.equal(run("ler catalogo-3.txt"), "ocupado");
  assert.match(run("ler catalogo-4.txt"), /Arquivo\/teste.txt/);
  for (let i = 0; i < 110; i++) run("criar apontamento-" + i + ".txt texto");
  const before = m.state.log.length;
  assert.equal(m.exportLog(m.state.log.map((_, i) => i)), undefined);
  assert.equal(m.state.log.length, before);
  assert.match(m.exportLog([0]).body, /Inicialização/);
});
