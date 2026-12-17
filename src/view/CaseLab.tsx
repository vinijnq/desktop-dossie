import React, { useEffect, useRef, useState } from "react";
import { dispositions, intents, oneOf, themes, type PreparedCase } from "../ai/contracts.ts";
import { createMockGameAi } from "../ai/mock.ts";

// Both entry points use the same offline provider; the lab doesn't receive campaign state.
const ai = createMockGameAi();

export function CaseLab({ embedded = false }: { embedded?: boolean }) {
  const [dossier, prepare] = useState<PreparedCase>();
  const [notice, inform] = useState("");
  const [reply, answer] = useState("");
  const [revision, newSession] = useState(0);
  const generation = useRef(0);
  const turn = useRef(0);
  const replyNode = useRef<HTMLOutputElement>(null);
  useEffect(() => {
    if (reply) replyNode.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [reply]);

  async function generate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const seed = String(form.get("seed") ?? "");
    const theme = form.get("theme");
    const ticket = ++generation.current;
    ++turn.current;
    inform("");
    try {
      const result = await ai.generateCase({ seed, ...(oneOf(themes, theme) ? { theme } : {}) });
      if (ticket !== generation.current) return;
      ++turn.current;
      prepare(result.value);
      answer("");
      newSession(ticket);
    } catch {
      if (ticket === generation.current) inform("Confira a semente e o tema.");
    }
  }

  async function speak(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dossier) return;
    const form = new FormData(event.currentTarget);
    const intent = form.get("intent");
    const disposition = form.get("disposition");
    if (!oneOf(intents, intent) || !oneOf(dispositions, disposition)) return;
    const ticket = ++turn.current;
    try {
      const { value } = await ai.replyToCharacter(dossier, {
        caseId: dossier.id,
        characterId: String(form.get("character") ?? ""),
        intent,
        disposition,
        evidenceIds: form.getAll("evidence").map(String),
      });
      if (ticket !== turn.current) return;
      const names = value.referencedEvidenceIds
        .map((id) => dossier.evidence.find((item) => item.id === id)?.title)
        .join(", ");
      answer(value.text + (names ? " · Referência: " + names : ""));
    } catch {
      if (ticket === turn.current) answer("Não foi possível compor a fala.");
    }
  }

  return (
    <article className={"case-lab " + (embedded ? "lab-embedded" : "lab-standalone")}>
      <div className="lab-heading">
        <p className="lab-subtitle">Santa Bruma / Bancada de roteiro</p>
        <h1>Laboratório de casos</h1>
        <p>Gere uma receita, confira as fontes e experimente um diálogo. Nenhuma ação aqui altera o caso da campanha.</p>
        <p className="lab-mode"><i aria-hidden="true" />Mock local · sem rede</p>
      </div>
      <div className="lab-workspace">
        <section aria-labelledby="generate-title">
          <h2 id="generate-title">Nova sessão</h2>
          <form id="generate" onSubmit={generate}>
            <label>
              Semente
              <input name="seed" required maxLength={48} defaultValue="farol-01"
                pattern={"[A-Za-z0-9][A-Za-z0-9_\\-]{0,47}"} />
            </label>
            <label>
              Tema
              <select name="theme">
                <option value="">Escolher pela semente</option>
                <option value="arquivo">Arquivo</option>
                <option value="evento">Evento</option>
                <option value="colecao">Coleção</option>
              </select>
            </label>
            <button type="submit" className="lab-primary">Gerar caso offline</button>
          </form>
          <p id="notice" role="status">{notice}</p>
          {dossier && (
            <form id="dialogue" onSubmit={speak} key={revision}>
              <h2>Conversa fictícia</h2>
              <label>
                Personagem
                <select name="character">
                  {dossier.characters.map(({ name, job, id }) => (
                    <option value={id} key={id}>{name} · {job}</option>
                  ))}
                </select>
              </label>
              <div className="lab-controls">
                <label>
                  Intenção
                  <select name="intent">
                    <option value="greeting">Cumprimentar</option>
                    <option value="timeline">Perguntar o horário</option>
                    <option value="evidence">Mostrar prova</option>
                    <option value="rapport">Ganhar confiança</option>
                    <option value="followup">Retomar assunto</option>
                  </select>
                </label>
                <label>
                  Postura
                  <select name="disposition">
                    <option value="neutral">Neutra</option>
                    <option value="wary">Desconfiada</option>
                    <option value="open">Aberta</option>
                  </select>
                </label>
              </div>
              <fieldset>
                <legend>Evidências em mãos</legend>
                {dossier.evidence.map(({ id, title }) => (
                  <label key={id}><input type="checkbox" name="evidence" value={id} />{title}</label>
                ))}
              </fieldset>
              <button type="submit">Enviar fala simulada</button>
            </form>
          )}
        </section>
        {dossier ? (
          <section id="case" className="lab-recipe" aria-labelledby="case-title" key={revision}>
            <p className="lab-subtitle" id="recipe">{dossier.id}</p>
            <h2 id="case-title">{dossier.title}</h2>
            <p id="briefing">{dossier.briefing}</p>
            <output id="reply" ref={replyNode} aria-live="polite">{reply}</output>
            <details>
              <summary>Ver cronologia e rotas <span>(spoilers)</span></summary>
              <ol id="timeline">
                {dossier.timeline.map(({ minute, activity }, index) => (
                  <li key={index}>
                    <time>{Math.floor(minute / 60)}:{String(minute % 60).padStart(2, "0")}</time>
                    {" · "}{activity}
                  </li>
                ))}
              </ol>
              <h3>Rotas independentes</h3>
              <ul id="routes">
                {dossier.routes.map(({ title, evidenceIds }) => (
                  <li key={title}>
                    {title}: {evidenceIds
                      .map((id) => dossier.evidence.find((item) => item.id === id)?.title)
                      .join(", ")}
                  </li>
                ))}
              </ul>
              <h3>Conclusão demonstrável</h3>
              <p id="resolution">
                {dossier.hypotheses.find((item) => item.id === dossier.resolution.hypothesisId)?.claim}
              </p>
            </details>
          </section>
        ) : (
          <section className="lab-recipe lab-empty" aria-label="Prévia da receita">
            <h2>Nenhuma receita gerada</h2>
            <p>Uma semente repetida cria o mesmo caso. A ficha e as opções de conversa aparecem aqui.</p>
          </section>
        )}
      </div>
    </article>
  );
}
