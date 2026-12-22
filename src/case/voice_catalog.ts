import { archetypes, thoughts, type SkillId } from "../rpg/skills.ts";
import {
  absurdPassiveChecks,
  innerMonologuesCatalog,
} from "./absurd_monologues.ts";
import { charactersCatalog, dialogueChecksCatalog, quickTopicsCatalog } from "./characters.ts";
import { extraPassiveChecks } from "./expansion.ts";
import { dayBeats, endingsCatalog } from "./gigs_and_deduction.ts";
import type { CharacterId } from "./types.ts";
import { deepPassiveChecks, randomEventsCatalog } from "./voices_and_events.ts";

export const FISH_TTS_MODEL = "fish-audio/s3-pro:free";

/**
 * Single consistent protagonist voice (Fish Official "André", pt-br early 40s male).
 * ALL inner monologues, monologue replies, passive inner voices, and thoughts use this voice
 * with distinct Fish Audio S3 Pro [bracket] tone cues and speeds per skill.
 */
export const PROTAGONIST_VOICE_ID = "98829894c10249a3bc3918f20d718858";

/** Noir narrator voice (pt-br, distinct from protagonist and all NPCs). */
export const NARRATOR_VOICE_ID = "4d72497e3ceb4c75a7c5563900975afd";

export type VoiceToneProfile = Readonly<{
  voiceId: string;
  cue: string;
  speed: number;
  label: string;
}>;

/** Distinct tone profiles for all 16 Disco Elysium skills — ALL sharing PROTAGONIST_VOICE_ID. */
export const skillToneProfiles: Record<SkillId, VoiceToneProfile> = {
  logica: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[cold, surgical, clipped analytical tone]",
    speed: 1.03,
    label: "Frio e cirúrgico",
  },
  forense: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[precise, clinical, deadpan pedantic tone]",
    speed: 1.0,
    label: "Preciso e clínico",
  },
  enciclopedia: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[dry, erudite, melancholic professor tone]",
    speed: 0.94,
    label: "Erudito e melancólico",
  },
  retorica: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[sharp, insistent, combative courtroom tone]",
    speed: 1.06,
    label: "Incisivo e combativo",
  },
  empatia: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[soft, gentle, aching compassionate tone]",
    speed: 0.9,
    label: "Suave e dolorido",
  },
  paranoia: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[whispered, jittery, hypervigilant anxious tone]",
    speed: 1.12,
    label: "Sussurrado e febril",
  },
  vontade: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[steady, stoic, resolute deep tone]",
    speed: 0.92,
    label: "Firme e estoico",
  },
  espirito: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[haunted, poetic, slow atmospheric murmur]",
    speed: 0.86,
    label: "Poético e assombroso",
  },
  intrusao: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[quick, focused, sly underground operator tone]",
    speed: 1.1,
    label: "Ágil e predador",
  },
  frieza: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[flat, icy, emotionless calm tone]",
    speed: 0.95,
    label: "Seco e glacial",
  },
  insonia: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[hoarse, exhausted, feverish late-night whisper]",
    speed: 0.91,
    label: "Exausto e insone",
  },
  eletroquimica: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[raspy, grinning, hungry reckless tone]",
    speed: 1.08,
    label: "Sedutor e faminto",
  },
  camaleao: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[theatrical, expressive, dramatic actor tone]",
    speed: 1.02,
    label: "Teatral e dramático",
  },
  insinuacao: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[wry, ironic, sly amused tone]",
    speed: 1.01,
    label: "Irônico e astuto",
  },
  submundo: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[gravelly, cynical, streetwise dockside tone]",
    speed: 0.96,
    label: "Cínico de porto",
  },
  percepcao: {
    voiceId: PROTAGONIST_VOICE_ID,
    cue: "[hushed, attentive, deliberate observant tone]",
    speed: 0.97,
    label: "Atento e contido",
  },
};

export const narratorVoice: VoiceToneProfile = {
  voiceId: NARRATOR_VOICE_ID,
  cue: "[deep, measured, rainy noir storyteller]",
  speed: 0.93,
  label: "Narrador noir",
};

