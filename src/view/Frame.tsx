import React, { useRef, useLayoutEffect, useState } from "react";
import { below, contextAt, Menu, type Anchor } from "./Menu";
import { Icon, type App } from "./icons";

export type Rect = { x: number; y: number; w: number; h: number };
export type Action = "focus" | "close" | "min" | "max";
export type Panel = { name: App; min: boolean; max: boolean };

export const narrowScreen = "(max-width: 1039px)";
export const workspace = (sidebarOpen = false) => {
  const sideW = sidebarOpen && !matchMedia(narrowScreen).matches ? 300 : 0;
  return {
    x: 0,
    y: 36,
    w: Math.max(320, innerWidth - sideW),
    h: Math.max(140, innerHeight - 92),
  };
};

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));

function fit(r: Rect, sidebarOpen: boolean) {
  const bounds = workspace(sidebarOpen);
  const w = clamp(r.w, Math.min(bounds.w, 340), bounds.w);
  const h = clamp(r.h, Math.min(bounds.h, 240), bounds.h);
  return {
    w,
    h,
    x: clamp(r.x, 0, bounds.w - w),
    y: clamp(r.y, bounds.y, bounds.y + bounds.h - h),
  };
}

function layout(name: App, sidebarOpen: boolean) {
  const bounds = workspace(sidebarOpen);
  // Offset the main tools by one title bar so adjacent windows stay reachable.
  const presets: Record<App, [number, number, number]> = {
    Contrato: [0, 964, 638],
    Mensagens: [0, 920, 636],
    Navegador: [1, 1020, 660],
    Arquivos: [1, 894, 594],
    Terminal: [2, 820, 520],
    NetMap: [1, 980, 640],
    Comparador: [1, 980, 630],
    Espectro: [2, 980, 640],
    "Traço": [1, 980, 630],
    Clonador: [2, 880, 560],
    Bicos: [1, 810, 570],
    Loja: [2, 820, 570],
    "Ficha RPG": [1, 900, 620],
    Mural: [2, 944, 612],
  };
  const [step, w, h] = presets[name];
  if (name === "Contrato" && !sidebarOpen) {
    return fit(
      {
        x: Math.round((bounds.w - w) / 2),
        y: bounds.y + Math.round((bounds.h - h) / 3),
        w,
        h,
      },
      sidebarOpen,
    );
  }
  const slot = name === "Contrato" ? 0 : step + 1;
  const x = Math.round((bounds.w - 1036) / 2) + slot * 24;
  const y = bounds.y + Math.max(0, Math.round((bounds.h - 732) / 2)) + slot * 40;
  return fit({ x, y, w, h }, sidebarOpen);
}

function style(r: Rect) {
  return {
    transform: `translate3d(${r.x}px,${r.y}px,0)`,
    width: r.w + "px",
    height: r.h + "px",
  };
}

type Props = Panel & {
  active: boolean;
  z: number;
  sidebarOpen: boolean;
  action: (a: Action) => void;
  children: React.ReactNode;
};

