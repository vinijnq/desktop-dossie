import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../src/kernel.ts";
import { respondOffline } from "../src/ai/npc-contracts.ts";
import { proactivePingsCatalog } from "../src/case/live_comms.ts";

test("Staggered Day 1 arrivals unlock only Helena and Joana immediately, randomize delays, and schedule voice follow-ups", () => {
  const gLow = new Game("forense");
  gLow.startCampaign("forense", () => 0.0);
  const gHigh = new Game("forense");
  gHigh.startCampaign("forense", () => 0.99);

  // Only Helena and Joana start unlocked with full opening messages
  assert.deepEqual([...gLow.unlockedNpcs].sort(), ["helena", "joana"]);
  assert.equal(gLow.npcs.helena.unread, true);
  assert.equal(gLow.thread("lia_phone", "joana").unread, true);
  assert.equal(gLow.npcs.nina.messages.length, 0);
  assert.equal(gLow.npcs.mauro.messages.length, 0);
  assert.equal(gLow.npcs.rui.messages.length, 0);
  assert.equal(gLow.npcs.tereza.messages.length, 0);

  // Different RNG values produce different randomized arrival timings
  const lowNina = gLow.scheduledComms.find((i) => i.kind === "unlock_contact" && i.character === "nina");
  const highNina = gHigh.scheduledComms.find((i) => i.kind === "unlock_contact" && i.character === "nina");
  assert.ok(lowNina && highNina);
  assert.ok(highNina.remainingMs > lowNina.remainingMs);

  // Tick until Nina unlocks (with her first message + scheduled voice follow-up)
  const ninaNotifs = gLow.tickDynamicComms(lowNina.remainingMs, { rng: () => 0.0 });
  assert.ok(gLow.unlockedNpcs.has("nina"));
  assert.equal(gLow.npcs.nina.messages.length, 1);
  assert.equal(gLow.hasPendingVoiceFollowUp("nina"), true);
  assert.ok(ninaNotifs.some((n) => n.characterId === "nina"));

  // Tick until Nina's voice note arrives
  const ninaFollow = gLow.scheduledComms.find((i) => i.kind === "initial_followup" && i.character === "nina");
  assert.ok(ninaFollow);
  const voiceNotifs = gLow.tickDynamicComms(ninaFollow.remainingMs, { rng: () => 0.0 });
  assert.equal(gLow.npcs.nina.messages.length, 2);
  assert.ok(voiceNotifs.some((n) => n.characterId === "nina" && n.subtitle.includes("Nota de Voz")));

  // Tick sequentially through Mauro, Rui, Tereza
  for (const cid of ["mauro", "rui", "tereza"]) {
    const item = gLow.scheduledComms.find((i) => i.kind === "unlock_contact" && i.character === cid);
    assert.ok(item, `${cid} should be scheduled`);
    const notifs = gLow.tickDynamicComms(item.remainingMs, { rng: () => 0.0 });
    assert.ok(gLow.unlockedNpcs.has(cid), `${cid} should unlock`);
    assert.ok(notifs.some((n) => n.characterId === cid), `${cid} should emit notification`);
  }
});

test("Activity acceleration and phase/day advance guarantees keep staggered contacts flowing", () => {
  const g = new Game("forense");
  g.startCampaign("forense", () => 0.99);

  const ninaBefore = g.scheduledComms.find((i) => i.kind === "unlock_contact" && i.character === "nina");
  assert.ok(ninaBefore.remainingMs > 3_200);
  g.visitWebsite("chuva.arq.sb");
  const ninaAfter = g.scheduledComms.find((i) => i.kind === "unlock_contact" && i.character === "nina");
  assert.ok(ninaAfter.remainingMs <= 3_200, "Visiting chuva.arq.sb should accelerate Nina");

  // Manhã -> Tarde flushes Nina and accelerates Mauro
  g.advancePhase("Tarde", false);
  assert.ok(g.unlockedNpcs.has("nina"));
  assert.equal(g.npcs.nina.messages.length, 2);
  const mauroTarde = g.scheduledComms.find((i) => i.kind === "unlock_contact" && i.character === "mauro");
  assert.ok(mauroTarde && mauroTarde.remainingMs <= 2_200);

  // Tarde -> Noite flushes Mauro and accelerates Rui
  g.advancePhase("Noite", false);
  assert.ok(g.unlockedNpcs.has("mauro"));
  const ruiNoite = g.scheduledComms.find((i) => i.kind === "unlock_contact" && i.character === "rui");
  assert.ok(ruiNoite && ruiNoite.remainingMs <= 2_200);

  // Day 2 morning flushes Rui and caps Tereza <= 4500ms
  g.advancePhase("Dia 2", false);
  assert.equal(g.day, 2);
  assert.ok(g.unlockedNpcs.has("rui"));
  const terezaD2 = g.scheduledComms.find((i) => i.kind === "unlock_contact" && i.character === "tereza");
  assert.ok(terezaD2 && terezaD2.remainingMs <= 4_500);
});