/** 12 completely distinct verified Brazilian Portuguese (pt-br) character voices. */
export const characterVoiceMap: Record<CharacterId, VoiceToneProfile> = {
  helena: {
    voiceId: "53500370ae024ce6ad6c96ad27ef9b3a", // Heloísa (early 50s female)
    cue: "[composed, pragmatic newsroom editor, guarded authority]",
    speed: 0.98,
    label: "Heloísa · Editora",
  },
  lia: {
    voiceId: "b3c060cc41544a7da94a2c487647c902", // Letícia (late 20s female)
    cue: "[breathless, urgent, frightened yet defiant young woman]",
    speed: 1.03,
    label: "Letícia · Analista",
  },
  joana: {
    voiceId: "0e26d2df0d0848e3b34099bfb55fd6ea", // Beatriz (young confident female)
    cue: "[tense, guarded, fiercely loyal dockworker daughter]",
    speed: 1.02,
    label: "Beatriz · Conferente",
  },
  nina: {
    voiceId: "1fc4379203314257aaedbb7c6ab565bb", // Juliana (late 20s clear female)
    cue: "[clear, calm, skeptical archivist]",
    speed: 0.99,
    label: "Juliana · Arquivista",
  },
  tereza: {
    voiceId: "7482bb8c005146d89e9b09266e6a56b8", // Sônia (late 50s female)
    cue: "[warm, dignified, grieving older mother]",
    speed: 0.9,
    label: "Sônia · Líder Comunitária",
  },
  mauro: {
    voiceId: "0a51cbb085be4933b620ab9bfa6964ca", // Marcelo (late 40s male)
    cue: "[exhausted, tense, fearful father under coercion]",
    speed: 0.96,
    label: "Marcelo · Supervisor",
  },
  viana: {
    voiceId: "add7bcb8d3c8423bbfa152ca232aad6e", // Ricardo (late 40s cold monotone male)
    cue: "[icy, polite, ruthless corporate executive]",
    speed: 0.94,
    label: "Ricardo · Diretor",
  },
  otavio: {
    voiceId: "7867cd0921824c0fafad69768d111b96", // Otávio (early 50s deep calm male)
    cue: "[weary, quiet, guilt-ridden older doctor]",
    speed: 0.91,
    label: "Otávio · Médico",
  },
  rui: {
    voiceId: "b3a986e628a2415796b56c34479f3bc5", // Samuel (late 20s smooth male)
    cue: "[dry, wry, street-smart underground sysadmin]",
    speed: 1.04,
    label: "Samuel · @ponte_zero",
  },
  dario: {
    voiceId: "5bbb2dc9f1234230879f95319da865b1", // Renato (mid 40s deep male)
    cue: "[gruff, menacing, blunt maritime enforcer]",
    speed: 0.93,
    label: "Renato · @corvo_mar",
  },
  sergio: {
    voiceId: "2607a41f6f0c4a8bb12cae5f84e1fc64", // Caio (mid 20s male)
    cue: "[lazy, flustered, nervous municipal clerk]",
    speed: 1.05,
    label: "Caio · Compras",
  },
  renato: {
    voiceId: "0ffee1af32254090b3630823baade12b", // Rafael (confident brisk male)
    cue: "[smug, breezy, vain businessman who panics easily]",
    speed: 1.04,
    label: "Rafael · Maré Viva",
  },
};

/** Minor callers & intercepted recording voices (all distinct from main 12 + narrator + protagonist). */
export const minorVoiceMap = {
  camila: {
    voiceId: "41a01ccb81e348e1941f9cea9e814120", // Gabriela (late 20s female)
    cue: "[brisk, curious investigative reporter]",
    speed: 1.05,
    label: "Gabriela · Folha do Litoral",
  },
  seu_ivo: {
    voiceId: "d0a1020822f64d07905bd4f4cb37fba9", // NARRADOR (warm deep male)
    cue: "[warm, gravelly older newsstand keeper]",
    speed: 0.92,
    label: "Seu Ivo · Banca do Cais",
  },
  barca_cmd: {
    voiceId: "70d10a6856b241ca81e5abe3bc0ec3e8", // Tomás (Fish Official pt-br)
    cue: "[clipped, calm ferry captain speaking over VHF radio]",
    speed: 1.0,
    label: "Comandante Barca Bruma-II",
  },
  everaldo: {
    voiceId: "cdc1a2dc59e24a58a8b9997a5f72081f", // Mateus (Fish Official pt-br)
    cue: "[urgent, panicked technician shouting inside loud floodgate room]",
    speed: 1.06,
    label: "Everaldo · Operador Comporta 3",
  },
} as const satisfies Record<string, VoiceToneProfile>;

