import { AppIcon } from "./StationArt";
import React, { useMemo, useRef, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { below, contextAt, Item, Menu, type Anchor } from "./Menu";
import type { App } from "./icons";
import { StationMenus, WindowSlots } from "./WindowChrome";

export type Rect = { x: number; y: number; w: number; h: number };
export type Action = "focus" | "close" | "min" | "max";
export type Panel = { name: App; min: boolean; max: boolean };

export const narrowScreen = "(max-width: 1039px)";
const smallScreen = "(max-width: 700px)";
export const fluxWidth = 300;

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The taskbar wraps to two rows on small screens. Keep both heights in step
// with --taskbar in system.css.
export const workspace = (sidebarOpen = false) => ({
  x: 0,
  y: 0,
  w: Math.max(320, innerWidth - (sidebarOpen && !matchMedia(narrowScreen).matches ? fluxWidth : 0)),
  h: Math.max(140, innerHeight - (matchMedia(smallScreen).matches ? 84 : 44)),
});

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

const sizes: Record<App, [number, number]> = {
  Contrato: [1010, 700],
  Mensagens: [940, 660],
  Navegador: [1050, 716],
  Arquivos: [980, 600],
  Terminal: [780, 500],
  NetMap: [990, 690],
  Bicos: [920, 640],
  Loja: [940, 660],
  "Ficha RPG": [1000, 660],
  Mural: [1060, 716],
  "Acesso Remoto": [1030, 690],
  Comparador: [920, 580],
  Espectro: [900, 680],
  Traço: [940, 640],
  Clonador: [880, 600],
  Correio: [1030, 670],
};

// Each app opens at its own size, a step down and right of the previous one.
let opened = 0;
function layout(name: App, step: number, sidebarOpen: boolean) {
  const bounds = workspace(sidebarOpen);
  if (bounds.w < 800) return { x: 0, y: 0, w: bounds.w, h: bounds.h };
  const [w, h] = sizes[name];
  const shift = ((step % 6) - 1) * 24;
  // Leave the column of desktop icons showing when there is room for it.
  const free = Math.max(0, bounds.w - w - 100);
  return fit(
    {
      x: (bounds.w - w > 100 ? 100 : 0) + Math.round(free / 2) + shift,
      y: Math.round((bounds.h - h) / 2.4) + shift,
      w,
      h,
    },
    sidebarOpen,
  );
}

// Windows reopen where they were left.
const placesKey = "bruma.windows";
function places(): Partial<Record<App, Rect>> {
  try {
    return JSON.parse(localStorage.getItem(placesKey) ?? "{}") ?? {};
  } catch {
    return {};
  }
}
function savedPlace(name: App): Rect | null {
  const r = places()[name];
  return r && [r.x, r.y, r.w, r.h].every(Number.isFinite) ? r : null;
}
function savePlace(name: App, rect: Rect) {
  try {
    localStorage.setItem(placesKey, JSON.stringify({ ...places(), [name]: rect }));
  } catch {}
}

function style(r: Rect) {
  return {
    transform: `translate3d(${r.x}px,${r.y}px,0)`,
    width: r.w + "px",
    height: r.h + "px",
  };
}

type Zone = "max" | "left" | "right";
const zoneRect = (zone: Zone, b: Rect): Rect => {
  if (zone === "max") return b;
  const half = Math.floor(b.w / 2);
  return { x: zone === "left" ? 0 : half, y: 0, w: zone === "left" ? half : b.w - half, h: b.h };
};

type Props = Panel & {
  active: boolean;
  z: number;
  sidebarOpen: boolean;
  action: (a: Action) => void;
  children: React.ReactNode;
};

export default function Frame({ name, min, max, active, z, sidebarOpen, action, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [step] = useState(() => opened++);
  const [position, setPosition] = useState<Rect | null>(() => savedPlace(name));
  // The size to go back to when a snapped window is dragged off the edge.
  const loose = useRef<Rect | null>(null);
  const [menu, setMenu] = useState<Anchor | null>(null);
  const [zone, setZone] = useState<Zone | null>(null);
  const [gone, setGone] = useState(min);
  const rect = position ? fit(position, sidebarOpen) : layout(name, step, sidebarOpen);
  const [size, setSize] = useState(() => workspace(sidebarOpen));

  const [title, setTitle] = useState<HTMLElement | null>(null);
  const [menus, setMenus] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const slots = useMemo(() => ({ title, menus, open, setOpen }), [title, menus, open]);

  function place(next: Rect) {
    setPosition(next);
    savePlace(name, next);
  }

  useLayoutEffect(() => {
    const resize = () => setSize(workspace(sidebarOpen));
    resize();
    addEventListener("resize", resize);
    return () => removeEventListener("resize", resize);
  }, [sidebarOpen]);

  useLayoutEffect(() => {
    const frame = ref.current;
    if (!active || min) {
      setMenu(null);
      setOpen(null);
    }
    if (active && !min && frame && !frame.contains(document.activeElement)) {
      const target = frame.querySelector<HTMLElement>("[data-window-primary-focus]") ?? frame;
      target.focus({ preventScroll: true });
    }
  }, [active, min]);

  // Minimizing travels to the app's own taskbar button and back.
  const first = useRef(true);
  useLayoutEffect(() => {
    const node = ref.current!;
    const opening = first.current;
    first.current = false;
    if (calm() || (opening && min)) {
      setGone(min);
      return;
    }
    const at = style(max ? size : rect).transform;
    if (opening) {
      node.animate(
        [
          { opacity: 0, transform: `${at} scale(.965)` },
          { opacity: 1, transform: `${at} scale(1)` },
        ],
        { duration: 140, easing: "cubic-bezier(.2,.8,.3,1)" },
      );
      return;
    }
    const button = document.querySelector(`.dock-bar [data-app="${name}"]`)?.getBoundingClientRect();
    const box = max ? size : rect;
    const to = button
      ? `translate3d(${button.left + button.width / 2 - box.w / 2}px,${button.top - box.h / 2}px,0) scale(.12)`
      : `${at} scale(.8)`;
    const frames = [
      { opacity: 1, transform: `${at} scale(1)` },
      { opacity: 0, transform: to },
    ];
    if (!min) setGone(false);
    const run = node.animate(min ? frames : frames.reverse(), {
      duration: 170,
      easing: min ? "ease-in" : "ease-out",
      fill: min ? "forwards" : "none",
    });
    run.onfinish = () => {
      if (min) setGone(true);
      run.cancel();
    };
    return () => run.cancel();
  }, [min]);

  function close() {
    const node = ref.current!;
    if (calm()) return action("close");
    node.style.pointerEvents = "none";
    node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, fill: "forwards" }).onfinish = () =>
      action("close");
  }

  function gesture(e: React.PointerEvent, edge = "") {
    if ((max && edge) || e.button !== 0 || (e.target as Element).closest("button")) return;
    e.preventDefault();
    const node = ref.current!;
    const handle = e.currentTarget as HTMLElement;
    handle.setPointerCapture(e.pointerId);
    const bounds = workspace(sidebarOpen);
    let from = rect;
    let next = rect;
    let frame = 0;
    let moved = false;
    let snap: Zone | null = null;
    handle.onpointermove = (ev) => {
      const dx = ev.clientX - e.clientX;
      const dy = ev.clientY - e.clientY;
      if (!moved) {
        if (Math.hypot(dx, dy) < 4) return;
        moved = true;
        node.classList.add("moving");
        const natural = loose.current;
        if (!edge && (max || natural)) {
          // Pull the window off the edge at its earlier size, still under the pointer.
          const back = max ? rect : natural!;
          const now = max ? size : rect;
          const ratio = (e.clientX - now.x) / now.w;
          from = { ...back, x: Math.round(e.clientX - back.w * ratio), y: now.y };
          loose.current = null;
          if (max) action("max");
        }
      }
      if (!edge) {
        next = fit({ ...from, x: from.x + dx, y: from.y + dy }, sidebarOpen);
        const near: Zone | null =
          bounds.w < 800
            ? null
            : ev.clientY <= 3
              ? "max"
              : ev.clientX <= 3
                ? "left"
                : ev.clientX >= bounds.w - 4
                  ? "right"
                  : null;
        if (near !== snap) setZone((snap = near));
      } else {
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
      if (!moved) return;
      node.classList.remove("moving");
      setZone(null);
      if (edge) loose.current = null;
      if (snap === "max") {
        place(from);
        // Position is unchanged for React, so undo the drag it didn't see.
        Object.assign(node.style, style(from));
        action("max");
      } else if (snap) {
        loose.current = from;
        place(zoneRect(snap, bounds));
      } else {
        Object.assign(node.style, style(next));
        place(next);
      }
    };
  }

  function tile(left: boolean) {
    loose.current ??= rect;
    if (max) action("max");
    place(zoneRect(left ? "left" : "right", workspace(sidebarOpen)));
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
    if (e.key === "F10" && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      setOpen(ref.current?.querySelector<HTMLElement>(".menubar [data-menu]")?.dataset.menu ?? null);
      return;
    }
    if (!active || min || !e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === "enter") action("max");
    else if (k === "m") action("min");
    else if (k === "q") close();
    else if (k === "[" || k === "]") {
      tile(k === "[");
    } else if (!max && k.startsWith("arrow")) {
      const by = 28;
      const dx = k === "arrowright" ? by : k === "arrowleft" ? -by : 0;
      const dy = k === "arrowdown" ? by : k === "arrowup" ? -by : 0;
      loose.current = null;
      place(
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

  const commands = (
    <>
      <Item keys="Alt+M" onClick={() => action("min")}>
        Minimizar
      </Item>
      <Item keys="Alt+Enter" onClick={() => action("max")}>
        {max ? "Restaurar" : "Maximizar"}
      </Item>
      <hr />
      <Item keys="Alt+[" onClick={() => tile(true)}>
        Lado esquerdo
      </Item>
      <Item keys="Alt+]" onClick={() => tile(false)}>
        Lado direito
      </Item>
      <hr />
      <Item keys="Alt+Q" onClick={close}>
        Fechar
      </Item>
    </>
  );

  return (
    <WindowSlots.Provider value={slots}>
      <section
        ref={ref}
        tabIndex={-1}
        hidden={min && gone}
        aria-hidden={min || undefined}
        aria-label={name}
        data-window={name}
        className={
          "win" + (active ? " active" : "") + (max ? " max" : "") + (loose.current && !max ? " snapped" : "")
        }
        style={{ ...style(max ? size : rect), zIndex: z }}
        onPointerDown={() => !active && !min && action("focus")}
        onFocusCapture={() => !active && !min && action("focus")}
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
            onDoubleClick={close}
          >
            <AppIcon app={name} />
          </button>
          <span className="title-text">
            <span className="title-doc" ref={setTitle} />
            {name}
          </span>
          {menu && (
            <Menu label={`Janela de ${name}`} anchor={menu} dismiss={() => setMenu(null)}>
              {commands}
            </Menu>
          )}
          <div className="controls">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Minimizar"
              title="Minimizar (Alt+M)"
              onClick={() => action("min")}
            >
              <svg width="10" height="10" viewBox="0 0 10 10">
                <path d="M0 5.5h10" stroke="currentColor" />
              </svg>
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label={max ? "Restaurar" : "Maximizar"}
              title={max ? "Restaurar (Alt+Enter)" : "Maximizar (Alt+Enter)"}
              onClick={() => action("max")}
            >
              <svg width="10" height="10" viewBox="0 0 10 10">
                <path
                  d={max ? "M.5 2.5h7v7h-7zM2.5 2.5v-2h7v7h-2" : "M.5 .5h9v9h-9z"}
                  fill="none"
                  stroke="currentColor"
                />
              </svg>
            </button>
            <button
              type="button"
              tabIndex={-1}
              className="close"
              aria-label="Fechar"
              title="Fechar (Alt+Q)"
              onClick={close}
            >
              <svg width="10" height="10" viewBox="0 0 10 10">
                <path d="M.5 .5l9 9M9.5 .5l-9 9" stroke="currentColor" />
              </svg>
            </button>
          </div>
        </div>
        {name !== "Navegador" && (
          <div className="menubar" role="group" aria-label={`Menus de ${name}`}>
            <span className="app-menus" ref={setMenus} />
            <StationMenus name={name}>{commands}</StationMenus>
          </div>
        )}
        <div className="body">{children}</div>
        {!max &&
          ["n", "s", "e", "w", "ne", "nw", "se", "sw"].map((edge) => (
            <i key={edge} className={"edge " + edge} onPointerDown={(e) => gesture(e, edge)} />
          ))}
      </section>
      {zone &&
        createPortal(
          <div
            className="snap-ghost"
            style={{ ...style(zoneRect(zone, workspace(sidebarOpen))), zIndex: z }}
            aria-hidden="true"
          />,
          document.querySelector(".desktop")!,
        )}
    </WindowSlots.Provider>
  );
}
