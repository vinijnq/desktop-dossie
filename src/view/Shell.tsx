import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Game } from "../kernel";
import { dayBeats } from "../case/gigs_and_deduction";
import { archetypeMap } from "../rpg/skills";
import { searchStation, searchTerms } from "./file-search";
import { workspace } from "./Frame";
import { Icon, Waves, type App } from "./icons";
import { above, contextAt, Item, listKeys, Menu, type Anchor } from "./Menu";
import { AudioSettings } from "./Preferences";
import { AppIcon, ProfileArt } from "./StationArt";
import { NowPlayingChip, useVoiceSnapshot } from "./VoiceControls";
import { voiceEngine } from "./voice-engine";
import type { ActiveToast } from "./NotificationStack";

export type AppLink = {
  name: App;
  keys?: string;
  badge: string;
  open: boolean;
  current: boolean;
  pulse?: boolean;
};

export type FlyoutName = "agenda" | "estado" | "som" | "avisos";

type Command = {
  name: string;
  icon: React.ReactNode;
  keys?: string;
  checked?: boolean;
  run: () => void;
};

/* ---- Taskbar ---- */

type TaskbarProps = {
  game: Game;
  links: readonly AppLink[];
  tools: readonly AppLink[];
  launch: (name: App) => void;
  minimize: (name: App) => void;
  close: (name: App) => void;
  start: { open: boolean; toggle: () => void; ref: React.RefObject<HTMLButtonElement | null> };
  flyout: FlyoutName | null;
  toggleFlyout: (name: FlyoutName) => void;
  aiLive: boolean;
  openAi: () => void;
  rain: boolean;
  unseen: number;
  flux: boolean;
  toggleFlux: () => void;
  advance: () => void;
  showDesktop: () => void;
};

