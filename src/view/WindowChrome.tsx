import React, { createContext, useContext, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { below, Item, Menu, type Anchor } from "./Menu";
import { Icon, type App } from "./icons";

// Commands every window's menu bar shares. The desktop provides them once.
export type Station = {
  open: readonly App[];
  focus: (name: App) => void;
  flux: boolean;
  toggleFlux: () => void;
  large: boolean;
  toggleLarge: () => void;
  compact: boolean;
  toggleCompact: () => void;
  toggleFullscreen: () => void;
  settings: () => void;
  dialog: (name: "about" | "shortcuts") => void;
};

export const StationContext = createContext<Station | null>(null);

type Slots = {
  title: HTMLElement | null;
  menus: HTMLElement | null;
  open: string | null;
  setOpen: (id: string | null) => void;
};

export const WindowSlots = createContext<Slots>({
  title: null,
  menus: null,
  open: null,
  setOpen: () => {},
});

// The document a window is showing, placed before the app name in its title bar.
export function WindowTitle({ children }: { children: React.ReactNode }) {
  const { title } = useContext(WindowSlots);
  return title && children ? createPortal(<>{children}</>, title) : null;
}

export function MenuButton({ label, children }: { label: string; children: React.ReactNode }) {
  const id = useId();
  const { open, setOpen } = useContext(WindowSlots);
  const button = useRef<HTMLButtonElement>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const expanded = open === id;

  // Measured on opening: the window may have moved since the last time.
  useLayoutEffect(() => {
    setAnchor(expanded ? below(button.current!) : null);
  }, [expanded]);

  function step(by: -1 | 1) {
    const bar = button.current!.closest(".menubar")!;
    const all = Array.from(bar.querySelectorAll<HTMLButtonElement>("button[data-menu]"));
    const next = all[(all.indexOf(button.current!) + by + all.length) % all.length];
    setOpen(next.dataset.menu!);
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        data-menu={id}
        aria-haspopup="menu"
        aria-expanded={expanded}
        onClick={() => setOpen(expanded ? null : id)}
        onPointerEnter={() => open && !expanded && setOpen(id)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !e.altKey) {
            e.preventDefault();
            setOpen(id);
          }
        }}
      >
        {label}
      </button>
      {expanded && anchor && (
        <Menu label={label} anchor={anchor} dismiss={() => setOpen(null)} sideways={step}>
          {children}
        </Menu>
      )}
    </>
  );
}

// An app's own menus, listed before the ones every window has.
export function AppMenu(props: React.ComponentProps<typeof MenuButton>) {
  const { menus } = useContext(WindowSlots);
  return menus ? createPortal(<MenuButton {...props} />, menus) : null;
}

export function StationMenus({ name, children }: { name: App; children: React.ReactNode }) {
  const station = useContext(StationContext);
  if (!station) return null;
  const others = station.open.filter((app) => app !== name);
  return (
    <>
      <MenuButton label="Exibir">
        <Item checked={station.flux} keys="Alt+F" onClick={station.toggleFlux}>
          Fluxo Mental
        </Item>
        <Item checked={station.large} onClick={station.toggleLarge}>
          Texto grande
        </Item>
        <Item checked={station.compact} onClick={station.toggleCompact}>
          Layout compacto
        </Item>
        <hr />
        <Item onClick={station.toggleFullscreen}>Tela cheia</Item>
        <Item icon={<Icon app="config" />} onClick={station.settings}>
          Configurações…
        </Item>
      </MenuButton>
      <MenuButton label="Janela">
        {children}
        {others.length > 0 && <hr />}
        {others.map((app) => (
          <Item key={app} onClick={() => station.focus(app)}>
            {app}
          </Item>
        ))}
      </MenuButton>
      <MenuButton label="Ajuda">
        <Item onClick={() => station.dialog("shortcuts")}>Atalhos do teclado</Item>
        <Item onClick={() => station.dialog("about")}>Sobre o BrumaOS</Item>
      </MenuButton>
    </>
  );
}
