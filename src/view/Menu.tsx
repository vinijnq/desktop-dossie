import React, { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons";

export type Anchor = { x: number; y: number; trigger: HTMLElement; up?: boolean };

export function below(trigger: HTMLElement): Anchor {
  const { left, bottom } = trigger.getBoundingClientRect();
  return { x: left, y: bottom + 1, trigger };
}

export function above(trigger: HTMLElement): Anchor {
  const { left, top } = trigger.getBoundingClientRect();
  return { x: left, y: top - 6, trigger, up: true };
}

export function contextAt(e: React.MouseEvent<HTMLElement>): Anchor {
  e.preventDefault();
  return e.clientX || e.clientY
    ? { x: e.clientX, y: e.clientY, trigger: e.currentTarget }
    : below(e.currentTarget);
}

// Focus follows the keyboard. Opening an item is a separate action so that
// scanning files with the arrows doesn't accidentally discover clues.
export function listKeys(e: React.KeyboardEvent<HTMLElement>) {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"));
  const i = items.indexOf(e.target as HTMLButtonElement);
  if (i < 0) return;
  const horizontal = getComputedStyle(e.currentTarget).flexDirection === "row";
  const next = {
    ArrowDown: i + 1,
    ArrowUp: i - 1,
    ArrowLeft: horizontal ? i - 1 : undefined,
    ArrowRight: horizontal ? i + 1 : undefined,
    Home: 0,
    End: items.length - 1,
  }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  items[(next + items.length) % items.length].focus();
}

type ItemProps = {
  children: React.ReactNode;
  onClick?: () => void;
  icon?: React.ReactNode;
  keys?: string;
  disabled?: boolean;
  // Passing a value, even false, turns the command into a checkable one.
  checked?: boolean;
};

export function Item({ children, onClick, icon, keys, disabled, checked }: ItemProps) {
  return (
    <button
      type="button"
      role={checked === undefined ? "menuitem" : "menuitemcheckbox"}
      aria-checked={checked}
      disabled={disabled}
      onClick={onClick}
    >
      <i className="menu-gutter" aria-hidden="true">
        {checked ? <Icon app="marca" /> : icon}
      </i>
      <span>{children}</span>
      {keys && <small>{keys}</small>}
    </button>
  );
}

type MenuProps = {
  label: string;
  anchor: Anchor;
  dismiss: () => void;
  // Left and right move between the menus of a menu bar.
  sideways?: (step: -1 | 1) => void;
  children: React.ReactNode;
};

export function Menu({ label, anchor, dismiss, sideways, children }: MenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(dismiss);
  close.current = dismiss;

  useLayoutEffect(() => {
    const node = ref.current!;
    const place = () => {
      const top = anchor.up ? anchor.y - node.offsetHeight : anchor.y;
      node.style.left = Math.max(5, Math.min(anchor.x, innerWidth - node.offsetWidth - 5)) + "px";
      node.style.top = Math.max(5, Math.min(top, innerHeight - node.offsetHeight - 5)) + "px";
    };
    place();
    node.querySelector<HTMLButtonElement>("button:enabled")?.focus({ preventScroll: true });
    const outside = (e: Event) => {
      if (!node.contains(e.target as Node) && !anchor.trigger.contains(e.target as Node))
        close.current();
    };
    addEventListener("pointerdown", outside, true);
    addEventListener("focusin", outside, true);
    addEventListener("resize", place);
    return () => {
      removeEventListener("pointerdown", outside, true);
      removeEventListener("focusin", outside, true);
      removeEventListener("resize", place);
    };
  }, [anchor]);

  function finish() {
    dismiss();
    anchor.trigger.focus({ preventScroll: true });
  }

  function typeAhead(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key.length !== 1 || e.key === " " || e.ctrlKey || e.metaKey) return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"));
    const from = items.indexOf(document.activeElement as HTMLButtonElement) + 1;
    const letter = e.key.toLowerCase();
    [...items.slice(from), ...items.slice(0, from)]
      .find((item) => item.textContent?.trim().toLowerCase().startsWith(letter))
      ?.focus();
  }

  return createPortal(
    <div
      ref={ref}
      className="dropdown"
      role="menu"
      aria-label={label}
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onDoubleClick={(e) => e.stopPropagation()}
      onPointerMove={(e) => {
        const item = (e.target as Element).closest<HTMLButtonElement>("button:enabled");
        if (item && item !== document.activeElement) item.focus({ preventScroll: true });
      }}
      onClick={(e) => {
        e.stopPropagation();
        if ((e.target as Element).closest("button:enabled")) finish();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" || e.key === "Tab") {
          if (e.key === "Escape") e.preventDefault();
          e.stopPropagation();
          finish();
        } else if (e.altKey && e.key !== "Alt") dismiss();
        else if (sideways && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
          e.preventDefault();
          e.stopPropagation();
          sideways(e.key === "ArrowLeft" ? -1 : 1);
        } else {
          listKeys(e);
          typeAhead(e);
        }
      }}
    >
      {children}
    </div>,
    document.body,
  );
}
