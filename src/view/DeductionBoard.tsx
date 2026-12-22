import React, { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { listKeys } from "./Menu";
import { RichText } from "./RichText";
import type { DossierRecipient, Game, PinRelation } from "../kernel";
import {
  deductionChaptersCatalog,
  endingsCatalog,
  sideGigsCatalog,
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
  request,
  onReveal,
  update,
  restart,
}: {
  game: Game;
  request: { id: string } | null;
  onReveal: () => void;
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

  const [chapter, setChapter] = useState(deductionChaptersCatalog[0].id);
  const requestedCard = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!request || game.ending) return;
    if (tab !== "quadro") {
      setTab("quadro");
      return;
    }
    const target = requestedCard.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest", inline: "nearest" });
    onReveal();
  }, [request, tab, game.ending, onReveal]);

  if (game.ending) {
    const end = endingsCatalog[game.ending];
    return (
      <div className="noir-app ending-screen">
        <article className="epilogue-body">
          <header className="broadsheet-mast">
            <span>Jornal da Volta</span>
            <span>Edição final · Santa Bruma</span>
          </header>
          <h2>{end.headline}</h2>
          {end.epilogue.map((paragraph, i) => (
            <p key={i} className="literary">
              <RichText text={paragraph} />
            </p>
          ))}
        </article>
        <aside className="closing-record">
          <img
            src={
              end.tone === "triunfo" || end.tone === "frio"
                ? "./assets/evidence_flood_2021.jpg"
                : "./assets/evidence_pier4.jpg"
            }
            alt="Santa Bruma · Epílogo"
          />
          <div className="case-stamp">Desfecho</div>
          <h3>{end.title}</h3>
          <dl>
            <div><dt>Capítulos resolvidos</dt><dd>{game.solvedChapters.size} / {deductionChaptersCatalog.length}</dd></div>
            <div><dt>Bicos concluídos</dt><dd>{game.completedGigs.size} / {sideGigsCatalog.length}</dd></div>
            <div><dt>Saldo final</dt><dd>R$ {game.cash}</dd></div>
            <div><dt>Nível RPG</dt><dd>{game.level}</dd></div>
          </dl>
          <button type="button" className="btn-accent" onClick={restart}>
            Jogar Nova Investigação
          </button>
        </aside>
      </div>
    );
  }

  return (
    <div className="noir-app mural-app">
      <div className="panel-bar">
        <div className="subtabs">
          <button
            type="button"
            className={"subtab" + (tab === "reconstrucao" ? " active" : "")}
            aria-pressed={tab === "reconstrucao"}
            onClick={() => setTab("reconstrucao")}
          >
            <Icon app="Contrato" />Reconstrução
          </button>
          <button
            type="button"
            className={"subtab" + (tab === "quadro" ? " active" : "")}
            aria-pressed={tab === "quadro"}
            onClick={() => setTab("quadro")}
          >
            <Icon app="Mural" />Quadro Visual ({game.pinCards.length})
          </button>
          <button
            type="button"
            className={"subtab" + (tab === "entrega" ? " active" : "")}
            aria-pressed={tab === "entrega"}
            onClick={() => setTab("entrega")}
          >
            <Icon app="enviar" />Entregar Dossiê
          </button>
        </div>
        <span className="chapter-progress">{game.solvedChapters.size} de 6 capítulos confirmados</span>
      </div>

      {tab === "reconstrucao" && (
        <div className="chapter-layout">
          <nav className="chapters-list" aria-label="Capítulos" onKeyDown={listKeys}>
            {deductionChaptersCatalog.map((ch) => {
              const unlocked = game.isChapterUnlocked(ch.id);
              return (
                <button
                  key={ch.id}
                  aria-pressed={chapter === ch.id}
                  className={unlocked ? "" : "locked-chapter"}
                  title={
                    unlocked
                      ? ch.title
                      : ch.lockedTeaser ?? "Continue investigando para abrir este capítulo."
                  }
                  onClick={() => setChapter(ch.id)}
                >
                  <span>
                    <small>
                      Capítulo {ch.number}
                      <span className="chapter-dash"> — </span>
                    </small>
                    {unlocked ? ch.title : "Fio narrativo ainda não descoberto"}
                  </span>
                  {!unlocked ? (
                    <Icon app="cadeado" />
                  ) : (
                    game.solvedChapters.has(ch.id) && <Icon app="marca" />
                  )}
                </button>
              );
            })}
          </nav>
          {deductionChaptersCatalog
            .filter((ch) => ch.id === chapter)
            .map((ch) => {
              if (!game.isChapterUnlocked(ch.id)) {
                return (
                  <article key={ch.id} className="chapter-card">
                    <div className="chapter-head">
                      <h3>Capítulo {ch.number} bloqueado</h3>
                      <Icon app="cadeado" />
                    </div>
                    <p className="literary">
                      <RichText
                        text={ch.lockedTeaser ?? "Continue investigando para abrir este capítulo."}
                      />
                    </p>
                  </article>
                );
              }
              const solved = game.solvedChapters.has(ch.id);
              const parts = ch.template.split(/(\{\{[^}]+\}\})/g);
              return (
                <article key={ch.id} className={"chapter-card" + (solved ? " solved" : "")}>
                  <div className="chapter-head">
                    <div>
                      <h3>{ch.title}</h3>
                      <small>
                        <RichText text={ch.summary} />
                      </small>
                    </div>
                    <span className={"status-rule " + (solved ? "ok" : "")}>
                      {solved ? "Confirmado" : `+${ch.xpReward} XP`}
                    </span>
                  </div>

                  <p className="chapter-sentence literary">
                    {parts.map((part, idx) => {
                      const match = part.match(/^\{\{([^}]+)\}\}$/);
                      if (!match) return <RichText key={idx} text={part} />;
                      const slotId = match[1];
                      const slot = ch.slots.find((s) => s.id === slotId)!;
                      const options = game.getAvailableTokens(slot.category);
                      return (
                        <select
                          key={slotId}
                          title={game.deductionAnswers[slotId] || slot.prompt}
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
                        <RichText text={game.chapterFeedback[ch.id]} />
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
                aria-label="Título da nova nota"
                placeholder="Título da nova nota"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
              />
              <input
                type="text"
                aria-label="Anotação"
                placeholder="Anotação"
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
              />
              <button type="submit" className="btn-accent">
                + Fixar Nota
              </button>
            </form>

            {game.pinCards.length >= 2 && (
              <div className="connect-row">
                <select
                  aria-label="Cartão de origem"
                  value={linkFrom}
                  onChange={(e) => setLinkFrom(e.target.value)}
                >
                  <option value="">Ligar cartão A...</option>
                  {game.pinCards.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Relação"
                  value={linkRel}
                  onChange={(e) => setLinkRel(e.target.value as PinRelation)}
                >
                  {relations.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Cartão de destino"
                  value={linkTo}
                  onChange={(e) => setLinkTo(e.target.value)}
                >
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
                const y1 = a.y;
                const x2 = b.x + 108;
                const y2 = b.y;
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2 + 10;
                const color = lnk.relation === "Contradiz" ? "#cf5249" : "#d9a84e";
                return (
                  <g key={lnk.id} className="pin-wire-group">
                    <path
                      d={`M ${x1} ${y1} Q ${mx} ${my + 10} ${x2} ${y2}`}
                      fill="none"
                      stroke={color}
                      strokeWidth="2.2"
                      strokeDasharray={lnk.relation === "Contradiz" ? "6 4" : undefined}
                    />
                    <rect
                      x={mx - 56}
                      y={my - 15}
                      width="112"
                      height="18"
                      rx="1"
                      fill="#121519f2"
                      stroke={color}
                      strokeWidth="1"
                    />
                    <text
                      x={mx - 6}
                      y={my - 2}
                      fill="#ece9e1"
                      fontSize="11"
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      {lnk.relation}
                    </text>
                    <g
                      className="pin-wire-del"
                      role="button"
                      tabIndex={0}
                      aria-label={`Remover fio ${lnk.relation}`}
                      onClick={() => {
                        game.removePinLink(lnk.id);
                        update();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          game.removePinLink(lnk.id);
                          update();
                        }
                      }}
                    >
                      <rect
                        x={mx + 36}
                        y={my - 14}
                        width="20"
                        height="16"
                        fill="transparent"
                      />
                      <text
                        x={mx + 46}
                        y={my - 2}
                        fill="#e89a93"
                        fontSize="11"
                        fontWeight="800"
                        textAnchor="middle"
                      >
                        ×
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
            {game.pinCards.map((c) => (
              <div
                key={c.id}
                ref={request?.id === c.id ? requestedCard : undefined}
                tabIndex={0}
                role="group"
                aria-label={c.title}
                title="Arraste ou use as setas para mover"
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget || e.altKey || e.ctrlKey || e.metaKey) return;
                  const dx = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
                  const dy = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
                  if (!dx && !dy) return;
                  e.preventDefault();
                  game.moveCard(c.id, c.x + dx * 10, c.y + dy * 10);
                  update();
                  const card = e.currentTarget;
                  requestAnimationFrame(() =>
                    card.scrollIntoView({ block: "nearest", inline: "nearest" }),
                  );
                }}
                className={
                  "pin-card " +
                  c.category +
                  (wireStart === c.id ? " wiring-source" : "")
                }
                style={{ left: c.x + "px", top: c.y + "px" }}
                onPointerDown={(e) => {
                  if (e.button !== 0 || (e.target as Element).closest("button")) return;
                  const startX = e.clientX;
                  const startY = e.clientY;
                  const origX = c.x;
                  const origY = c.y;
                  const target = e.currentTarget;
                  target.setPointerCapture(e.pointerId);
                  target.onpointermove = (ev) => {
                    game.moveCard(
                      c.id,
                      origX + (ev.clientX - startX),
                      origY + (ev.clientY - startY),
                    );
                    update();
                  };
                  target.onpointerup = target.onpointercancel = () => {
                    target.onpointermove = target.onpointerup = target.onpointercancel = null;
                  };
                }}
              >
                <span className="pin-tack" aria-hidden="true" />
                <div className="pin-head">
                  <div>
                    <strong>{c.title}</strong>
                    <small>{c.source}</small>
                  </div>
                  <button
                    type="button"
                    className="pin-wire-btn"
                    aria-label={
                      wireStart === c.id
                        ? "Cancelar fio"
                        : wireStart
                          ? "Conectar fio aqui"
                          : "Iniciar fio"
                    }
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
                <p>
                  <RichText text={c.excerpt} />
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "entrega" && (
        <div className="delivery-panel">
          <div className="delivery-brief">
            <div className="case-byline">Operação Tabela Zero</div>
            <h3>Entrega do dossiê</h3>
            <small>
              {game.solvedChapters.size} de 6 capítulos confirmados
            </small>
            <p className="literary">
              Situação de Lia Vidal:{" "}
              <strong>
                {game.flags.has("lia_saved") || game.discoveredClues.has("lia_rescued")
                  ? "Resgatada / Draga desviada ✓"
                  : game.discoveredClues.has("lia_sos_decoded") ||
                      game.discoveredClues.has("farol_discovered")
                    ? "Em perigo no Farol Velho!"
                    : "Desaparecida (paradeiro ainda em apuração)"}
              </strong>
            </p>

          </div>
          <div className="delivery-form">
            <div className="gig-stage" role="radiogroup" aria-label="Para quem entregar o Dossiê Final?">
              <div className="dossier-section-label">Para quem entregar o Dossiê Final?</div>
              <div className="ruled-options">
                <label className={"ruled-opt" + (recipient === "mp" ? " chosen" : "")}>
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
                <label className={"ruled-opt" + (recipient === "chuva" ? " chosen" : "")}>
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
                <label className={"ruled-opt" + (recipient === "helena" ? " chosen" : "")}>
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
                  <label
                    className={
                      "ruled-opt danger-opt" + (recipient === "viana_bribe" ? " chosen" : "")
                    }
                  >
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
              </div>
            </div>

            {recipient !== "viana_bribe" && (
              <div className="delivery-checks">
                <label>
                  <input
                    type="checkbox"
                    checked={protectJoana}
                    onChange={(e) => setProtectJoana(e.target.checked)}
                  />
                  <span>Proteger a identidade de <strong>Joana Reis (@marebaixa)</strong> com sigilo de fonte</span>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={protectMauro}
                    onChange={(e) => setProtectMauro(e.target.checked)}
                  />
                  <span>Documentar a coação sofrida por <strong>Mauro Costa</strong> para protegê-lo de um processo criminal</span>
                </label>
              </div>
            )}

            <div>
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
          </div>
        </div>
      )}
    </div>
  );
}
