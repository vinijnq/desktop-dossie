import React, { useRef, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

type Action = { label: string; run: () => void; key?: string; group?: boolean };
type Trigger = React.MouseEvent | React.KeyboardEvent;

// The menu belongs to its row, but sits outside the scrollable table.
export function RecordRow({
  active,
  select,
  reveal,
  actions,
  children,
  label,
}: {
  active: boolean;
  select: () => void;
  reveal: () => void;
  actions: Action[];
  children: React.ReactNode;
  label: string;
}) {
  const row = useRef<HTMLTableRowElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const [at, place] = useState<{ x: number; y: number; area: HTMLElement }>();
  function close(focus = false) {
    place(undefined);
    if (focus) row.current?.focus({ preventScroll: true });
  }
  function show(e: Trigger) {
    e.preventDefault();
    e.stopPropagation();
    const tr = row.current!;
    tr.focus({ preventScroll: true });
    select();
    const area = tr.closest<HTMLElement>(".station")!;
    const b = area.getBoundingClientRect();
    const r = tr.getBoundingClientRect();
    const pointer = "clientX" in e && e.clientX > 0;
    place({
      area,
      x: (pointer ? e.clientX : r.left + 24) - b.left,
      y: (pointer ? e.clientY + 4 : r.bottom) - b.top,
    });
  }
  useLayoutEffect(() => {
    if (!at) return;
    const m = popup.current!;
    const area = at.area;
    function position() {
      m.style.left =
        Math.max(3, Math.min(at!.x, area.clientWidth - m.offsetWidth - 4)) +
        "px";
      m.style.top =
        area.scrollTop +
        Math.max(3, Math.min(at!.y, area.clientHeight - m.offsetHeight - 4)) +
        "px";
    }
    const resize = new ResizeObserver(position);
    resize.observe(area);
    position();
    m.querySelector("button")?.focus({ preventScroll: true });
    function outside(e: PointerEvent) {
      if (!m.contains(e.target as Node)) close();
    }
    document.addEventListener("pointerdown", outside, true);
    return () => {
      resize.disconnect();
      document.removeEventListener("pointerdown", outside, true);
    };
  }, [at]);
  function keys(e: React.KeyboardEvent) {
    e.stopPropagation();
    const all = Array.from(popup.current!.querySelectorAll("button"));
    const index = all.indexOf(document.activeElement as HTMLButtonElement);
    if (["Tab", "Escape"].includes(e.key)) {
      e.preventDefault();
      close(true);
      return;
    }
    const next = (
      {
        Home: 0,
        End: all.length - 1,
        ArrowUp: (index + all.length - 1) % all.length,
        ArrowDown: (index + 1) % all.length,
      } as Record<string, number>
    )[e.key];
    if (next !== undefined) {
      e.preventDefault();
      all[next].focus();
    }
  }
  const trigger = (
    <button
      className="more"
      aria-haspopup="menu"
      aria-expanded={!!at}
      aria-label={"Ações de " + label}
      title="Ações (Shift+F10)"
      onClick={show}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      •••
    </button>
  );
  const cells = React.Children.toArray(children);
  return (
    <>
      <tr
        ref={row}
        tabIndex={active ? 0 : -1}
        aria-selected={active}
        onClick={select}
        onContextMenu={show}
        onDoubleClick={reveal}
        onKeyDown={(e) => {
          if ((e.shiftKey && e.key === "F10") || e.key === "ContextMenu") {
            show(e);
            return;
          }
          if (
            e.target !== e.currentTarget ||
            e.altKey ||
            e.ctrlKey ||
            e.metaKey
          )
            return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            select();
            reveal();
            return;
          }
          const tr = e.currentTarget;
          const next = (
            {
              Home: tr.parentElement!.firstElementChild,
              End: tr.parentElement!.lastElementChild,
              ArrowUp: tr.previousElementSibling,
              ArrowDown: tr.nextElementSibling,
            } as Record<string, Element | null>
          )[e.key];
          if (next instanceof HTMLTableRowElement) {
            e.preventDefault();
            next.focus();
            next.click();
          }
        }}
      >
        {cells.map((cell, i) =>
          i === cells.length - 1 &&
          React.isValidElement<{ children: React.ReactNode }>(cell)
            ? React.cloneElement(
                cell,
                {},
                cell.props.children,
                active && trigger,
              )
            : cell,
        )}
      </tr>
      {at &&
        createPortal(
          <div
            className="popup"
            role="menu"
            aria-label={label}
            ref={popup}
            onKeyDown={keys}
            onContextMenu={(e) => e.preventDefault()}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) close();
            }}
          >
            {actions.map((a) => (
              <button
                key={a.label}
                className={a.group ? "separate" : ""}
                role="menuitem"
                aria-label={a.label}
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  close(true);
                  a.run();
                }}
              >
                {a.label}
                {a.key && <kbd>{a.key}</kbd>}
              </button>
            ))}
          </div>,
          at.area,
        )}
    </>
  );
}