export type AudioScriptCategory =
  | "intro"
  | "day_beat"
  | "monologue_line"
  | "monologue_reply"
  | "message"
  | "quick_topic"
  | "dialogue_check"
  | "tape"
  | "event"
  | "ending"
  | "thought"
  | "passive";

export type AudioScriptEntry = Readonly<{
  id: string;
  category: AudioScriptCategory;
  speaker: string;
  voiceId: string;
  cue: string;
  speed: number;
  text: string;
  skill?: SkillId;
  character?: CharacterId;
}>;

/**
 * Strips inline RPG stat tags, markdown backticks, and normalizes technical
 * units so Fish Audio S3 Pro reads clean, atmospheric Portuguese prose.
 */
export function sanitizeSpeechText(raw: string): string {
  let out = raw
    // Remove bracketed stage directions inside transcripts (keep cue separate)
    .replace(/\[[^\]]{3,80}\]/g, " ")
    // Remove trailing parenthetical RPG stat hints like "(+1 Lógica neste turno, +25 XP)"
    .replace(
      /\(\s*(?:[+-]\d|\d+%|executado|exclusivo|pista|sem valor|material promocional)[^)]*\)\s*/gi,
      " ",
    )
    // Remove pure stat tokens like "+1 Moral." when left inline at end
    .replace(/\s+[+-]\d+\s+(?:Moral|Fôlego|XP|Calor)\.?$/i, "")
    // Strip markdown formatting
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    // Normalize common abbreviations & symbols for natural PT-BR speech
    .replace(/\b140Hz\b/gi, "140 hertz")
    .replace(/\b(\d+)\s?Hz\b/gi, "$1 hertz")
    .replace(/\bUTC-3\b/g, "UTC menos três")
    .replace(/\b2FA\b/g, "dois fatores")
    .replace(/\bAIS\b/g, "A-I-S")
    .replace(/\bSCADA\b/g, "escada")
    .replace(/\bVHF\b/g, "V-H-F")
    .replace(/\bNTP\b/g, "N-T-P")
    .replace(/\bEXIF\b/g, "éxis-if")
    .replace(/\bR\$\s*([\d.,]+)/g, "$1 reais")
    .replace(/\b(\d{2})h(\d{2})\b/g, "$1 e $2")
    .replace(/\b(\d{2})h\b/g, "$1 horas")
    .replace(/\bsrv-([a-z0-9-]+)\.sb\b/gi, (_m, name: string) => name.replaceAll("-", " "))
    .replace(/\.sb\b/gi, " ponto éssi bê")
    .replace(/@([a-z0-9_]+)/gi, "$1")
    .replace(/#/g, "número ")
    .replace(/→|->/g, " para ")
    .replace(/×/g, " por ")
    .replace(/—/g, ", ")
    .replace(/\s+/g, " ")
    .trim();

  if (out.length > 0 && !/[.!?…]$/.test(out)) out += ".";
  return out;
}

/** Formats input text with Fish Audio S3 Pro bracketed natural-language tone cue. */
export function formatFishPrompt(text: string, cue: string): string {
  const clean = sanitizeSpeechText(text);
  const normalizedCue = cue.startsWith("[") && cue.endsWith("]") ? cue : `[${cue}]`;
  return `${normalizedCue} ${clean}`.trim();
}

/** Curated top 30 passive inner-voice IDs covering all 16 skills & key files/clues. */
const FEATURED_PASSIVE_IDS = new Set<string>([
  // Day 1 personal dossier & contracts (all 4 archetypes)
  "ap_me_forense_1",
  "ap_me_fantasma_1",
  "ap_me_camaleao_1",
  "ap_me_quebrado_1",
  "ap_contrato_forense",
  "ap_contrato_camaleao",
  "ap_contrato_fantasma",
  "ap_contrato_quebrado",
  // Multi-voice absurd clashes
  "ap_extrato_clash_1",
  "ap_extrato_clash_2",
  "ap_banca_ivo_clash",
  "ap_draga_absurd",
  // Key forensic files & sites across all 16 skills
  "dp_guia_enciclopedia", // enciclopedia
  "dp_caderno2021_espirito", // espirito
  "dp_fabio_retorica", // retorica
  "dp_post2347_insinuacao", // insinuacao
  "dp_post2347_camaleao", // camaleao
  "dp_chuva_manifesto_empatia", // empatia
  "dp_fabio_2023_intrusao", // intrusao
  "dp_clube_nautico_submundo", // submundo
  "dp_ntp_rejeitado_forense", // forense
  "dp_vento_semana_insonia", // insonia
  "dp_outros_chantageados_frieza", // frieza
  "dp_extrato_eletroquimica", // eletroquimica
  "dp_extrato_vontade", // vontade
  "dp_extrato_paranoia", // paranoia
  "dp_pub_logica", // logica
  "dp_aud_ivo_percepcao", // percepcao
  "dp_aud_comporta_espirito",
  "dp_clue_lia_rescued_espirito",
]);