export function Taskbar(props: TaskbarProps) {
  const { game, links, tools, start, flyout, toggleFlyout } = props;
  const [menu, setMenu] = useState<{ link: AppLink; anchor: Anchor } | null>(null);
  const voice = useVoiceSnapshot();

  function appButton(link: AppLink) {
    const { name, current, open, badge } = link;
    return (
      <button
        key={name}
        type="button"
        data-app={name}
        className={(current ? "current-app" : "") + (open ? " open-app" : "")}
        title={link.keys ? `${name} (${link.keys})` : name}
        aria-label={name}
        aria-current={current || undefined}
        onClick={() => (current ? props.minimize(name) : props.launch(name))}
        onContextMenu={(e) => {
          e.preventDefault();
          setMenu({ link, anchor: above(e.currentTarget) });
        }}
      >
        <AppIcon app={name} />
        {badge && <em className={"dock-badge" + (link.pulse ? " pulse" : "")}>{badge}</em>}
      </button>
    );
  }

  const flyoutProps = (name: FlyoutName) => ({
    type: "button" as const,
    "data-flyout": name,
    "aria-haspopup": "dialog" as const,
    "aria-expanded": flyout === name,
    onClick: () => toggleFlyout(name),
  });

  return (
    <footer className="taskbar">
      <button
        type="button"
        ref={start.ref}
        className="start-button"
        aria-label="Santa Bruma"
        title="Iniciar (Alt+B)"
        aria-haspopup="dialog"
        aria-expanded={start.open}
        onClick={start.toggle}
      >
        <Waves />
      </button>
      <nav className="dock-bar" aria-label="Aplicativos">
        {links.map(appButton)}
        {tools.length > 0 && <span className="dock-sep" aria-hidden="true" />}
        {tools.map(appButton)}
      </nav>

      <div className="tray">
        <NowPlayingChip />
        {game.started && (
          <button {...flyoutProps("estado")} className="tray-stats" aria-label="Estado do investigador">
            <span className="cash-chip" title="Saldo">R$ {game.cash}</span>
            <span className={"heat-chip" + (game.heat >= 60 ? " danger" : "")} title="Calor: rastreamento da Linha Clara">
              <Icon app="calor" />
              {game.heat}%
            </span>
            <span className="vital-chip" title="Fôlego">
              <Icon app="coracao" />
              {game.health}/{game.maxHealth}
            </span>
            <span className="vital-chip" title="Moral">
              <Icon app="mente" />
              {game.morale}/{game.maxMorale}
            </span>
          </button>
        )}
        <button
          type="button"
          className={"tray-icon ai" + (props.aiLive ? " live" : "")}
          aria-label="Configurações OpenRouter"
          title={props.aiLive ? "IA ligada" : "Conversas offline. Configurar IA"}
          onClick={props.openAi}
        >
          <Icon app="celular" />
        </button>
        <button
          {...flyoutProps("som")}
          className={"tray-icon" + (props.rain ? " live" : "")}
          aria-label="Som"
          title="Som, chuva e vozes"
        >
          <Icon app={voice.muted ? "mudo" : "voz"} />
        </button>
        <button
          type="button"
          className="tray-icon"
          aria-label="Fluxo Mental"
          aria-pressed={props.flux}
          title="Fluxo Mental (Alt+F)"
          onClick={props.toggleFlux}
        >
          <Icon app="painel" />
        </button>
        <button {...flyoutProps("avisos")} className="tray-icon" aria-label="Central de avisos" title="Avisos">
          <Icon app="sino" />
          {props.unseen > 0 && <i className="tray-dot" />}
        </button>
        {game.started && (
          <button {...flyoutProps("agenda")} className="tray-clock day-chip" title="Agenda">
            <strong>{game.phase}</strong>
            <span data-short={`Dia ${game.day}`}>Dia {game.day} de 7</span>
          </button>
        )}
        {game.started && !game.ending && (
          <button
            type="button"
            className="tray-advance"
            aria-label="Avançar Turno"
            title="Avançar turno"
            onClick={props.advance}
          >
            <Icon app="passo" />
          </button>
        )}
        <button
          type="button"
          className="show-desktop"
          aria-label="Mostrar área de trabalho"
          title="Mostrar área de trabalho"
          onClick={props.showDesktop}
        />
      </div>

      {menu && (
        <Menu label={menu.link.name} anchor={menu.anchor} dismiss={() => setMenu(null)}>
          <Item icon={<AppIcon app={menu.link.name} />} keys={menu.link.keys} onClick={() => props.launch(menu.link.name)}>
            {menu.link.open ? "Trazer para a frente" : `Abrir ${menu.link.name}`}
          </Item>
          {menu.link.open && (
            <>
              <Item onClick={() => props.minimize(menu.link.name)}>Minimizar</Item>
              <hr />
              <Item icon={<Icon app="fechar" />} onClick={() => props.close(menu.link.name)}>
                Fechar janela
              </Item>
            </>
          )}
        </Menu>
      )}
    </footer>
  );
}

/* ---- Tray flyouts ---- */

