import React, { useEffect, useRef, useState } from "react";
import { decisions, type Case, type Host } from "../kernel";
import {
  claims, evaluate, interviews, isClaim, newsroom, sources,
  type Interview, type Reader, type SourceId,
} from "../pilot.ts";

export function InterviewPane({ who, game, update }: {
  who: Reader;
  game: Case;
  update: () => void;
}) {
  const history = game.interviews.filter((id) => interviews[id].who === who);
  const options = (Object.entries(interviews) as [Interview, (typeof interviews)[Interview]][])
    .filter(([id, turn]) => turn.who === who && !game.interviews.includes(id));
  const latest = useRef<HTMLLIElement>(null);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (sent) latest.current?.focus({ preventScroll: false });
  }, [history.length, sent]);
  return (
    <section className="interview" aria-label={"Conversa com " + who}>
      <ol aria-live="polite" aria-relevant="additions">
        {history.map((id, i) => (
          <li key={id} tabIndex={-1} ref={i === history.length - 1 ? latest : undefined}>
            <div className="turn ask">
              <b>Você</b>
              <p>{interviews[id].question}</p>
            </div>
            <div className="turn answer">
              <b>{who}</b>
              <p>{interviews[id].answer}</p>
              {id === "mauroChallenge" && <small>MA-01 · Depoimento anexado ao mural</small>}
            </div>
          </li>
        ))}
      </ol>
      {options.length > 0 ? (
        <div className="interview-actions">
          <small>O que você quer perguntar?</small>
          {options.map(([id, turn]) => (
            <button
              disabled={!game.canInterview(id)}
              key={id}
              onClick={() => {
                if (game.interview(id)) {
                  setSent(true);
                  update();
                }
              }}
            >
              {turn.label}
            </button>
          ))}
          {options.some(([id]) => id === "mauroChallenge" && !game.canInterview(id)) &&
            <small>Fixe a cópia arquivada e o registro da publicação para confrontar Mauro.</small>
          }
        </div>
      ) : <small>Não há perguntas novas nesta conversa.</small>}
    </section>
  );
}

