import {
  dispositions, intents, oneOf, themes,
  type PreparedCase,
} from "../ai/contracts.ts";
import { createMockGameAi } from "../ai/mock.ts";

const ai = createMockGameAi();
const byId = <T extends HTMLElement = HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

const composer = byId<HTMLFormElement>("dialogue");
const character = byId<HTMLSelectElement>("character");
const evidenceOptions = byId("evidence-options");
const reply = byId("reply");
const notice = byId("notice");
const spoiler = byId("case").querySelector("details")!;
let active: PreparedCase | undefined;
let generation = 0;
let turn = 0;

function li(text: string) {
  const node = document.createElement("li");
  node.textContent = text;
  return node;
}

function render(dossier: PreparedCase) {
  active = dossier;
  spoiler.open = false;
  reply.textContent = "";
  byId("recipe").textContent = dossier.id;
  byId("case-title").textContent = dossier.title;
  byId("briefing").textContent = dossier.briefing;
  byId("timeline").replaceChildren(...dossier.timeline.map(({ minute, activity }) => {
    const stamp = `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, "0")}`;
    return li(`${stamp} · ${activity}`);
  }));
  byId("routes").replaceChildren(...dossier.routes.map(({ title, evidenceIds }) =>
    li(`${title}: ${evidenceIds.map((id) => dossier.evidence.find((item) => item.id === id)?.title).join(", ")}`),
  ));
  byId("resolution").textContent =
    dossier.hypotheses.find((item) => item.id === dossier.resolution.hypothesisId)?.claim ?? "";
  character.replaceChildren(...dossier.characters.map(({ name, job, id }) => new Option(`${name} · ${job}`, id)));
  evidenceOptions.replaceChildren(...dossier.evidence.map(({ id, title }) => {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = id;
    const label = document.createElement("label");
    label.append(input, title);
    return label;
  }));
  byId("case").hidden = false;
  composer.hidden = false;
}

byId<HTMLFormElement>("generate").addEventListener("submit", async (event) => {
  event.preventDefault();
  const ticket = ++generation;
  notice.textContent = "";
  const seed = byId<HTMLInputElement>("seed").value;
  const theme = byId<HTMLSelectElement>("theme").value;
  try {
    const result = await ai.generateCase({ seed, ...(oneOf(themes, theme) ? { theme } : {}) });
    if (ticket === generation) render(result.value);
  } catch {
    if (ticket === generation) notice.textContent = "Confira a semente e o tema.";
  }
});

composer.addEventListener("submit", async (event) => {
  event.preventDefault();
  const dossier = active;
  if (!dossier) return;
  const ticket = ++turn;
  const intent = byId<HTMLSelectElement>("intent").value;
  const disposition = byId<HTMLSelectElement>("disposition").value;
  if (!oneOf(intents, intent) || !oneOf(dispositions, disposition)) return;
  const evidenceIds = Array.from(evidenceOptions.querySelectorAll<HTMLInputElement>("input:checked"), (input) => input.value);
  try {
    const { value } = await ai.replyToCharacter(dossier, {
      caseId: dossier.id, characterId: character.value, intent, disposition, evidenceIds,
    });
    if (ticket !== turn || dossier !== active) return;
    const sources = value.referencedEvidenceIds.map((id) => dossier.evidence.find((item) => item.id === id)?.title).join(", ");
    reply.textContent = value.text + (sources ? ` · Referência: ${sources}` : "");
  } catch {
    if (ticket === turn && dossier === active) reply.textContent = "Não foi possível compor a fala.";
  }
});
