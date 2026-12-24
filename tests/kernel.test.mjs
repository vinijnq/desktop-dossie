import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../src/kernel.ts";
import { deductionChaptersCatalog } from "../src/case/gigs_and_deduction.ts";
import { roll2d6, rollChance } from "../src/rpg/skills.ts";

test("RPG 2d6 dice math: critical 6+6, snake eyes 1+1, and exact probability bounds", () => {
  const crit = roll2d6("logica", 1, 20, [], () => 0.99);
  assert.equal(crit.d1, 6);
  assert.equal(crit.d2, 6);
  assert.equal(crit.outcome, "critico");
  assert.equal(crit.success, true);

  const fail = roll2d6("logica", 10, 2, [], () => 0.0);
  assert.equal(fail.d1, 1);
  assert.equal(fail.d2, 1);
  assert.equal(fail.outcome, "desastre");
  assert.equal(fail.success, false);

  assert.equal(rollChance(20, 0), 3); // only 6+6 (1/36 = 2.78 -> 3%)
  assert.equal(rollChance(2, 10), 97); // everything except 1+1 (35/36 = 97.2 -> 97%)
});

test("Full 7-day investigation loop: side-gigs, hacking tools, multi-hop servers, Lia SOS, and True Ending", async () => {
  const game = new Game("forense");
  game.startCampaign("forense");
  assert.equal(game.started, true);
  assert.equal(game.cash, 750); // 450 start + 300 retainer

  async function explain(host, name, text) {
    assert.ok(game.readServerFile(host, name).ok);
    const key = `file_${host}_${name}`;
    assert.deepEqual(await game.discuss(text, [key]), [name]);
  }

  // 1. Trigger passive skill checks on local file
  const post = game.readServerFile("estacao-local", "post-despedida-2347.eml");
  assert.equal(post.ok, true);
  assert.equal(game.discoveredClues.has("post_2347"), false);
  await explain("estacao-local", post.file.name, "O post de Lia fala de estragar o cadastro");
  assert.ok(game.discoveredClues.has("post_2347"));
  assert.ok(game.flux.length >= 2);

  // 2. Complete Side-Gig #1 (Fatura Fantasma) -> +R$ 250 + unlocks sites & staging
  const g1 = game.submitSideGig("gig_fatura", "a");
  assert.equal(g1.ok, true);
  assert.equal(game.cash, 1000);
  assert.equal(game.phase, "Tarde"); // advanced 1 phase
  assert.ok(game.discoveredServers.has("srv-jan-stage.sb"));

  // 3. Buy Chaveiro, Espectro, Traço, Clonador, GhostTrace (add cash from gigs/advances)
  assert.equal(game.buyTool("chaveiro").ok, true);
  assert.equal(game.buyTool("espectro").ok, true);

  // 4. Crack srv-jan-stage.sb via Chaveiro using OSINT keyword 'janela2021'
  assert.equal(game.crackHash("hash_stage_svc", "wrongpass").ok, false);
  const crackStage = game.crackHash("hash_stage_svc", "janela2021");
  assert.equal(crackStage.ok, true);
  assert.ok(game.unlockedServers.has("srv-jan-stage.sb"));

  // 5. Scan VLAN from srv-jan-stage.sb -> discovers & pivots to srv-saude-sync.sb + srv-clara-ops.sb
  const vlan = game.scanNetwork("srv-jan-stage.sb");
  assert.ok(vlan.length >= 1);
  assert.ok(game.unlockedServers.has("srv-saude-sync.sb"));
  assert.ok(game.discoveredServers.has("srv-clara-ops.sb"));

  // 6. Read sync-obito.sh & fila-cirurgia-alerta.txt -> unlocks Thought Cabinet thoughts
  await explain("srv-saude-sync.sb", "sync-obito.sh", "O script reclassifica registros de óbito");
  await explain("srv-saude-sync.sb", "fila-cirurgia-alerta.txt", "A fila de Clara foi suspensa");
  assert.ok(game.thoughts.cadastro_sincronizado.status !== "locked");
  assert.equal(game.startThought("cadastro_sincronizado"), true);

  // 7. Advance phases until Day 2 -> complete Side-Gig #2 (Última Barca -> +14m skew)
  game.advancePhase(); // Dia 1 Noite
  game.advancePhase(); // Dia 2 Manhã
  assert.equal(game.day, 2);
  assert.equal(game.thoughts.cadastro_sincronizado.status, "completed");

  const g2 = game.submitSideGig("gig_barca", "a");
  assert.equal(g2.ok, true);
  assert.ok(game.discoveredClues.has("clock_skew"));
  assert.ok(game.unlockedServers.has("term-mares.sb"));

  // 8. Crack Renato's draga server via Chaveiro ('netuno409') and spoof AIS to save Lia
  assert.equal(game.crackHash("hash_renato_draga", "netuno409").ok, true);
  assert.ok(game.unlockedServers.has("srv-draga-09.sb"));
  await explain("srv-draga-09.sb", "scada-comporta-2021.log", "A comporta ficou presa por comando manual");
  assert.ok(game.discoveredClues.has("valvula_2021"));

  // 9. Decode Lia's SOS from farol-tx.sb using Espectro
  game.discoveredServers.add("farol-tx.sb");
  game.unlockedServers.add("farol-tx.sb");
  const sos = game.decodeWithEspectro("farol-tx.sb", "farol-telemetria.bin");
  assert.equal(sos.ok, true);
  await explain("farol-tx.sb", "farol-telemetria.bin", "O pacote de telemetria tem bytes extras.");
  assert.match(sos.decoded, /LIA_VIVA/);
  assert.match(sos.decoded, /NAO_CONFIE_NA_HELENA/);
  assert.match(sos.decoded, /BAIXADA14/);
  assert.ok(game.unlockedNpcs.has("lia"));

  // 10. Crack Helena's mail server + tabla_zero.db cofre using Lia's salt BAIXADA14
  assert.equal(game.crackHash("hash_helena_mail", "volta2021").ok, true);
  await explain("mail.jornaldavolta.sb", "enviado-2158-viana.eml", "Helena avisou Carlos sobre Lia");
  assert.ok(game.discoveredClues.has("helena_betrayal"));

  assert.equal(game.crackHash("hash_clara_ops", "BAIXADA14").ok, true);
  await explain("srv-clara-ops.sb", "tabela_zero.db", "A tabela_zero tem 14 registros expurgados");

  // 11. Divert Draga Maré-IX to save Lia
  const rescue = game.spoofAisDivert();
  assert.equal(rescue.ok, true);
  assert.ok(game.flags.has("lia_saved"));

  // 12. Each finding must be supported by two separate records on the board.
  // Gather the remaining records before filing the dossier.
  for (const clue of [
    "spoofed_suicide", "cam_reboot", "revisao_lia", "pub_plantao2", "joana_confession",
    "copia_ch07", "scrub_r5_log", "tide_proof_2021", "censo_2021", "otavio_coerced",
    "renato_osint", "helena_ad_tie", "alert_771", "ais_blackout", "corvo_forum_post",
    "joana_scooter_exit",
  ]) game.unlockClue(clue);
  for (const id of game.unpinnedEvidence) game.pinDiscovery(id);
  const find = (id) => {
    const card = game.pinCards.find((c) => game.pinEvidenceId(c) === id);
    assert.ok(card, id);
    return card.id;
  };
  const proofs = [
    [["scene", "farewell"], ["farewell", "spoofed_suicide"], ["catraca_mauro", "clock_skew"], ["cam_reboot", "mauro_blackmail"]],
    [["revisao_lia", "pub_plantao2"], ["pub_plantao2", "joana_confession"], ["copia_ch07", "scrub_r5_log"]],
    [["valvula_2021", "tide_proof_2021"], ["valvula_2021", "censo_2021"], ["censo_2021", "lote_14b_mareviva"]],
    [["otavio_coerced", "sync_obito_script"], ["mareviva_exif", "lote_14b_mareviva"], ["renato_osint", "tabela_zero_master"]],
    [["helena_ad_tie", "helena_betrayal"], ["helena_betrayal", "alert_771"], ["ais_blackout", "corvo_forum_post"]],
    [["joana_scooter_exit", "joana_confession"], ["farol_raw", "joana_confession"], ["farol_raw", "lia_sos_decoded"]],
  ];
  for (const [i, pairs] of proofs.entries()) {
    const chapter = deductionChaptersCatalog[i];
    for (const [left, right] of pairs) {
      assert.equal(game.solvedChapters.has(chapter.id), false);
      const result = game.addPinLink(find(right), find(left));
      assert.equal(result?.chapter?.id, chapter.id);
    }
    assert.ok(game.solvedChapters.has(chapter.id));
  }
  assert.equal(game.solvedChapters.size, 6);

  // 13. Deliver final dossier -> True Ending ("luz_no_cais")
  const ending = game.deliverFinalDossier({
    recipient: "mp",
    protectJoana: true,
    protectMauro: true,
  });
  assert.equal(ending, "luz_no_cais");

  // 14. Save/Resume roundtrip preserves state
  const restored = Game.resume(game.checkpoint());
  assert.ok(restored);
  assert.equal(restored.ending, "luz_no_cais");
  assert.equal(restored.solvedChapters.size, 6);
  assert.ok(restored.unlockedServers.has("srv-clara-ops.sb"));
});

