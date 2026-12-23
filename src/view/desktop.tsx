import { AppIcon } from "./StationArt";
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import {
  Game,
  saveKey,
  saveSlotKey,
  type CharacterId,
  type DesktopNotification,
  type RollResult,
  type SaveSlotId,
  type ServerId,
} from "../kernel";
import { respondOffline } from "../ai/npc-contracts";
import { checkMap, quickTopicsCatalog } from "../case/characters";
import { toolsCatalog } from "../case/servers";
import { attributeMap, skillMap } from "../rpg/skills";
import { isNpcModel, isOpenRouterApiKey } from "../ai/npc-bridge-contract";
import { Menu, below, type Anchor } from "./Menu";
import Frame, { narrowScreen, type Action, type Panel } from "./Frame";
import { apps, baseApps, Icon, toolApps, Waves, type App } from "./icons";
import { Harbor } from "./Harbor";
import { BrowserApp } from "./BrowserApp";
import { NetMapApp } from "./tools/NetMapApp";
import { ComparadorApp } from "./tools/ComparadorApp";
import { EspectroApp } from "./tools/EspectroApp";
import { TracoApp } from "./tools/TracoApp";
import { ClonadorApp } from "./tools/ClonadorApp";
import { FilesApp, TerminalApp } from "./StationTools";
import { CommsApp, type PendingReplyView } from "./CommsApp";
import { GigsApp, ShopApp, type ShopTab } from "./EconomyApp";
import { ContractApp, FluxoMental, RpgSheetApp, type SlotSummary } from "./RpgSheet";
import { DeductionBoard } from "./DeductionBoard";
import { DiceOverlay } from "./DiceOverlay";
import { ConfigModal } from "./ConfigModal";
import { NotificationStack, type ActiveToast } from "./NotificationStack";
import { loadStoredOpenRouterKey, loadStoredOpenRouterPrefs } from "./openrouter-storage";
import { getNativeNpcBridge, subscribeNativeNpcBridge } from "./npc-bridge";
import { RichText } from "./RichText";
import { sound } from "./sound";
import { NowPlayingChip, useVoiceSnapshot, VoicePlayButton } from "./VoiceControls";
import { voiceEngine } from "./voice-engine";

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
  const [shopTab, setShopTab] = useState<ShopTab>("tools");
  const [pinRequest, setPinRequest] = useState<{ id: string } | null>(null);
  function showPin(id: string) {
    setPinRequest({ id });
    action("Mural");
  }
  const [feedback, setFeedback] = useState("");
  const [selectedContactId, setSelectedContactId] = useState<CharacterId>("helena");
  const [pendingReplies, setPendingReplies] = useState<
    Partial<Record<CharacterId, PendingReplyView>>
  >({});
  const [toasts, setToasts] = useState<ActiveToast[]>([]);
  const [dockPulse, setDockPulse] = useState(false);
  const [, render] = useState(0);
  const lastAutosavedDay = useRef(1);
  const lastPhaseKey = useRef("1:0");
  const voiceSnap = useVoiceSnapshot();
  const lastMonoId = useRef<string | null>(null);
  const lastEventId = useRef<string | null>(null);
  const lastDailyDay = useRef<number | null>(null);

  const gameRef = useRef(game);
  gameRef.current = game;
  const selectedContactRef = useRef<CharacterId>(selectedContactId);
  selectedContactRef.current = selectedContactId;
  const activePanelRef = useRef<App | null>(null);
  const pendingRepliesRef = useRef(pendingReplies);
  pendingRepliesRef.current = pendingReplies;
  const pendingCommittersRef = useRef<
    Map<CharacterId, { timer: number | null; flush: () => void; cancel: () => void }>
  >(new Map());
  const dockPulseTimerRef = useRef<number | null>(null);
  const modalOpenRef = useRef(false);
  modalOpenRef.current = Boolean(game.dailyModal || game.activeEvent || game.activeMonologue);

  const active = panels.filter((p) => !p.min).at(-1);
  activePanelRef.current = active?.name ?? null;

  function triggerDockPulse() {
    setDockPulse(true);
    if (dockPulseTimerRef.current !== null) {
      window.clearTimeout(dockPulseTimerRef.current);
    }
    dockPulseTimerRef.current = window.setTimeout(() => {
      dockPulseTimerRef.current = null;
      setDockPulse(false);
    }, 900);
  }

  function pushToasts(items: DesktopNotification[]) {
    if (!items.length) return;
    sound.playNotification(items[0]);
    if (items.some((item) => item.targetApp === "Mensagens" || Boolean(item.characterId))) {
      triggerDockPulse();
    }
    setToasts((prev) => {
      const next = [...prev];
      for (const item of items) {
        const toast: ActiveToast = {
          ...item,
          remainingMs: item.urgent ? 7_500 : 5_000,
          paused: false,
        };
        if (toast.characterId) {
          const existingIdx = next.findIndex((t) => t.characterId === toast.characterId);
          if (existingIdx >= 0) {
            next.splice(existingIdx, 1);
          }
        }
        next.push(toast);
      }
      return next.slice(-4);
    });
  }

  function dismissToast(id: string) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  function pauseToast(id: string, paused: boolean) {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, paused } : t)));
  }

  function openCommsContact(characterId: CharacterId) {
    setSelectedContactId(characterId);
    if (gameRef.current.npcs[characterId]) {
      gameRef.current.npcs[characterId].unread = false;
    }
    action("Mensagens");
    render((n) => n + 1);
  }

  function openToast(toast: ActiveToast) {
    dismissToast(toast.id);
    if (toast.characterId) {
      openCommsContact(toast.characterId);
    } else if (toast.targetApp) {
      action(toast.targetApp);
    }
  }

  function clearPendingReply(characterId: CharacterId) {
    pendingCommittersRef.current.delete(characterId);
    setPendingReplies((prev) => {
      if (!(characterId in prev)) return prev;
      const next = { ...prev };
      delete next[characterId];
      return next;
    });
  }

  function cancelAllPendingReplies() {
    for (const entry of [...pendingCommittersRef.current.values()]) {
      entry.cancel();
    }
    pendingCommittersRef.current.clear();
    setPendingReplies({});
  }

  function flushAllPendingReplies() {
    for (const entry of [...pendingCommittersRef.current.values()]) {
      entry.flush();
    }
    pendingCommittersRef.current.clear();
    setPendingReplies({});
  }

  useEffect(() => {
    return () => {
      for (const entry of [...pendingCommittersRef.current.values()]) {
        entry.cancel();
      }
      pendingCommittersRef.current.clear();
      if (dockPulseTimerRef.current !== null) {
        window.clearTimeout(dockPulseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    voiceEngine.syncSettings(game.settings.voiceVol, game.settings.autoPlayVoice);
  }, [game.settings.voiceVol, game.settings.autoPlayVoice]);

  useEffect(() => {
    if (game.dailyModal) {
      if (lastDailyDay.current !== game.dailyModal.day) {
        lastDailyDay.current = game.dailyModal.day;
        void voiceEngine.playClip(
          `day_beat_${game.dailyModal.day}`,
          `Dia ${game.dailyModal.day} · Jornal da Volta`,
          { auto: true },
        );
      }
      return;
    }
    lastDailyDay.current = null;
  }, [game.dailyModal]);

  useEffect(() => {
    const mono = game.activeMonologue;
    if (!mono || game.dailyModal) {
      if (!mono) lastMonoId.current = null;
      return;
    }
    if (lastMonoId.current === mono.id) return;
    lastMonoId.current = mono.id;
    void voiceEngine.playSequence(
      mono.lines.map((line, idx) => ({
        id: `mono_${mono.id}_l${idx}`,
        label: skillMap[line.skill].name,
      })),
      { auto: true },
    );
  }, [game.activeMonologue, game.dailyModal]);

  useEffect(() => {
    const ev = game.activeEvent;
    if (!ev || game.dailyModal) {
      if (!ev) lastEventId.current = null;
      return;
    }
    if (lastEventId.current === ev.id) return;
    lastEventId.current = ev.id;
    void voiceEngine.playClip(`event_${ev.id}`, ev.title, { auto: true });
  }, [game.activeEvent, game.dailyModal]);

  // Live background scheduler for staggered contact arrivals, voice follow-ups, proactive pings & toast auto-dismiss
  useEffect(() => {
    let lastTick = Date.now();
    const id = window.setInterval(() => {
      const now = Date.now();
      const deltaMs = Math.min(1_500, Math.max(0, now - lastTick));
      lastTick = now;
      const g = gameRef.current;
      if (!g.started || g.ending || modalOpenRef.current) return;

      const busy = new Set(Object.keys(pendingRepliesRef.current) as CharacterId[]);
      const scheduledBefore = g.scheduledComms.length;
      const commsActive = activePanelRef.current === "Mensagens";
      const notifs = g.tickDynamicComms(deltaMs, {
        activeContactId: selectedContactRef.current,
        commsActive,
        busyCharacters: busy,
      });

      if (notifs.length > 0) {
        pushToasts(notifs);
        render((n) => n + 1);
      } else if (g.scheduledComms.length !== scheduledBefore) {
        if (g.scheduledComms.length < scheduledBefore) {
          sound.playSubtleReceive();
        }
        render((n) => n + 1);
      }

      setToasts((prev) => {
        if (!prev.length) return prev;
        let changed = false;
        const next: ActiveToast[] = [];
        for (let i = 0; i < prev.length; i++) {
          const item = prev[i];
          const isVisible = i >= prev.length - 2;
          if (!isVisible || item.paused) {
            next.push(item);
            continue;
          }
          changed = true;
          const remainingMs = item.remainingMs - deltaMs;
          if (remainingMs > 0) next.push({ ...item, remainingMs });
        }
        return changed ? next : prev;
      });
    }, 500);
    return () => window.clearInterval(id);
  }, []);

  function refreshSlots() {
    setSlots(readSlotSummaries());
  }

  function update() {
    const g = gameRef.current;
    sound.setVolumes(g.settings.sfxVol, g.settings.rainVol);
    voiceEngine.syncSettings(g.settings.voiceVol, g.settings.autoPlayVoice);
    const phaseKey = `${g.day}:${g.phaseIndex}`;
    if (phaseKey !== lastPhaseKey.current) {
      lastPhaseKey.current = phaseKey;
      if (pendingCommittersRef.current.size > 0) {
        flushAllPendingReplies();
      }
    }
    if (g.started) {
      const drained = g.drainNotifications();
      if (drained.length > 0) pushToasts(drained);
    } else {
      g.drainNotifications();
    }
    // Automatic checkpoint on day transition
    if (g.started && g.day !== lastAutosavedDay.current) {
      lastAutosavedDay.current = g.day;
      try {
        const raw = g.checkpoint();
        localStorage.setItem(saveSlotKey("autosave"), raw);
        localStorage.setItem(saveKey, raw);
        setSaved(Game.resume(raw));
        refreshSlots();
      } catch {}
    }
    render((n) => n + 1);
  }

  function handleSendFreeMessage(
    characterId: CharacterId,
    text: string,
    spoofedSender?: string,
  ) {
    const g = gameRef.current;
    if (pendingCommittersRef.current.has(characterId)) return;
    const prep = g.prepareFreeMessage(characterId, text, { spoofedSender });
    if (!prep) return;

    const engine = g.aiConfig.enabled
      ? getNativeNpcBridge()?.engineFor(g.aiConfig.model.trim() || undefined)
      : undefined;

    let done = false;
    let resolvedRes = respondOffline(prep.req);
    const startedAt = Date.now();

    const commit = (replyRes = resolvedRes) => {
      if (done) return;
      done = true;
      if (entry.timer !== null) {
        window.clearTimeout(entry.timer);
        entry.timer = null;
      }
      const viewingNow =
        activePanelRef.current === "Mensagens" &&
        selectedContactRef.current === characterId;
      g.commitFreeMessageReply(characterId, prep.req, replyRes, {
        suppressNotification: viewingNow,
      });
      if (viewingNow) sound.playSubtleReceive();
      clearPendingReply(characterId);
      update();
    };

    const entry: { timer: number | null; flush: () => void; cancel: () => void } = {
      timer: null,
      flush: () => commit(resolvedRes),
      cancel: () => {
        if (done) return;
        done = true;
        if (entry.timer !== null) {
          window.clearTimeout(entry.timer);
          entry.timer = null;
        }
      },
    };

    pendingCommittersRef.current.set(characterId, entry);
    setPendingReplies((prev) => ({
      ...prev,
      [characterId]: {
        statusText: prep.timing.statusText,
        shortStatus: prep.timing.shortStatus,
        onShift: prep.timing.onShift,
        kind: "free",
      },
    }));
    update();

    const replyPromise = engine
      ? engine.respond(prep.req).catch(() => ({
          ...respondOffline(prep.req),
          fallback: "unavailable" as const,
        }))
      : Promise.resolve(respondOffline(prep.req));

    void replyPromise.then((res) => {
      if (done) return;
      resolvedRes = res;
      const elapsed = Date.now() - startedAt;
      const waitMs = Math.max(0, prep.timing.delayMs - elapsed);
      entry.timer = window.setTimeout(() => commit(res), waitMs);
    });
  }

  function handleAskQuickTopic(topicId: string) {
    const g = gameRef.current;
    const topic = quickTopicsCatalog.find((t) => t.id === topicId);
    if (!topic || pendingCommittersRef.current.has(topic.character)) return;
    const started = g.startQuickTopic(topicId);
    if (!started.ok) return;
    const characterId = started.topic.character;

    let done = false;
    const commit = () => {
      if (done) return;
      done = true;
      if (entry.timer !== null) {
        window.clearTimeout(entry.timer);
        entry.timer = null;
      }
      const viewingNow =
        activePanelRef.current === "Mensagens" &&
        selectedContactRef.current === characterId;
      g.finishQuickTopic(topicId, { suppressNotification: viewingNow });
      if (viewingNow) sound.playSubtleReceive();
      clearPendingReply(characterId);
      update();
    };

    const entry: { timer: number | null; flush: () => void; cancel: () => void } = {
      timer: window.setTimeout(commit, started.timing.delayMs),
      flush: commit,
      cancel: () => {
        if (done) return;
        done = true;
        if (entry.timer !== null) {
          window.clearTimeout(entry.timer);
          entry.timer = null;
        }
      },
    };

    pendingCommittersRef.current.set(characterId, entry);
    setPendingReplies((prev) => ({
      ...prev,
      [characterId]: {
        statusText: started.timing.statusText,
        shortStatus: started.timing.shortStatus,
        onShift: started.timing.onShift,
        kind: "quick_topic",
      },
    }));
    update();
  }

  function handleAttemptCheck(checkId: string, spoofActive: boolean) {
    const g = gameRef.current;
    const chk = checkMap[checkId];
    if (!chk || pendingCommittersRef.current.has(chk.character)) return;
    const started = g.startDialogueCheck(checkId, spoofActive);
    if (!started.ok) return;
    const characterId = started.pending.characterId;

    setActiveRoll(started.roll);
    let done = false;
    const commit = () => {
      if (done) return;
      done = true;
      if (entry.timer !== null) {
        window.clearTimeout(entry.timer);
        entry.timer = null;
      }
      const viewingNow =
        activePanelRef.current === "Mensagens" &&
        selectedContactRef.current === characterId;
      g.finishDialogueCheck(started.pending, { suppressNotification: viewingNow });
      if (viewingNow) sound.playSubtleReceive();
      clearPendingReply(characterId);
      update();
    };

    const entry: { timer: number | null; flush: () => void; cancel: () => void } = {
      timer: window.setTimeout(commit, started.timing.delayMs),
      flush: commit,
      cancel: () => {
        if (done) return;
        done = true;
        if (entry.timer !== null) {
          window.clearTimeout(entry.timer);
          entry.timer = null;
        }
      },
    };

    pendingCommittersRef.current.set(characterId, entry);
    setPendingReplies((prev) => ({
      ...prev,
      [characterId]: {
        statusText: started.timing.statusText,
        shortStatus: started.timing.shortStatus,
        onShift: started.timing.onShift,
        kind: "check",
      },
    }));
    update();
  }

  function saveToSlot(slot: SaveSlotId) {
    try {
      if (pendingCommittersRef.current.size > 0) {
        flushAllPendingReplies();
      }
      const g = gameRef.current;
      const raw = g.checkpoint();
      localStorage.setItem(saveSlotKey(slot), raw);
      if (slot === "slot1" || slot === "autosave") {
        localStorage.setItem(saveKey, raw);
      }
      setSaved(Game.resume(raw));
      refreshSlots();
      const label = slot === "autosave" ? "Autosave" : `Slot ${slot.slice(-1)}`;
      setFeedback(`Progresso salvo em ${label} (Dia ${g.day} · ${g.phase}).`);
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
      cancelAllPendingReplies();
      setToasts([]);
      applyStoredOpenRouterPrefs(loaded);
      lastAutosavedDay.current = loaded.day;
      lastPhaseKey.current = `${loaded.day}:${loaded.phaseIndex}`;
      sound.setVolumes(loaded.settings.sfxVol, loaded.settings.rainVol);
      setGame(loaded);
      if (!loaded.unlockedNpcs.has(selectedContactRef.current)) {
        setSelectedContactId("helena");
      }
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
    cancelAllPendingReplies();
    setToasts([]);
    applyStoredOpenRouterPrefs(saved);
    lastAutosavedDay.current = saved.day;
    lastPhaseKey.current = `${saved.day}:${saved.phaseIndex}`;
    sound.setVolumes(saved.settings.sfxVol, saved.settings.rainVol);
    setGame(saved);
    if (!saved.unlockedNpcs.has(selectedContactRef.current)) {
      setSelectedContactId("helena");
    }
    setHost("estacao-local");
    setPanels([{ name: saved.ending ? "Mural" : "Contrato", min: false, max: false }]);
    setFeedback("Campanha retomada.");
    render((n) => n + 1);
  }

  function restart() {
    cancelAllPendingReplies();
    setToasts([]);
    try {
      localStorage.removeItem(saveKey);
      for (const s of ALL_SLOTS) localStorage.removeItem(saveSlotKey(s));
    } catch {}
    lastAutosavedDay.current = 1;
    lastPhaseKey.current = "1:0";
    setGame(applyStoredOpenRouterPrefs(new Game("forense")));
    setSaved(null);
    setSelectedContactId("helena");
    setShopTab("tools");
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
        const target = baseApps[Number(k) - 1];
        if (target) {
          e.preventDefault();
          action(target);
        }
      } else if (k === "0") {
        e.preventDefault();
        action(baseApps[9]);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const unreadCount = Object.entries(game.npcs).filter(
    ([id, st]) => game.unlockedNpcs.has(id as keyof typeof game.npcs) && st.unread,
  ).length;

  const ownedToolApps = toolApps.filter((appName) =>
    toolsCatalog.some((t) => t.appName === appName && game.ownedTools.has(t.id)),
  );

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
            openBills={() => {
              setShopTab("bills");
              action("Loja");
            }}
            slots={slots}
            showPin={showPin}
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
            selectedId={selectedContactId}
            onSelectContact={setSelectedContactId}
            isWindowActive={active?.name === "Mensagens"}
            pendingReplies={pendingReplies}
            onSendFreeMessage={handleSendFreeMessage}
            onAskQuickTopic={handleAskQuickTopic}
            onAttemptCheck={handleAttemptCheck}
            openConfig={() => setConfigOpen(true)}
          />
        );
      case "Navegador":
        return <BrowserApp game={game} update={update} openApp={(a) => action(a)} />;
      case "Arquivos":
        return (
          <FilesApp
            showPin={showPin}
            openApp={(a) => action(a)}
            game={game}
            host={host}
            setHost={setHost}
            update={update}
          />
        );
      case "Terminal":
        return (
          <TerminalApp
            game={game}
            host={host}
            setHost={setHost}
            update={update}
            openApp={(a) => action(a)}
          />
        );
      case "NetMap":
        return (
          <NetMapApp
            game={game}
            activeHost={host}
            setHost={setHost}
            update={update}
            openApp={(a) => action(a)}
          />
        );
      case "Comparador":
        return <ComparadorApp game={game} update={update} showPin={showPin} />;
      case "Espectro":
        return <EspectroApp game={game} update={update} showPin={showPin} />;
      case "Traço":
        return <TracoApp game={game} update={update} />;
      case "Clonador":
        return <ClonadorApp game={game} update={update} openApp={(a) => action(a)} />;
      case "Bicos":
        return <GigsApp game={game} update={update} />;
      case "Loja":
        return <ShopApp tab={shopTab} setTab={setShopTab} game={game} update={update} openApp={(a) => action(a)} />;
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

  function renderDockButton(name: App, shortcut?: string) {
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
        data-app={name}
        className={(isCurrent ? "current-app" : "") + (open ? " open-app" : "")}
        title={shortcut ? `${name} (${shortcut})` : name}
        aria-label={name}
        aria-current={isCurrent || undefined}
        onClick={() => action(name, isCurrent ? "min" : "focus")}
      >
        <AppIcon app={name} />
        <span>{name}</span>
        {badge && (
          <em
            className={
              "dock-badge" + (name === "Mensagens" && dockPulse ? " pulse" : "")
            }
          >
            {badge}
          </em>
        )}
      </button>
    );
  }

  return (
    <main
      className={
        "desktop" +
        (compact ? " compact" : "") +
        (sidebarOpen && !narrow ? " sidebar-open" : "") +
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

        <span className="current">{game.started ? active?.name : "Operação Tabela Zero"}</span>

        <div className="hud-pills">
          <div className="hud-stats" hidden={!game.started}>
            <span className="hud-chip day-chip" title="Dia e Turno">
              <Icon app="relogio" /> Dia {game.day}/7, {game.phase}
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
              <span>Fôlego {game.health}/{game.maxHealth}</span>
              <span>Moral {game.morale}/{game.maxMorale}</span>
            </span>
          </div>
          {game.started && !game.ending && (
            <button
              type="button"
              className="hud-action"
              aria-label="Avançar Turno"
              title="Avançar Turno"
              onClick={() => {
                if (pendingCommittersRef.current.size > 0) {
                  flushAllPendingReplies();
                }
                game.advancePhase("Avanço de turno");
                update();
              }}
            >
              <Icon app="passo" />
              <span>Avançar turno</span>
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
            <span>{aiLive ? "IA ligada" : "Config IA"}</span>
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
            <span>{rainOn ? "Chuva ligada" : "Chuva"}</span>
          </button>
          <button
            type="button"
            className={"hud-toggle" + (!voiceSnap.muted ? " voice-on" : "")}
            aria-label="Vozes"
            aria-pressed={!voiceSnap.muted}
            title="Alternar narração e vozes"
            onClick={() => voiceEngine.toggleMute()}
          >
            <Icon app="voz" />
            <span>{voiceSnap.muted ? "Vozes: OFF" : "Vozes"}</span>
          </button>
          <NowPlayingChip />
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
          {baseApps.map((name, idx) => (
            <button key={name} type="button" role="menuitem" onClick={() => action(name)}>
              <AppIcon app={name} />
              <span>{name}</span>
              <small>Alt+{idx === 9 ? 0 : idx + 1}</small>
            </button>
          ))}
          {ownedToolApps.length > 0 && <hr />}
          {ownedToolApps.map((name) => (
            <button key={name} type="button" role="menuitem" onClick={() => action(name)}>
              <AppIcon app={name} />
              <span>{name}</span>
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

      {configOpen && (
        <ConfigModal game={game} onClose={() => setConfigOpen(false)} update={update} />
      )}

      {game.activeMonologue && !game.dailyModal && (
        <div
          className="modal-backdrop reel-backdrop monologue-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Monólogo Interno"
        >
          <aside className="disco-reel monologue-modal">
            <div className="reel-spine" aria-hidden="true" />
            <div className="reel-scroll">
              <header className="reel-head">
                <div>
                  <span className="reel-kicker">{game.activeMonologue.kicker}</span>
                  <h2>{game.activeMonologue.title}</h2>
                </div>
                <button
                  type="button"
                  className="reel-dismiss"
                  aria-label="Adiar monólogo"
                  onClick={() => {
                    voiceEngine.stop();
                    const id = game.activeMonologue!.id;
                    game.activeMonologue = null;
                    if (!game.queuedMonologues.includes(id)) game.queuedMonologues.unshift(id);
                    update();
                  }}
                >
                  Mais tarde
                </button>
              </header>

              <div className="monologue-audio-bar">
                <button
                  type="button"
                  className="voice-btn"
                  onClick={() => {
                    const mono = game.activeMonologue!;
                    if (voiceSnap.queueLength > 0 && voiceSnap.playing) {
                      voiceEngine.stop();
                    } else {
                      void voiceEngine.playSequence(
                        mono.lines.map((line, idx) => ({
                          id: `mono_${mono.id}_l${idx}`,
                          label: skillMap[line.skill].name,
                        })),
                      );
                    }
                  }}
                >
                  <Icon app={voiceSnap.queueLength > 0 && voiceSnap.playing ? "parar" : "tocar"} />
                  <span className="voice-btn-label">
                    {voiceSnap.queueLength > 0 && voiceSnap.playing
                      ? "Parar leitura"
                      : "Ouvir debate completo"}
                  </span>
                </button>
                <small className="muted-note">
                  Mesma voz · tons distintos por habilidade
                </small>
              </div>

              <div className="reel-stream monologue-transcript">
                {game.activeMonologue.lines.map((line, idx) => {
                  const sdef = skillMap[line.skill];
                  const color = attributeMap[sdef.attribute].color;
                  const lineClipId = `mono_${game.activeMonologue!.id}_l${idx}`;
                  const isSpeaking = voiceSnap.activeId === lineClipId && voiceSnap.playing;
                  return (
                    <div
                      key={idx}
                      className={"reel-entry monologue-line" + (isSpeaking ? " speaking" : "")}
                    >
                      <div className="monologue-line-head">
                        <span className="reel-speaker" style={{ color }}>
                          {sdef.name}
                        </span>
                        <VoicePlayButton
                          clipId={lineClipId}
                          compact
                          label={sdef.name}
                        />
                      </div>
                      <p>{line.text}</p>
                    </div>
                  );
                })}
              </div>

              <div className="reel-choices event-choices" role="group" aria-label="Respostas internas">
                {game.activeMonologue.choices.map((ch, idx) => {
                  const toneDef = skillMap[ch.toneSkill];
                  const toneColor = attributeMap[toneDef.attribute].color;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      className="reel-choice event-choice-btn monologue-choice-btn"
                      style={{ ["--choice-ink" as string]: toneColor }}
                      onClick={() => {
                        const mono = game.activeMonologue!;
                        const replyClipId = `mono_reply_${mono.id}_${ch.id}`;
                        const res = game.resolveMonologue(ch.id);
                        setEventResult(res.text);
                        update();
                        if (res.ok && game.settings.autoPlayVoice) {
                          void voiceEngine.playClip(
                            replyClipId,
                            skillMap[ch.replySkill].name,
                            { auto: true },
                          );
                        } else {
                          voiceEngine.stop();
                        }
                      }}
                    >
                      <span className="choice-num">{idx + 1}.</span>
                      <span className="choice-body">
                        <span className="choice-voice" style={{ color: toneColor }}>
                          {toneDef.name}
                        </span>
                        <span className="choice-sep"> — </span>
                        <span className="event-choice-text">{ch.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      )}

      {eventResult && !game.activeEvent && (
        <div className="event-toast" role="status">
          <span className="event-toast-copy">
            <RichText text={eventResult} />
          </span>
          <button type="button" className="reel-dismiss" onClick={() => setEventResult("")}>
            OK
          </button>
        </div>
      )}

      {game.activeEvent && !game.dailyModal && (
        <div
          className="modal-backdrop reel-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Evento em Santa Bruma"
        >
          <aside className="disco-reel event-modal">
            <div className="reel-spine event-spine" aria-hidden="true" />
            <div className="reel-scroll">
              <header className="reel-head">
                <div>
                  <span className="reel-kicker">{game.activeEvent.kicker}</span>
                  <h2>{game.activeEvent.title}</h2>
                </div>
                <VoicePlayButton
                  clipId={`event_${game.activeEvent.id}`}
                  label={game.activeEvent.title}
                />
              </header>

              <div className="reel-stream">
                <div className="reel-entry">
                  <span
                    className="reel-speaker"
                    style={{
                      color: attributeMap[skillMap[game.activeEvent.voice].attribute].color,
                    }}
                  >
                    {skillMap[game.activeEvent.voice].name}
                  </span>
                  <p>{game.activeEvent.body}</p>
                </div>
              </div>

              <div className="reel-choices event-choices" role="group" aria-label="Escolhas do evento">
                {game.activeEvent.choices.map((ch, idx) => {
                  const cantAfford = Boolean(ch.costCash && game.cash < ch.costCash);
                  const checkDef = ch.skillCheck ? skillMap[ch.skillCheck.skill] : undefined;
                  const checkColor = checkDef
                    ? attributeMap[checkDef.attribute].color
                    : undefined;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      className={"reel-choice event-choice-btn" + (ch.skillCheck ? " has-check" : "")}
                      style={checkColor ? { ["--choice-ink" as string]: checkColor } : undefined}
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
                      <span className="choice-num">{idx + 1}.</span>
                      <span className="choice-body">
                        {ch.skillCheck && checkDef && (
                          <>
                            <span className="choice-voice" style={{ color: checkColor }}>
                              {checkDef.name} (Dif. {ch.skillCheck.target})
                            </span>
                            <span className="choice-sep"> — </span>
                          </>
                        )}
                        <span className="event-choice-text">
                          {ch.label.replace(/^\[[^\]]+\]\s*/, "")}
                        </span>
                        {cantAfford && <em className="choice-warn"> · saldo insuficiente</em>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      )}

      {game.dailyModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Edição Matinal">
          <article className="newspaper-modal broadsheet-sheet">
            <div className="broadsheet-mast">
              <span>Jornal da Volta</span>
              <span>Dia {game.dailyModal.day} de 7 · Manhã</span>
            </div>
            <h2>{game.dailyModal.headline}</h2>
            <p className="literary broadsheet-lead">{game.dailyModal.subhead}</p>
            {game.dailyModal.notes.length > 0 && (
              <ul className="daily-notes">
                {game.dailyModal.notes.map((n, idx) => (
                  <li key={idx}>{n}</li>
                ))}
              </ul>
            )}
            <div className="broadsheet-foot">
              <VoicePlayButton
                clipId={`day_beat_${game.dailyModal.day}`}
                label={`Edição do Dia ${game.dailyModal.day}`}
              />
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
          </article>
        </div>
      )}

      {game.started && !game.dailyModal && !game.activeEvent && !game.activeMonologue && (
        <NotificationStack
          notifications={toasts}
          onOpen={openToast}
          onDismiss={dismissToast}
          onPause={pauseToast}
        />
      )}

      <nav className="dock-bar" aria-label="Aplicativos">
        {baseApps.map((name, idx) =>
          renderDockButton(name, `Alt+${idx === 9 ? 0 : idx + 1}`),
        )}
        {ownedToolApps.length > 0 && <span className="dock-sep" aria-hidden="true" />}
        {ownedToolApps.map((name) => renderDockButton(name))}
      </nav>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Desktop />);
