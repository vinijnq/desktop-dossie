import React, { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

export type Anchor = { x: number; y: number; trigger: HTMLElement };

export function below(trigger: HTMLElement) {
  const { left, bottom } = trigger.getBoundingClientRect();
  return { x: left, y: bottom + 4, trigger };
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

type MenuProps = {
  label: string;
  anchor: Anchor;
  dismiss: () => void;
  children: React.ReactNode;
};

export function Menu({ label, anchor, dismiss, children }: MenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(dismiss);
  close.current = dismiss;

  useLayoutEffect(() => {
    const node = ref.current!;
    const place = () => {
      node.style.left = Math.max(5, Math.min(anchor.x, innerWidth - node.offsetWidth - 5)) + "px";
      node.style.top = Math.max(5, Math.min(anchor.y, innerHeight - node.offsetHeight - 5)) + "px";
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

  return createPortal(
    <div
      ref={ref}
      className="dropdown"
      role="menu"
      aria-label={label}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if ((e.target as Element).closest("button:enabled")) finish();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" || e.key === "Tab") {
          if (e.key === "Escape") e.preventDefault();
          e.stopPropagation();
          finish();
        } else if (e.altKey && e.key !== "Alt") dismiss();
        else listKeys(e);
      }}
    >
      {children}
    </div>,
    document.body,
  );
}