test("White Check locking & unlocking on skill upgrade + Red Check fail-forward + alternate endings", () => {
  const game = new Game("camaleao");
  game.startCampaign("camaleao");

  // Force a White Check failure on Joana honest empathy check (roll 1+1)
  const failRes = game.attemptDialogueCheck("chk_joana_honest", "lia_phone", () => 0.0);
  assert.equal(failRes.ok, false);
  assert.equal(game.getCheckModifiers("chk_joana_honest").locked, true);

  // Upgrading empatia immediately unlocks the failed White Check!
  assert.equal(game.upgradeSkill("empatia"), true);
  assert.equal(game.getCheckModifiers("chk_joana_honest").locked, false);

  // Force success (6+6)
  const winRes = game.attemptDialogueCheck("chk_joana_honest", "lia_phone", () => 0.99);
  assert.equal(winRes.ok, true);
  assert.ok(game.discoveredClues.has("joana_confession"));

  // Alternate corrupt ending (Viana bribe)
  const bribeGame = new Game("quebrado");
  bribeGame.startCampaign("quebrado");
  bribeGame.flags.add("viana_bribe_available");
  assert.equal(
    bribeGame.deliverFinalDossier({
      recipient: "viana_bribe",
      protectJoana: false,
      protectMauro: false,
    }),
    "acordo_mare",
  );
  assert.equal(bribeGame.cash, 4750);

  // Helena trap ending when cap_5 isn't solved
  const trapGame = new Game("forense");
  trapGame.startCampaign("forense");
  assert.equal(
    trapGame.deliverFinalDossier({
      recipient: "helena",
      protectJoana: true,
      protectMauro: true,
    }),
    "edicao_controlada",
  );
});

