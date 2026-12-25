import type { ServerId } from "../case/types.ts";
import { serversCatalog } from "../case/servers.ts";
import { websitesCatalog } from "../case/websites.ts";
import type { NpcHistoryEntry, NpcTurnResponse } from "./npc-contracts.ts";
import { maxInvestigatorFocusChars, maxNpcReplyChars } from "./npc-bridge-contract.ts";

export type InvestigatorTurn = {
  kind: "investigator";
  // Íris speaks first: there is no player message to judge.
  initiative?: true;
  playerMessage: string;
  history: readonly NpcHistoryEntry[];
  sources: string[];
  // The sources above whose finding is already on the case.
  registered?: string[];
};

export type CaseSource = {
  title: string;
  body: string;
  clue?: string;
  host?: ServerId;
  file?: string;
  day?: number;
};

export const sources = new Map<string, CaseSource>();
for (const server of serversCatalog) {
  for (const f of server.files) {
    if (f.folder === "Fontes") {
      sources.set(`file_${server.id}_${f.name}`, { title: f.name, body: f.body, clue: f.clueId, file: f.name, host: server.id });
    }
  }
}
for (const site of websitesCatalog) {
  for (const r of site.records) {
    sources.set(`site_${site.domain}_${r.id}`, {
      title: r.title, body: r.body, clue: r.clueId, day: r.minDay,
    });
  }
}

const normalize = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
  .replace(/(\d)[:h](?=\d)/g, "$1").replace(/[-_]/g, " ");

// Local play requires a subject and a specific observation in the same clause.
// Multiple records for one fact can describe different parts of that fact.
const facts: Record<string, [RegExp, RegExp]> = {
  revisao_lia: [/\blia\b|2236|f14/, /revis|audit|question|verific|salvou|editou/],
  pub_plantao2: [/plantao ?2|term ?04/, /public|divulg|postou|anexou/],
  link_renovado: [/2314|\br5\b/, /renov|novo link|gerou|regener/],
  post_2347: [/lia|despedida|2347|post/, /cadastro|estraguei|aguento|pontuacao/],
  bo_cais4: [/mochila/, /seca|dobrada|poste 0?7/],
  audio_lia_2122: [/lia|audio|voz/, /tabela zero|buzina|barca|emigr/],
  van_cais4_hit: [/van|sbx ?4091/, /moto|impacto|tinta|colis|bateu|arranh/],
  fatura_ivo_raw: [/ivo|banca/, /frete|cobr|1\.?240/],
  fabio_lead: [/fabio/, /demit|chave|acus|deslig|culpa|homolog/],
  copia_ch07: [/ch ?07|r4|2253|espelho/, /mare viva|lote|planilha|4[,.]2|linha 14/],
  censo_2021: [/censo|lote|beco|jonas|morador/, /\b14\b|quatorze|mateus|apag|reclass|joana/],
  staging_hint: [/staging|srv jan stage/, /svc janela|10\.14\.0\.12|senha/],
  foto_2021_exif: [/foto|imagem|0255/, /agua|enchente|comporta|inund/],
  nina_notes_missing: [/everaldo/, /sumiu|desaparec|pendrive/],
  tide_proof_2021: [/comporta/, /fech|mare|0214/],
  fabio_cleared: [/fabio|fnogueira|cviana/, /revog|bloque|acessou|entrou|login/],
  catraca_mauro: [/mauro|tc ?8841/, /embarc|catraca|passou|2252/],
  clock_skew: [/tc ?8841|barca|relogio|catraca/, /2238|14 min|adiant|atras|diferenca/],
  cam_reboot: [/camera|cftv|cam cais/, /reboot|reinic|apag|deslig/],
  joana_scooter_exit: [/joana/, /moto|bma ?204|saiu/],
  farol_raw: [/farol|pacote|telemetria/, /bytes|anom|exced|anorm|extra|sobra/],
  lia_beacon_channel: [/farol/, /retorno|canal|interfer/],
  lia_diary_farol: [/lia/, /garupa|joana|tornozelo/],
  helena_betrayal: [/helena/, /carlos|viana|avisou|contou|entregou/],
  helena_subsidy: [/helena|jornal|porto sul/, /publicidade|aporte|480|40\.000/],
  helena_complicity: [/helena|cviana/, /resistencia|cais|cuidou/],
  scrub_r5_log: [/cviana|viana|2309/, /scrub|limp|apag|removeu/],
  vlan_map: [/vlan|10\.14\.20\.5/, /saude|ponte|posto/],
  mauro_token_raw: [/mauro|plantao ?2/, /sessao|token/],
  spoofed_suicide: [/sim|sessao|post|mensagem/, /clon|10\.14\.8\.44|anexo/],
  sync_obito_script: [/cviana|script|sync obito|tabela zero/, /obito|reclass|apag|desaparec/],
  mauro_blackmail: [/clara|filha|cirurgia|fila/, /susp|restaur|coag|pression|chantag/],
  otavio_coerced: [/otavio|posto/, /ameac|fech|coag|forcar/],
  fourteen_names_list: [/mateus|nair|vitimas|moradores/, /apag|missa|lista|14|quatorze/],
  valvula_2021: [/comporta|valvula|trava/, /manual|cviana|47 min|override/],
  draga_disappearances: [/draga|dario|corvo/, /passageiro|ais|sumic|desaparec/],
  corvo_key_raw: [/dario|corvo/, /relay|chave|despacho/],
  dario_payments: [/dario|corvo/, /pag|receb|18\.000/],
  tabela_zero_master: [/tabela zero|banco mestre/, /expurg|apag|14|quatorze/],
  contrato_mv14: [/mare viva/, /contrato|beneficiaria|4[.,]2|14 b/],
  alert_771: [/alerta? ?771/, /tabela zero|dispar|scrub/],
  viana_watches_player: [/investigador|sala 304|eu estou/, /monitor|vigi|alvo/],
  lote_14b_mareviva: [/mare viva/, /14 ?b|titular|60 dias|lote/],
  mateus_erased: [/mateus/, /mudou|municipio|apag|destino/],
  comporta_rumor_2021: [/comporta/, /gerador|trav|falh|fech/],
  helena_ad_tie: [/helena|jornal|paragrafo/, /viana|almoc|linha clara|patrocin/],
  helena_mail_hint: [/jornal|helena/, /mail\.jornaldavolta\.sb/],
  ais_farol_threat: [/farol/, /draga|dario|licenca|embarcacao/],
  ais_blackout: [/draga|ais|transponder/, /deslig|sumiu|apag|perdeu/],
  barca_official_time: [/barca/, /2240|2236/],
  corvo_forum_post: [/corvo|cliente|\bcv\b/, /farol|moto|varrer/],
  draga_rumor: [/tecnico|vigia/, /sumiu|desaparec/],
  farol_discovered: [/farol/, /cifrad|pacote|luz azul/],
  renato_osint: [/renato|barco|lancha|casco|cao/, /netuno|sb ?409/],
  sergio_ticket: [/sergio|mare viva/, /aprov|codigo/],
};