export function Flyout({
  name,
  label,
  close,
  children,
}: {
  name: FlyoutName;
  label: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const done = useRef(close);
  done.current = close;
  useEffect(() => {
    const node = ref.current!;
    const trigger = document.querySelector<HTMLElement>(`[data-flyout="${name}"]`);
    node.focus({ preventScroll: true });
    const outside = (e: Event) => {
      const to = e.target as Node;
      if (!node.contains(to) && !trigger?.contains(to)) done.current();
    };
    addEventListener("pointerdown", outside, true);
    addEventListener("focusin", outside, true);
    return () => {
      removeEventListener("pointerdown", outside, true);
      removeEventListener("focusin", outside, true);
      if (node.contains(document.activeElement)) trigger?.focus({ preventScroll: true });
    };
  }, [name]);
  return (
    <section ref={ref} tabIndex={-1} className={"flyout flyout-" + name} role="dialog" aria-label={label}>
      <h2>{label}</h2>
      {children}
    </section>
  );
}

export function AgendaFlyout({ game, advance }: { game: Game; advance: () => void }) {
  return (
    <>
      <ol className="phase-track" aria-label={`Turno atual: ${game.phase}`}>
        {["Manhã", "Tarde", "Noite"].map((phase, i) => (
          <li key={phase} className={i === game.phaseIndex ? "now" : i < game.phaseIndex ? "past" : ""}>
            {phase}
          </li>
        ))}
      </ol>
      <ol className="agenda-days">
        {dayBeats.map(({ day, billDue }) => (
          <li key={day} className={day === game.day ? "now" : day < game.day ? "past" : ""}>
            <b>{day}</b>
            <span>
              {day === game.day ? "Hoje" : day < game.day ? "Encerrado" : day === 7 ? "Prazo final" : ""}
              {billDue && (
                <small>
                  {billDue.label.replace(/ \(Dia \d+\)$/, "")}:{" "}
                  {game.billsPaid[day] ? "pago" : `R$ ${game.billAmount(day)}`}
                </small>
              )}
            </span>
          </li>
        ))}
      </ol>
      {!game.ending && (
        <button type="button" className="btn-accent" onClick={advance}>
          <Icon app="passo" /> Encerrar turno da {game.phase.toLowerCase()}
        </button>
      )}
    </>
  );
}

export function StatusFlyout({ game }: { game: Game }) {
  const rows = [
    ["Calor", game.heat, 100, `${game.heat}%`, "Quanto a Linha Clara já rastreou de você. Com 70% ela bloqueia seu cadastro.", game.heat >= 60],
    ["Fôlego", game.health, game.maxHealth, `${game.health}/${game.maxHealth}`, "Saúde. No zero, o corpo entra em crise.", game.health <= 1],
    ["Moral", game.morale, game.maxMorale, `${game.morale}/${game.maxMorale}`, "Sanidade. Falhas e más notícias a consomem.", game.morale <= 1],
  ] as const;
  return (
    <>
      <p className="flyout-cash">
        <span>Saldo</span>
        <strong>R$ {game.cash}</strong>
      </p>
      {rows.map(([name, value, max, text, about, bad]) => (
        <div className={"status-meter" + (bad ? " bad" : "")} key={name}>
          <span>{name}</span>
          <strong>{text}</strong>
          <meter min={0} max={max} value={value} aria-label={name} />
          <small>{about}</small>
        </div>
      ))}
    </>
  );
}

export function SoundFlyout({
  game,
  update,
  rain,
  toggleRain,
}: {
  game: Game;
  update: () => void;
  rain: boolean;
  toggleRain: () => void;
}) {
  const { muted } = useVoiceSnapshot();
  return (
    <>
      <label className="check-line">
        <input type="checkbox" checked={rain} onChange={toggleRain} /> Chuva e buzina do porto
      </label>
      <label className="check-line">
        <input type="checkbox" checked={!muted} onChange={() => voiceEngine.toggleMute()} /> Vozes e narração
      </label>
      <AudioSettings game={game} update={update} />
    </>
  );
}

export function NoticesFlyout({
  notices,
  open,
  clear,
}: {
  notices: readonly ActiveToast[];
  open: (notice: ActiveToast) => void;
  clear: () => void;
}) {
  if (!notices.length) return <p className="muted-note">Nenhum aviso nesta sessão.</p>;
  return (
    <>
      <div className="notice-list" onKeyDown={listKeys}>
        {notices.toReversed().map((n) => (
          <button key={n.id} type="button" className={n.urgent ? "urgent" : ""} onClick={() => open(n)}>
            <strong>{n.title}</strong>
            <small>{n.subtitle}</small>
            <span>{n.preview}</span>
          </button>
        ))}
      </div>
      <button type="button" className="btn-ghost" onClick={clear}>
        Limpar avisos
      </button>
    </>
  );
}

/* ---- Start menu ---- */

export function StartMenu({
  game,
  apps,
  commands,
  launch,
  openFile,
  suspend,
  trigger,
  close,
}: {
  game: Game;
  apps: readonly AppLink[];
  commands: readonly Command[];
  launch: (name: App) => void;
  openFile: (key: string) => void;
  suspend: () => void;
  trigger: React.RefObject<HTMLButtonElement | null>;
  close: () => void;
}) {
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const done = useRef(close);
  done.current = close;

  useEffect(() => {
    const outside = (e: Event) => {
      const to = e.target as Node;
      if (!ref.current?.contains(to) && !trigger.current?.contains(to)) done.current();
    };
    addEventListener("pointerdown", outside, true);
    addEventListener("focusin", outside, true);
    return () => {
      removeEventListener("pointerdown", outside, true);
      removeEventListener("focusin", outside, true);
    };
  }, [trigger]);

  const terms = searchTerms(query);
  const named = (name: string) => {
    const text = searchTerms(name).join(" ");
    return terms.every((term) => text.includes(term));
  };
  const station = game.machines["estacao-local"].state;
  const files =
    terms.length && game.started
      ? searchStation(
          // A locked file may be found by its name, never by what it says.
          station.disk.map((f) =>
            f.lockedByHash && !game.crackedHashes.has(f.lockedByHash)
              ? { ...f, access: "sistema" as const, body: "" }
              : f,
          ),
          station.work,
          true,
          terms,
        ).slice(0, 8)
      : [];

  const appItem = (link: AppLink) => (
    <button key={link.name} type="button" onClick={() => launch(link.name)}>
      <AppIcon app={link.name} />
      <span>{link.name}</span>
      {link.badge && <em className="dock-badge">{link.badge}</em>}
      {link.keys && <small>{link.keys}</small>}
    </button>
  );
  const commandItem = (c: Command) => (
    <button
      key={c.name}
      type="button"
      role={c.checked === undefined ? undefined : "menuitemcheckbox"}
      aria-checked={c.checked}
      onClick={() => {
        close();
        c.run();
      }}
    >
      <i className="menu-gutter" aria-hidden="true">{c.checked ? <Icon app="marca" /> : c.icon}</i>
      <span>{c.name}</span>
      {c.keys && <small>{c.keys}</small>}
    </button>
  );
  const foundApps = apps.filter((a) => named(a.name));
  const foundCommands = commands.filter((c) => named(c.name));
  const profile = archetypeMap[game.archetype];

  return (
    <section
      ref={ref}
      className="start-menu"
      role="dialog"
      aria-label="Iniciar"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          close();
          trigger.current?.focus();
        }
      }}
    >
      <label className="start-search">
        <Icon app="busca" />
        <input
          type="search"
          autoFocus
          aria-label="Buscar na estação"
          placeholder="Buscar aplicativos, arquivos e comandos"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            const first = results.current?.querySelector<HTMLButtonElement>("button");
            if (e.key === "ArrowDown") {
              e.preventDefault();
              first?.focus();
            } else if (e.key === "Enter" && terms.length) {
              e.preventDefault();
              first?.click();
            }
          }}
        />
      </label>
      <div className={"start-body" + (terms.length ? " found" : "")} ref={results}>
        {terms.length ? (
          <div className="start-list" onKeyDown={listKeys}>
            {foundApps.length > 0 && <h3>Aplicativos</h3>}
            {foundApps.map(appItem)}
            {files.length > 0 && <h3>Arquivos</h3>}
            {files.map((f) => (
              <button key={f.key} type="button" onClick={() => openFile(f.key)}>
                <i className="menu-gutter" aria-hidden="true">
                  <Icon app={f.key.startsWith("work:") ? "nota" : "Contrato"} />
                </i>
                <span>{f.name}</span>
                <small>{f.folder}</small>
              </button>
            ))}
            {foundCommands.length > 0 && <h3>Comandos</h3>}
            {foundCommands.map(commandItem)}
            {!foundApps.length && !files.length && !foundCommands.length && (
              <p className="muted-note">Nada encontrado para “{query.trim()}”.</p>
            )}
          </div>
        ) : (
          <>
            <div className="start-list start-apps" onKeyDown={listKeys}>
              {apps.map(appItem)}
            </div>
            <div className="start-list start-commands" onKeyDown={listKeys}>
              {commands.map(commandItem)}
            </div>
          </>
        )}
      </div>
      <footer className="start-foot">
        <ProfileArt id={game.archetype} />
        <span>
          <strong>{game.started ? profile.name : "Sala 304"}</strong>
          <small>{game.started ? `Nível ${game.level}` : "Nenhum contrato aceito"}</small>
        </span>
        <button type="button" className="btn-ghost" onClick={suspend}>
          <Icon app="suspender" /> Suspender
        </button>
      </footer>
    </section>
  );
}

