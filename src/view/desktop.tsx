import { AppIcon, NoteArt } from "./StationArt";
import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import {
  Game,
  saveKey,
  saveSlotKey,
  type CharacterId,
  type DesktopNotification,
  type LineId,
  type ReplyKind,
  type ReplyTimingResult,
  type RollResult,
  type SaveSlotId,
  type ServerId,
} from "../kernel";
import { respondOffline, type NpcTurnResponse } from "../ai/npc-contracts";
import { checkMap, quickTopicsCatalog } from "../case/characters";
import { toolsCatalog } from "../case/servers";
import { attributeMap, skillMap } from "../rpg/skills";
import { defaultAiProvider, isApiKeyForProvider, isNpcModel } from "../ai/npc-bridge-contract";
import { Item } from "./Menu";
import Frame, { calm, narrowScreen, type Action, type Panel } from "./Frame";
import { StationContext, type Station } from "./WindowChrome";
import {
  AgendaFlyout,
  DesktopIcons,
  Flyout,
  LockScreen,
  NoticesFlyout,
  SoundFlyout,
  StartMenu,
  StatusFlyout,
  Switcher,
  Taskbar,
  type AppLink,
  type DeskIcon,
  type FlyoutName,
} from "./Shell";
import { AboutDialog, DialogWindow, MessageBox, ShortcutsDialog, type Question } from "./Dialog";
import { applyAppearance, setDeskPrefs, useDeskPrefs } from "./desk-prefs";
import { apps, baseApps, Icon, toolApps, Waves, type App } from "./icons";
import { Harbor } from "./Harbor";
import { BrowserApp } from "./BrowserApp";
import { NetMapApp } from "./tools/NetMapApp";
import { ComparadorApp } from "./tools/ComparadorApp";
import { EspectroApp } from "./tools/EspectroApp";
import { TracoApp } from "./tools/TracoApp";
import { ClonadorApp } from "./tools/ClonadorApp";
import { FilesApp, TerminalApp, type FileRequest } from "./StationTools";
import { aliasOf, deviceOf, mailLine, threadKey, type RemoteDeviceId } from "../case/devices";
import { CommsApp } from "./CommsApp";
import type { ConversationHost, PendingReplyView } from "./Conversation";
import { MailApp, type MailView } from "./MailApp";
import { RemoteApp, type RemoteView } from "./RemoteApp";
import { GigsApp, ShopApp, type ShopTab } from "./EconomyApp";
import { ContractApp, FluxoMental, RpgSheetApp, type SlotSummary } from "./RpgSheet";
import { DeductionBoard } from "./DeductionBoard";
import { DiceOverlay } from "./DiceOverlay";
import { ConfigModal, type ConfigSection } from "./ConfigModal";
import { NotificationStack, type ActiveToast } from "./NotificationStack";
import { loadStoredAiKey, loadStoredAiPrefs } from "./openrouter-storage";
import { getNativeNpcBridge, liveEngine, subscribeNativeNpcBridge } from "./npc-bridge";
import { InvestigatorDialog } from "./Investigator";
import { RichText } from "./RichText";
import { sound } from "./sound";
import { useVoiceSnapshot, VoicePlayButton } from "./VoiceControls";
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

function applyStoredAiPrefs(target: Game): Game {
  const stored = loadStoredAiPrefs();
  if (stored) {
    target.aiConfig.enabled = stored.enabled;
    target.aiConfig.model = stored.model;
    target.aiConfig.provider = stored.provider;
  }
  return target;
}

