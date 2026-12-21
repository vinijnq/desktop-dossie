import React, { useRef, useLayoutEffect, useState } from "react";
import { Icon, type App } from "./icons";

export type Rect = { x: number; y: number; w: number; h: number };
export type Action = "focus" | "close" | "min" | "max";
export type Panel = { name: App; min: boolean; max: boolean };

export const workspace = (sidebarOpen = false) => {
  const sideW = sidebarOpen && innerWidth >= 1040 ? 324 : 0;
  return {
    x: 0,
    y: 34,
    w: Math.max(320, innerWidth - sideW),
    h: Math.max(140, innerHeight - 82),
  };
};

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(n, max));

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
  const presets: Record<App, [number, number, number, number]> = {
    Contrato: [32, 46, 780, 620],
    Mensagens: [48, 50, 820, 610],
    Navegador: [34, 46, 860, 600],
    Arquivos: [46, 52, 820, 560],
    Terminal: [76, 82, 740, 500],
    Ferramentas: [42, 48, 860, 600],
    Bicos: [64, 58, 780, 560],
    Loja: [72, 60, 800, 570],
    "Ficha RPG": [44, 48, 860, 600],
    Mural: [24, 44, Math.min(960, bounds.w - 32), Math.min(640, bounds.h - 20)],
  };
  const [x, y, w, h] = presets[name];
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

export default function Frame({
  name,
  min,
  max,
  active,
  z,
  sidebarOpen,
  action,
  children,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const [rect, setRect] = useState(() => layout(name, sidebarOpen));
  const [size, setSize] = useState(() => workspace(sidebarOpen));

  useLayoutEffect(() => {
    const resize = () => {
      setSize(workspace(sidebarOpen));
      setRect((r) => fit(r, sidebarOpen));
    };
    resize();
    addEventListener("resize", resize);
    return () => removeEventListener("resize", resize);
  }, [sidebarOpen]);

  useLayoutEffect(() => {
    const frame = ref.current;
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
        const x = edge.includes("w")
          ? clamp(rect.x + dx, 0, right - Math.min(340, bounds.w))
          : rect.x;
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
      setRect(next);
    };
  }

  function keys(e: React.KeyboardEvent) {
    if (!active || min || !e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === "enter") action("max");
    else if (k === "m") action("min");
    else if (k === "q") action("close");
    else if (k === "[" || k === "]") {
      const b = workspace(sidebarOpen);
      const half = Math.floor((b.w - 18) / 2);
      if (max) action("max");
      setRect(fit({ x: k === "[" ? 6 : half + 12, y: b.y + 6, w: half, h: b.h - 12 }, sidebarOpen));
    } else if (!max && k.startsWith("arrow")) {
      const step = 28;
      const dx = k === "arrowright" ? step : k === "arrowleft" ? -step : 0;
      const dy = k === "arrowdown" ? step : k === "arrowup" ? -step : 0;
      setRect((r) =>
        fit(
          e.shiftKey ? { ...r, w: r.w + dx, h: r.h + dy } : { ...r, x: r.x + dx, y: r.y + dy },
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
      onKeyDown={keys}
    >
      <div
        className="title"
        onPointerDown={(e) => gesture(e)}
        onDoubleClick={(e) => !(e.target as Element).closest("button") && action("max")}
      >
        <Icon app={name} />
        <span>{name}</span>
        <div className="controls">
          <button type="button" aria-label="Minimizar" title="Minimizar (Alt+M)" onClick={() => action("min")}>
            <svg width="11" height="11" viewBox="0 0 12 12"><path d="M2 6h8" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
          <button type="button" aria-label={max ? "Restaurar" : "Maximizar"} title="Maximizar (Alt+Enter)" onClick={() => action("max")}>
            <svg width="11" height="11" viewBox="0 0 12 12"><rect x="2" y="2" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
          </button>
          <button type="button" className="close" aria-label="Fechar" title="Fechar (Alt+Q)" onClick={() => action("close")}>
            <svg width="11" height="11" viewBox="0 0 12 12"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.5" /></svg>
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