test("Commercial content scale: 100+ passive voices, 16 random events, 8 multi-stage gigs, and spoiler-free progressive Mural", async () => {
  const { passiveChecksCatalog, sideGigsCatalog } = await import("../src/case/gigs_and_deduction.ts");
  const { randomEventsCatalog } = await import("../src/case/voices_and_events.ts");
  const { serversCatalog } = await import("../src/case/servers.ts");

  assert.ok(passiveChecksCatalog.length >= 100, `Expected 100+ passive voices, got ${passiveChecksCatalog.length}`);
  assert.ok(randomEventsCatalog.length >= 16, `Expected 16+ random events, got ${randomEventsCatalog.length}`);
  assert.equal(sideGigsCatalog.length, 8);
  const totalFiles = serversCatalog.reduce((sum, s) => sum + s.files.length, 0);
  assert.ok(totalFiles >= 60, `Expected 60+ server files, got ${totalFiles}`);

  // Day 1 spoiler-free Mural check
  const g = new Game("forense");
  g.startCampaign("forense");
  assert.equal(g.isChapterUnlocked("cap_1"), true);
  assert.equal(g.isChapterUnlocked("cap_2"), true);
  assert.equal(g.isChapterUnlocked("cap_3"), false);
  assert.equal(g.isChapterUnlocked("cap_4"), false);
  assert.equal(g.isChapterUnlocked("cap_5"), false);
  assert.equal(g.isChapterUnlocked("cap_6"), false);

  assert.deepEqual(g.unpinnedEvidence, []);
  assert.equal(g.pinDiscovery("lia_sos_decoded"), undefined);
  assert.doesNotMatch(JSON.stringify(g.pinCards), /VALVULA_03_HOLD|BAIXADA14|Farol Velho/);
  g.unlockClue("valvula_2021");
  assert.equal(g.isChapterUnlocked("cap_3"), true);
  assert.ok(g.unpinnedEvidence.includes("valvula_2021"));
  g.unlockClue("lia_sos_decoded");
  assert.equal(g.isChapterUnlocked("cap_6"), true);
  assert.ok(g.unpinnedEvidence.includes("lia_sos_decoded"));
});