function Desktop() {
  const [game, setGame] = useState(() => applyStoredAiPrefs(new Game("forense")));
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
  const [config, setConfig] = useState<ConfigSection | null>(null);
  const [dialog, setDialog] = useState<"about" | "shortcuts" | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [irisOpen, setIrisOpen] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const [flyout, setFlyout] = useState<FlyoutName | null>(null);
  const [locked, setLocked] = useState(false);
  const [booting, setBooting] = useState(() => !calm());
  const [switching, setSwitching] = useState<{ apps: App[]; index: number } | null>(null);
  const [fileRequest, setFileRequest] = useState<FileRequest | null>(null);
  const [notices, setNotices] = useState<ActiveToast[]>([]);
  const [unseen, setUnseen] = useState(0);
  // Windows put away by "show desktop", to bring back with a second click.
  const [putAway, setPutAway] = useState<App[]>([]);
  const bridge = useSyncExternalStore(subscribeNativeNpcBridge, getNativeNpcBridge);
  const sidebarOpen = narrow || !game.started ? drawer : pinned;
  const toggleSidebar = () => {
    if (narrow || !game.started) setDrawer(!drawer);
    else setPinned(!pinned);
  };
  const prefs = useDeskPrefs();
  const start = useRef<HTMLButtonElement>(null);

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
  const [remoteView, setRemoteView] = useState<RemoteView>({ device: null, contact: null });
  const [mailView, setMailView] = useState<MailView>({ alias: "compliance", recipient: null });
  const [pendingReplies, setPendingReplies] = useState<Record<string, PendingReplyView>>({});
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
  const pendingRepliesRef = useRef(pendingReplies);
  pendingRepliesRef.current = pendingReplies;
  const pendingCommittersRef = useRef<
    Map<string, { timer: number | null; flush: () => void; cancel: () => void }>
  >(new Map());
  const dockPulseTimerRef = useRef<number | null>(null);
  const modalOpenRef = useRef(false);
  modalOpenRef.current = Boolean(locked || game.dailyModal || game.activeEvent || game.activeMonologue);

  useLayoutEffect(() => applyAppearance(game, prefs), [game, prefs, game.started, game.phase]);

  const active = panels.filter((p) => !p.min).at(-1);
  const mailRecipient =
    mailView.recipient ?? game.contactsOn(mailLine(mailView.alias))[0] ?? null;
  // The conversation on screen right now, whichever app it's in.
  const viewingRef = useRef<string | null>(null);
  viewingRef.current =
    active?.name === "Mensagens"
      ? threadKey("detetive", selectedContactId)
      : active?.name === "Acesso Remoto" && remoteView.device && remoteView.contact
        ? threadKey(remoteView.device, remoteView.contact)
        : active?.name === "Correio" && mailRecipient
          ? threadKey(mailLine(mailView.alias), mailRecipient)
          : null;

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
    if (items.some((item) => item.targetApp === "Mensagens")) {
      triggerDockPulse();
    }
    setNotices((prev) => [
      ...prev,
      ...items.map((item) => ({ ...item, remainingMs: 0 })),
    ].slice(-30));
    setUnseen((n) => n + items.length);
    setToasts((prev) => {
      const next = [...prev];
      for (const item of items) {
        const toast: ActiveToast = {
          ...item,
          remainingMs: item.urgent ? 7_500 : 5_000,
          paused: false,
        };
        if (toast.characterId) {
          const existingIdx = next.findIndex(
            (t) => t.characterId === toast.characterId && t.line === toast.line,
          );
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

  function openThread(line: LineId, characterId: CharacterId) {
    gameRef.current.thread(line, characterId).unread = false;
    const device = deviceOf(line);
    const alias = aliasOf(line);
    if (device) setRemoteView({ device: device.id, contact: characterId });
    else if (alias) setMailView({ alias: alias.id, recipient: characterId });
    else setSelectedContactId(characterId);
    action(device ? "Acesso Remoto" : alias ? "Correio" : "Mensagens");
  }

  function openDevice(id: RemoteDeviceId) {
    openThread(id, deviceOf(id)!.contacts[0].character);
  }

  function resetWorkspace() {
    setNotices([]);
    setUnseen(0);
    setFileRequest(null);
    setHost("estacao-local");
    setRemoteView({ device: null, contact: null });
    setMailView({ alias: "compliance", recipient: null });
  }

  function openToast(toast: ActiveToast) {
    dismissToast(toast.id);
    if (toast.characterId) openThread(toast.line ?? "detetive", toast.characterId);
    else if (toast.targetApp === "Íris") setIrisOpen(true);
    else if (toast.targetApp) action(toast.targetApp);
  }

  function clearPendingReply(key: string) {
    pendingCommittersRef.current.delete(key);
    setPendingReplies((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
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
      if (!g.started || g.ending || modalOpenRef.current || document.querySelector(".iris-dialog[open]")) return;

      const busy = new Set(Object.keys(pendingRepliesRef.current));
      const scheduledBefore = g.scheduledComms.length;
      const notifs = g.tickDynamicComms(deltaMs, {
        viewing: viewingRef.current,
        busyThreads: busy,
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

      if (g.initiativeReady) {
        const viewing = () => Boolean(document.querySelector(".iris-dialog[open]"));
        void g.takeInitiative(liveEngine(g.aiConfig), viewing).then((spoke) => {
          if (spoke) render((n) => n + 1);
        });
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

  // Holds a reply back for as long as the contact takes to answer. Changing
  // phase or saving flushes it; loading another game cancels it.
  function queueReply<T>(
    key: string,
    kind: ReplyKind,
    timing: ReplyTimingResult,
    commit: (result: T, viewing: boolean) => void,
    fallback: T,
    result?: Promise<T>,
  ) {
    const startedAt = Date.now();
    let done = false;
    let resolved = fallback;
    const stop = () => {
      done = true;
      if (entry.timer !== null) window.clearTimeout(entry.timer);
      entry.timer = null;
    };
    const flush = () => {
      if (done) return;
      stop();
      const viewing = viewingRef.current === key;
      commit(resolved, viewing);
      if (viewing) sound.playSubtleReceive();
      clearPendingReply(key);
      update();
    };
    const schedule = () => {
      if (done) return;
      entry.timer = window.setTimeout(
        flush,
        Math.max(0, timing.delayMs - (Date.now() - startedAt)),
      );
    };
    const entry: { timer: number | null; flush: () => void; cancel: () => void } = {
      timer: null,
      flush,
      cancel: stop,
    };
    pendingCommittersRef.current.set(key, entry);
    const { statusText, shortStatus, onShift } = timing;
    setPendingReplies((prev) => ({ ...prev, [key]: { statusText, shortStatus, onShift, kind } }));
    update();
    if (!result) return schedule();
    void result.then((value) => {
      resolved = value;
      schedule();
    }, schedule);
  }

  function handleSend(line: LineId, characterId: CharacterId, text: string, subject?: string) {
    const g = gameRef.current;
    const key = threadKey(line, characterId);
    if (pendingCommittersRef.current.has(key)) return;
    const prep = g.prepareFreeMessage(characterId, text, { line, subject });
    if (!prep) return;
    const engine = g.aiConfig.enabled
      ? getNativeNpcBridge()?.engineFor(g.aiConfig.model.trim() || undefined, undefined, g.aiConfig.provider)
      : undefined;
    queueReply<NpcTurnResponse>(
      key,
      "free",
      prep.timing,
      (res, viewing) =>
        g.commitFreeMessageReply(characterId, prep.req, res, { suppressNotification: viewing }),
      respondOffline(prep.req),
      engine?.respond(prep.req),
    );
  }

  function handleAskQuickTopic(topicId: string) {
    const g = gameRef.current;
    const topic = quickTopicsCatalog.find((t) => t.id === topicId);
    if (!topic) return;
    const key = threadKey("detetive", topic.character);
    if (pendingCommittersRef.current.has(key)) return;
    const started = g.startQuickTopic(topicId);
    if (!started.ok) return;
    queueReply(
      key,
      "quick_topic",
      started.timing,
      (_, viewing) => g.finishQuickTopic(topicId, { suppressNotification: viewing }),
      null,
    );
  }

  function handleAttemptCheck(checkId: string, line: LineId) {
    const g = gameRef.current;
    const chk = checkMap[checkId];
    if (!chk) return;
    const key = threadKey(line, chk.character);
    if (pendingCommittersRef.current.has(key)) return;
    const started = g.startDialogueCheck(checkId, line);
    if (!started.ok) return;
    setActiveRoll(started.roll);
    queueReply(
      key,
      "check",
      started.timing,
      (_, viewing) => g.finishDialogueCheck(started.pending, { suppressNotification: viewing }),
      null,
    );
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
      applyStoredAiPrefs(loaded);
      lastAutosavedDay.current = loaded.day;
      lastPhaseKey.current = `${loaded.day}:${loaded.phaseIndex}`;
      sound.setVolumes(loaded.settings.sfxVol, loaded.settings.rainVol);
      setGame(loaded);
      if (!loaded.unlockedNpcs.has(selectedContactId)) {
        setSelectedContactId("helena");
      }
      resetWorkspace();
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
    applyStoredAiPrefs(saved);
    lastAutosavedDay.current = saved.day;
    lastPhaseKey.current = `${saved.day}:${saved.phaseIndex}`;
    sound.setVolumes(saved.settings.sfxVol, saved.settings.rainVol);
    setGame(saved);
    if (!saved.unlockedNpcs.has(selectedContactId)) {
      setSelectedContactId("helena");
    }
    resetWorkspace();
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
    setGame(applyStoredAiPrefs(new Game("forense")));
    setSaved(null);
    setSelectedContactId("helena");
    setShopTab("tools");
    refreshSlots();
    resetWorkspace();
    setActiveRoll(null);
    setEventResult("");
    setPanels([{ name: "Contrato", min: false, max: false }]);
    setFeedback("");
    render((n) => n + 1);
  }

  function askRestart() {
    setQuestion({
      title: "Recomeçar caso",
      text: "A investigação volta ao primeiro dia e todas as partidas salvas são apagadas, inclusive o salvamento automático.",
      confirm: "Apagar e recomeçar",
      run: restart,
    });
  }

  function advance() {
    setFlyout(null);
    if (pendingCommittersRef.current.size > 0) flushAllPendingReplies();
    game.advancePhase("Avanço de turno");
    update();
  }

  function openFile(request: Omit<FileRequest, "id">) {
    setHost(request.host);
    setFileRequest({ ...request, id: Date.now() });
    action("Arquivos");
  }

  function showDesktop() {
    const visible = panels.filter((p) => !p.min).map((p) => p.name);
    if (visible.length) {
      setPutAway(visible);
      setPanels((all) => all.map((p) => ({ ...p, min: true })));
    } else {
      setPanels((all) => all.map((p) => (putAway.includes(p.name) ? { ...p, min: false } : p)));
      setPutAway([]);
    }
  }

  function toggleFlyout(name: FlyoutName) {
    if (name === "avisos") setUnseen(0);
    setFlyout(flyout === name ? null : name);
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => {});
  }

  function toggleLarge() {
    game.settings.fontScale = game.settings.fontScale === "large" ? "normal" : "large";
    update();
  }

  function suspend() {
    setStartOpen(false);
    voiceEngine.stop();
    setLocked(true);
  }

  function action(name: App, op: Action = "focus") {
    setStartOpen(false);
    setFlyout(null);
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
      if (e.defaultPrevented || locked || document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") {
        setFlyout(null);
        setSwitching(null);
        setDrawer(false);
        setActiveRoll(null);
        return;
      }
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && !e.altKey && k === "s") {
        e.preventDefault();
        if (game.started) {
          checkpoint();
          setEventResult("Partida salva no Slot 1.");
        }
        return;
      }
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      if (k === "b") {
        e.preventDefault();
        if (startOpen) start.current?.focus();
        setStartOpen(!startOpen);
      } else if (k === "f") {
        e.preventDefault();
        toggleSidebar();
      } else if (k === "j") {
        e.preventDefault();
        const recent = switching?.apps ?? panels.map((p) => p.name).reverse();
        if (!recent.length) return;
        // With nothing on screen the first candidate is the last one used.
        const from = switching?.index ?? (active ? 0 : -1);
        const step = e.shiftKey ? recent.length - 1 : 1;
        setSwitching({ apps: recent, index: (from + step + recent.length) % recent.length });
      } else if (/^[0-9]$/.test(k)) {
        const target = baseApps[k === "0" ? 9 : Number(k) - 1];
        if (target) {
          e.preventDefault();
          action(target);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== "Alt" || !switching) return;
      e.preventDefault();
      setSwitching(null);
      action(switching.apps[switching.index]);
    };
    // The station has its own context menus; keep the browser's only for typing.
    const onContext = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.("input, textarea")) e.preventDefault();
    };
    const onDrag = (e: DragEvent) => e.preventDefault();
    addEventListener("keydown", onKey);
    addEventListener("keyup", onKeyUp);
    addEventListener("contextmenu", onContext);
    addEventListener("dragstart", onDrag);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("keyup", onKeyUp);
      removeEventListener("contextmenu", onContext);
      removeEventListener("dragstart", onDrag);
    };
  });

  const unreadCount = Object.entries(game.npcs).filter(
    ([id, st]) => game.unlockedNpcs.has(id as keyof typeof game.npcs) && st.unread,
  ).length;

  const ownedToolApps = toolApps.filter((appName) =>
    toolsCatalog.some((t) => t.appName === appName && game.ownedTools.has(t.id)),
  );

  const aiProvider = game.aiConfig.provider ?? defaultAiProvider;
  const aiModelOk = !game.aiConfig.model.trim() || isNpcModel(game.aiConfig.model.trim(), aiProvider);
  const aiKeyReady = Boolean(
    isApiKeyForProvider(loadStoredAiKey(), aiProvider) || bridge?.hasApiKey || bridge?.hasEnvKey,
  );
  const aiLive = Boolean(game.aiConfig.enabled && bridge && aiKeyReady && aiModelOk);

  const conversations: ConversationHost = {
    game,
    update,
    showPin,
    pendingReplies,
    send: handleSend,
    attempt: handleAttemptCheck,
  };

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
            restart={askRestart}
            advance={advance}
            update={update}
            openApp={(a) => action(a)}
            openConfig={() => setConfig("Conexão")}
          />
        );
      case "Mensagens":
        return (
          <CommsApp
            host={conversations}
            selectedId={selectedContactId}
            onSelectContact={setSelectedContactId}
            isWindowActive={active?.name === "Mensagens"}
            onAskQuickTopic={handleAskQuickTopic}
            openConfig={() => setConfig("Conexão")}
            openApp={(a) => action(a)}
          />
        );
      case "Acesso Remoto":
        return (
          <RemoteApp
            host={conversations}
            view={remoteView}
            setView={setRemoteView}
            isWindowActive={active?.name === "Acesso Remoto"}
            openApp={(a) => action(a)}
          />
        );
      case "Correio":
        return (
          <MailApp
            host={conversations}
            view={mailView}
            setView={setMailView}
            isWindowActive={active?.name === "Correio"}
          />
        );
      case "Navegador":
        return <BrowserApp game={game} update={update} openApp={(a) => action(a)} />;
      case "Arquivos":
        return (
          <FilesApp
            request={fileRequest}
            onRequest={() => setFileRequest(null)}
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
        return (
          <ClonadorApp
            game={game}
            update={update}
            openApp={(a) => action(a)}
            openDevice={openDevice}
          />
        );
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
            restart={askRestart}
          />
        );
    }
  }

  const badges: Partial<Record<App, string>> = {
    Mensagens: unreadCount > 0 ? String(unreadCount) : "",
    "Acesso Remoto": game.started && game.remoteUnread > 0 ? String(game.remoteUnread) : "",
    Correio: game.mailUnread > 0 ? String(game.mailUnread) : "",
    "Ficha RPG": game.skillPoints > 0 ? `+${game.skillPoints}` : "",
    Mural: game.solvedChapters.size > 0 ? `${game.solvedChapters.size}/6` : "",
  };
  const link = (name: App): AppLink => {
    const i = baseApps.indexOf(name as (typeof baseApps)[number]);
    return {
      name,
      keys: i >= 0 && i < 10 ? `Alt+${(i + 1) % 10}` : undefined,
      badge: badges[name] ?? "",
      open: panels.some((p) => p.name === name),
      current: active?.name === name,
      pulse: name === "Mensagens" && dockPulse,
    };
  };
  const baseLinks = baseApps.map(link);
  const toolLinks = ownedToolApps.map(link);

  const toggleCompact = () => setDeskPrefs({ compact: !prefs.compact });
  const station: Station = {
    open: panels.map((p) => p.name),
    focus: action,
    flux: sidebarOpen,
    toggleFlux: toggleSidebar,
    large: game.settings.fontScale === "large",
    toggleLarge,
    compact: prefs.compact,
    toggleCompact,
    toggleFullscreen,
    settings: () => setConfig("Aparência"),
    dialog: setDialog,
  };

  const deskIcons: DeskIcon[] = (["Arquivos", "Contrato", "Mural", "Navegador", "Terminal"] as const).map(
    (name) => ({ id: name, name, art: <AppIcon app={name} />, open: () => action(name) }),
  );
  if (game.started) {
    for (const note of game.machines["estacao-local"].state.work) {
      if (note.folder !== "Trabalho") continue;
      deskIcons.push({
        id: "work:" + note.id,
        name: note.name,
        art: <NoteArt />,
        open: () => openFile({ host: "estacao-local", key: "work:" + note.id }),
      });
    }
  }

  return (
    <StationContext.Provider value={station}>
    <main
      className={
        "desktop" +
        (prefs.compact ? " compact" : "") +
        (locked ? " locked" : "") +
        (sidebarOpen && !narrow ? " sidebar-open" : "") +
        (game.expurgoActive ? " expurgo-alert" : "") +
        (game.settings.fontScale === "large" ? " font-large" : "")
      }
    >
      <Harbor />
      {rainOn && <div className="wallpaper-rain" aria-hidden="true" />}
      {game.expurgoActive && <div className="expurgo-scanlines" aria-hidden="true" />}

      <DesktopIcons
        icons={deskIcons}
        sidebarOpen={sidebarOpen && !narrow}
        menu={
          <>
            <Item
              icon={<Icon app="nota" />}
              disabled={!game.started}
              onClick={() => openFile({ host: "estacao-local", create: true })}
            >
              Nova nota
            </Item>
            <hr />
            <Item icon={<Icon app="Terminal" />} keys="Alt+5" onClick={() => action("Terminal")}>
              Abrir Terminal
            </Item>
            <Item icon={<Icon app="olho" />} onClick={() => setConfig("Aparência")}>
              Aparência…
            </Item>
            <Item checked={rainOn} onClick={() => setRainOn(sound.toggleAmbient())}>
              Chuva
            </Item>
            <hr />
          </>
        }
      />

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

      {config && (
        <ConfigModal game={game} initial={config} onClose={() => setConfig(null)} update={update} />
      )}
      {dialog === "about" && <AboutDialog close={() => setDialog(null)} />}
      {dialog === "shortcuts" && <ShortcutsDialog close={() => setDialog(null)} />}
      {question && <MessageBox question={question} close={() => setQuestion(null)} />}

      {game.activeMonologue && !game.dailyModal && (
        <DialogWindow
          title="Monólogo Interno"
          icon={<Icon app="mente" />}
          className="scene-dialog monologue-modal dark-surface"
          close={() => {
            voiceEngine.stop();
            const id = game.activeMonologue!.id;
            game.activeMonologue = null;
            if (!game.queuedMonologues.includes(id)) game.queuedMonologues.unshift(id);
            update();
          }}
        >
            <div className="reel-scroll">
              <header className="reel-head">
                <div>
                  <span className="reel-kicker">{game.activeMonologue.kicker}</span>
                  <h2>{game.activeMonologue.title}</h2>
                </div>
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
        </DialogWindow>
      )}

      {eventResult && !game.activeEvent && (
        <div className="event-toast" role="status">
          <span className="event-toast-copy">
            <RichText text={eventResult} />
          </span>
          <button type="button" className="btn-ghost" onClick={() => setEventResult("")}>
            OK
          </button>
        </div>
      )}

      {game.activeEvent && !game.dailyModal && (
        <DialogWindow
          title="Evento em Santa Bruma"
          icon={<Waves />}
          className="scene-dialog event-modal dark-surface"
        >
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
        </DialogWindow>
      )}

      {game.dailyModal && (
        <DialogWindow
          title={`jornal-da-volta-dia-${game.dailyModal.day}.pdf`}
          label="Edição Matinal"
          icon={<Icon app="arquivoWeb" />}
          className="press-dialog"
          close={() => {
            game.dailyModal = null;
            update();
          }}
        >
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
        </DialogWindow>
      )}

      {game.started && !game.dailyModal && !game.activeEvent && !game.activeMonologue && (
        <NotificationStack
          notifications={toasts}
          onOpen={openToast}
          onDismiss={dismissToast}
          onPause={pauseToast}
        />
      )}

      {irisOpen && <InvestigatorDialog game={game} update={update} close={() => setIrisOpen(false)} />}

      {startOpen && (
        <StartMenu
          game={game}
          apps={[...baseLinks, ...toolLinks]}
          launch={(name) => action(name)}
          openFile={(key) => openFile({ host: "estacao-local", key })}
          suspend={suspend}
          trigger={start}
          close={() => setStartOpen(false)}
          commands={[
            ...(game.started
              ? [
                  { name: "Salvar partida", icon: <Icon app="salvar" />, keys: "Ctrl+S", run: () => {
                    checkpoint();
                    setEventResult("Partida salva no Slot 1.");
                  } },
                  ...(game.ending ? [] : [{ name: "Avançar turno", icon: <Icon app="passo" />, run: advance }]),
                ]
              : []),
            { name: "Fluxo Mental", icon: <Icon app="painel" />, keys: "Alt+F", checked: sidebarOpen, run: toggleSidebar },
            { name: "Layout compacto", icon: null, checked: prefs.compact, run: toggleCompact },
            { name: "Tela cheia", icon: null, run: toggleFullscreen },
            { name: "Atalhos do teclado", icon: null, run: () => setDialog("shortcuts") },
            { name: "Configurações", icon: <Icon app="config" />, run: () => setConfig("Aparência") },
          ]}
        />
      )}

      {flyout === "agenda" && (
        <Flyout name="agenda" label={`Dia ${game.day} de 7`} close={() => setFlyout(null)}>
          <AgendaFlyout game={game} advance={advance} />
        </Flyout>
      )}
      {flyout === "estado" && (
        <Flyout name="estado" label="Seu estado" close={() => setFlyout(null)}>
          <StatusFlyout game={game} />
        </Flyout>
      )}
      {flyout === "som" && (
        <Flyout name="som" label="Som" close={() => setFlyout(null)}>
          <SoundFlyout
            game={game}
            update={update}
            rain={rainOn}
            toggleRain={() => setRainOn(sound.toggleAmbient())}
          />
        </Flyout>
      )}
      {flyout === "avisos" && (
        <Flyout name="avisos" label="Avisos" close={() => setFlyout(null)}>
          <NoticesFlyout
            notices={notices}
            clear={() => setNotices([])}
            open={(notice) => {
              setFlyout(null);
              openToast(notice);
            }}
          />
        </Flyout>
      )}

      <Taskbar
        game={game}
        links={baseLinks}
        tools={toolLinks}
        launch={(name) => action(name)}
        minimize={(name) => action(name, "min")}
        close={(name) => action(name, "close")}
        start={{ open: startOpen, toggle: () => setStartOpen(!startOpen), ref: start }}
        flyout={flyout}
        toggleFlyout={toggleFlyout}
        aiLive={aiLive}
        openAi={() => setConfig("Conexão")}
        rain={rainOn}
        unseen={unseen}
        flux={sidebarOpen}
        toggleFlux={toggleSidebar}
        advance={advance}
        showDesktop={showDesktop}
      />
      {switching && (
        <Switcher
          apps={switching.apps}
          index={switching.index}
          pick={(name) => {
            setSwitching(null);
            action(name);
          }}
        />
      )}
      {locked && <LockScreen game={game} unlock={() => setLocked(false)} />}
      {booting && (
        <div className="boot" aria-hidden="true" onAnimationEnd={(e) => e.target === e.currentTarget && setBooting(false)}>
          <Waves />
          <span>BrumaOS</span>
        </div>
      )}
    </main>
    </StationContext.Provider>
  );
}

createRoot(document.getElementById("root")!).render(<Desktop />);
