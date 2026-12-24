import React, { useLayoutEffect, useRef, useState } from "react";
import type { Game, PinCard, PinLink } from "../kernel";
import { evidence } from "../case/board";
import { RichText } from "./RichText";

type Props = {
  game: Game;
  // The size that fits the window, times what the player asked for.
  scale: number;
  onZoom: (factor: number) => void;
  selected?: string;
  // Confirmed threads; the others are still guesses.
  proven: ReadonlySet<string>;
  reveal: { id: string } | null;
  start: PinCard | null;
  trace?: PinLink;
  tack: (card: PinCard) => void;
  connect: (a: PinCard, b: PinCard) => void;
  openCard: (card: PinCard) => void;
  update: () => void;
};

type Point = { x: number; y: number };
// Cards are 210 wide with the pin centred near the top edge.
const pin = (card: PinCard) => ({ x: card.x + 105, y: card.y + 6 });

export function boardExtent(cards: readonly PinCard[]) {
  return {
    width: Math.max(760, ...cards.map((c) => c.x + 240)),
    height: Math.max(520, ...cards.map((c) => c.y + 260)),
  };
}

function thread(a: Point, b: Point) {
  const sag = Math.min(40, Math.hypot(b.x - a.x, b.y - a.y) * .09);
  return `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + sag} ${b.x} ${b.y}`;
}

export function cardPhoto(card: PinCard, game: Game) {
  if (card.id === "card_client") return "portrait_helena";
  const clue = game.pinEvidenceId(card);
  return clue && (clue !== "briefing_helena" || card.id === "card_briefing") ? evidence[clue].photo : undefined;
}

function Paper({ card, game }: { card: PinCard; game: Game }) {
  const photo = cardPhoto(card, game);
  if (photo) {
    return (
      <div className={"pin-photo" + (photo.startsWith("portrait") ? " portrait" : "")}>
        <img src={`./assets/${photo}.jpg`} alt="" />
        <strong>{card.title}</strong>
        <small>{card.source}</small>
      </div>
    );
  }
  return (
    <div className={"pin-slip " + (card.id === "card_farewell" ? "chat" : card.category)}>
      <small>{card.source}</small>
      <strong>{card.title}</strong>
      <p><RichText text={card.excerpt} /></p>
    </div>
  );
}