test("Mural: free hypotheses, real sources, incomplete chains and a permanent single award", async () => {
  const g = new Game();
  g.startCampaign("forense");
  const chapter = deductionChaptersCatalog[1];
  const [first] = chapter.findings;
  const source = (name) => {
    const { file } = g.readServerFile("estacao-local", name);
    const id = "file_estacao-local_" + name;
    g.pinCard({ id, title: name, category: "prova", excerpt: file.body, source: "estacao-local" });
    return id;
  };
  const revision = source("revisao.txt");
  const pub = source("publicacao.txt");
  assert.equal(g.pinEvidenceId(g.pinCards.find(c => c.id === pub)), undefined);
  assert.equal((await g.discuss("Lia revisou a planilha, mas Plantão-2 publicou a nota", [revision, pub])).length, 2);
  g.pinCard({ id: "note", title: "revisao.txt", category: "nota", source: "estacao-local", excerpt: "revisao_lia" });
  assert.equal(g.addPinLink("note", pub).chapter, null);
  assert.equal(g.matchingWire(first), undefined);
  assert.equal(g.addPinLink("missing", pub), undefined);
  assert.equal(g.addPinLink(pub, pub), undefined);
  g.addPinLink(pub, revision);
  assert.equal(g.addPinLink(revision, pub), undefined);
  const restored = Game.resume(g.checkpoint());
  restored.removePinLink(restored.matchingWire(first).id);
  assert.equal(restored.matchingWire(first), undefined);
  for (const id of ["joana_confession", "scrub_r5_log", "copia_ch07"]) restored.unlockClue(id, false);
  restored.addPinLink(pub, restored.pinDiscovery("joana_confession"));
  restored.addPinLink(restored.pinDiscovery("scrub_r5_log"), restored.pinDiscovery("copia_ch07"));
  assert.equal(restored.solvedChapters.size, 0);
  restored.addPinLink(pub, revision);
  assert.ok(restored.solvedChapters.has(chapter.id));
  const xp = restored.xp;
  restored.removePinLink(restored.matchingWire(first).id);
  restored.addPinLink(pub, revision);
  assert.equal(restored.xp, xp);
  assert.equal(restored.solvedChapters.size, 1);
});

test("Mural: earlier saves retain solved chapters, manually placed cards and threads", () => {
  const original = new Game();
  const save = JSON.parse(original.checkpoint());
  delete save.archivedCards;
  save.pinCards = [
    { id: "card_briefing", x: 24, y: 24, category: "prova", title: "Contrato" },
    { id: "note_1", x: 460, y: 72, category: "nota", title: "Minha ideia" },
  ];
  save.pinLinks = [{ id: "lnk-1", from: "note_1", to: "card_briefing", relation: "Contradiz" }];
  save.solvedChapters = ["cap_3"];
  save.deductionAnswers = { c1_mauro: "Mauro Costa" };
  const g = Game.resume(JSON.stringify(save));
  assert.deepEqual(g.pinCards.slice(0, 2), save.pinCards);
  assert.deepEqual(g.pinLinks, save.pinLinks);
  assert.ok(g.solvedChapters.has("cap_3"));
  assert.ok(g.pinCards.some((c) => c.id === "card_scene"));
  assert.equal(g.pinCards.length, Game.resume(g.checkpoint()).pinCards.length);
  assert.ok(!("deductionAnswers" in JSON.parse(g.checkpoint())));
});

