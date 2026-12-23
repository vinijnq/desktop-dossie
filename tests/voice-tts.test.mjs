import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import electrobunConfig from "../electrobun.config.ts";
import { innerMonologuesCatalog } from "../src/case/absurd_monologues.ts";
import { audioManifest } from "../src/case/audio_manifest.ts";
import { charactersCatalog, dialogueChecksCatalog } from "../src/case/characters.ts";
import { quickTopicsCatalog } from "../src/case/expansion.ts";
import { passiveChecksCatalog } from "../src/case/gigs_and_deduction.ts";
import {
  characterVoiceMap,
  collectAudioScriptEntries,
  FISH_TTS_MODEL,
  minorVoiceMap,
  NARRATOR_VOICE_ID,
  narratorVoice,
  PROTAGONIST_VOICE_ID,
  sanitizeSpeechText,
  skillToneProfiles,
} from "../src/case/voice_catalog.ts";
import { randomEventsCatalog } from "../src/case/voices_and_events.ts";
import { Game } from "../src/kernel.ts";
import { skills } from "../src/rpg/skills.ts";
import { createPlayServer } from "../scripts/play.mjs";

const FORBIDDEN_PT_PT_VOICES = new Set([
  "645a10fb401c4e79b0e4d83e598072d0",
  "909c4658af7b4bae88b6c75e812aa340",
]);

function hasValidMp3Magic(buf) {
  if (buf.byteLength < 3) return false;
  // ID3v2 header
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return true;
  // Raw MPEG frame sync (11 bits set)
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true;
  return false;
}

test("voice architecture enforces single protagonist voice with 16 distinct skill cues and 18 unique PT-BR voices", () => {
  assert.equal(FISH_TTS_MODEL, "fish-audio/s3-pro:free");
  assert.equal(narratorVoice.voiceId, NARRATOR_VOICE_ID);

  // All 16 Disco Elysium skills share PROTAGONIST_VOICE_ID with distinct [bracket] cues
  const skillIds = skills.map((s) => s.id);
  assert.equal(skillIds.length, 16);
  const cues = new Set();
  for (const id of skillIds) {
    const profile = skillToneProfiles[id];
    assert.ok(profile, `Missing tone profile for skill ${id}`);
    assert.equal(profile.voiceId, PROTAGONIST_VOICE_ID, `Skill ${id} must share protagonist voice`);
    assert.match(profile.cue, /^\[.+\]$/, `Skill ${id} cue must use [bracket] Fish Audio S3 Pro format`);
    cues.add(profile.cue);
  }
  assert.equal(cues.size, 16, "All 16 skills must have distinct tone cues");

  // 18 distinct verified PT-BR voices across protagonist, narrator, 12 NPCs, and 4 minor callers
  const allVoices = [
    PROTAGONIST_VOICE_ID,
    NARRATOR_VOICE_ID,
    ...Object.values(characterVoiceMap).map((v) => v.voiceId),
    ...Object.values(minorVoiceMap).map((v) => v.voiceId),
  ];
  assert.equal(Object.keys(characterVoiceMap).length, 12);
  assert.equal(Object.keys(minorVoiceMap).length, 4);
  assert.equal(allVoices.length, 18);
  assert.equal(new Set(allVoices).size, 18, "All 18 voice IDs must be strictly distinct");
  for (const vid of allVoices) {
    assert.equal(FORBIDDEN_PT_PT_VOICES.has(vid), false, `PT-PT voice ${vid} must not be used`);
  }

  // Catalog entries for inner voices MUST always use protagonist voice
  const entries = collectAudioScriptEntries();
  const protagonistCats = new Set(["monologue_line", "monologue_reply", "passive", "thought", "event"]);
  for (const entry of entries) {
    if (protagonistCats.has(entry.category)) {
      assert.equal(
        entry.voiceId,
        PROTAGONIST_VOICE_ID,
        `Entry ${entry.id} (${entry.category}) must use PROTAGONIST_VOICE_ID`,
      );
    }
    assert.equal(FORBIDDEN_PT_PT_VOICES.has(entry.voiceId), false, `Entry ${entry.id} uses forbidden voice`);
  }

  // Sanitizer strips RPG stat suffixes and markdown backticks
  const cleaned = sanitizeSpeechText("Olha o `cais-04.log` agora. (+1 Lógica neste turno, +25 XP)");
  assert.equal(cleaned.includes("`"), false);
  assert.equal(cleaned.includes("+25 XP"), false);
  assert.equal(cleaned.includes("+1 Lógica"), false);
  assert.match(cleaned, /cais-04\.log/);
});