/* ---- Desktop icons ---- */

export type DeskIcon = { id: string; name: string; art: React.ReactNode; open: () => void };
type Spot = { x: number; y: number };

const spotsKey = "bruma.icons";
const cell = { w: 88, h: 88 };
function savedSpots(): Record<string, Spot> {
  try {
    return JSON.parse(localStorage.getItem(spotsKey) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

export function DesktopIcons({
  icons,
  sidebarOpen,
  menu: commands,
}: {
  icons: readonly DeskIcon[];
  sidebarOpen: boolean;
  menu: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState(savedSpots);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [marquee, setMarquee] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [shift, setShift] = useState<Spot | null>(null);
  const [menu, setMenu] = useState<{ anchor: Anchor; icon?: DeskIcon } | null>(null);
  const [, resized] = useState(0);
  const area = workspace(sidebarOpen);

  useLayoutEffect(() => {
    const resize = () => resized((n) => n + 1);
    addEventListener("resize", resize);
    return () => removeEventListener("resize", resize);
  }, []);

  const inside = ({ x, y }: Spot) => ({
    x: Math.max(0, Math.min(x, area.w - cell.w)),
    y: Math.max(0, Math.min(y, area.h - cell.h)),
  });
  const rows = Math.max(1, Math.floor((area.h - 8) / cell.h));
  const at = (icon: DeskIcon, i: number) =>
    inside(spots[icon.id] ?? { x: 6 + Math.floor(i / rows) * cell.w, y: 8 + (i % rows) * cell.h });

  function store(next: Record<string, Spot>) {
    setSpots(next);
    try {
      localStorage.setItem(spotsKey, JSON.stringify(next));
    } catch {}
  }

  function grab(e: React.PointerEvent<HTMLElement>, icon: DeskIcon) {
    if (e.button !== 0) return;
    const group = selected.has(icon.id)
      ? selected
      : new Set(e.ctrlKey || e.metaKey ? [...selected, icon.id] : [icon.id]);
    if (group !== selected) setSelected(group);
    const node = e.currentTarget;
    let move: Spot | null = null;
    node.setPointerCapture(e.pointerId);
    node.onpointermove = (ev) => {
      const [x, y] = [ev.clientX - e.clientX, ev.clientY - e.clientY];
      if (!move && Math.hypot(x, y) < 5) return;
      setShift((move = { x, y }));
    };
    node.onpointerup = node.onpointercancel = () => {
      node.onpointermove = node.onpointerup = node.onpointercancel = null;
      setShift(null);
      if (!move) return;
      const next = { ...spots };
      icons.forEach((other, i) => {
        if (!group.has(other.id)) return;
        const from = at(other, i);
        // Drop on the grid so rows stay aligned.
        next[other.id] = inside({
          x: 6 + Math.round((from.x + move!.x - 6) / cell.w) * cell.w,
          y: 8 + Math.round((from.y + move!.y - 8) / cell.h) * cell.h,
        });
      });
      store(next);
    };
  }

  function lasso(e: React.PointerEvent<HTMLElement>) {
    if (e.target !== e.currentTarget || e.button !== 0) return;
    setSelected(new Set());
    const node = e.currentTarget;
    node.setPointerCapture(e.pointerId);
    node.onpointermove = (ev) => {
      const box = {
        x: Math.min(e.clientX, ev.clientX),
        y: Math.min(e.clientY, ev.clientY),
        w: Math.abs(ev.clientX - e.clientX),
        h: Math.abs(ev.clientY - e.clientY),
      };
      setMarquee(box);
      setSelected(
        new Set(
          icons.flatMap((icon, i) => {
            const { x, y } = at(icon, i);
            const hit = x < box.x + box.w && x + cell.w > box.x && y < box.y + box.h && y + cell.h > box.y;
            return hit ? [icon.id] : [];
          }),
        ),
      );
    };
    node.onpointerup = node.onpointercancel = () => {
      node.onpointermove = node.onpointerup = node.onpointercancel = null;
      setMarquee(null);
    };
  }

  return (
    <div
      ref={ref}
      className="desk-icons"
      role="group"
      aria-label="Área de trabalho"
      onPointerDown={lasso}
      onContextMenu={(e) => {
        if (e.target === e.currentTarget) setMenu({ anchor: contextAt(e) });
      }}
    >
      {icons.map((icon, i) => {
        const spot = at(icon, i);
        const chosen = selected.has(icon.id);
        const moving = chosen && shift;
        return (
          <button
            key={icon.id}
            type="button"
            className={"desk-icon" + (chosen ? " selected" : "") + (moving ? " moving" : "")}
            style={{ left: spot.x + (moving ? shift.x : 0), top: spot.y + (moving ? shift.y : 0) }}
            title={icon.name}
            onPointerDown={(e) => grab(e, icon)}
            onFocus={() => !chosen && setSelected(new Set([icon.id]))}
            onDoubleClick={icon.open}
            onClick={(e) => {
              // Touch has no hover to aim with, so one tap opens.
              if ((e.nativeEvent as PointerEvent).pointerType === "touch") icon.open();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                icon.open();
              }
              const by = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rows, ArrowLeft: -rows }[e.key];
              if (!by || e.altKey) return;
              e.preventDefault();
              ref.current?.querySelectorAll<HTMLElement>(".desk-icon")[i + by]?.focus();
            }}
            onContextMenu={(e) => {
              setSelected(new Set([icon.id]));
              setMenu({ anchor: contextAt(e), icon });
            }}
          >
            {icon.art}
            <span>{icon.name}</span>
          </button>
        );
      })}
      {marquee && (
        <i
          className="marquee"
          style={{ left: marquee.x, top: marquee.y, width: marquee.w, height: marquee.h }}
        />
      )}
      {menu && (
        <Menu label={menu.icon?.name ?? "Área de trabalho"} anchor={menu.anchor} dismiss={() => setMenu(null)}>
          {menu.icon ? (
            <Item keys="Enter" onClick={menu.icon.open}>Abrir</Item>
          ) : (
            <>
              {commands}
              <Item onClick={() => store({})}>Organizar ícones</Item>
            </>
          )}
        </Menu>
      )}
    </div>
  );
}

/* ---- Alt+J ---- */

export function Switcher({ apps, index, pick }: { apps: readonly App[]; index: number; pick: (name: App) => void }) {
  return (
    <div className="switcher" role="listbox" aria-label="Alternar janelas">
      {apps.map((name, i) => (
        <button
          key={name}
          type="button"
          role="option"
          tabIndex={-1}
          aria-selected={i === index}
          onClick={() => pick(name)}
        >
          <AppIcon app={name} />
          <span>{name}</span>
        </button>
      ))}
    </div>
  );
}

/* ---- Suspended station ---- */

export function LockScreen({ game, unlock }: { game: Game; unlock: () => void }) {
  return (
    <section className="lock-screen" role="dialog" aria-modal="true" aria-label="Estação suspensa" onClick={unlock}>
      <div className="lock-clock">
        <strong>{game.started ? game.phase : "Sala 304"}</strong>
        <span>{game.started ? `Dia ${game.day} de 7` : "Santa Bruma"}</span>
      </div>
      <div className="lock-user">
        <ProfileArt id={game.archetype} />
        <button type="button" className="btn-accent" autoFocus onClick={unlock}>
          Voltar ao caso
        </button>
      </div>
    </section>
  );
}
