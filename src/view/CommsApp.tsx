import React, { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "./icons";
import { listKeys } from "./Menu";
import type { CharacterId, DeviceId, Game, ReplyKind } from "../kernel";
import { charactersCatalog, devicesCatalog, dialogueChecksCatalog } from "../case/characters";
import { attributeMap, difficultyLabel, skillMap } from "../rpg/skills";
import { defaultOpenRouterModel, isNpcModel, isOpenRouterApiKey } from "../ai/npc-bridge-contract";
import { getNativeNpcBridge, subscribeNativeNpcBridge } from "./npc-bridge";
import { loadStoredOpenRouterKey } from "./openrouter-storage";
import { AudioMessageCard, VoicePlayButton } from "./VoiceControls";
import { voiceEngine } from "./voice-engine";

export type PendingReplyView = {
  statusText: string;
  shortStatus: string;
  onShift: boolean;
  kind: ReplyKind;
};

export function CommsApp({
  game,
  showPin,
  update,
  selectedId,
  onSelectContact,
  isWindowActive,
  pendingReplies,
  onSendFreeMessage,
  onAskQuickTopic,
  onAttemptCheck,
  openConfig,
}: {
  game: Game;
  showPin: (id: string) => void;
  update: () => void;
  selectedId: CharacterId;
  onSelectContact: (id: CharacterId) => void;
  isWindowActive: boolean;
  pendingReplies: Partial<Record<CharacterId, PendingReplyView>>;
  onSendFreeMessage: (characterId: CharacterId, text: string, spoofedSender?: string) => void;
  onAskQuickTopic: (topicId: string) => void;
  onAttemptCheck: (checkId: string, spoofActive: boolean) => void;
  openConfig?: () => void;
}) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const pane = useRef<HTMLElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const [showChecks, setShowChecks] = useState(true);
  const lastContact = useRef<CharacterId | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [spoofSender, setSpoofSender] = useState("");
  const bridge = useSyncExternalStore(subscribeNativeNpcBridge, getNativeNpcBridge);
  const lastNpcMsgByChar = useRef<Record<string, string>>({});

  const unlockedChars = charactersCatalog.filter((c) => game.unlockedNpcs.has(c.id));
  const activeNpc = unlockedChars.find((c) => c.id === selectedId) ?? unlockedChars[0];
  const runtime = game.npcs[activeNpc.id];
  const activePending = pendingReplies[activeNpc.id];
  const activeVoiceRecording = game.hasPendingVoiceFollowUp(activeNpc.id);
  const activeOnlineNow = activeNpc.activePhases.includes(game.phase);

  const identity = activeNpc.id + ":" + game.activeDevice;
  const draft = drafts[identity] ?? "";
  const setDraft = (text: string) => setDrafts((all) => ({ ...all, [identity]: text }));
  useLayoutEffect(() => {
    const log = thread.current!;
    // A newly selected conversation starts with its history. A new turn or
    // live typing status in the same conversation brings the bottom into view.
    log.scrollTop = lastContact.current === activeNpc.id ? log.scrollHeight : 0;
    lastContact.current = activeNpc.id;
  }, [activeNpc.id, runtime.messages.length, Boolean(activePending), activeVoiceRecording]);

  React.useEffect(() => {
    if (!isWindowActive) return;
    const npcMsgs = runtime.messages.filter((m) => m.from === "npc");
    const newest = npcMsgs[npcMsgs.length - 1];
    if (!newest) return;
    const prevId = lastNpcMsgByChar.current[activeNpc.id];
    lastNpcMsgByChar.current[activeNpc.id] = newest.id;
    // Skip initial mount/first view so switching contacts doesn't blast old history
    if (!prevId || prevId === newest.id) return;
    if (!game.settings.autoPlayVoice || !newest.audioId) return;
    void voiceEngine.playClip(newest.audioId, activeNpc.name, { auto: true });
  }, [activeNpc.id, activeNpc.name, game.settings.autoPlayVoice, isWindowActive, runtime.messages.length]);

  useLayoutEffect(() => {
    let wasSmall: boolean | undefined;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      const small = width < 460 || height < 450;
      if (small !== wasSmall) setShowChecks(!small);
      wasSmall = small;
    });
    observer.observe(pane.current!);
    return () => observer.disconnect();
  }, []);

  const charChecks = dialogueChecksCatalog.filter(
    (chk) =>
      chk.character === activeNpc.id &&
      (!chk.archetypeOnly || chk.archetypeOnly === game.archetype) &&
      (!chk.requiresClue || game.discoveredClues.has(chk.requiresClue)) &&
      (!chk.requiresDevice || game.activeDevice === chk.requiresDevice),
  );
  const quickTopics = runtime.blocked ? [] : game.getQuickTopics(activeNpc.id);

  const activeModel = game.aiConfig.model.trim() || bridge?.model || defaultOpenRouterModel;
  const hasKey = Boolean(
    isOpenRouterApiKey(loadStoredOpenRouterKey()) || bridge?.hasApiKey || bridge?.hasEnvKey,
  );
  const aiLive = Boolean(game.aiConfig.enabled && bridge && hasKey && isNpcModel(activeModel));

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim() || activePending || runtime.blocked) return;
    input.current?.focus();
    const text = draft;
    setDraft("");
    onSendFreeMessage(
      activeNpc.id,
      text,
      game.ownedTools.has("correio") && spoofSender ? spoofSender : undefined,
    );
  }

  return (
    <div className="noir-app comms-app">
      <div className="device-bar" onKeyDown={listKeys} role="region" aria-label="Dispositivo ativo">
        <span className="device-label">Enviar como</span>
        {devicesCatalog
          .filter((d) => game.unlockedDevices.has(d.id))
          .map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={game.activeDevice === d.id}
              className={"device-pill" + (game.activeDevice === d.id ? " active" : "")}
              onClick={() => {
                game.activeDevice = d.id as DeviceId;
                update();
              }}
              title={d.description}
            >
              <Icon app={d.id === "detetive" || d.id === "mauro_session" ? "Terminal" : "celular"} />
              <span>
                <strong>{d.label}</strong>
                <small>{d.badge}</small>
              </span>
            </button>
          ))}
        {openConfig && (
          <button
            type="button"
            className={"comms-ai-pill" + (aiLive ? " live" : "")}
            title="Configurar OpenRouter API Key e Modelo"
            onClick={openConfig}
          >
            <Icon app="config" />
            <span>{aiLive ? activeModel.split("/").pop() : "IA offline"}</span>
          </button>
        )}
      </div>

      <div className="comms-split">
        <aside className="contact-list" aria-label="Contatos" onKeyDown={listKeys}>
          {unlockedChars.map((c) => {
            const st = game.npcs[c.id];
            const hasDraft = drafts[c.id + ":" + game.activeDevice]?.trim();
            const onlineNow = c.activePhases.includes(game.phase);
            const pending = pendingReplies[c.id];
            const recordingVoice = game.hasPendingVoiceFollowUp(c.id);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === activeNpc.id}
                className={
                  "contact-row" +
                  (c.id === activeNpc.id ? " active" : "") +
                  (st.unread ? " has-unread" : "")
                }
                onClick={() => {
                  onSelectContact(c.id);
                  st.unread = false;
                  update();
                }}
              >
                <img
                  className="contact-portrait"
                  src={`./assets/portrait_${c.id}.jpg`}
                  alt=""
                />
                <div className="contact-meta">
                  <strong>{c.name}</strong>
                  {pending ? (
                    <small className="live-status">{pending.shortStatus}</small>
                  ) : recordingVoice ? (
                    <small className="live-status">Gravando áudio…</small>
                  ) : hasDraft && c.id !== activeNpc.id ? (
                    <small className="draft-label">Rascunho</small>
                  ) : (
                    <small>
                      {c.channel === "email"
                        ? "E-mail"
                        : c.channel[0].toUpperCase() + c.channel.slice(1)}{" "}
                      / {onlineNow ? "Ativo agora" : c.activePhases.join(", ")}
                    </small>
                  )}
                </div>
                {st.unread && <i className="unread" aria-label="Não lida" />}
              </button>
            );
          })}
        </aside>

        <section ref={pane} className="thread-pane" aria-label={`Conversa com ${activeNpc.name}`}>
          <div className="thread-header">
            <div className="thread-id-row">
              <img
                className="hero-portrait"
                src={`./assets/portrait_${activeNpc.id}.jpg`}
                alt={activeNpc.name}
              />
              <div>
                <h3>{activeNpc.name}</h3>
                <small>
                  {activeNpc.role}
                  <br />
                  {activeNpc.handle}
                </small>
              </div>
            </div>
            <div className="npc-state-tags">
              {runtime.blocked ? (
                <span className="pill danger">Linha encerrada</span>
              ) : (
                <>
                  <span className="pill">Confiança {runtime.trust}</span>
                  <span className="pill warn">Suspeita {runtime.suspicion}</span>
                  <span className={"shift-pill " + (activeOnlineNow ? "online" : "offshift")}>
                    {activeOnlineNow ? "Ativo agora" : "Fora do turno · resposta mais lenta"}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="thread-messages" ref={thread} tabIndex={0} aria-label="Histórico">
            {runtime.messages.map((m, idx) => {
              const pinId = `chat_${activeNpc.id}_${m.id}`;
              const pinned = game.pinCards.some((card) => card.id === pinId);
              const isArchived =
                m.from === "lia_past" || m.time.startsWith("Dia -") || m.time.includes("atrás");
              const prev = idx > 0 ? runtime.messages[idx - 1] : null;
              const prevArchived = Boolean(
                prev &&
                  (prev.from === "lia_past" ||
                    prev.time.startsWith("Dia -") ||
                    prev.time.includes("atrás")),
              );
              const showArchiveStart = isArchived && !prevArchived;
              const showLiveStart = !isArchived && prevArchived;
              const cleanText = m.text.replace(
                /^\[Histórico do Celular de Lia\]\s*(?:[^:]{1,24}:\s*)?/i,
                "",
              );
              const canSpeak = m.from === "npc" || m.from === "lia_past";
              return (
                <React.Fragment key={m.id}>
                  {showArchiveStart && (
                    <div className="thread-divider archived" role="separator">
                      <span>Histórico recuperado · Celular de Lia</span>
                    </div>
                  )}
                  {showLiveStart && (
                    <div className="thread-divider" role="separator">
                      <span>Conversa atual</span>
                    </div>
                  )}
                  <article
                    className={
                      "msg-bubble " +
                      m.from +
                      (isArchived ? " archived" : "") +
                      (m.isVoiceNote ? " is-voice-note" : "")
                    }
                  >
                    <div className="msg-top">
                      <span className="msg-sender">
                        <strong>
                          {m.from === "player"
                            ? "Você"
                            : m.from === "lia_past"
                              ? "Lia Vidal"
                              : activeNpc.name}
                        </strong>
                        {m.from === "player" && m.spoofedSender && (
                          <span className="msg-origin spoof">como {m.spoofedSender}</span>
                        )}
                        {m.from === "player" && !m.spoofedSender && (
                          <span className="msg-origin">
                            via {devicesCatalog.find((d) => d.id === m.device)?.label}
                          </span>
                        )}
                      </span>
                      <span className="msg-top-right">
                        {canSpeak && !m.isVoiceNote && m.audioId && (
                          <VoicePlayButton
                            clipId={m.audioId}
                            compact
                            label={m.from === "lia_past" ? "Lia Vidal" : activeNpc.name}
                          />
                        )}
                        <small>{m.time}</small>
                      </span>
                    </div>
                    {m.roll && (
                      <div className={"roll-tag " + (m.roll.success ? "ok" : "fail")}>
                        2d6 [{m.roll.d1}+{m.roll.d2}] + {m.roll.total - m.roll.d1 - m.roll.d2} ={" "}
                        <strong>{m.roll.total}</strong> / {m.roll.target} —{" "}
                        {m.roll.outcome}
                      </div>
                    )}
                    {m.isVoiceNote && m.audioId ? (
                      <AudioMessageCard
                        clipId={m.audioId}
                        title={m.audioLabel ?? `Nota de Voz · ${activeNpc.name}`}
                        durationLabel={m.audioDuration}
                        speakerColor={m.from === "lia_past" ? "#6cb4d8" : activeNpc.avatarColor}
                        transcript={cleanText}
                      />
                    ) : (
                      <p>
                        {cleanText.split(/(`[^`]+`)/g).map((part, i) =>
                          part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
                            <code key={i} className="msg-inline-code">
                              {part.slice(1, -1)}
                            </code>
                          ) : (
                            part
                          ),
                        )}
                      </p>
                    )}
                    {m.moodCue && <em className="mood-cue">Leitura — {m.moodCue}</em>}
                    {m.from === "npc" && (
                      <button
                        type="button"
                        className="pin-action"
                        onClick={() => {
                          if (pinned) return showPin(pinId);
                          game.pinCard({
                            id: pinId,
                            title: `Fala: ${activeNpc.name}`,
                            source: m.time,
                            excerpt: cleanText.slice(0, 170),
                            category: "chat",
                          });
                          update();
                        }}
                      >
                        <Icon app={pinned ? "marca" : "fixar"} />
                        {pinned ? "Ver no Mural" : "Fixar fala no Mural"}
                      </button>
                    )}
                  </article>
                </React.Fragment>
              );
            })}
            {(activePending || activeVoiceRecording) && (
              <div
                className={
                  "typing-indicator" + (activePending && !activePending.onShift ? " offshift" : "")
                }
                role="status"
                aria-live="polite"
              >
                <span className="typing-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>
                  {activePending
                    ? activePending.statusText
                    : `${activeNpc.name.split(" ")[0]} está gravando um áudio…`}
                </span>
              </div>
            )}
          </div>

          {!runtime.blocked && charChecks.length > 0 && (
            <div className="checks-drawer">
              <button
                className="checks-title"
                aria-expanded={showChecks}
                onClick={() => setShowChecks(!showChecks)}
              >
                <Icon app="seta" />
                <span>Manobras de habilidade ({charChecks.length})</span>
                <small className="checks-sub">rolagem 2d6</small>
              </button>
              {showChecks && (
                <div className="checks-list">
                  {charChecks.map((chk, idx) => {
                    const info = game.getCheckModifiers(chk.id, !!spoofSender);
                    const sdef = skillMap[chk.skill];
                    const color = attributeMap[sdef.attribute].color;
                    const cleanLabel = chk.label.replace(/^\[[^\]]+\]\s*/, "");
                    return (
                      <div key={chk.id} className={"check-card " + chk.kind}>
                        <button
                          type="button"
                          disabled={info.completed || info.locked || Boolean(activePending)}
                          className={
                            "check-btn " +
                            chk.kind +
                            (info.completed ? " won" : info.locked ? " locked" : "")
                          }
                          style={{ ["--check-ink" as string]: color }}
                          onClick={() => onAttemptCheck(chk.id, !!spoofSender)}
                        >
                          <span className="check-num">{idx + 1}.</span>
                          <span className="check-main">
                            <span className="check-header">
                              <span className="check-meta">
                                <span className="check-skill" style={{ color }}>
                                  {sdef.name}
                                </span>
                                <span className="check-diff">
                                  {difficultyLabel(chk.target)} ({chk.target})
                                </span>
                                {chk.kind === "red" && (
                                  <span className="check-flag red">Teste único</span>
                                )}
                                {chk.archetypeOnly && (
                                  <span className="check-flag arch">✦ Perfil exclusivo</span>
                                )}
                              </span>
                              <span
                                className={
                                  "check-chance" +
                                  (info.completed ? " won" : info.locked ? " locked" : "")
                                }
                              >
                                {info.completed
                                  ? "Vencido"
                                  : info.locked
                                    ? chk.kind === "red"
                                      ? "Perdido"
                                      : "Travado"
                                    : `${info.chance}%`}
                              </span>
                            </span>
                            <span className="check-label">{cleanLabel}</span>
                            {info.locked && chk.kind === "white" && (
                              <span className="check-lock-hint">
                                Suba {sdef.name} ou descubra uma nova pista para tentar novamente.
                              </span>
                            )}
                            {info.modifiers.length > 0 && !info.completed && (
                              <span className="mod-list">
                                {info.modifiers
                                  .map(
                                    (mod) =>
                                      `${mod.value > 0 ? `+${mod.value}` : mod.value} ${mod.label.replace(/`/g, "")}`,
                                  )
                                  .join("  /  ")}
                              </span>
                            )}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {quickTopics.length > 0 && (
            <div className="quick-topics-row" role="group" aria-label="Perguntas rápidas dubladas">
              <span className="qt-label">Perguntar:</span>
              {quickTopics.map((qt) => (
                <button
                  key={qt.id}
                  type="button"
                  className="quick-topic-chip"
                  disabled={Boolean(activePending)}
                  onClick={() => onAskQuickTopic(qt.id)}
                >
                  <Icon app="voz" />
                  <span>{qt.label}</span>
                </button>
              ))}
            </div>
          )}

          {!runtime.blocked && (
            <form className="compose-bar" onSubmit={handleSend}>
              {game.ownedTools.has("correio") && (
                <select
                  aria-label="Forjar remetente"
                  value={spoofSender}
                  onChange={(e) => setSpoofSender(e.target.value)}
                >
                  <option value="">Remetente normal</option>
                  <option value="compliance@linhaclara.sb">Forjar: compliance@linhaclara.sb</option>
                  <option value="cviana@linhaclara.sb">Forjar: cviana@linhaclara.sb</option>
                  <option value="helena.prado@jornaldavolta.sb">
                    Forjar: helena.prado@jornaldavolta.sb
                  </option>
                </select>
              )}
              <input
                type="text"
                ref={input}
                aria-label={`Mensagem para ${activeNpc.name}`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Mensagem para ${activeNpc.name.split(" ")[0]}…`}
              />
              <button
                type="submit"
                className="btn-accent"
                disabled={Boolean(activePending) || !draft.trim()}
              >
                {activePending ? "…" : "Enviar"} <Icon app="enviar" />
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