test("Clue-unlocked contacts open immediately with opening message, urgent alert, and staggered voice note", () => {
  const g = new Game("forense");
  g.startCampaign("forense");
  assert.equal(g.unlockedNpcs.has("lia"), false);

  g.unlockClue("lia_sos_decoded");
  assert.equal(g.unlockedNpcs.has("lia"), true);
  assert.equal(g.npcs.lia.messages.length, 1);
  assert.equal(g.npcs.lia.messages[0].id, "lia-sos-1");
  const notifs = g.drainNotifications();
  assert.ok(notifs.some((n) => n.characterId === "lia" && n.urgent));

  const follow = g.scheduledComms.find((i) => i.kind === "initial_followup" && i.character === "lia");
  assert.ok(follow);
  g.tickDynamicComms(follow.remainingMs);
  assert.equal(g.npcs.lia.messages.length, 2);
  assert.equal(g.npcs.lia.messages[1].id, "lia-sos-voice-1");
});

test("Soft-realism schedule timing: off-shift slower than on-shift, email slower than chat, all <= 4500ms", () => {
  const g = new Game("forense");
  g.startCampaign("forense");
  assert.equal(g.phase, "Manhã");

  // Helena (email) is ON-shift in Manhã; Joana (mensagens) is OFF-shift in Manhã
  const helenaOn = g.getReplyTiming("helena", "free", () => 0.5);
  const joanaOff = g.getReplyTiming("joana", "free", () => 0.5);
  const ninaOn = g.getReplyTiming("nina", "free", () => 0.5);

  assert.equal(helenaOn.onShift, true);
  assert.equal(joanaOff.onShift, false);
  assert.equal(ninaOn.onShift, true);
  assert.ok(helenaOn.delayMs > ninaOn.delayMs, "Email should be slower than chat when both on-shift");
  assert.ok(joanaOff.delayMs > ninaOn.delayMs, "Off-shift chat should be slower than on-shift chat");

  g.advancePhase("Tarde", false);
  const helenaStillOn = g.getReplyTiming("helena", "free", () => 0.5);
  const joanaNowOn = g.getReplyTiming("joana", "free", () => 0.5);
  assert.equal(joanaNowOn.onShift, true);
  assert.ok(joanaOff.delayMs > joanaNowOn.delayMs, "Joana should reply faster when on-shift");

  g.advancePhase("Noite", false);
  const helenaOff = g.getReplyTiming("helena", "free", () => 0.5);
  assert.equal(helenaOff.onShift, false);
  assert.ok(helenaOff.delayMs > helenaStillOn.delayMs, "Helena should reply slower off-shift");

  // Upper bounds always stay <= 4500ms for Playwright timeout safety
  for (const cid of ["helena", "joana", "mauro", "nina", "rui", "tereza", "lia"]) {
    for (const kind of ["free", "quick_topic", "check"]) {
      const t = g.getReplyTiming(cid, kind, () => 0.999);
      assert.ok(t.delayMs <= 4_500, `${cid} ${kind} exceeded 4500ms: ${t.delayMs}`);
    }
  }
});

test("Two-step reply flows emit notifications when unsuppressed, stay silent when suppressed, and match one-step behavior", () => {
  // 1. Free message
  const g1 = new Game("forense");
  g1.startCampaign("forense");
  const prep = g1.prepareFreeMessage("helena", "Alguma novidade?");
  assert.ok(prep);
  g1.commitFreeMessageReply("helena", prep.req, respondOffline(prep.req), {
    suppressNotification: true,
  });
  assert.equal(g1.drainNotifications().length, 0);

  const prep2 = g1.prepareFreeMessage("helena", "Outra pergunta");
  assert.ok(prep2);
  g1.commitFreeMessageReply("helena", prep2.req, respondOffline(prep2.req), {
    suppressNotification: false,
  });
  const freeNotifs = g1.drainNotifications();
  assert.equal(freeNotifs.length, 1);
  assert.equal(freeNotifs[0].characterId, "helena");

  // 2. Quick topic
  const g2 = new Game("forense");
  g2.startCampaign("forense");
  const topicId = g2.getQuickTopics("helena")[0].id;
  const beforeMsgs = g2.npcs.helena.messages.length;
  const qtStart = g2.startQuickTopic(topicId);
  assert.equal(qtStart.ok, true);
  assert.equal(g2.npcs.helena.messages.length, beforeMsgs + 1);
  const qtDone = g2.finishQuickTopic(topicId, { suppressNotification: false });
  assert.equal(qtDone.ok, true);
  assert.equal(g2.npcs.helena.messages.length, beforeMsgs + 2);
  assert.equal(g2.drainNotifications().length, 1);

  // 3. Dialogue check
  const g3 = new Game("camaleao");
  g3.startCampaign("camaleao");
  const chkStart = g3.startDialogueCheck("chk_joana_honest", "lia_phone", () => 0.99);
  assert.equal(chkStart.ok, true);
  const chkDone = g3.finishDialogueCheck(chkStart.pending, { suppressNotification: false });
  assert.equal(chkDone.ok, true);
  assert.ok(g3.discoveredClues.has("joana_confession"));
  assert.ok(g3.drainNotifications().some((n) => n.characterId === "joana"));
});