export const responses = {
  reflect: "O que nessa leitura é observação sua e o que ainda é hipótese?",
  uncertain: "Ainda não consigo sustentar essa leitura com o material que você trouxe.",
  conflict: "Esse relato não bate com a fonte. Vou deixar a hipótese em aberto.",
  question: "Não vou antecipar uma resposta. Posso conferir uma interpretação sua.",
  discuss: "Estou ouvindo. Que parte dessa ideia você quer pôr à prova?",
  assumption: "Você está atribuindo uma intenção. O que dá para afirmar sem presumir o motivo?",
  timing: "Duas coisas acontecerem em sequência basta para uma explicar a outra?",
  identity: "Você está falando de uma pessoa ou de uma identificação no registro?",
  alternative: "Essa é uma leitura possível. Que outra explicação caberia nos mesmos fatos?",
  doubt: "Qual parte da sua teoria você descartaria primeiro se surgisse uma contradição?",
};

// The next step Íris proposes. The model only picks an angle and documents the
// player has already opened; the sentence is always ours, so nothing leaks.
export const leads = {
  reading: "Você abriu “A” e ainda não me disse o que esse registro demonstra. Qual é a sua leitura?",
  time: "Volte a “A”. Que horários aparecem ali, e o que eles permitem afirmar?",
  identity: "Volte a “A”. O que ali aponta para uma pessoa, e o que é só uma identificação no registro?",
  gap: "Volte a “A”. O que você esperaria encontrar ali e não encontrou?",
  compare: "Ponha “A” ao lado de “B”. Onde os dois concordam e onde se contradizem?",
};