test("expanded case content meets monologue, check, event, passive, quick-topic, and voice-note invariants", () => {
  assert.ok(innerMonologuesCatalog.length >= 20, `Expected >=20 monologues, got ${innerMonologuesCatalog.length}`);
  for (const mono of innerMonologuesCatalog) {
    assert.ok(mono.lines.length >= 5, `Monologue ${mono.id} should have >=5 lines`);
    assert.ok(mono.choices.length >= 3, `Monologue ${mono.id} should have >=3 choices`);
  }

  assert.ok(dialogueChecksCatalog.length >= 30, `Expected >=30 dialogue checks, got ${dialogueChecksCatalog.length}`);
  assert.ok(randomEventsCatalog.length >= 22, `Expected >=22 random events, got ${randomEventsCatalog.length}`);
  assert.ok(passiveChecksCatalog.length >= 125, `Expected >=125 passive checks, got ${passiveChecksCatalog.length}`);
  assert.ok(quickTopicsCatalog.length >= 24, `Expected >=24 quick topics, got ${quickTopicsCatalog.length}`);

  assert.equal(charactersCatalog.length, 12);
  for (const char of charactersCatalog) {
    const topics = quickTopicsCatalog.filter((t) => t.character === char.id);
    assert.ok(topics.length >= 2, `Character ${char.id} should have >=2 quick topics`);
    const voiceNotes = char.initialMessages.filter((m) => m.isVoiceNote && m.audioId);
    assert.ok(voiceNotes.length >= 1, `Character ${char.id} should have >=1 voice note initial message with audioId`);
  }
});

test("kernel quick topics, voice settings persistence, legacy defaults, and new monologue triggers work", () => {
  const g = new Game();
  g.startCampaign("forense");

  // Quick topics flow
  const helenaTopics = g.getQuickTopics("helena");
  assert.equal(helenaTopics.length, 2);
  const chosenTopic = helenaTopics[0];
  const beforeMsgs = g.npcs.helena.messages.length;
  const beforeXp = g.xp;
  const askRes = g.askQuickTopic(chosenTopic.id);
  assert.equal(askRes.ok, true);
  assert.ok(askRes.audioId, "Quick topic reply must expose audioId");
  assert.equal(g.npcs.helena.messages.length, beforeMsgs + 2);
  assert.equal(g.npcs.helena.messages.at(-1).audioId, chosenTopic.audioId);
  assert.equal(g.askedTopics.has(chosenTopic.id), true);
  if (chosenTopic.xp) assert.ok(g.xp > beforeXp);
  assert.equal(g.getQuickTopics("helena").length, 1);

  // Settings & askedTopics roundtrip
  g.settings.voiceVol = 0.42;
  g.settings.autoPlayVoice = false;
  const restored = Game.resume(g.checkpoint());
  assert.ok(restored);
  assert.equal(restored.askedTopics.has(chosenTopic.id), true);
  assert.equal(restored.settings.voiceVol, 0.42);
  assert.equal(restored.settings.autoPlayVoice, false);

  // Legacy save defaults
  const legacyObj = JSON.parse(g.checkpoint());
  delete legacyObj.askedTopics;
  delete legacyObj.settings.voiceVol;
  delete legacyObj.settings.autoPlayVoice;
  const legacyRestored = Game.resume(JSON.stringify(legacyObj));
  assert.ok(legacyRestored);
  assert.equal(legacyRestored.askedTopics.size, 0);
  assert.equal(legacyRestored.settings.voiceVol, 0.85);
  assert.equal(legacyRestored.settings.autoPlayVoice, true);

  // New monologue triggers
  g.ownedTools.add("espectro");
  const tune = g.tuneEspectroAudio(140);
  assert.equal(tune.ok, true);
  assert.equal(g.queuedMonologues.includes("mono_espectro_buzina"), true);

  g.unlockClue("helena_betrayal");
  assert.equal(g.queuedMonologues.includes("mono_helena_traicao"), true);

  g.unlockClue("mauro_blackmail");
  assert.equal(g.queuedMonologues.includes("mono_mauro_pai"), true);

  g.unlockClue("lia_sos_decoded");
  assert.equal(g.queuedMonologues.includes("mono_farol_sos"), true);

  g.recordCash(-700, "Despesa de teste");
  assert.equal(g.queuedMonologues.includes("mono_boleto_vermelho"), true);

  // Day 5 transition triggers bribe voice note and monologue
  const dayGame = new Game();
  dayGame.startCampaign("camaleao");
  dayGame.day = 4;
  dayGame.phaseIndex = 2;
  dayGame.advancePhase("Avançar para Dia 5", false);
  assert.equal(dayGame.day, 5);
  assert.equal(dayGame.npcs.viana.messages.some((m) => m.id === "via-voice-bribe"), true);
  assert.equal(dayGame.queuedMonologues.includes("mono_viana_suborno"), true);
});