test("Tactile forensics, interactive random events, multi-stage side-gigs, and settings persistence", () => {
  const g = new Game("forense");
  g.startCampaign("forense");
  g.cash = 2000;
  assert.equal(g.buyTool("espectro").ok, true);
  assert.equal(g.buyTool("traco").ok, true);
  assert.equal(g.buyTool("comparador").ok, true);

  // 1. Espectro Audio Notch Filter (140Hz)
  assert.equal(g.tuneEspectroAudio(90).ok, false);
  const notch = g.tuneEspectroAudio(140);
  assert.equal(notch.ok, true);
  assert.match(notch.decoded ?? "", /TABELA_ZERO/);

  // 2. Espectro Hex Offset Slicer (0x40)
  g.discoveredServers.add("farol-tx.sb");
  g.unlockedServers.add("farol-tx.sb");
  assert.equal(g.sliceEspectroHex(0x10).ok, false);
  const hexRes = g.sliceEspectroHex(0x40);
  assert.equal(hexRes.ok, true);
  assert.match(hexRes.decoded ?? "", /BAIXADA14/);

  // 3. Traço Clock-Skew Calibration (-14 min)
  assert.equal(g.alignTracoOffset(-5).ok, false);
  const skew = g.alignTracoOffset(-14);
  assert.equal(skew.ok, true);
  assert.equal(skew.shiftedMauro, "22:38:09");
  assert.ok(g.discoveredClues.has("clock_skew"));

  // 4. Comparador Clickable Line-by-Line Diff
  assert.equal(g.flagComparadorLine("porto_07", 0).ok, false);
  assert.equal(g.flagComparadorLine("porto_07", 2).ok, true);
  assert.ok(g.discoveredClues.has("diff_r4_r5"));
  assert.equal(g.flagComparadorLine("saude_2021", 1).ok, true);
  assert.ok(g.discoveredClues.has("otavio_diff_2021"));

  // 5. Multi-stage Side-Gig ethical choice (Comunidade vs Submundo)
  const cashBefore = g.cash;
  const gigRes = g.submitSideGig("gig_fatura", "a", "comunidade");
  assert.equal(gigRes.ok, true);
  assert.equal(g.cash, cashBefore + 150); // 250 base - 100 community discount

  // 6. Interactive Random Event with 2d6 skill check
  g.activeEvent = null;
  const ev = g.triggerRandomEvent(() => 0.0);
  assert.ok(ev, "Should trigger an eligible random event");
  const choice = ev.choices[0];
  const resolved = g.resolveRandomEvent(choice.id, () => 0.99);
  assert.equal(resolved.ok, true);
  assert.equal(g.activeEvent, null);

  // 7. Settings & new state survive checkpoint/resume
  g.settings.fontScale = "large";
  g.settings.rainVol = 0.8;
  const copy = Game.resume(g.checkpoint());
  assert.ok(copy);
  assert.equal(copy.settings.fontScale, "large");
  assert.equal(copy.settings.rainVol, 0.8);
  assert.ok(copy.comparadorSolved.has("porto_07"));
  assert.ok(copy.seenEvents.size >= 1);
});

test("Deep economy: Heat Surge pricing, Office & Mk.II upgrades, Retainers, Intel Brokerage, Loan Shark, Outages, Vice & Ledger", () => {
  const g = new Game("forense");
  g.startCampaign("forense");
  assert.ok(g.ledger.length >= 1, "Helena retainer should be logged in ledger");

  // 1. Heat Surge Pricing (+25% at >=40, +50% at >=60)
  assert.equal(g.getEffectivePrice(400), 400);
  g.heat = 45;
  assert.equal(g.getEffectivePrice(400), 500);
  g.heat = 65;
  assert.equal(g.getEffectivePrice(400), 600);
  g.heat = 10;

  // 2. Emergency Loan Shark (+R$ 500, owes R$ 700) & Repay
  const cashBeforeLoan = g.cash;
  assert.equal(g.takeLoan().ok, true);
  assert.equal(g.cash, cashBeforeLoan + 500);
  assert.equal(g.loanDue, 700);
  assert.equal(g.repayLoan().ok, true);
  assert.equal(g.loanDue, 0);

  // 3. Office Upgrades (SSD -> 4th Thought slot; Cafeteira -> +2 morning health) & Mk.II Tool Upgrades
  g.cash = 3000;
  assert.equal(g.maxResearchingThoughts, 3);
  assert.equal(g.buyOfficeUpgrade("ssd_ram_extra").ok, true);
  assert.equal(g.maxResearchingThoughts, 4);
  assert.equal(g.buyOfficeUpgrade("cafeteira_mesa").ok, true);

  assert.equal(g.buyTool("chaveiro").ok, true);
  assert.equal(g.buyToolUpgrade("chaveiro_v2").ok, true);
  const heatBeforeMiss = g.heat;
  assert.equal(g.crackHash("hash_stage_svc", "badguess").ok, false);
  assert.equal(g.heat, heatBeforeMiss, "Chaveiro Mk.II should add 0% heat on wrong guess");

  assert.equal(g.buyTool("ghosttrace").ok, true);
  assert.equal(g.buyToolUpgrade("ghosttrace_v2").ok, true);
  g.heat = 65;
  assert.equal(g.runGhostTrace().ok, true);
  assert.equal(g.heat, 10, "GhostTrace Mk.II should reduce Heat by 55%");

  // 4. Daily Retainers & Intel Brokerage (3 competing buyers)
  assert.equal(g.toggleRetainer("vpn_dedicada").ok, true);
  assert.ok(g.activeRetainers.has("vpn_dedicada"));
  g.unlockClue("diff_r4_r5");
  const cashBeforeBroker = g.cash;
  assert.equal(g.brokerIntel("intel_ch07_diff", "camila").ok, true);
  assert.equal(g.cash, cashBeforeBroker + 180);
  assert.equal(g.brokerIntel("intel_ch07_diff", "rui").ok, false, "Cannot sell same intel twice");

  // 5. Unpaid Day 3 Fiber Cut -> blocked remote connect -> Pier Wi-Fi fallback -> Reconnect
  g.fiberCut = true;
  assert.equal(g.connectServer("srv-jan-stage.sb", "janela2021").ok, false);
  assert.equal(g.togglePierWifi().ok, true);
  assert.equal(g.connectServer("srv-jan-stage.sb", "janela2021").ok, true);
  assert.equal(g.payReconnectFiber().ok, true);
  assert.equal(g.fiberCut, false);

  // 6. Vice Dependency Arc (3 uses of Uísque/Cigarro unlocks sabor_ferrugem)
  g.consumables.cigarro_paraguaio = 3;
  g.useConsumable("cigarro_paraguaio");
  g.useConsumable("cigarro_paraguaio");
  g.useConsumable("cigarro_paraguaio");
  assert.equal(g.thoughts.sabor_ferrugem.status, "available");

  // 7. Full Checkpoint/Resume roundtrip for new economy fields
  const restored = Game.resume(g.checkpoint());
  assert.ok(restored);
  assert.ok(restored.officeUpgrades.has("ssd_ram_extra"));
  assert.ok(restored.toolUpgrades.has("chaveiro_v2"));
  assert.ok(restored.activeRetainers.has("vpn_dedicada"));
  assert.ok(restored.brokeredIntel.has("intel_ch07_diff"));
  assert.ok(restored.ledger.length >= 6);
  assert.equal(restored.viceUses, 3);
});

