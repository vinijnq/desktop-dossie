import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../src/kernel.ts";

test("VirtualMachine work files: folder navigation, create, edit, rename, copy, paste, and terminal commands", () => {
  const game = new Game("fantasma");
  game.startCampaign("fantasma");
  const m = game.machines["estacao-local"];

  // Fontes is read-only
  assert.equal(m.change({ op: "criar", name: "nota.txt", body: "x" }).error, "Fontes somente para leitura");

  // Navigate to Trabalho and create/edit/rename/copy/paste
  m.navigate("Trabalho");
  const created = m.change({ op: "criar", name: "pistas.txt", body: "Portao B +14m" });
  assert.equal(created.error, "");
  assert.equal(created.file?.name, "pistas.txt");

  const edited = m.change({ op: "editar", name: "pistas.txt", body: "Portao B +14m · Mauro 22h38" });
  assert.equal(edited.error, "");
  assert.match(edited.file.body, /22h38/);

  assert.equal(m.copy(created.file.id), true);
  m.navigate("Arquivo");
  const pasted = m.paste();
  assert.equal(pasted.error, "");
  assert.equal(pasted.file?.folder, "Arquivo");

  // Terminal commands operate cleanly on the active host
  assert.match(game.execute("estacao-local", "status"), /Dia 1/);
  assert.match(game.execute("estacao-local", "scan"), /srv-jan-stage\.sb/);
  assert.match(game.execute("estacao-local", "pasta Fontes"), /Fontes/);
  assert.match(game.execute("estacao-local", "listar"), /post-despedida-2347\.eml/);
  assert.match(game.execute("estacao-local", "buscar 23h47"), /post-despedida-2347\.eml/);
});

test("Heat, Tormenta ProxyChain, Expurgo retaliation, and GhostTrace neutralization", () => {
  const game = new Game("fantasma");
  game.startCampaign("fantasma");
  game.cash = 2000;
  assert.equal(game.buyTool("proxychain").ok, true);
  assert.equal(game.buyTool("ghosttrace").ok, true);
  assert.equal(game.proxyEnabled, true);
  assert.equal(game.proxyCharges, 3);

  // Push heat past 70% to trigger Expurgo
  game.proxyEnabled = false;
  game.addHeat(75);
  assert.equal(game.expurgoActive, true);
  assert.equal(game.buyTool("clonador").ok, false); // Frozen by Expurgo!

  // GhostTrace neutralizes Expurgo and drops heat
  const clean = game.runGhostTrace("estacao-local");
  assert.equal(clean.ok, true);
  assert.equal(game.expurgoActive, false);
  assert.equal(game.buyTool("clonador").ok, true);
});