test("audio playback is strictly pre-generated and offline: .mp3 served as blob media, /api/tts removed, CSP tightened", async () => {
  const html = readFileSync(new URL("../src/view/index.html", import.meta.url), "utf8");
  assert.match(html, /connect-src 'self' views:/);
  assert.match(html, /media-src 'self' views: blob:;/);

  const voiceEngineSrc = readFileSync(new URL("../src/view/voice-engine.ts", import.meta.url), "utf8");
  assert.equal(voiceEngineSrc.includes("/api/tts"), false);
  assert.equal(voiceEngineSrc.includes("synthesizeSpeech"), false);
  assert.equal(/https?:\/\//.test(voiceEngineSrc), false, "voice-engine.ts must not fetch remote audio");
  assert.match(voiceEngineSrc, /createObjectURL/, "voice-engine.ts must use blob playback for custom-scheme webviews");

  const dir = mkdtempSync(join(tmpdir(), "dossie-offline-audio-"));
  const fakeBundle = join(dir, "index.js");
  writeFileSync(fakeBundle, "console.log('ok');\n", "utf8");
  const server = createPlayServer({ bundlePath: fakeBundle, env: {} });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const mp3Res = await fetch(`${baseUrl}/assets/audio/intro_case.mp3`);
    assert.equal(mp3Res.status, 200);
    assert.equal(mp3Res.headers.get("content-type"), "audio/mpeg");
    const bytes = new Uint8Array(await mp3Res.arrayBuffer());
    assert.ok(bytes.byteLength >= 1024);
    assert.equal(hasValidMp3Magic(bytes), true);

    const ttsRes = await fetch(`${baseUrl}/api/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voiceId: PROTAGONIST_VOICE_ID, text: "Teste" }),
    });
    assert.equal(ttsRes.status, 404, "Live TTS endpoint must be removed");
  } finally {
    await new Promise((resolve) => server.close(resolve));
    rmSync(dir, { recursive: true, force: true });
  }
});

test("audioManifest covers every catalog entry with valid MP3 assets included in electrobun build.copy", () => {
  const entries = collectAudioScriptEntries();
  const copyMap = electrobunConfig.build.copy;
  const viewRoot = new URL("../src/view/", import.meta.url);

  const missing = [];
  for (const entry of entries) {
    const manifestEntry = audioManifest[entry.id];
    if (!manifestEntry) {
      missing.push(entry.id);
      continue;
    }
    const filePath = new URL(manifestEntry.file, viewRoot);
    assert.equal(existsSync(filePath), true, `Missing MP3 file for ${entry.id}: ${manifestEntry.file}`);
    const stat = statSync(filePath);
    assert.ok(stat.size >= 1024, `MP3 too small (${stat.size}B) for ${entry.id}`);
    const buf = readFileSync(filePath);
    assert.equal(hasValidMp3Magic(buf), true, `Invalid MP3 magic bytes for ${entry.id}`);
    const copyKey = `src/view/${manifestEntry.file}`;
    assert.ok(
      Object.hasOwn(copyMap, copyKey),
      `Asset ${copyKey} missing from electrobun.config.ts build.copy`,
    );
  }
  assert.equal(
    missing.length,
    0,
    `audioManifest is missing ${missing.length}/${entries.length} entries (first 5: ${missing.slice(0, 5).join(", ")})`,
  );
});