/** Collects every scripted clip to synthesize via Fish Audio S3 Pro (~360 clips). */
export function collectAudioScriptEntries(): AudioScriptEntry[] {
  const entries: AudioScriptEntry[] = [];
  const seen = new Set<string>();
  const push = (entry: AudioScriptEntry) => {
    if (seen.has(entry.id)) return;
    const clean = sanitizeSpeechText(entry.text);
    if (!clean) return;
    seen.add(entry.id);
    entries.push({ ...entry, text: clean });
  };

  // 1. Intro & 4 archetype dossiers (5)
  push({
    id: "intro_case",
    category: "intro",
    speaker: "Narrador",
    voiceId: narratorVoice.voiceId,
    cue: narratorVoice.cue,
    speed: narratorVoice.speed,
    text: "Santa Bruma, 2026. A chuva não para desde a noite em que Lia Vidal desapareceu no Cais quatro. A Linha Clara diz que foi vazamento e desespero. Mas o celular reserva dela ainda respira na sua mesa — e você tem sete dias antes que a cidade inteira apague mais um nome.",
  });
  for (const arch of archetypes) {
    const tone = skillToneProfiles[arch.signatureSkill];
    push({
      id: `intro_arch_${arch.id}`,
      category: "intro",
      speaker: `${arch.name} (Voz Interna)`,
      voiceId: PROTAGONIST_VOICE_ID,
      cue: tone.cue,
      speed: tone.speed,
      skill: arch.signatureSkill,
      text: `${arch.name}. ${arch.epithet}. ${arch.subtitle} ${arch.description}`,
    });
  }

  // 2. Day 1..7 Morning Broadsheet beats (7)
  for (const beat of dayBeats) {
    push({
      id: `day_beat_${beat.day}`,
      category: "day_beat",
      speaker: "Narrador",
      voiceId: narratorVoice.voiceId,
      cue: narratorVoice.cue,
      speed: narratorVoice.speed,
      text: `Dia ${beat.day}. ${beat.headline}. ${beat.shiversLine}`,
    });
  }

  // 3. All 20 inner monologues: lines + choice replies (ALL protagonist voice + skill tone!)
  for (const mono of innerMonologuesCatalog) {
    mono.lines.forEach((line, idx) => {
      const tone = skillToneProfiles[line.skill];
      push({
        id: `mono_${mono.id}_l${idx}`,
        category: "monologue_line",
        speaker: line.skill,
        voiceId: PROTAGONIST_VOICE_ID,
        cue: tone.cue,
        speed: tone.speed,
        skill: line.skill,
        text: line.text,
      });
    });
    for (const choice of mono.choices) {
      const tone = skillToneProfiles[choice.replySkill];
      push({
        id: `mono_reply_${mono.id}_${choice.id}`,
        category: "monologue_reply",
        speaker: choice.replySkill,
        voiceId: PROTAGONIST_VOICE_ID,
        cue: tone.cue,
        speed: tone.speed,
        skill: choice.replySkill,
        text: choice.replyText,
      });
    }
  }

  // 4. All 12 characters' initial messages & voice notes + Day 5 Viana bribe voicemail
  for (const char of charactersCatalog) {
    for (const msg of char.initialMessages) {
      if (!msg.audioId) continue;
      const isLiaPast = msg.from === "lia_past";
      const profile = isLiaPast ? characterVoiceMap.lia : characterVoiceMap[char.id];
      const cue =
        isLiaPast
          ? "[casual, warm young woman hurried in rain, slight urgency]"
          : msg.isVoiceNote && char.id === "joana"
            ? "[terrified, whispered young woman on voice note]"
            : msg.isVoiceNote && char.id === "dario"
              ? "[gruff, menacing dockside voice over crackling VHF radio]"
              : msg.isVoiceNote && char.id === "lia"
                ? "[exhausted, terrified whisper fading over weak lighthouse radio]"
                : profile.cue;
      push({
        id: msg.audioId,
        category: "message",
        speaker: isLiaPast ? "lia" : char.id,
        voiceId: profile.voiceId,
        cue,
        speed: profile.speed,
        character: isLiaPast ? "lia" : char.id,
        text: msg.text,
      });
    }
  }
  push({
    id: "via_voice_bribe",
    category: "message",
    speaker: "viana",
    voiceId: characterVoiceMap.viana.voiceId,
    cue: "[smooth, icy, condescending corporate executive making a quiet bribe offer]",
    speed: 0.92,
    character: "viana",
    text: "Investigador, vamos economizar energia nós dois. Quatro mil reais limpos na sua conta hoje antes das seis. Você fecha o relatório como incidente isolado, paga o aluguel da Sala 304 e nunca mais precisa olhar pro canal quando chove. O relógio está correndo.",
  });

  // 5. All 24 Quick-Topic NPC replies
  for (const qt of quickTopicsCatalog) {
    const profile = characterVoiceMap[qt.character];
    push({
      id: qt.audioId,
      category: "quick_topic",
      speaker: qt.character,
      voiceId: profile.voiceId,
      cue: qt.toneCue ?? profile.cue,
      speed: profile.speed,
      character: qt.character,
      text: qt.reply,
    });
  }

  // 6. All 31 Dialogue Check outcomes (onSuccess.reply + onFailure.reply = 62)
  for (const chk of dialogueChecksCatalog) {
    const profile = characterVoiceMap[chk.character];
    push({
      id: `chk_${chk.id}_win`,
      category: "dialogue_check",
      speaker: chk.character,
      voiceId: profile.voiceId,
      cue: chk.onSuccess.toneCue ?? profile.cue,
      speed: profile.speed,
      character: chk.character,
      text: chk.onSuccess.reply,
    });
    push({
      id: `chk_${chk.id}_fail`,
      category: "dialogue_check",
      speaker: chk.character,
      voiceId: profile.voiceId,
      cue: chk.onFailure.toneCue ?? profile.cue,
      speed: profile.speed,
      character: chk.character,
      text: chk.onFailure.reply,
    });
  }

  // 7. 8 Forensic & Intercepted Audio Tapes
  push({
    id: "tape_lia_2122_raw",
    category: "tape",
    speaker: "lia",
    voiceId: characterVoiceMap.lia.voiceId,
    cue: "[panting, hurried young woman whispering in heavy rain, panicked and muffled]",
    speed: 1.0,
    character: "lia",
    text: "Se alguma coisa acontecer comigo, o arquivo porto sete é só a ponta. Eles não emigraram em 2021. Olha a tabela zero no banco da saúde... vou deixar esse celular na redação com a Helena.",
  });
  push({
    id: "tape_lia_2122_clean",
    category: "tape",
    speaker: "lia",
    voiceId: characterVoiceMap.lia.voiceId,
    cue: "[clear, intense, hushed desperate whisper]",
    speed: 0.9,
    character: "lia",
    text: "Tabela zero. Comporta três. Quatorze nomes. Não confia na Helena.",
  });
  push({
    id: "tape_farol_sos",
    category: "tape",
    speaker: "lia",
    voiceId: characterVoiceMap.lia.voiceId,
    cue: "[trembling, exhausted whisper over weak emergency radio]",
    speed: 0.93,
    character: "lia",
    text: "Aqui é Lia Vidal no Farol Velho. Joana me tirou do Cais quatro. A draga Maré nove está varrendo o canal atrás do meu sinal. A chave do cofre é BAIXADA quatorze. Por favor, me tira daqui antes do Dia seis.",
  });
  push({
    id: "tape_radio_barca",
    category: "tape",
    speaker: "barca_cmd",
    voiceId: minorVoiceMap.barca_cmd.voiceId,
    cue: minorVoiceMap.barca_cmd.cue,
    speed: minorVoiceMap.barca_cmd.speed,
    text: "Torre, aqui é Barca Bruma dois. Embarque no Portão B encerrado às vinte e duas e trinta e nove e quarenta, soltando amarras pontualmente às vinte e duas e quarenta. Nenhum atraso.",
  });
  push({
    id: "tape_radio_corvo",
    category: "tape",
    speaker: "dario",
    voiceId: characterVoiceMap.dario.voiceId,
    cue: "[cold, gravelly enforcer reporting over muffled VHF radio]",
    speed: 0.95,
    character: "dario",
    text: "Corvo para diretoria. Câmera do Cais quatro caiu às vinte e três e trinta e dois. Uma moto vermelha bateu na van e tirou a garota da mira. Confirmado o posto falso às vinte e três e quarenta e sete. Indo varrer o Farol Velho com o radar desligado.",
  });
  push({
    id: "tape_seu_ivo",
    category: "tape",
    speaker: "seu_ivo",
    voiceId: minorVoiceMap.seu_ivo.voiceId,
    cue: minorVoiceMap.seu_ivo.cue,
    speed: minorVoiceMap.seu_ivo.speed,
    text: "Ô meu filho, é o Seu Ivo da banca. Deixei teu café pago aqui embaixo. Antes do dia clarear vi uma van escura da Maré Viva parada no semáforo do cais com o parachoque traseiro arranhado de tinta vermelha de moto. A Joana anda de moto vermelha, não anda? Abre o olho.",
  });
  push({
    id: "tape_helena_viana",
    category: "tape",
    speaker: "helena",
    voiceId: characterVoiceMap.helena.voiceId,
    cue: "[tense, hushed, guilty newsroom editor leaving urgent voicemail]",
    speed: 1.0,
    character: "helena",
    text: "Carlos, é a Helena. A Lia acabou de sair daqui nervosa, deixou o aparelho reserva e disse que vai pegar a barca das dez e quarenta no Cais quatro. Segura a nota pública até amanhã e resolve isso com discrição. O nosso acordo do ano inteiro está em jogo.",
  });
  push({
    id: "tape_comporta_2021",
    category: "tape",
    speaker: "everaldo",
    voiceId: minorVoiceMap.everaldo.voiceId,
    cue: minorVoiceMap.everaldo.cue,
    speed: minorVoiceMap.everaldo.speed,
    text: "Central, aqui é Everaldo na casa de máquinas! Não caiu energia nenhuma, está duzentos e vinte volts normal no painel! A trava hidráulica está presa por comando manual da diretoria — a água já passou da cintura no Beco da Maré! Se alguém achar essa fita, olha a chave física número um!",
  });

  // 8. All 22 Random Events (using protagonist's voice in the event's skill tone!)
  for (const ev of randomEventsCatalog) {
    const tone = skillToneProfiles[ev.voice];
    push({
      id: `event_${ev.id}`,
      category: "event",
      speaker: ev.voice,
      voiceId: PROTAGONIST_VOICE_ID,
      cue: tone.cue,
      speed: tone.speed,
      skill: ev.voice,
      text: `${ev.title}. ${ev.body}`,
    });
  }

  // 9. All 6 Ending Epilogues (Narrator voice)
  for (const end of Object.values(endingsCatalog)) {
    push({
      id: `ending_${end.id}`,
      category: "ending",
      speaker: "Narrador",
      voiceId: narratorVoice.voiceId,
      cue: "[solemn, poignant, slow noir epilogue narration]",
      speed: 0.91,
      text: `${end.title}. ${end.headline}. ${end.epilogue.join(" ")}`,
    });
  }

  // 10. All 11 Internalized Thoughts (Protagonist voice with introspective tone)
  for (const th of thoughts) {
    const bonusSkills = Object.keys(th.completedBonus) as SkillId[];
    const skill: SkillId = bonusSkills[0] ?? "espirito";
    const tone = skillToneProfiles[skill];
    push({
      id: `thought_${th.id}`,
      category: "thought",
      speaker: skill,
      voiceId: PROTAGONIST_VOICE_ID,
      cue: tone.cue,
      speed: Math.max(0.88, tone.speed - 0.03),
      skill,
      text: `${th.name}. ${th.solutionText}`,
    });
  }

  // 11. Featured 30 Passive Inner Voices (all 16 skills covered, protagonist voice!)
  const allPassives = [
    ...absurdPassiveChecks,
    ...extraPassiveChecks,
    ...deepPassiveChecks,
  ];
  for (const pc of allPassives) {
    if (!FEATURED_PASSIVE_IDS.has(pc.id)) continue;
    const tone = skillToneProfiles[pc.skill];
    push({
      id: `passive_${pc.id}`,
      category: "passive",
      speaker: pc.skill,
      voiceId: PROTAGONIST_VOICE_ID,
      cue: tone.cue,
      speed: tone.speed,
      skill: pc.skill,
      text: pc.text,
    });
  }

  return entries;
}