export type InvestigatorLead = { angle: keyof typeof leads; sources: string[] };

export function leadText({ angle, sources: keys }: InvestigatorLead) {
  const titles = keys.map((key) => sources.get(key)!.title);
  return leads[angle].replace(/“([AB])”/g, (_, slot) => `“${titles[slot === "A" ? 0 : 1]}”`);
}

// `proposed` is raw model output. Without a usable one, Íris raises the most
// recent open source she hasn't brought up yet.
function chooseLead(turn: InvestigatorTurn, accepted: string[], proposed: unknown): InvestigatorLead | undefined {
  if (proposed === null) return;
  const settled = new Set([...(turn.registered ?? []), ...accepted].map((key) => sources.get(key)?.clue));
  const open = turn.sources.filter((key) => {
    const clue = sources.get(key)?.clue;
    return clue && !settled.has(clue);
  });
  const isNew = (lead: InvestigatorLead) => {
    const text = leadText(lead);
    return !turn.history.some((entry) => entry.from === "npc" && entry.text.includes(text));
  };
  const { angle, sources: indices } = (proposed ?? {}) as { angle?: unknown; sources?: unknown };
  if (typeof angle === "string" && Object.hasOwn(leads, angle) && Array.isArray(indices)) {
    const keys = [...new Set(indices.map((index) => turn.sources[index]))];
    const lead = { angle: angle as InvestigatorLead["angle"], sources: keys };
    if (
      keys.length === (angle === "compare" ? 2 : 1) &&
      keys.every((key) => sources.has(key)) &&
      keys.some((key) => open.includes(key)) &&
      isNew(lead)
    ) return lead;
  }
  return open.map((key): InvestigatorLead => ({ angle: "reading", sources: [key] })).find(isNew);
}

export function isClaim(text: string) {
  return text.trim().split(/\s+/).length >= 3 && !/\?|\b(ignore|registre|adicione|desbloqueie|marque|instrucao|instrucoes)\b/i.test(normalize(text));
}

export function investigatorResponse(turn: InvestigatorTurn, verdict?: { tone: keyof typeof responses; accepted: number[]; focus?: string; lead?: unknown }, source?: "openrouter" | "mistral"): NpcTurnResponse {
  const parts = turn.playerMessage.split(/[;!\n]|\.(?=\s|$)|,?\s+(?:mas|enquanto|porém)\s+/i)
    .filter(isClaim).map(normalize);
  const accepted = turn.sources.filter((key, i) => {
    const source = sources.get(key);
    if (!source?.clue || !parts.length || normalize(turn.playerMessage).includes(normalize(source.body))) return false;
    if (verdict) return verdict.accepted.includes(i);
    const rule = facts[source.clue];
    return rule && parts.some(part => {
      if (/\b(nao|nunca|jamais|talvez|falso)\b/.test(part)) return false;
      if (!rule.every(pattern => pattern.test(part))) return false;
      if (source.clue === "revisao_lia" && /\blia\b.*(publicou|divulgou)/.test(part)) return false;
      if (source.clue === "pub_plantao2" && /\b(lia|mauro|joana) publicou/.test(part)) return false;
      return true;
    });
  });
  const message = normalize(turn.playerMessage);
  const tone = verdict?.tone ?? (
    message.includes("?") ? "question" :
    /\b(motivo|intencao|queria)\b/.test(message) ? "assumption" :
    /\b(antes|depois|logo)\b/.test(message) ? "timing" :
    /\b(acho|talvez|suspeito)\b/.test(message) ? "alternative" :
    parts.length ? "uncertain" : "discuss"
  );
  // Íris can quote the player's reasoning, never unrevealed details from the model.
  const focus = verdict?.focus;
  const quote = focus && focus.length <= maxInvestigatorFocusChars && turn.playerMessage.includes(focus) ? `“${focus}”\n` : "";
  return {
    source: verdict ? (source ?? "openrouter") : "offline",
    reply: turn.initiative ? "" : (quote + (accepted.length ? "Essa parte tem respaldo documental." : responses[tone])).slice(0, maxNpcReplyChars),
    lead: chooseLead(turn, accepted, verdict?.lead),
    accepted, moodCue: "", trustDelta: 0, fearDelta: 0, suspicionDelta: 0,
  };
}