test("Reactive & ambient pings respect cooldowns, busy postponement, and single-fire deduplication", () => {
  assert.equal(proactivePingsCatalog.length, 18);
  const g = new Game("forense");
  g.startCampaign("forense", () => 0.0);
  // Bring Rui and Nina online quickly
  g.tickDynamicComms(60_000, { rng: () => 0.0 });
  g.drainNotifications();

  // Trigger diff_r4_r5 and heat >= 30 and clear cooldown
  g.unlockClue("diff_r4_r5", false);
  g.heat = 35;
  g.pingCooldownMs = 0;
  g.scheduledComms = g.scheduledComms.filter((i) => i.kind !== "proactive_ping");

  // One ping should be scheduled
  g.tickDynamicComms(500, { rng: () => 0.0 });
  const pingItem = g.scheduledComms.find((i) => i.kind === "proactive_ping");
  assert.ok(pingItem, "Expected a reactive ping to be scheduled");

  // If the target character is busy, ping is postponed rather than dropped
  const busySet = new Set([`detetive/${pingItem.character}`]);
  g.tickDynamicComms(pingItem.remainingMs + 100, { busyThreads: busySet, rng: () => 0.0 });
  assert.equal(g.triggeredPings.has(pingItem.pingId), false);
  const postponed = g.scheduledComms.find((i) => i.kind === "proactive_ping" && i.pingId === pingItem.pingId);
  assert.ok(postponed && postponed.remainingMs > 0);

  // Once not busy, ping delivers and marks triggeredPings so it never fires twice
  const msgCountBefore = g.npcs[pingItem.character].messages.length;
  const notifs = g.tickDynamicComms(postponed.remainingMs + 100, { rng: () => 0.0 });
  assert.equal(g.triggeredPings.has(pingItem.pingId), true);
  assert.equal(g.npcs[pingItem.character].messages.length, msgCountBefore + 1);
  assert.ok(notifs.some((n) => n.characterId === pingItem.character));
  assert.ok(g.pingCooldownMs >= 14_000);

  // Expurgo urgent ping takes priority once cooldown expires
  g.addHeat(60); // >= 70 triggers expurgoActive + immediate alert notification
  assert.equal(g.expurgoActive, true);
  assert.ok(g.drainNotifications().some((n) => n.kind === "alert" && n.urgent));
  g.pingCooldownMs = 0;
  g.scheduledComms = g.scheduledComms.filter((i) => i.kind !== "proactive_ping");
  g.tickDynamicComms(500, { rng: () => 0.0 });
  const expurgoPing = g.scheduledComms.find((i) => i.kind === "proactive_ping");
  assert.ok(expurgoPing && expurgoPing.pingId === "ping_rui_expurgo_panic");

  g.tickDynamicComms(expurgoPing.remainingMs + 100, { rng: () => 0.0 });
  assert.equal(g.triggeredPings.has("ping_rui_expurgo_panic"), true);
  // Attempting to schedule again should NOT re-add ping_rui_expurgo_panic
  g.pingCooldownMs = 0;
  g.tickDynamicComms(500, { rng: () => 0.0 });
  assert.equal(
    g.scheduledComms.some((i) => i.kind === "proactive_ping" && i.pingId === "ping_rui_expurgo_panic"),
    false,
  );
});

test("Checkpoint/resume preserves scheduler state and safely resumes legacy saves without duplicates", () => {
  const g = new Game("forense");
  g.startCampaign("forense", () => 0.5);
  g.triggeredPings.add("ping_nina_after_diff");
  g.pingCooldownMs = 9_500;
  const savedCount = g.scheduledComms.length;

  const restored = Game.resume(g.checkpoint());
  assert.ok(restored);
  assert.equal(restored.scheduledComms.length, savedCount);
  assert.equal(restored.triggeredPings.has("ping_nina_after_diff"), true);
  assert.equal(restored.pingCooldownMs, 9_500);

  // Legacy save missing dynamic comms fields resumes cleanly with no duplicate unlocks
  const legacy = JSON.parse(g.checkpoint());
  delete legacy.scheduledComms;
  delete legacy.triggeredPings;
  delete legacy.pingCooldownMs;
  legacy.unlockedNpcs = ["helena", "joana", "nina", "mauro", "rui", "tereza"];
  const legacyRestored = Game.resume(JSON.stringify(legacy));
  assert.ok(legacyRestored);
  assert.equal(legacyRestored.scheduledComms.length, 0);
  assert.equal(legacyRestored.triggeredPings.size, 0);
  assert.equal(legacyRestored.unlockedNpcs.size, 6);
});
