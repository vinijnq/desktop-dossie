import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { Game, saveKey, saveSlotKey, type RollResult, type SaveSlotId, type ServerId } from "../kernel";
import { attributeMap, skillMap } from "../rpg/skills";
import { isNpcModel, isOpenRouterApiKey } from "../ai/npc-bridge-contract";
import { Menu, below, type Anchor } from "./Menu";
import Frame, { narrowScreen, type Action, type Panel } from "./Frame";
import { apps, Icon, Waves, type App } from "./icons";
import { Harbor } from "./Harbor";
import { BrowserApp } from "./BrowserApp";
import { HackWorkbench } from "./HackWorkbench";
import { FilesApp, TerminalApp } from "./StationTools";
import { CommsApp } from "./CommsApp";
import { GigsApp, ShopApp } from "./EconomyApp";
import { ContractApp, FluxoMental, RpgSheetApp, type SlotSummary } from "./RpgSheet";
import { DeductionBoard } from "./DeductionBoard";
import { DiceOverlay } from "./DiceOverlay";
import { ConfigModal } from "./ConfigModal";
import { loadStoredOpenRouterKey, loadStoredOpenRouterPrefs } from "./openrouter-storage";
import { getNativeNpcBridge, subscribeNativeNpcBridge } from "./npc-bridge";
import { sound } from "./sound";

const ALL_SLOTS: readonly SaveSlotId[] = ["autosave", "slot1", "slot2", "slot3"];

function readSlotSummaries(): Record<SaveSlotId, SlotSummary | null> {
  const out: Record<SaveSlotId, SlotSummary | null> = {
    autosave: null,
    slot1: null,
    slot2: null,
    slot3: null,
  };
  for (const slot of ALL_SLOTS) {
    try {
      const raw =
        localStorage.getItem(saveSlotKey(slot)) ??
        (slot === "slot1" ? localStorage.getItem(saveKey) : null);
      if (!raw) continue;
      const g = Game.resume(raw);
      if (g) {
        out[slot] = {
          day: g.day,
          phase: g.phase,
          cash: g.cash,
          solved: g.solvedChapters.size,
        };
      }
    } catch {}
  }
  return out;
}

function applyStoredOpenRouterPrefs(target: Game): Game {
  const stored = loadStoredOpenRouterPrefs();
  if (stored) {
    target.aiConfig.enabled = stored.enabled;
    target.aiConfig.model = stored.model;
  }
  return target;
}

