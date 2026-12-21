import assert from "node:assert/strict";
import test from "node:test";
import { Game } from "../src/kernel.ts";
import { websitesCatalog } from "../src/case/websites.ts";

const progress = ({ xp, level, skillPoints }) => ({ xp, level, skillPoints });

test("four forensic operations award XP on the first result only, even after resuming", () => {
  const game = new Game("forense");
  game.startCampaign();
  game.ownedTools.add("exifscope");
  game.ownedTools.add("comparador");

  const empty = websitesCatalog.find((site) => !site.htmlComment && !site.exif && !site.clueOnInspect);
  assert.ok(empty);
  const beforeEmpty = progress(game);
  assert.match(game.inspectWebsite(empty.domain).message, /Nenhum comentário/);
  assert.deepEqual(progress(game), beforeEmpty);

  const operations = [
    (g) => g.inspectWebsite("janela.santabruma.sb"),
    (g) => g.diffWebsite("janela.santabruma.sb"),
    (g, variant) => g.inspectFileExif("estacao-local", variant ? "POST-DESPEDIDA-2347.EML" : "post-despedida-2347.eml"),
    (g, variant) => g.runDiff("chuva-node.sb", variant ? "PORTO-07_R4.ODS" : "porto-07_r4.ods"),
  ];
  for (const op of operations) {
    const before = progress(game);
    assert.equal(op(game).ok, true);
    const after = progress(game);
    assert.notDeepEqual(after, before);
    assert.equal(op(game, true).ok, true);
    assert.deepEqual(progress(game), after);
  }

  const restored = Game.resume(game.checkpoint());
  const beforeReview = progress(restored);
  for (const op of operations) assert.equal(op(restored, true).ok, true);
  assert.deepEqual(progress(restored), beforeReview);
});

test("checkpoint preserves in-phase consumable bonuses, but not into the next phase", () => {
  const game = new Game("forense");
  game.startCampaign();
  const baseline = [game.getSkill("intrusao"), game.getSkill("percepcao")];
  assert.equal(game.useConsumable("cafe_cais").ok, true);
  const restored = Game.resume(game.checkpoint());
  assert.equal(restored.consumables.cafe_cais, 0);
  assert.equal(restored.phase, game.phase);
  assert.deepEqual(
    [restored.getSkill("intrusao"), restored.getSkill("percepcao")],
    baseline.map((value) => value + 1),
  );
  restored.advancePhase("teste", false);
  assert.deepEqual(
    [restored.getSkill("intrusao"), restored.getSkill("percepcao")],
    baseline,
  );

  const legacy = JSON.parse(game.checkpoint());
  delete legacy.tempSkillMods;
  assert.deepEqual(Game.resume(JSON.stringify(legacy)).tempSkillMods, {});
});

test("the Day 6 bill uses identical manual and midnight amounts at Heat 39 and 40", () => {
  for (const [heat, cash, due] of [[39, 0, 0], [39, 700, 0], [40, 700, 500]]) {
    const game = new Game("forense");
    game.startCampaign();
    Object.assign(game, { day: 6, phaseIndex: 2, heat, cash });
    const automatic = Game.resume(game.checkpoint());
    const ledgerBefore = game.ledger.length;
    assert.equal(game.billAmount(6), due);
    assert.equal(game.payBillNow(6).ok, true);
    assert.equal(game.payBillNow(6).ok, false);
    game.advancePhase("teste", false);
    automatic.advancePhase("teste", false);

    assert.equal(game.cash, cash - due);
    assert.equal(game.cash, automatic.cash);
    assert.equal(game.billsPaid[6], true);
    assert.equal(automatic.billsPaid[6], true);
    assert.equal(game.ledger.length, ledgerBefore + Number(due > 0));
    assert.equal(automatic.ledger.length, game.ledger.length);
  }
});