export function PinCanvas({ game, scale, onZoom, selected, proven, reveal, start, trace, tack, connect, openCard, update }: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<{ card: PinCard; end: Point } | null>(null);
  const [dragged, setDragged] = useState("");
  const [hover, setHover] = useState("");
  const cards = game.pinCards;
  const byId = new Map(cards.map((card) => [card.id, card]));
  const { width, height } = boardExtent(cards);

  // Pinching and Ctrl plus the wheel zoom the board, never the desktop.
  const zoomBy = useRef(onZoom);
  zoomBy.current = onZoom;
  useLayoutEffect(() => {
    const el = viewport.current!;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomBy.current(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) / 300));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  useLayoutEffect(() => {
    if (!reveal) return;
    const target = Array.from(plane.current!.querySelectorAll<HTMLElement>(".pin-card"))
      .find((el) => el.dataset.pin === reveal.id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center", inline: "center" });
  }, [reveal]);

  // The board scrolls as a single plane. A zoom change keeps the same point
  // under the center of the viewport instead of jumping back to the top.
  const previousScale = useRef(scale);
  useLayoutEffect(() => {
    const el = viewport.current!;
    const ratio = scale / previousScale.current;
    previousScale.current = scale;
    if (ratio === 1) return;
    el.scrollTo(
      (el.scrollLeft + el.clientWidth / 2) * ratio - el.clientWidth / 2,
      (el.scrollTop + el.clientHeight / 2) * ratio - el.clientHeight / 2,
    );
  }, [scale]);

  function drag(e: React.PointerEvent<HTMLElement>, card?: PinCard, wire = false) {
    if (e.button !== 0) return;
    e.stopPropagation();
    const el = e.currentTarget;
    const view = viewport.current!;
    const x = e.clientX;
    const y = e.clientY;
    const left = view.scrollLeft;
    const top = view.scrollTop;
    const ox = card?.x ?? 0;
    const oy = card?.y ?? 0;
    let moved = false;
    el.setPointerCapture(e.pointerId);
    el.onpointermove = (ev) => {
      if (!moved && Math.hypot(ev.clientX - x, ev.clientY - y) < 4) return;
      moved = true;
      if (!card) {
        view.scrollTo(left - (ev.clientX - x), top - (ev.clientY - y));
      } else if (wire) {
        const box = plane.current!.getBoundingClientRect();
        setPreview({ card, end: { x: (ev.clientX - box.left) / scale, y: (ev.clientY - box.top) / scale } });
      } else {
        setDragged(card.id);
        game.moveCard(card.id, ox + (ev.clientX - x) / scale, oy + (ev.clientY - y) / scale);
        update();
      }
    };
    el.onpointerup = el.onpointercancel = el.onlostpointercapture = (ev) => {
      el.onpointermove = el.onpointerup = el.onpointercancel = el.onlostpointercapture = null;
      setDragged("");
      setPreview(null);
      if (ev.type !== "pointerup" || !card) return;
      if (!moved) {
        if (wire) tack(card);
        else openCard(card);
      } else if (wire) {
        const id = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>("[data-pin]")?.dataset.pin;
        const target = id && byId.get(id);
        if (target) connect(card, target);
      }
    };
  }

  return (
    <div ref={viewport} className="board-viewport" onPointerDown={(e) => drag(e)}>
      <div className="board-size" style={{ width: width * scale, height: height * scale }}>
        <div ref={plane} className={"board-plane" + (start || preview ? " wiring" : "")}
          style={{ width, height, transform: `scale(${scale})` }}>
          <svg className="pin-wires" width={width} height={height} aria-hidden="true">
            {game.pinLinks.map((link) => {
              const a = byId.get(link.from);
              const b = byId.get(link.to);
              if (!a || !b) return null;
              const d = thread(pin(a), pin(b));
              return (
                <g key={link.id} className={proven.has(link.id) ? "proven" : ""}>
                  <path d={d} className="yarn-shadow" />
                  <path d={d} className="yarn" />
                </g>
              );
            })}
          </svg>
          {cards.map((card, i) => (
            <div className={"pin-card" + (start === card ? " wiring-source" : "") + (selected === card.id ? " selected" : "") + (dragged === card.id ? " moving" : "")}
              key={card.id} data-pin={card.id} role="group" aria-label={card.title} tabIndex={0}
              style={{ left: card.x, top: card.y, transform: `rotate(${[-1.2, 0.8, 1.4, -0.7, 1, -1.5][i % 6]}deg)` }}
              onPointerDown={(e) => drag(e, card)}
              onPointerEnter={() => setHover(card.id)}
              onPointerLeave={() => setHover("")}
              onFocus={() => setHover(card.id)}
              onBlur={() => setHover("")}
              onKeyDown={(e) => {
                if (e.target !== e.currentTarget || e.altKey || e.ctrlKey || e.metaKey) return;
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openCard(card);
                  return;
                }
                const dx = Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
                const dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
                if (!dx && !dy) return;
                e.preventDefault();
                game.moveCard(card.id, card.x + dx * 10, card.y + dy * 10);
                update();
                const el = e.currentTarget;
                requestAnimationFrame(() => el.scrollIntoView({ block: "nearest", inline: "nearest" }));
              }}
            >
              <Paper card={card} game={game} />
              <button className="pin-wire-btn"
                aria-label={`${start === card ? "Cancelar fio" : start ? "Conectar fio a" : "Iniciar fio em"} ${card.title}`}
                onPointerDown={(e) => drag(e, card, true)}
                onClick={(e) => { if (e.detail === 0) tack(card); }}>
                <span />
              </button>
            </div>
          ))}
          <svg className="pin-wires traced" width={width} height={height} aria-hidden="true">
            {game.pinLinks.map((link) => {
              if (link !== trace && link.from !== hover && link.to !== hover) return null;
              const a = byId.get(link.from);
              const b = byId.get(link.to);
              if (!a || !b) return null;
              const d = thread(pin(a), pin(b));
              return (
                <g key={link.id} className={proven.has(link.id) ? "proven" : ""}>
                  <path d={d} className="yarn" />
                </g>
              );
            })}
          </svg>
          {preview && (
            <svg className="pin-wires drawing" width={width} height={height} aria-hidden="true">
              <path className="yarn" d={thread(pin(preview.card), preview.end)} />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