function Desktop() {
  const [game, setGame] = useState(() => applyStoredOpenRouterPrefs(new Game("forense")));
  const [saved, setSaved] = useState<Game | null>(() => {
    try {
      return (
        Game.resume(localStorage.getItem(saveKey) ?? "") ??
        Game.resume(localStorage.getItem(saveSlotKey("autosave")) ?? "")
      );
    } catch {
      return null;
    }
  });
  const [slots, setSlots] = useState<Record<SaveSlotId, SlotSummary | null>>(() => readSlotSummaries());
  const [host, setHost] = useState<ServerId>("estacao-local");
  const [panels, setPanels] = useState<Panel[]>([{ name: "Contrato", min: false, max: false }]);
  const [narrow, setNarrow] = useState(() => matchMedia(narrowScreen).matches);
  const [pinned, setPinned] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const bridge = useSyncExternalStore(subscribeNativeNpcBridge, getNativeNpcBridge);
  const sidebarOpen = narrow || !game.started ? drawer : pinned;
  const toggleSidebar = () => {
    if (narrow || !game.started) setDrawer(!drawer);
    else setPinned(!pinned);
  };
  const [compact, setCompact] = useState(() => {
    try {
      return localStorage.getItem("bruma.layout.compact") === "true";
    } catch {
      return false;
    }
  });
  const brand = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState<Anchor | null>(null);

  useEffect(() => {
    const media = matchMedia(narrowScreen);
    const resize = () => {
      setNarrow(media.matches);
      setDrawer(false);
    };
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  const [rainOn, setRainOn] = useState(false);
  const [activeRoll, setActiveRoll] = useState<RollResult | null>(null);
  const [eventResult, setEventResult] = useState<string>("");
  const [pinRequest, setPinRequest] = useState<{ id: string } | null>(null);
  function showPin(id: string) {
    setPinRequest({ id });
    action("Mural");
  }
  const [feedback, setFeedback] = useState("");
  const [, render] = useState(0);
  const lastAutosavedDay = useRef(1);

  function refreshSlots() {
    setSlots(readSlotSummaries());
  }

  function update() {
    sound.setVolumes(game.settings.sfxVol, game.settings.rainVol);
    // Automatic checkpoint on day transition
    if (game.started && game.day !== lastAutosavedDay.current) {
      lastAutosavedDay.current = game.day;
      try {
        const raw = game.checkpoint();
        localStorage.setItem(saveSlotKey("autosave"), raw);
        localStorage.setItem(saveKey, raw);
        setSaved(Game.resume(raw));
        refreshSlots();
      } catch {}
    }
    render((n) => n + 1);
  }

  function saveToSlot(slot: SaveSlotId) {
    try {
      const raw = game.checkpoint();
      localStorage.setItem(saveSlotKey(slot), raw);
      if (slot === "slot1" || slot === "autosave") {
        localStorage.setItem(saveKey, raw);
      }
      setSaved(Game.resume(raw));
      refreshSlots();
      const label = slot === "autosave" ? "Autosave" : `Slot ${slot.slice(-1)}`;
      setFeedback(`Progresso salvo em ${label} (Dia ${game.day} · ${game.phase}).`);
    } catch {
      setFeedback("Armazenamento indisponível.");
    }
  }

  function loadFromSlot(slot: SaveSlotId) {
    try {
      const raw =
        localStorage.getItem(saveSlotKey(slot)) ??
        (slot === "slot1" ? localStorage.getItem(saveKey) : null);
      const loaded = Game.resume(raw ?? "");
      if (!loaded) {
        setFeedback("Espaço vazio ou corrompido.");
        return;
      }
      applyStoredOpenRouterPrefs(loaded);
      lastAutosavedDay.current = loaded.day;
      sound.setVolumes(loaded.settings.sfxVol, loaded.settings.rainVol);
      setGame(loaded);
      setHost("estacao-local");
      setPanels([{ name: loaded.ending ? "Mural" : "Contrato", min: false, max: false }]);
      const label = slot === "autosave" ? "Autosave" : `Slot ${slot.slice(-1)}`;
      setFeedback(`Campanha carregada de ${label} (Dia ${loaded.day}).`);
      render((n) => n + 1);
    } catch {
      setFeedback("Falha ao ler armazenamento local.");
    }
  }

  function checkpoint() {
    saveToSlot("slot1");
  }

  function resume() {
    if (!saved) return;
    applyStoredOpenRouterPrefs(saved);
    lastAutosavedDay.current = saved.day;
    sound.setVolumes(saved.settings.sfxVol, saved.settings.rainVol);
    setGame(saved);
    setHost("estacao-local");
    setPanels([{ name: saved.ending ? "Mural" : "Contrato", min: false, max: false }]);
    setFeedback("Campanha retomada.");
    render((n) => n + 1);
  }

  function restart() {
    try {
      localStorage.removeItem(saveKey);
      for (const s of ALL_SLOTS) localStorage.removeItem(saveSlotKey(s));
    } catch {}
    lastAutosavedDay.current = 1;
    setGame(applyStoredOpenRouterPrefs(new Game("forense")));
    setSaved(null);
    refreshSlots();
    setHost("estacao-local");
    setActiveRoll(null);
    setEventResult("");
    setPanels([{ name: "Contrato", min: false, max: false }]);
    setFeedback("");
    render((n) => n + 1);
  }

  function action(name: App, op: Action = "focus") {
    setMenu(null);
    setDrawer(false);
    setPanels((all) => {
      const panel = all.find((p) => p.name === name) ?? {
        name,
        min: false,
        max: false,
      };
      const rest = all.filter((p) => p.name !== name);
      if (op === "close") return rest;
      if (op === "min") return [...rest, { ...panel, min: true }];
      if (op === "max") return [...rest, { ...panel, min: false, max: !panel.max }];
      return [...rest, { ...panel, min: false }];
    });
  }

  const active = panels.filter((p) => !p.min).at(-1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || game.activeEvent || game.dailyModal || configOpen) return;
      if (e.key === "Escape") {
        setMenu(null);
        setDrawer(false);
        setActiveRoll(null);
        return;
      }
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (k === "b") {
        e.preventDefault();
        if (menu) brand.current?.focus();
        setMenu(menu ? null : below(brand.current!));
      } else if (k === "f") {
        e.preventDefault();
        toggleSidebar();
      } else if (k === "j") {
        e.preventDefault();
        const visible = panels.filter((p) => !p.min);
        if (visible.length > 1) action(visible[0].name);
      } else if (/^[1-9]$/.test(k)) {
        const target = apps[Number(k) - 1];
        if (target) {
          e.preventDefault();
          action(target);
        }
      } else if (k === "0") {
        e.preventDefault();
        action(apps[9]);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const unreadCount = Object.entries(game.npcs).filter(
    ([id, st]) => game.unlockedNpcs.has(id as keyof typeof game.npcs) && st.unread,
  ).length;

  const aiModelOk = !game.aiConfig.model.trim() || isNpcModel(game.aiConfig.model.trim());
  const aiKeyReady = Boolean(
    isOpenRouterApiKey(loadStoredOpenRouterKey()) || bridge?.hasApiKey || bridge?.hasEnvKey,
  );
  const aiLive = Boolean(game.aiConfig.enabled && bridge && aiKeyReady && aiModelOk);

  function renderApp(name: App) {
    switch (name) {
      case "Contrato":
        return (
          <ContractApp
            game={game}
            saved={saved}
            slots={slots}
            feedback={feedback}
            checkpoint={checkpoint}
            saveToSlot={saveToSlot}
            loadFromSlot={loadFromSlot}
            resume={resume}
            restart={restart}
            update={update}
            openApp={(a) => action(a)}
            openConfig={() => setConfigOpen(true)}
          />
        );
      case "Mensagens":
        return (
          <CommsApp
            showPin={showPin}
            game={game}
            update={update}
            onRoll={(r) => setActiveRoll(r)}
            openConfig={() => setConfigOpen(true)}
          />
        );
      case "Navegador":
        return <BrowserApp game={game} update={update} openApp={(a) => action(a)} />;
      case "Arquivos":
        return <FilesApp showPin={showPin} game={game} host={host} setHost={setHost} update={update} />;
      case "Terminal":
        return <TerminalApp game={game} host={host} setHost={setHost} update={update} />;
      case "Ferramentas":
        return <HackWorkbench game={game} activeHost={host} setHost={setHost} update={update} />;
      case "Bicos":
        return <GigsApp game={game} update={update} />;
      case "Loja":
        return <ShopApp game={game} update={update} />;
      case "Ficha RPG":
        return <RpgSheetApp game={game} update={update} />;
      case "Mural":
        return (
          <DeductionBoard
            request={pinRequest}
            onReveal={() => setPinRequest(null)}
            game={game}
            update={update}
            restart={restart}
          />
        );
    }
  }

  return (
    <main
      className={
        "desktop" +
        (compact ? " compact" : "") +
        (game.expurgoActive ? " expurgo-alert" : "") +
        (game.settings.fontScale === "large" ? " font-large" : "")
      }
    >
      <Harbor />
      {game.expurgoActive && <div className="expurgo-scanlines" aria-hidden="true" />}

      <header className="top-hud">
        <button
          type="button"
          className="brand"
          ref={brand}
          aria-label="Santa Bruma"
          aria-haspopup="menu"
          aria-expanded={!!menu}
          onClick={(e) => setMenu(menu ? null : below(e.currentTarget))}
        >
          <Waves />
          <span>Santa Bruma</span>
          <Icon app="seta" />
        </button>

        {active && <span className="current">{active.name}</span>}

        <div className="hud-pills">
          <div className="hud-stats">
            <span className="hud-chip day-chip" title="Dia e Turno">
              <Icon app="relogio" /> Dia {game.day}/7 · {game.phase}
            </span>
            <span className="hud-chip cash-chip" title="Saldo disponível">
              R$ {game.cash}
            </span>
            <span
              className={"hud-chip heat-chip" + (game.heat >= 60 ? " danger" : "")}
              title="Calor / Rastreamento da Linha Clara"
            >
              Calor {game.heat}%{game.expurgoActive ? " · EXPURGO!" : ""}
            </span>
            <span className="hud-chip vital-chip" title="Fôlego (Saúde) e Moral (Sanidade)">
              Fôlego {game.health}/{game.maxHealth} · Moral {game.morale}/{game.maxMorale}
            </span>
          </div>
          {game.started && !game.ending && (
            <button
              type="button"
              className="hud-action"
              aria-label="Avançar Turno"
              title="Avançar Turno"
              onClick={() => {
                game.advancePhase("Avanço de turno");
                update();
              }}
            >
              <Icon app="passo" />
              <span>Avançar Turno</span>
            </button>
          )}
          <button
            type="button"
            className={"hud-toggle" + (aiLive ? " ai-live" : "")}
            aria-label="Configurações OpenRouter"
            title="Configurar OpenRouter API Key, Modelo e Áudio"
            onClick={() => setConfigOpen(true)}
          >
            <Icon app="config" />
            <span>{aiLive ? "IA: ON" : "Config IA"}</span>
          </button>
          <button
            type="button"
            className="hud-toggle"
            aria-label="Chuva"
            aria-pressed={rainOn}
            title="Alternar ambiente sonoro (Chuva & Buzina do Porto)"
            onClick={() => setRainOn(sound.toggleAmbient())}
          >
            <Icon app="chuva" />
            <span>{rainOn ? "Chuva: ON" : "Chuva"}</span>
          </button>
          <button
            type="button"
            className="hud-toggle"
            aria-label="Fluxo Mental"
            aria-pressed={sidebarOpen}
            title="Alternar Fluxo Mental (Alt+F)"
            onClick={toggleSidebar}
          >
            <Icon app="painel" />
            <span>Fluxo</span>
          </button>
        </div>
      </header>

      {menu && (
        <Menu label="Santa Bruma" anchor={menu} dismiss={() => setMenu(null)}>
          {apps.map((name, idx) => (
            <button key={name} type="button" role="menuitem" onClick={() => action(name)}>
              <Icon app={name} />
              <span>{name}</span>
              <small>Alt+{idx === 9 ? 0 : idx + 1}</small>
            </button>
          ))}
          <hr />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenu(null);
              setConfigOpen(true);
            }}
          >
            <Icon app="config" />
            Configurações &amp; OpenRouter
          </button>
          <button role="menuitemcheckbox" aria-checked={sidebarOpen} onClick={toggleSidebar}>
            <Icon app="painel" />
            Fluxo Mental<small>Alt+F</small>
          </button>
          <button
            role="menuitemcheckbox"
            aria-checked={compact}
            onClick={() => {
              setCompact(!compact);
              try {
                localStorage.setItem("bruma.layout.compact", String(!compact));
              } catch {}
            }}
          >
            <Icon app="fluxo" />
            Layout compacto{compact && <Icon app="marca" />}
          </button>
        </Menu>
      )}

      {/* Keep mounted frames in a stable DOM order. Reparenting a focused
          input during pointerdown would lose its caret and window shortcuts. */}
      {apps.map((name) => {
        const i = panels.findIndex((panel) => panel.name === name);
        if (i < 0) return null;
        const p = panels[i];
        return (
          <Frame
            key={p.name}
            {...p}
            active={active?.name === p.name}
            z={i + 2}
            sidebarOpen={sidebarOpen}
            action={(op) => action(p.name, op)}
          >
            {renderApp(p.name)}
          </Frame>
        );
      })}

      {narrow && sidebarOpen && (
        <button className="drawer-backdrop" aria-label="Fechar Fluxo Mental" onClick={toggleSidebar} />
      )}
      {sidebarOpen && <FluxoMental game={game} update={update} openApp={(a) => action(a)} />}

      <DiceOverlay roll={activeRoll} onClose={() => setActiveRoll(null)} />

      <ConfigModal
        game={game}
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        update={update}
      />

      {eventResult && !game.activeEvent && (
        <div className="event-toast" role="status">
          <span>{eventResult}</span>
          <button type="button" className="btn-mini" onClick={() => setEventResult("")}>
            OK
          </button>
        </div>
      )}

      {game.activeEvent && !game.dailyModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Evento em Santa Bruma"
        >
          <div className="newspaper-modal event-modal">
            <div className="case-stamp">{game.activeEvent.kicker.toUpperCase()}</div>
            <h2>{game.activeEvent.title}</h2>
            <small
              className="event-voice-tag"
              style={{
                color: attributeMap[skillMap[game.activeEvent.voice].attribute].color,
              }}
            >
              {skillMap[game.activeEvent.voice].name}
            </small>
            <p className="literary">{game.activeEvent.body}</p>
            <div className="event-choices">
              {game.activeEvent.choices.map((ch) => {
                const cantAfford = Boolean(ch.costCash && game.cash < ch.costCash);
                const checkDef = ch.skillCheck ? skillMap[ch.skillCheck.skill] : undefined;
                const checkColor = checkDef
                  ? attributeMap[checkDef.attribute].color
                  : undefined;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    className={"event-choice-btn" + (ch.skillCheck ? " has-check" : "")}
                    disabled={cantAfford}
                    onClick={() => {
                      const res = game.resolveRandomEvent(ch.id);
                      if (res.roll) {
                        sound.playDiceRoll(res.roll.success);
                        setActiveRoll(res.roll);
                      }
                      setEventResult(res.text);
                      update();
                    }}
                  >
                    {ch.skillCheck && checkDef && (
                      <span
                        className="event-choice-skill"
                        style={{ color: checkColor, borderColor: `${checkColor}55` }}
                      >
                        {checkDef.name} · Dif. {ch.skillCheck.target}
                      </span>
                    )}
                    <span className="event-choice-text">
                      {ch.label.replace(/^\[[^\]]+\]\s*/, "")}
                    </span>
                    {cantAfford && <small className="warn-text">Saldo insuficiente</small>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {game.dailyModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Edição Matinal">
          <div className="newspaper-modal">
            <div className="case-stamp">JORNAL DA VOLTA · DIA {game.dailyModal.day} DE 7 · MANHÃ</div>
            <h2>{game.dailyModal.headline}</h2>
            <p className="literary">{game.dailyModal.subhead}</p>
            {game.dailyModal.notes.length > 0 && (
              <ul className="daily-notes">
                {game.dailyModal.notes.map((n, idx) => (
                  <li key={idx}>{n}</li>
                ))}
              </ul>
            )}
            <button
              type="button"
              className="btn-accent"
              onClick={() => {
                game.dailyModal = null;
                update();
              }}
            >
              Iniciar Dia {game.dailyModal.day}
            </button>
          </div>
        </div>
      )}

      <nav className="dock-bar" aria-label="Aplicativos">
        {apps.map((name) => {
          const open = panels.find((p) => p.name === name);
          const isCurrent = active?.name === name;
          const badge =
            name === "Mensagens" && unreadCount > 0
              ? String(unreadCount)
              : name === "Ficha RPG" && game.skillPoints > 0
                ? `+${game.skillPoints}`
                : name === "Mural" && game.solvedChapters.size > 0
                  ? `${game.solvedChapters.size}/6`
                  : "";
          return (
            <button
              key={name}
              type="button"
              className={(isCurrent ? "current-app" : "") + (open ? " open-app" : "")}
              title={`${name} (Alt+${(apps.indexOf(name) + 1) % 10})`}
              aria-label={name}
              aria-current={isCurrent || undefined}
              onClick={() => action(name, isCurrent ? "min" : "focus")}
            >
              <Icon app={name} />
              <span>{name}</span>
              {badge && <em className="dock-badge">{badge}</em>}
            </button>
          );
        })}
      </nav>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Desktop />);
