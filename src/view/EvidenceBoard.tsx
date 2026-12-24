import { Investigator } from "./Investigator";
import React, { useLayoutEffect, useRef, useState } from "react";
import type { Game, PinCard } from "../kernel";
import { deductionChaptersCatalog as chapters } from "../case/gigs_and_deduction";
import { evidence } from "../case/board";
import { listKeys } from "./Menu";
import { RichText } from "./RichText";
import { Icon } from "./icons";
import { matchFile, searchTerms } from "./file-search";
import { PinCanvas } from "./PinCanvas";

type Props = {
  game: Game;
  request: { id: string } | null;
  onReveal: () => void;
  update: () => void;
  deliver: () => void;
};

type Panel = "note" | "archive" | "journal" | PinCard;

function Sheet({ title, close, children }: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog ref={ref} className="board-sheet" aria-label={title} onKeyDown={(e) => e.stopPropagation()} onCancel={close}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div>
        <header>
          <h3>{title}</h3>
          <button onClick={close} aria-label="Fechar"><Icon app="fechar" /></button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function EvidenceBoard({ game, request, onReveal, update, deliver }: Props) {
  const [chapterId, setChapterId] = useState(() =>
    chapters.find((ch) => game.isChapterUnlocked(ch.id) && !game.solvedChapters.has(ch.id))?.id ?? "cap_1",
  );
  const [panel, setPanel] = useState<Panel | null>(null);
  const [hint, setHint] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [reveal, setReveal] = useState(request);
  const [start, setStart] = useState<PinCard | null>(null);
  const [notice, setNotice] = useState("");
  const [zoom, setZoom] = useState(1);
  const chapter = chapters.find((ch) => ch.id === chapterId)!;
  const unlocked = game.isChapterUnlocked(chapter.id);
  const solved = game.solvedChapters.has(chapter.id);
  const wires = chapter.findings.map((f) => game.matchingWire(f));
  const trace = hint !== null && unlocked ? wires[hint] : undefined;
  const archived = game.archivedCards;
  const pending = game.unpinnedEvidence.filter(id => !archived.some(c => game.pinEvidenceId(c) === id));
  const terms = searchTerms(search);
  const close = () => setPanel(null);

  function locate(id: string) {
    close();
    setReveal({ id });
  }

  useLayoutEffect(() => {
    if (!request) return;
    setStart(null);
    locate(request.id);
    onReveal();
  }, [request, onReveal]);

  function connect(first: PinCard, last: PinCard) {
    setStart(null);
    if (first === last) return;
    const result = game.addPinLink(first.id, last.id);
    if (!result) {
      setNotice("Essas provas já têm um fio.");
      return;
    }
    if (result.chapter) {
      const ch = result.chapter;
      setChapterId(ch.id);
      setHint(ch.findings.indexOf(result.finding));
      setNotice(game.solvedChapters.has(ch.id)
        ? `Capítulo ${ch.number} concluído · +${ch.xpReward} XP`
        : `Cap. ${ch.number} · ${result.finding.conclusion}`);
    } else {
      setNotice("Hipótese registrada. Esse fio ainda não explica uma questão em aberto.");
    }
    update();
  }

  function tack(card: PinCard) {
    setNotice("");
    if (start) connect(start, card);
    else setStart(card);
  }

  function openCard(card: PinCard) {
    if (start) connect(start, card);
    else setPanel(card);
  }

  const journal = (
    <section className="case-journal">
      <header>
        <strong>Capítulos</strong>
        <span>{game.solvedChapters.size} de {chapters.length}</span>
      </header>
      <nav aria-label="Capítulos" onKeyDown={listKeys}>
        {chapters.map((ch) => {
          const known = game.isChapterUnlocked(ch.id);
          const name = `Capítulo ${ch.number} — ${known ? ch.title : "Bloqueado"}`;
          return (
            <button key={ch.id} title={name} aria-label={name} aria-pressed={chapterId === ch.id}
              className={game.solvedChapters.has(ch.id) ? "resolved" : ""}
              onClick={() => { setChapterId(ch.id); setHint(null); setNotice(""); }}>
              {known ? ch.number : <Icon app="cadeado" />}
            </button>
          );
        })}
      </nav>
      <div className="journal-page" key={chapter.id}>
        <small>Capítulo {chapter.number}{solved ? " · Concluído" : ""}</small>
        <h2>{unlocked ? chapter.title : "Investigação bloqueada"}</h2>
        {unlocked ? (
          <>
            <div className="journal-progress">
              <span>Conclusões</span>
              <strong>{solved ? wires.length : wires.filter(Boolean).length} / {wires.length}</strong>
            </div>
            {chapter.findings.map((finding, i) => {
              const done = solved || !!wires[i];
              return (
                <div className="journal-question" key={finding.question}>
                  <button aria-expanded={hint === i} onClick={() => setHint(hint === i ? null : i)}>
                    <span className={done ? "resolved" : ""}>{done && <Icon app="marca" />}</span>
                    {finding.question}
                  </button>
                  {hint === i && (
                    <>
                      <p>{done ? finding.conclusion : finding.hint}</p>
                      {trace && (
                        <button className="view-thread" onClick={() => locate(trace.from)}>
                          <Icon app="fixar" /> Ver fio no mural
                        </button>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </>
        ) : <p>{chapter.lockedTeaser}</p>}
      </div>
      <button className="deliver-btn" onClick={deliver}><Icon app="enviar" /> Entregar dossiê</button>
    </section>
  );

  return (
    <div className="board-workspace" onKeyDown={(e) => {
      if (e.key === "Escape" && !panel) { setStart(null); setNotice(""); }
    }}>
      <aside className="journal-rail">{journal}</aside>
      <main className="board-table">
        <div className="board-toolbar">
          <button onClick={() => { setSearch(""); setPanel("archive"); }}>
            <Icon app="Arquivos" /> Acervo {pending.length + archived.length > 0 && <b>{pending.length + archived.length}</b>}
          </button>
          <button onClick={() => setPanel("note")}><Icon app="nota" /> Nova nota</button>
          <Investigator game={game} update={update} />
          <div className="board-zoom">
            <button disabled={zoom <= .25} onClick={() => setZoom(zoom - .25)} aria-label="Afastar">−</button>
            <button onClick={() => setZoom(1)} title="Restaurar zoom">{Math.round(zoom * 100)}%</button>
            <button disabled={zoom >= 2} onClick={() => setZoom(zoom + .25)} aria-label="Aproximar">+</button>
          </div>
        </div>
        <button className="mobile-journal" onClick={() => setPanel("journal")}>
          <Icon app="Contrato" /> {chapter.number} · {unlocked ? chapter.title : "Bloqueado"}
          <Icon app="avancar" />
        </button>
        <PinCanvas game={game} trace={trace} zoom={zoom} reveal={reveal} start={start} tack={tack}
          connect={connect} openCard={openCard} update={update} />
        <footer className="board-help" role="status">
          {start ? <>Ligue “{start.title}” a outra prova.<button onClick={() => setStart(null)}>Cancelar</button></>
            : notice ? <>{notice}<button aria-label="Dispensar" onClick={() => setNotice("")}><Icon app="fechar" /></button></>
            : <><Icon app="fixar" /> Arraste de um alfinete a outro ou toque nos dois para ligar as provas.</>}
        </footer>
        <section className="pocket-journal">
          <button onClick={() => setPanel("journal")}>
            <strong>Conclusões</strong>
            {unlocked ? `${solved ? wires.length : wires.filter(Boolean).length} / ${wires.length}` : "Bloqueado"}
          </button>
          {unlocked && chapter.findings.map((f, i) => (
            <button key={f.question} onClick={() => { setHint(i); setPanel("journal"); }}>
              {solved || wires[i] ? <Icon app="marca" /> : <span />} {f.question}
            </button>
          ))}
          <button className="deliver-btn" onClick={deliver}><Icon app="enviar" /> Entregar dossiê</button>
        </section>
      </main>

      {panel === "journal" && <Sheet title="Caderno do caso" close={close}>{journal}</Sheet>}
      {panel === "note" && (
        <Sheet title="Nova nota" close={close}>
          <form className="board-note" onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const title = String(data.get("title")).trim();
            if (!title) return;
            const id = `note_${Date.now()}`;
            game.pinCard({ id, title, source: "Nota pessoal", excerpt: String(data.get("text")).trim(), category: "nota" });
            update();
            locate(id);
          }}>
            <input required name="title" aria-label="Título" placeholder="Título" maxLength={100} />
            <textarea name="text" aria-label="Anotação" placeholder="O que você suspeita?" rows={5} />
            <button className="btn-accent">Fixar nota</button>
          </form>
        </Sheet>
      )}
      {panel === "archive" && (
        <Sheet title="Acervo do caso" close={close}>
          <input className="board-search" type="search" autoFocus aria-label="Buscar provas" placeholder="Buscar provas e notas"
            value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="board-index">
            {pending.length > 0 && <h4>Prontas para fixar</h4>}
            {pending.map((id) => {
              const c = evidence[id];
              return matchFile(c.title, c.source + " " + c.excerpt, terms) && (
                <button key={id} onClick={() => {
                  const pin = game.pinDiscovery(id);
                  if (pin) { update(); locate(pin); }
                }}>
                  <span>{c.title}<small>{c.source}</small></span>
                  <Icon app="fixar" /> Fixar
                </button>
              );
            })}
            {archived.length > 0 && <h4>Retiradas do mural</h4>}
            {archived.map(c => matchFile(c.title, c.source + " " + c.excerpt, terms) && (
              <button key={c.id} onClick={() => {
                game.pinCard({ ...c, x: undefined, y: undefined });
                update();
                locate(c.id);
              }}>
                <span>{c.title}<small>{c.source}</small></span>
                <Icon app="fixar" /> Fixar
              </button>
            ))}
            <h4>No mural</h4>
            {game.pinCards.slice().reverse().map((c) => matchFile(c.title, c.source + " " + c.excerpt, terms) && (
              <button key={c.id} onClick={() => locate(c.id)}>
                <span>{c.title}<small>{c.source}</small></span>
                <Icon app="avancar" />
              </button>
            ))}
            <p>Nenhuma prova encontrada.</p>
          </div>
        </Sheet>
      )}
      {panel && typeof panel !== "string" && (
        <Sheet title={panel.title} close={close}>
          <div className="board-inspect">
            <small>{panel.source}</small>
            <p className="literary"><RichText text={panel.excerpt} /></p>
            <button className="btn-accent" onClick={() => { close(); tack(panel); }}>
              <Icon app="fixar" /> Puxar fio
            </button>
            <button className="btn-ghost" onClick={() => {
              game.unpinCard(panel.id);
              setStart(null);
              setHint(null);
              setNotice("Cartão guardado no Acervo.");
              close();
              update();
            }}>Desafixar do Mural</button>
            <small>O cartão fica no Acervo. Desafixar corta os fios ligados a ele.</small>
            {game.pinLinks.map((wire) => {
              if (wire.from !== panel.id && wire.to !== panel.id) return null;
              const other = game.pinCards.find((c) => c.id === (wire.from === panel.id ? wire.to : wire.from));
              return other && (
                <div key={wire.id} className="board-connection">
                  <button onClick={() => locate(other.id)}>
                    <Icon app="avancar" /><span>{other.title}
                      {wire.relation !== "Hipótese" && <small>{wire.relation}</small>}
                    </span>
                  </button>
                  <button aria-label={`Remover fio com ${other.title}`} onClick={() => {
                    game.removePinLink(wire.id);
                    update();
                    setNotice("");
                  }}>Cortar fio</button>
                </div>
              );
            })}
          </div>
        </Sheet>
      )}
    </div>
  );
}