test("Terminal CLI-only tools: tools, hosts, chaveiro, proxy, ghosttrace, exif, and cd", () => {
  const g = new Game("forense");
  g.startCampaign("forense");
  g.cash = 3000;

  assert.match(g.execute("estacao-local", "tools"), /netmap/i);
  assert.match(g.execute("estacao-local", "hosts"), /estacao-local/);

  // Buy CLI tools
  assert.equal(g.buyTool("chaveiro").ok, true);
  assert.equal(g.buyTool("proxychain").ok, true);
  assert.equal(g.buyTool("ghosttrace").ok, true);

  // Chaveiro CLI (scan discovers srv-jan-stage.sb first, spoiler-free)
  assert.match(g.execute("estacao-local", "chaveiro --list"), /Nenhum hash capturado/i);
  g.execute("estacao-local", "scan");
  const listOut = g.execute("estacao-local", "chaveiro --list");
  assert.match(listOut, /hash_stage_svc/);
  const crackOut = g.execute("estacao-local", "chaveiro stage janela2021");
  assert.match(crackOut, /svc_janela|Acesso concedido/i);
  assert.ok(g.unlockedServers.has("srv-jan-stage.sb"));

  // ProxyChain CLI
  assert.match(g.execute("estacao-local", "proxy status"), /Tormenta|Cargas/i);
  assert.match(g.execute("estacao-local", "proxy on"), /ATIVO/i);
  assert.equal(g.proxyEnabled, true);
  assert.match(g.execute("estacao-local", "proxy off"), /DESLIGAD|DESATIV/i);
  assert.equal(g.proxyEnabled, false);

  // GhostTrace CLI
  g.heat = 55;
  assert.match(g.execute("estacao-local", "ghosttrace"), /GhostTrace|Calor|rastro/i);
  assert.ok(g.heat < 55);

  // ExifScope CLI (forense starts with ExifScope free)
  assert.match(g.execute("estacao-local", "exif mareviva-log.sb"), /EXIF|coment|HTML|Metadados|Porto|Dantas|viana/i);
  assert.match(g.execute("estacao-local", "exif post-despedida-2347.eml"), /IP|23:47|EXIF|Metadados|cabec|Header|remetente/i);

  // cd / pasta navigation
  g.execute("estacao-local", "cd Trabalho");
  assert.equal(g.machines["estacao-local"].state.folder, "Trabalho");
  g.execute("estacao-local", "cd ..");
  assert.equal(g.machines["estacao-local"].state.folder, "Fontes");
});
