import { Investigator } from "./Investigator";
import React, { useLayoutEffect, useRef, useState } from "react";
import type { Game, PinCard } from "../kernel";
import { deductionChaptersCatalog as chapters } from "../case/gigs_and_deduction";
import { evidence } from "../case/board";
import { DialogWindow } from "./Dialog";
import { Item, listKeys } from "./Menu";
import { AppMenu } from "./WindowChrome";
import { RichText } from "./RichText";
import { Icon } from "./icons";
import { matchFile, searchTerms } from "./file-search";
import { boardExtent, cardPhoto, PinCanvas } from "./PinCanvas";

type Props = {
  game: Game;
  request: { id: string } | null;
  onReveal: () => void;
  update: () => void;
  deliver: () => void;
};

type Panel = "note" | "archive" | "journal" | PinCard;

// Below this the chapters and the details leave the sides of the board.
const roomy = 780;
const journalWidth = 236;

function Sheet({ title, close, children }: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  return (
    <DialogWindow title={title} close={close} className="board-sheet">
      <div className="dialog-body">{children}</div>
    </DialogWindow>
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
  const [width, setWidth] = useState(1000);
  const root = useRef<HTMLDivElement>(null);
  const chapter = chapters.find((ch) => ch.id === chapterId)!;
  const unlocked = game.isChapterUnlocked(chapter.id);
  const solved = game.solvedChapters.has(chapter.id);
  const wires = chapter.findings.map((f) => game.matchingWire(f));
  const trace = hint !== null && unlocked ? wires[hint] : undefined;
  const archived = game.archivedCards;
  const pending = game.unpinnedEvidence.filter(id => !archived.some(c => game.pinEvidenceId(c) === id));
  const terms = searchTerms(search);
  const close = () => setPanel(null);
  const wide = width > roomy;
  const boardWidth = wide ? width - journalWidth : width;
  const base = Math.min(1, boardWidth / 760);
  // Threads backed by a source or by an answered question. The rest are guesses.
  const answers = new Set(chapters.flatMap((ch) => ch.findings.map((f) => game.matchingWire(f))));
  const proven = new Set(
    game.pinLinks.filter((l) => l.relation !== "Hipótese" || answers.has(l)).map((l) => l.id),
  );
  const zoomBy = (factor: number) => setZoom((z) => Math.max(.25, Math.min(2, z * factor)));

  useLayoutEffect(() => {
    const el = root.current!;
    const observer = new ResizeObserver(() => el.clientWidth && setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function fit() {
    const view = root.current!.querySelector<HTMLElement>(".board-viewport")!;
    const size = boardExtent(game.pinCards);
    setZoom(Math.max(.25, Math.min(view.clientWidth / size.width, view.clientHeight / size.height) / base));
  }

  // A tidy starting point after the wall has grown messy.
  function arrange() {
    game.pinCards.forEach((c, i) => game.moveCard(c.id, 28 + (i % 4) * 238, 36 + Math.floor(i / 4) * 256));
    update();
  }

  function locate(id: string) {
    const card = game.pinCards.find((c) => c.id === id);
    // The side pane stays; anything modal gives way to the board.
    if (!wide || panel === "note" || panel === "journal") close();
    else if (panel && panel !== "archive" && card) setPanel(card);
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
        <h3>Capítulos</h3>
        <span>{game.solvedChapters.size} de {chapters.length}</span>
      </header>
      <nav aria-label="Capítulos" onKeyDown={listKeys}>
        {chapters.map((ch) => {
          const known = game.isChapterUnlocked(ch.id);
          const done = game.solvedChapters.has(ch.id);
          const name = `Capítulo ${ch.number} — ${known ? ch.title : "Bloqueado"}`;
          return (
            <button key={ch.id} aria-label={name} aria-pressed={chapterId === ch.id}
              className={known ? "" : "shut"}
              onClick={() => { setChapterId(ch.id); setHint(null); setNotice(""); }}>
              <b>{ch.number}</b>
              <span>{known ? ch.title : "Bloqueado"}</span>
              {done ? <Icon app="marca" /> : known
                ? <small>{ch.findings.filter((f) => game.matchingWire(f)).length}/{ch.findings.length}</small>
                : <Icon app="cadeado" />}
            </button>
          );
        })}
      </nav>
      <div className="journal-page" key={chapter.id}>
        <h2>{unlocked ? chapter.title : "Investigação bloqueada"}</h2>
        {unlocked ? (
          <>
            <div className="journal-progress">
              <span>{solved ? "Concluído" : "Perguntas respondidas"}</span>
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
      <button className="btn-ghost deliver-btn" onClick={deliver}><Icon app="enviar" /> Entregar dossiê</button>
    </section>
  );

  const card = panel && typeof panel !== "string" ? panel : null;
  const photo = card && cardPhoto(card, game);
  const archive = (
    <>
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
        {archived.map((c) => matchFile(c.title, c.source + " " + c.excerpt, terms) && (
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
    </>
  );
  const details = card && (
    <div className="board-inspect">
      {photo && <img src={`./assets/${photo}.jpg`} alt="" />}
      {wide && <h3>{card.title}</h3>}
      <small>{card.source}</small>
      <p className="literary"><RichText text={card.excerpt} /></p>
      <button className="btn-accent" onClick={() => { if (!wide) close(); tack(card); }}>
        <Icon app="fixar" /> Puxar fio
      </button>
      {game.pinLinks.map((wire) => {
        if (wire.from !== card.id && wire.to !== card.id) return null;
        const other = game.pinCards.find((c) => c.id === (wire.from === card.id ? wire.to : wire.from));
        return other && (
          <div key={wire.id} className="board-connection">
            <button onClick={() => locate(other.id)}>
              <span>{other.title}<small>{answers.has(wire) ? "Responde a uma pergunta" : proven.has(wire.id) ? "Confirmado" : "Hipótese"}</small></span>
            </button>
            <button className="btn-mini" aria-label={`Remover fio com ${other.title}`} onClick={() => {
              game.removePinLink(wire.id);
              update();
              setNotice("");
            }}>Cortar</button>
          </div>
        );
      })}
      <button className="btn-ghost" onClick={() => {
        game.unpinCard(card.id);
        setStart(null);
        setHint(null);
        setNotice("Cartão guardado no Acervo.");
        close();
        update();
      }}>Desafixar do Mural</button>
      <small>O cartão fica no Acervo. Desafixar corta os fios ligados a ele.</small>
    </div>
  );

  return (
    <div ref={root} className="board-workspace" onKeyDown={(e) => {
      if (e.key !== "Escape") return;
      if (start) setStart(null);
      else close();
      setNotice("");
    }}>
      <AppMenu label="Mural">
        <Item icon={<Icon app="nota" />} onClick={() => setPanel("note")}>Nova nota…</Item>
        <Item icon={<Icon app="Arquivos" />} onClick={() => { setSearch(""); setPanel("archive"); }}>Acervo do caso…</Item>
        <hr />
        <Item disabled={zoom >= 2} onClick={() => setZoom(zoom + .25)}>Aproximar</Item>
        <Item disabled={zoom <= .25} onClick={() => setZoom(zoom - .25)}>Afastar</Item>
        <Item onClick={() => setZoom(1)}>Tamanho normal</Item>
        <Item onClick={fit}>Mostrar tudo</Item>
        <hr />
        <Item onClick={arrange}>Organizar em grade</Item>
        <hr />
        <Item icon={<Icon app="enviar" />} onClick={deliver}>Entregar dossiê…</Item>
      </AppMenu>
      <aside className="journal-rail">{journal}</aside>
      <main className="board-table">
        <div className="toolbar board-toolbar">
          <button className="btn-ghost" aria-pressed={panel === "archive"}
            onClick={() => { if (panel === "archive") return close(); setSearch(""); setPanel("archive"); }}>
            <Icon app="Arquivos" /> Acervo {pending.length + archived.length > 0 && <b>{pending.length + archived.length}</b>}
          </button>
          <button className="btn-ghost" onClick={() => setPanel("note")}><Icon app="nota" /> Nova nota</button>
          <Investigator game={game} update={update} />
          <div className="board-zoom">
            <button disabled={zoom <= .25} onClick={() => zoomBy(.8)} aria-label="Afastar">−</button>
            <button onClick={() => setZoom(1)} title="Tamanho normal">{Math.round(zoom * 100)}%</button>
            <button disabled={zoom >= 2} onClick={() => zoomBy(1.25)} aria-label="Aproximar">+</button>
            <button className="btn-ghost" onClick={fit}>Mostrar tudo</button>
          </div>
        </div>
        <button className="mobile-journal" onClick={() => setPanel("journal")}>
          <Icon app="Contrato" /> {chapter.number} · {unlocked ? chapter.title : "Bloqueado"}
          <Icon app="avancar" />
        </button>
        <PinCanvas game={game} trace={trace} scale={base * zoom} onZoom={zoomBy} selected={card?.id} proven={proven} reveal={reveal} start={start} tack={tack}
          connect={connect} openCard={openCard} update={update} />
        <footer className="board-help" role="status">
          {start ? <>Ligue “{start.title}” a outra prova.<button onClick={() => setStart(null)}>Cancelar</button></>
            : notice ? <>{notice}<button aria-label="Dispensar" onClick={() => setNotice("")}><Icon app="fechar" /></button></>
            : <>Arraste de um alfinete a outro para ligar duas provas.
              <span className="yarn-key proven">Confirmado</span><span className="yarn-key">Hipótese</span></>}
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
      {wide && (panel === "archive" || card) && (
        <aside className="board-pane" aria-label={card ? card.title : "Acervo do caso"}>
          <header>
            <h3>{card ? "Detalhes" : "Acervo do caso"}</h3>
            <button aria-label="Fechar painel" onClick={close}><Icon app="fechar" /></button>
          </header>
          {details || archive}
        </aside>
      )}
      {!wide && panel === "archive" && <Sheet title="Acervo do caso" close={close}>{archive}</Sheet>}
      {!wide && card && <Sheet title={card.title} close={close}>{details}</Sheet>}
    </div>
  );
}