export default function Frame({ name, min, max, active, z, sidebarOpen, action, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [position, setPosition] = useState<Rect | null>(null);
  const [menu, setMenu] = useState<Anchor | null>(null);
  const rect = position ? fit(position, sidebarOpen) : layout(name, sidebarOpen);
  const [size, setSize] = useState(() => workspace(sidebarOpen));

  useLayoutEffect(() => {
    const resize = () => setSize(workspace(sidebarOpen));
    resize();
    addEventListener("resize", resize);
    return () => removeEventListener("resize", resize);
  }, [sidebarOpen]);

  useLayoutEffect(() => {
    const frame = ref.current;
    if (!active || min) setMenu(null);
    if (active && !min && frame && !frame.contains(document.activeElement)) {
      const target = frame.querySelector<HTMLElement>("[data-window-primary-focus]") ?? frame;
      target.focus({ preventScroll: true });
    }
  }, [active, min]);

  function gesture(e: React.PointerEvent, edge = "") {
    if (max || e.button !== 0 || (e.target as Element).closest("button")) return;
    e.preventDefault();
    const node = ref.current!;
    const handle = e.currentTarget as HTMLElement;
    handle.setPointerCapture(e.pointerId);
    node.classList.add("moving");
    let next = rect;
    let frame = 0;
    const bounds = workspace(sidebarOpen);
    handle.onpointermove = (ev) => {
      const dx = ev.clientX - e.clientX;
      const dy = ev.clientY - e.clientY;
      if (!edge) next = fit({ ...rect, x: rect.x + dx, y: rect.y + dy }, sidebarOpen);
      else {
        const right = rect.x + rect.w;
        const bottom = rect.y + rect.h;
        const x = edge.includes("w") ? clamp(rect.x + dx, 0, right - Math.min(340, bounds.w)) : rect.x;
        const y = edge.includes("n")
          ? clamp(rect.y + dy, bounds.y, bottom - Math.min(240, bounds.h))
          : rect.y;
        next = fit(
          {
            x,
            y,
            w: edge.includes("e") ? Math.min(bounds.w - x, rect.w + dx) : right - x,
            h: edge.includes("s") ? Math.min(bounds.y + bounds.h - y, rect.h + dy) : bottom - y,
          },
          sidebarOpen,
        );
      }
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          Object.assign(node.style, style(next));
        });
    };
    handle.onpointerup = handle.onpointercancel = () => {
      if (frame) cancelAnimationFrame(frame);
      handle.onpointermove = handle.onpointerup = handle.onpointercancel = null;
      node.classList.remove("moving");
      setPosition(next);
    };
  }

  function tile(left: boolean) {
    const b = workspace(sidebarOpen);
    const half = Math.floor((b.w - 18) / 2);
    if (max) action("max");
    setPosition(fit({ x: left ? 6 : half + 12, y: b.y + 6, w: half, h: b.h - 12 }, sidebarOpen));
  }

  function keys(e: React.KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
      const search = ref.current?.querySelector<HTMLInputElement>("[data-window-search]");
      if (search) {
        e.preventDefault();
        search.focus();
        search.select();
      }
      return;
    }
    if (!active || min || !e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === "enter") action("max");
    else if (k === "m") action("min");
    else if (k === "q") action("close");
    else if (k === "[" || k === "]") {
      tile(k === "[");
    } else if (!max && k.startsWith("arrow")) {
      const step = 28;
      const dx = k === "arrowright" ? step : k === "arrowleft" ? -step : 0;
      const dy = k === "arrowdown" ? step : k === "arrowup" ? -step : 0;
      setPosition(
        fit(
          e.shiftKey
            ? { ...rect, w: rect.w + dx, h: rect.h + dy }
            : { ...rect, x: rect.x + dx, y: rect.y + dy },
          sidebarOpen,
        ),
      );
    } else return;
    e.preventDefault();
  }

  return (
    <section
      ref={ref}
      tabIndex={-1}
      hidden={min}
      aria-label={name}
      className={"win" + (active ? " active" : "") + (max ? " max" : "")}
      style={{ ...style(max ? size : rect), zIndex: z }}
      onPointerDown={() => !active && action("focus")}
      onFocusCapture={() => !active && action("focus")}
      onKeyDown={keys}
    >
      <div
        className="title"
        onPointerDown={(e) => gesture(e)}
        onContextMenu={(e) =>
          setMenu({
            ...contextAt(e),
            trigger: e.currentTarget.querySelector<HTMLButtonElement>(".window-menu")!,
          })
        }
        onDoubleClick={(e) => !(e.target as Element).closest("button") && action("max")}
      >
        <button
          type="button"
          className="window-menu"
          aria-label={`Menu de janela de ${name}`}
          aria-haspopup="menu"
          aria-expanded={!!menu}
          onClick={(e) => setMenu(menu ? null : below(e.currentTarget))}
        >
          <Icon app={name} />
          {name}
          <Icon app="seta" />
        </button>
        {menu && (
          <Menu label={`Janela de ${name}`} anchor={menu} dismiss={() => setMenu(null)}>
            <button role="menuitem" onClick={() => action("min")}>
              Minimizar<small>Alt+M</small>
            </button>
            <button role="menuitem" onClick={() => action("max")}>
              {max ? "Restaurar" : "Maximizar"}
              <small>Alt+Enter</small>
            </button>
            <hr />
            <button role="menuitem" onClick={() => tile(true)}>
              Lado esquerdo<small>Alt+[</small>
            </button>
            <button role="menuitem" onClick={() => tile(false)}>
              Lado direito<small>Alt+]</small>
            </button>
            <hr />
            <button role="menuitem" onClick={() => action("close")}>
              Fechar<small>Alt+Q</small>
            </button>
          </Menu>
        )}
        <div className="controls">
          <button
            type="button"
            aria-label="Minimizar"
            title="Minimizar (Alt+M)"
            onClick={() => action("min")}
          >
            <svg width="11" height="11" viewBox="0 0 12 12">
              <path d="M2 6h8" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={max ? "Restaurar" : "Maximizar"}
            title={max ? "Restaurar (Alt+Enter)" : "Maximizar (Alt+Enter)"}
            onClick={() => action("max")}
          >
            <svg width="11" height="11" viewBox="0 0 12 12">
              <path
                d={max ? "M1 4h7v7H1zM4 3V1h7v7H9" : "M2 2h8v8H2z"}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
              />
            </svg>
          </button>
          <button
            type="button"
            className="close"
            aria-label="Fechar"
            title="Fechar (Alt+Q)"
            onClick={() => action("close")}
          >
            <svg width="11" height="11" viewBox="0 0 12 12">
              <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      </div>
      <div className="body">{children}</div>
      {!max &&
        ["n", "s", "e", "w", "ne", "nw", "se", "sw"].map((edge) => (
          <i key={edge} className={"edge " + edge} onPointerDown={(e) => gesture(e, edge)} />
        ))}
    </section>
  );
}