type OpenSource = (host: Host, name: string, folder?: "Fontes" | "Trabalho") => void;
export function CaseTimeline({ game, openSource, openMail }: {
  game: Case;
  openSource: OpenSource;
  openMail: () => void;
}) {
  return (
    <details className="case-timeline">
      <summary>Cronologia documentada <span>{game.knownSources.length} fontes</span></summary>
      {game.knownSources.length === 0 ? (
        <p>Os horários aparecem aqui quando você fixa fontes no mural.</p>
      ) : (
        <ol>
          {game.knownSources.map((source) => {
            const file = Object.entries(newsroom).find(([, doc]) => doc.id === source.id)?.[0];
            const archiveOnDisk = game.machines.Chuva.state.disk.some((f) => f.proof === "CH-07");
            return (
              <li key={source.id}>
                <span className="timeline-clock">{source.time}</span>
                <div>
                  <b>{source.label}</b> <small>{source.id}</small>
                  <p>{source.establish}</p>
                  {file ? (
                    <button className="inline" onClick={() => openSource("Redação", file)}>Abrir documento</button>
                  ) : source.id === "MA-01" ? (
                    <button className="inline" onClick={openMail}>Ir às mensagens</button>
                  ) : archiveOnDisk ? (
                    <button className="inline" onClick={() => openSource("Chuva", "copia.txt")}>Abrir cópia</button>
                  ) : (
                    <small>Cópia preservada no mural, mesmo sem o arquivo na estação.</small>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </details>
  );
}

export function Dossier({ game, update, restart, openSource }: {
  game: Case;
  update: () => void;
  restart: () => void;
  openSource: OpenSource;
}) {
  const [confirm, setConfirm] = useState(false);
  const [output, setOutput] = useState<{ name?: string; label: string }>();
  const [error, setError] = useState("");
  const report = game.report;
  const draft = game.reportDraft;
  const inputs = game.knownSources;
  const heading = useRef<HTMLHeadingElement>(null);
  const verdict = report && evaluate(report);
  const delivered = !!(game.decision || report);
  useEffect(() => {
    if (delivered && heading.current?.closest(".active"))
      heading.current.focus({ preventScroll: true });
  }, [delivered]);
  if (delivered) {
    return (
      <section className="dossier delivery" aria-label="Dossiê entregue"
        onKeyDown={(e) => { if (e.key === "Escape") setConfirm(false); }}>
        <div className="dossier-heading">
          <p>Devolutiva do editor</p>
          <h2 ref={heading} tabIndex={-1}>{verdict?.title || "Entrega anterior"}</h2>
        </div>
        {report && verdict ? (
          <>
            <p>{verdict.outcome}</p>
            <p className="verdict-reason">{verdict.reason}</p>
            <dl className="sent">
              <dt>Conclusão enviada</dt><dd>{claims[report.claim]}</dd>
              <dt>Fontes citadas</dt>
              <dd>
                <ul>
                  {sources.filter((source) => report.citations.includes(source.id)).map((source) => (
                    <li key={source.id}>
                      <small>{source.id}</small>{" "}
                      {source.id === "RT-50" && report.redactWitness
                        ? "Testemunha com identidade preservada"
                        : source.label}
                    </li>
                  ))}
                </ul>
              </dd>
            </dl>
          </>
        ) : <p>{decisions[game.decision as keyof typeof decisions]}</p>}
        <div className="dossier-actions">
          <button onClick={() => {
            game.reopenReport();
            setConfirm(false);
            setError("");
            setOutput(undefined);
            update();
          }}>Rever conclusão</button>
          {report && <button onClick={() => {
            const result = game.exportReport();
            setOutput(result.file
              ? { name: result.file.name, label: "Salvo em Redação / Trabalho" }
              : { label: result.error });
            update();
          }}>Exportar no disco virtual</button>}
          <button onClick={() => setConfirm(!confirm)} aria-expanded={confirm}>Novo caso</button>
        </div>
        {output && <div className="dossier-output" role="status">
          {output.label}
          {output.name && <button className="inline" onClick={() => openSource("Redação", output.name!, "Trabalho")}>
            Abrir {output.name}
          </button>}
        </div>}
        {confirm && <div className="restore">
          <p>Apagar o progresso salvo e recomeçar este caso?</p>
          <div className="dossier-actions">
            <button autoFocus onClick={() => setConfirm(false)}>Cancelar</button>
            <button onClick={restart}>Recomeçar</button>
          </div>
        </div>}
      </section>
    );
  }
  if (!inputs.length) return null;
  function toggle(id: SourceId) {
    draft.citations = draft.citations.includes(id)
      ? draft.citations.filter((source) => source !== id)
      : [...draft.citations, id];
    if (!draft.citations.includes("RT-50")) draft.redactWitness = false;
    setError("");
    update();
  }
  return (
    <form className="dossier" onSubmit={(e) => {
      e.preventDefault();
      if (!draft.claim || !game.submitReport(draft.claim, draft.citations, draft.redactWitness)) {
        setError("Escolha a conclusão e cite pelo menos uma fonte fixada.");
      } else setError("");
      update();
    }}>
      <div className="dossier-heading">
        <p>Jornal da Volta</p>
        <h2>Escrever o dossiê</h2>
      </div>
      <fieldset>
        <legend>Qual conclusão enviar ao editor?</legend>
        <div className="hypotheses">
          {Object.entries(claims).map(([id, label]) => (
            <button
              type="button"
              key={id}
              aria-pressed={draft.claim === id}
              onClick={() => {
                if (isClaim(id)) draft.claim = id;
                setError("");
                update();
              }}
            >
              <i aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Fontes que sustentam a conclusão</legend>
        <div className="source-list">
          {inputs.map((source) => (
            <label key={source.id}>
              <input
                type="checkbox"
                aria-label={"Citar " + source.id}
                checked={draft.citations.includes(source.id)}
                onChange={() => toggle(source.id)}
              />
              <span><b>{source.label}</b><small>{source.id} · {source.time}</small></span>
            </label>
          ))}
        </div>
      </fieldset>
      {draft.citations.includes("RT-50") && (
        <label className="saveOption redact">
          <input type="checkbox" checked={draft.redactWitness} onChange={(e) => {
            draft.redactWitness = e.target.checked;
            update();
          }} />
          Ocultar identidade da testemunha na entrega
        </label>
      )}
      <div className="dossier-actions">
        <button type="submit" className="primary">Enviar dossiê</button>
        <small>{draft.citations.length} {draft.citations.length === 1 ? "fonte citada" : "fontes citadas"}</small>
      </div>
      {error && <p role="alert" className="dossier-error">{error}</p>}
    </form>
  );
}
