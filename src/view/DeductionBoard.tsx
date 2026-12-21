import React, { useState } from "react";
import type { DossierRecipient, Game, PinRelation } from "../kernel";
import {
  deductionChaptersCatalog,
  deductionTokenBank,
  endingsCatalog,
} from "../case/gigs_and_deduction";

const relations: readonly PinRelation[] = [
  "Confirma",
  "Contradiz",
  "Mesma Pessoa",
  "Paga",
  "Coage",
  "Encobre",
];

export function DeductionBoard({
  game,
  update,
  restart,
}: {
  game: Game;
  update: () => void;
  restart: () => void;
}) {
  const [tab, setTab] = useState<"reconstrucao" | "quadro" | "entrega">("reconstrucao");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [linkFrom, setLinkFrom] = useState("");
  const [linkTo, setLinkTo] = useState("");
  const [linkRel, setLinkRel] = useState<PinRelation>("Contradiz");
  const [wireStart, setWireStart] = useState<string | null>(null);
  const [recipient, setRecipient] = useState<DossierRecipient>("mp");
  const [protectJoana, setProtectJoana] = useState(true);
  const [protectMauro, setProtectMauro] = useState(true);

  if (game.ending) {
    const end = endingsCatalog[game.ending];
    return (
      <div className="noir-app ending-screen">
        <div className={"case-stamp ending-tone " + end.tone}>
          DESFECHO · {end.title.toUpperCase()}
        </div>
        <figure className="evidence-figure compact-banner">
          <img
            src={
              end.tone === "triunfo" || end.tone === "frio"
                ? "./assets/evidence_flood_2021.jpg"
                : "./assets/evidence_pier4.jpg"
            }
            alt="Santa Bruma · Epílogo"
          />
        </figure>
        <h2>{end.headline}</h2>
        <div className="epilogue-body">
          {end.epilogue.map((p, i) => (
            <p key={i} className="literary">
              {p}
            </p>
          ))}
        </div>
        <div className="stat-strip">
          <div>
            <small>Capítulos Resolvidos</small>
            <strong>{game.solvedChapters.size} / 6</strong>
          </div>
          <div>
            <small>Bicos Concluídos</small>
            <strong>{game.completedGigs.size} / 8</strong>
          </div>
          <div>
            <small>Saldo Final</small>
            <strong>R$ {game.cash}</strong>
          </div>
          <div>
            <small>Nível RPG</small>
            <strong>Nv {game.level}</strong>
          </div>
        </div>
        <button type="button" className="btn-accent" onClick={restart}>
          Jogar Nova Investigação
        </button>
      </div>
    );
  }

  return (
    <div className="noir-app mural-app">
      <div className="panel-bar">
        <span>
          Mural Híbrido · <strong>{game.solvedChapters.size}/6</strong> capítulos confirmados ·{" "}
          <strong>{game.pinCards.length}</strong> cartões fixados
        </span>
        <div className="subtabs">
          <button
            type="button"
            className={"subtab" + (tab === "reconstrucao" ? " active" : "")}
            onClick={() => setTab("reconstrucao")}
          >
            Reconstrução (6 Capítulos)
          </button>
          <button
            type="button"
            className={"subtab" + (tab === "quadro" ? " active" : "")}
            onClick={() => setTab("quadro")}
          >
            Quadro Visual ({game.pinCards.length})
          </button>
          <button
            type="button"
            className={"subtab" + (tab === "entrega" ? " active" : "")}
            onClick={() => setTab("entrega")}
          >
            Entregar Dossiê
          </button>
        </div>
      </div>

      {tab === "reconstrucao" && (
        <div className="chapters-list">
          {deductionChaptersCatalog.map((ch) => {
            const unlocked = game.isChapterUnlocked(ch.id);
            if (!unlocked) {
              return (
                <article key={ch.id} className="chapter-card locked-chapter">
                  <div className="chapter-head">
                    <div>
                      <h3>Capítulo {ch.number} — Fio narrativo ainda não descoberto</h3>
                      <small>{ch.lockedTeaser ?? "Continue investigando para abrir este capítulo."}</small>
                    </div>
                    <span className="pill">Bloqueado</span>
                  </div>
                </article>
              );
            }
            const solved = game.solvedChapters.has(ch.id);
            const parts = ch.template.split(/(\{\{[^}]+\}\})/g);
            return (
              <article key={ch.id} className={"chapter-card" + (solved ? " solved" : "")}>
                <div className="chapter-head">
                  <div>
                    <h3>
                      Capítulo {ch.number} — {ch.title}
                    </h3>
                    <small>{ch.summary}</small>
                  </div>
                  <span className={"pill " + (solved ? "ok" : "")}>
                    {solved ? "Confirmado ✓" : `+${ch.xpReward} XP`}
                  </span>
                </div>

                <p className="chapter-sentence literary">
                  {parts.map((part, idx) => {
                    const match = part.match(/^\{\{([^}]+)\}\}$/);
                    if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;
                    const slotId = match[1];
                    const slot = ch.slots.find((s) => s.id === slotId)!;
                    const options = game.getAvailableTokens(slot.category);
                    return (
                      <select
                        key={slotId}
                        aria-label={slot.prompt}
                        className={"slot-select" + (game.deductionAnswers[slotId] ? " filled" : "")}
                        disabled={solved}
                        value={game.deductionAnswers[slotId] ?? ""}
                        onChange={(e) => {
                          game.setDeductionSlot(slotId, e.target.value);
                          update();
                        }}
                      >
                        <option value="">[{slot.prompt}]</option>
                        {options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    );
                  })}
                </p>

                <div className="chapter-footer">
                  {!solved && (
                    <button
                      type="button"
                      className="btn-accent"
                      onClick={() => {
                        game.verifyChapter(ch.id);
                        update();
                      }}
                    >
                      Verificar Capítulo {ch.number}
                    </button>
                  )}
                  {game.chapterFeedback[ch.id] && (
                    <small className={solved ? "ok-text" : "warn-text"}>
                      {game.chapterFeedback[ch.id]}
                    </small>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {tab === "quadro" && (
        <div className="pinboard-wrap">
          <div className="pinboard-controls">
            <form
              className="connect-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (!noteTitle.trim()) return;
                game.pinCard({
                  id: `note_${Date.now()}`,
                  title: noteTitle.trim(),
                  source: "Nota Pessoal",
                  excerpt: noteBody.trim() || "(hipótese)",
                  category: "nota",
                });
                setNoteTitle("");
                setNoteBody("");
                update();
              }}
            >
              <input
                type="text"
                placeholder="Nova nota (título)..."
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
              />
              <input
                type="text"
                placeholder="Anotação..."
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
              />
              <button type="submit" className="btn-accent">
                + Fixar Nota
              </button>
            </form>

            {game.pinCards.length >= 2 && (
              <div className="connect-row">
                <select value={linkFrom} onChange={(e) => setLinkFrom(e.target.value)}>
                  <option value="">Ligar cartão A...</option>
                  {game.pinCards.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <select
                  value={linkRel}
                  onChange={(e) => setLinkRel(e.target.value as PinRelation)}
                >
                  {relations.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <select value={linkTo} onChange={(e) => setLinkTo(e.target.value)}>
                  <option value="">ao cartão B...</option>
                  {game.pinCards.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn-ghost"
                  disabled={!linkFrom || !linkTo || linkFrom === linkTo}
                  onClick={() => {
                    game.addPinLink(linkFrom, linkTo, linkRel);
                    update();
                  }}
                >
                  Conectar Fio
                </button>
              </div>
            )}
          </div>

          <div className="pinboard-canvas">
            <svg className="pin-wires" viewBox="0 0 960 640" preserveAspectRatio="none">
              {game.pinLinks.map((lnk) => {
                const a = game.pinCards.find((c) => c.id === lnk.from);
                const b = game.pinCards.find((c) => c.id === lnk.to);
                if (!a || !b) return null;
                const x1 = a.x + 108;
                const y1 = a.y + 42;
                const x2 = b.x + 108;
                const y2 = b.y + 42;
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2 + 22;
                const color = lnk.relation === "Contradiz" ? "#cf5249" : "#d9a84e";
                return (
                  <g key={lnk.id}>
                    <path
                      d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                      fill="none"
                      stroke={color}
                      strokeWidth="2.4"
                      strokeDasharray={lnk.relation === "Contradiz" ? "6 4" : undefined}
                    />
                    <rect
                      x={mx - 38}
                      y={my - 15}
                      width="76"
                      height="18"
                      rx="4"
                      fill="#121519ee"
                      stroke={color}
                      strokeWidth="1"
                    />
                    <text x={mx} y={my - 2} fill="#ece9e1" fontSize="10.5" fontWeight="700" textAnchor="middle">
                      {lnk.relation}
                    </text>
                  </g>
                );
              })}
            </svg>
            {game.pinCards.map((c) => (
              <div
                key={c.id}
                className={
                  "pin-card " +
                  c.category +
                  (wireStart === c.id ? " wiring-source" : "")
                }
                style={{ left: c.x + "px", top: c.y + "px" }}
                onPointerDown={(e) => {
                  if ((e.target as Element).closest("button")) return;
                  const startX = e.clientX;
                  const startY = e.clientY;
                  const origX = c.x;
                  const origY = c.y;
                  const target = e.currentTarget;
                  target.setPointerCapture(e.pointerId);
                  target.onpointermove = (ev) => {
                    game.moveCard(c.id, origX + (ev.clientX - startX), origY + (ev.clientY - startY));
                    update();
                  };
                  target.onpointerup = () => {
                    target.onpointermove = target.onpointerup = null;
                  };
                }}
              >
                <div className="pin-head">
                  <div>
                    <strong>{c.title}</strong>
                    <small>{c.source}</small>
                  </div>
                  <button
                    type="button"
                    className="pin-wire-btn"
                    title={
                      wireStart === c.id
                        ? "Cancelar fio"
                        : wireStart
                          ? `Conectar fio (${linkRel}) aqui`
                          : `Iniciar fio (${linkRel}) a partir deste cartão`
                    }
                    onClick={() => {
                      if (!wireStart) setWireStart(c.id);
                      else if (wireStart === c.id) setWireStart(null);
                      else {
                        game.addPinLink(wireStart, c.id, linkRel);
                        setWireStart(null);
                        update();
                      }
                    }}
                  >
                    {wireStart === c.id ? "●" : wireStart ? "⊕" : "○"}
                  </button>
                </div>
                <p>{c.excerpt}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "entrega" && (
        <div className="delivery-panel">
          <h3>Fechamento da Operação Tabela Zero</h3>
          <p className="literary">
            Capítulos confirmados: <strong>{game.solvedChapters.size} de 6</strong> · Situação de Lia Vidal:{" "}
            <strong>
              {game.flags.has("lia_saved") || game.discoveredClues.has("lia_rescued")
                ? "Resgatada / Draga desviada ✓"
                : game.discoveredClues.has("lia_sos_decoded") || game.discoveredClues.has("farol_discovered")
                  ? "Em perigo no Farol Velho!"
                  : "Desaparecida (paradeiro ainda em apuração)"}
            </strong>
          </p>

          <fieldset className="delivery-group">
            <legend>Para quem entregar o Dossiê Final?</legend>
            <label className="radio-opt">
              <input
                type="radio"
                name="recipient"
                checked={recipient === "mp"}
                onChange={() => setRecipient("mp")}
              />
              <span>
                <strong>Ministério Público + Arquivo da Chuva</strong> — Fura o bloqueio editorial e força prisão imediata.
              </span>
            </label>
            <label className="radio-opt">
              <input
                type="radio"
                name="recipient"
                checked={recipient === "chuva"}
                onChange={() => setRecipient("chuva")}
              />
              <span>
                <strong>Vazamento Público no Arquivo da Chuva</strong> — Entrega a verdade direto aos moradores de Santa Bruma.
              </span>
            </label>
            <label className="radio-opt">
              <input
                type="radio"
                name="recipient"
                checked={recipient === "helena"}
                onChange={() => setRecipient("helena")}
              />
              <span>
                <strong>Helena Prado · Jornal da Volta</strong> — Cumpre o contrato original com sua cliente.
              </span>
            </label>
            {game.flags.has("viana_bribe_available") && (
              <label className="radio-opt danger-opt">
                <input
                  type="radio"
                  name="recipient"
                  checked={recipient === "viana_bribe"}
                  onChange={() => setRecipient("viana_bribe")}
                />
                <span>
                  <strong>Aceitar Acordo de Carlos Viana (+R$ 4.000)</strong> — Enterrar o dossiê e garantir sua sobrevivência.
                </span>
              </label>
            )}
          </fieldset>

          {recipient !== "viana_bribe" && (
            <div className="delivery-checks">
              <label>
                <input
                  type="checkbox"
                  checked={protectJoana}
                  onChange={(e) => setProtectJoana(e.target.checked)}
                />
                Proteger identidade de <strong>Joana Reis (@marebaixa)</strong> sob sigilo de fonte
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={protectMauro}
                  onChange={(e) => setProtectMauro(e.target.checked)}
                />
                Documentar coação sobre <strong>Mauro Costa</strong> (proteger contra processo criminal)
              </label>
            </div>
          )}

          <button
            type="button"
            className="btn-accent"
            onClick={() => {
              game.deliverFinalDossier({
                recipient,
                protectJoana,
                protectMauro,
              });
              update();
            }}
          >
            Publicar e Encerrar Operação
          </button>
        </div>
      )}
    </div>
  );
}
