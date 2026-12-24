import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../src/kernel.ts";
import { respondOffline } from "../src/ai/npc-contracts.ts";
import { proactivePingsCatalog } from "../src/case/live_comms.ts";

test("The opening stays quiet until a lead, and introductions wait for each other", () => {
  const g = new Game("forense");
  g.startCampaign("forense");
  g.tickDynamicComms(600_000);
  assert.deepEqual([...g.unlockedNpcs].sort(), ["helena", "joana"]);
  g.visitWebsite("chuva.arq.sb");
  g.unlockClue("pub_plantao2");
  g.tickDynamicComms(60_000, { viewing: "detetive/helena" });
  assert.equal(g.unlockedNpcs.size, 2);
  const resumed = Game.resume(g.checkpoint());
  const notices = resumed.tickDynamicComms(60_000);
  assert.equal(notices.filter(n => n.characterId === "nina").length, 1);
  assert.equal(resumed.npcs.nina.messages.length, 2);
  resumed.tickDynamicComms(60_000);
  assert.equal(resumed.unlockedNpcs.has("mauro"), false);
  resumed.npcs.nina.unread = false;
  resumed.tickDynamicComms(60_000);
  assert.ok(resumed.unlockedNpcs.has("mauro"));
});

test("Phase changes introduce one missing contact at a time", () => {
  const g = new Game("forense");
  g.startCampaign("forense");
  for (const id of ["nina", "mauro", "rui", "tereza"]) {
    const before = g.unlockedNpcs.size;
    g.advancePhase("Avançar", false);
    assert.ok(g.unlockedNpcs.has(id));
    assert.equal(g.unlockedNpcs.size, before + 1);
  }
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
  for (const [site, id] of [["chuva.arq.sb", "nina"], ["cais-escuro.onion.sb", "rui"]]) {
    g.visitWebsite(site);
    g.tickDynamicComms(60_000, { rng: () => 0.0 });
    g.npcs[id].unread = false;
  }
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
