import React, { useRef, useLayoutEffect, useState } from "react";
import { Icon, type App } from "./icons";

export type Rect = { x: number; y: number; w: number; h: number };
export type Action = "focus" | "close" | "min" | "max";
export type Panel = { name: App; min: boolean; max: boolean };
export const workspace = () => ({
  x: 0,
  y: 29,
  w: innerWidth,
  h: Math.max(110, innerHeight - 74),
});
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(n, max));
function fit(r: Rect) {
  const bounds = workspace();
  const w = clamp(r.w, Math.min(bounds.w, 330), bounds.w),
    h = clamp(r.h, Math.min(bounds.h, 200), bounds.h);
  return {
    w,
    h,
    x: clamp(r.x, 0, bounds.w - w),
    y: clamp(r.y, bounds.y, bounds.y + bounds.h - h),
  };
}
function layout(name: App) {
  const left = innerWidth * 0.115,
    top = 29 + Math.max(0, (innerHeight - 74 - 480) / 2);
  const presets: Record<App, number[]> = {
    Contrato: [left, top, 506, 439],
    Mensagens: [innerWidth * 0.5, top + 24, 560, 433],
    Máquinas: [left + 45, top + 35, 505, 449],
    Arquivos: [left - 74, top - 32, 846, 448],
    Terminal: [left + 18, top + 70, 700, 448],
    Processos: [innerWidth * 0.45, top + 12, 676, 414],
    Logs: [left - 65, top - 28, 764, 426],
    Mural: [innerWidth * 0.51, top + 42, 536, 535],
    Laboratório: [left - 28, top - 105, 930, 738],
  };
  const [x, y, w, h] = presets[name];
  const compact =
    innerWidth < 600 &&
    ["Arquivos", "Logs", "Processos", "Terminal"].includes(name);
  return fit({ x, y, w, h: compact ? Math.max(h, 540) : h });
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
  action: (a: Action) => void;
  children: React.ReactNode;
};
export default function Frame({
  name,
  min,
  max,
  active,
  z,
  action,
  children,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const [rect, setRect] = useState(() => layout(name));
  const [size, setSize] = useState(workspace);
  useLayoutEffect(() => {
    const resize = () => {
      setSize(workspace());
      setRect(fit);
    };
    addEventListener("resize", resize);
    return () => removeEventListener("resize", resize);
  }, []);
  useLayoutEffect(() => {
    const node = ref.current!;
    if (active && !node.contains(document.activeElement))
      (
        node.querySelector<HTMLElement>(".editor :is(input,textarea,select)") ||
        node.querySelector<HTMLInputElement>("input:not([type=checkbox])") ||
        node
      ).focus({ preventScroll: true });
  }, [active]);
  function gesture(e: React.PointerEvent, edge = "") {
    if (max || e.button !== 0 || (e.target as Element).closest("button"))
      return;
    e.preventDefault();
    const node = ref.current!,
      handle = e.currentTarget as HTMLElement;
    handle.setPointerCapture(e.pointerId);
    node.classList.add("moving");
    let next = rect,
      frame = 0;
    const bounds = workspace();
    handle.onpointermove = (ev) => {
      const dx = ev.clientX - e.clientX,
        dy = ev.clientY - e.clientY;
      if (!edge) next = fit({ ...rect, x: rect.x + dx, y: rect.y + dy });
      else {
        const right = rect.x + rect.w,
          bottom = rect.y + rect.h;
        const x = edge.includes("w")
          ? clamp(rect.x + dx, 0, right - Math.min(330, bounds.w))
          : rect.x;
        const y = edge.includes("n")
          ? clamp(rect.y + dy, bounds.y, bottom - Math.min(200, bounds.h))
          : rect.y;
        next = fit({
          x,
          y,
          w: edge.includes("e")
            ? Math.min(bounds.w - x, rect.w + dx)
            : right - x,
          h: edge.includes("s")
            ? Math.min(bounds.y + bounds.h - y, rect.h + dy)
            : bottom - y,
        });
      }
      if (!frame)
        frame = requestAnimationFrame(() => {
          Object.assign(node.style, style(next));
          frame = 0;
        });
    };
    handle.onlostpointercapture = () => {
      cancelAnimationFrame(frame);
      handle.onpointermove = handle.onlostpointercapture = null;
      node.classList.remove("moving");
      setRect(fit(next));
    };
  }
  function keyboard(e: KeyboardEvent) {
    if (
      e.altKey &&
      !max &&
      (e.code === "BracketLeft" || e.code === "BracketRight")
    ) {
      e.preventDefault();
      const b = workspace();
      const w = Math.floor((b.w - 18) / 2);
      setRect(
        fit({
          x: e.code === "BracketLeft" ? 6 : b.w - w - 6,
          y: b.y + 6,
          w,
          h: b.h - 12,
        }),
      );
      return;
    }
    if (!e.altKey || max || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const dx = e.key === "ArrowLeft" ? -24 : e.key === "ArrowRight" ? 24 : 0;
    const dy = e.key === "ArrowUp" ? -24 : e.key === "ArrowDown" ? 24 : 0;
    setRect((r) =>
      fit(
        e.shiftKey
          ? {
              ...r,
              w: Math.min(innerWidth - r.x, r.w + dx),
              h: Math.min(size.h + size.y - r.y, r.h + dy),
            }
          : { ...r, x: r.x + dx, y: r.y + dy },
      ),
    );
  }
  React.useEffect(() => {
    if (!active) return;
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [active, max, size]);
  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-label={name}
      hidden={min}
      onPointerDownCapture={() => {
        if (!active) action("focus");
      }}
      onFocus={() => {
        if (!active) action("focus");
      }}
      style={{ zIndex: z, ...style(max ? size : rect) }}
      className={`panel ${active ? "active" : ""} ${max ? "max" : ""}`}
    >
      <div
        className="title"
        onPointerDown={(e) => gesture(e)}
        onDoubleClick={(e) => {
          if (!(e.target as Element).closest("button")) action("max");
        }}
      >
        <div className="caption-title">
          <Icon app={name} />
          <b>{name}</b>
        </div>
        <div className="lights">
          {(["min", "max", "close"] as const).map((a, i) => {
            const label = [
              "Minimizar",
              max ? "Restaurar janela" : "Maximizar",
              "Fechar",
            ][i];
            return (
              <button
                key={a}
                className={a}
                title={label}
                aria-label={label}
                onClick={() => action(a)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                >
                  <path
                    d={
                      [
                        "M2 9h12",
                        max ? "M3 6h8v8H3zM5 3h9v8" : "M3 3h10v10H3z",
                        "M3 3l10 10M3 13L13 3",
                      ][i]
                    }
                  />
                </svg>
              </button>
            );
          })}
        </div>
      </div>
      {children}
      {!max &&
        ["n", "s", "w", "e", "sw", "se", "nw", "ne"].map((edge) => (
          <i
            key={edge}
            className={`edge ${edge}`}
            style={{ cursor: edge + "-resize" }}
            onPointerDown={(e) => gesture(e, edge)}
          />
        ))}
    </section>
  );
}
