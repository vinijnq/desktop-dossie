import React, { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "./icons";
import { listKeys } from "./Menu";
import type { CharacterId, DeviceId, Game, RollResult } from "../kernel";
import { charactersCatalog, devicesCatalog, dialogueChecksCatalog } from "../case/characters";
import { attributeMap, difficultyLabel, skillMap } from "../rpg/skills";
import { defaultOpenRouterModel, isNpcModel, isOpenRouterApiKey } from "../ai/npc-bridge-contract";
import { getNativeNpcBridge, subscribeNativeNpcBridge } from "./npc-bridge";
import { loadStoredOpenRouterKey } from "./openrouter-storage";

export function CommsApp({
  game,
  showPin,
  update,
  onRoll,
  openConfig,
}: {
  game: Game;
  showPin: (id: string) => void;
  update: () => void;
  onRoll?: (roll: RollResult) => void;
  openConfig?: () => void;
}) {
  const [selectedId, setSelectedId] = useState<CharacterId>("helena");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const pane = useRef<HTMLElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const [showChecks, setShowChecks] = useState(true);
  const lastContact = useRef<CharacterId | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [spoofSender, setSpoofSender] = useState("");
  const [sending, setSending] = useState(false);
  const bridge = useSyncExternalStore(subscribeNativeNpcBridge, getNativeNpcBridge);

  const unlockedChars = charactersCatalog.filter((c) => game.unlockedNpcs.has(c.id));
  const activeNpc = unlockedChars.find((c) => c.id === selectedId) ?? unlockedChars[0];
  const runtime = game.npcs[activeNpc.id];

  const identity = activeNpc.id + ":" + game.activeDevice;
  const draft = drafts[identity] ?? "";
  const setDraft = (text: string) => setDrafts((all) => ({ ...all, [identity]: text }));
  useLayoutEffect(() => {
    const log = thread.current!;
    // A newly selected conversation starts with its history. A new turn in
    // the same conversation brings the reply into view.
    log.scrollTop = lastContact.current === activeNpc.id ? log.scrollHeight : 0;
    lastContact.current = activeNpc.id;
  }, [activeNpc.id, runtime.messages.length]);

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
      (!chk.requiresClue || game.discoveredClues.has(chk.requiresClue)) &&
      (!chk.requiresDevice || game.activeDevice === chk.requiresDevice),
  );

  const activeModel = game.aiConfig.model.trim() || bridge?.model || defaultOpenRouterModel;
  const hasKey = Boolean(
    isOpenRouterApiKey(loadStoredOpenRouterKey()) || bridge?.hasApiKey || bridge?.hasEnvKey,
  );
  const aiLive = Boolean(game.aiConfig.enabled && bridge && hasKey && isNpcModel(activeModel));

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim() || sending || runtime.blocked) return;
    input.current?.focus();
    setSending(true);
    const text = draft;
    setDraft("");
    const engine = game.aiConfig.enabled
      ? getNativeNpcBridge()?.engineFor(game.aiConfig.model.trim() || undefined)
      : undefined;
    try {
      await game.sendFreeMessage(activeNpc.id, text, {
        spoofedSender: game.ownedTools.has("correio") && spoofSender ? spoofSender : undefined,
        engine,
      });
    } finally {
      setSending(false);
      update();
    }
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
            <span>{aiLive ? activeModel.split("/").pop() : "IA: Offline"}</span>
          </button>
        )}
      </div>

      <div className="comms-split">
        <aside className="contact-list" aria-label="Contatos" onKeyDown={listKeys}>
          {unlockedChars.map((c) => {
            const st = game.npcs[c.id];
            const hasDraft = drafts[c.id + ":" + game.activeDevice]?.trim();
            const onlineNow = c.activePhases.includes(game.phase);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === activeNpc.id}
                className={"contact-row" + (c.id === activeNpc.id ? " active" : "")}
                onClick={() => {
                  setSelectedId(c.id);
                  st.unread = false;
                  update();
                }}
              >
                <img
                  className="contact-portrait"
                  src={`./assets/portrait_${c.id}.jpg`}
                  alt=""
                  style={{ borderColor: c.avatarColor }}
                />
                <div className="contact-meta">
                  <strong>{c.name}</strong>
                  {hasDraft && c.id !== activeNpc.id ? (
                    <small className="draft-label">Rascunho</small>
                  ) : (
                    <small>
                      {c.channel === "email"
                        ? "E-mail"
                        : c.channel[0].toUpperCase() + c.channel.slice(1)}{" "}
                      · {onlineNow ? "Ativo agora" : c.activePhases.join("/")}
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
                style={{ borderColor: activeNpc.avatarColor }}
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
                </>
              )}
            </div>
          </div>

          <div className="thread-messages" ref={thread} tabIndex={0} aria-label="Histórico">
            {runtime.messages.map((m) => {
              const pinId = `chat_${activeNpc.id}_${m.id}`;
              const pinned = game.pinCards.some((card) => card.id === pinId);
              return (
                <article key={m.id} className={"msg-bubble " + m.from}>
                  <div className="msg-top">
                    <strong>
                      {m.from === "player"
                        ? m.spoofedSender
                          ? `Você [FORJADO: ${m.spoofedSender}]`
                          : `Você (${devicesCatalog.find((d) => d.id === m.device)?.label})`
                        : m.from === "lia_past"
                          ? "Lia Vidal (Histórico)"
                          : activeNpc.name}
                    </strong>
                    <small>{m.time}</small>
                  </div>
                  {m.roll && (
                    <div className={"roll-tag " + (m.roll.success ? "ok" : "fail")}>
                      2d6 [{m.roll.d1}+{m.roll.d2}] + {m.roll.total - m.roll.d1 - m.roll.d2} ={" "}
                      <strong>{m.roll.total}</strong> / {m.roll.target} · {m.roll.outcome.toUpperCase()}
                    </div>
                  )}
                  <p>{m.text}</p>
                  {m.moodCue && <em className="mood-cue">Leitura: {m.moodCue}</em>}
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
                          excerpt: m.text.slice(0, 170),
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
              );
            })}
          </div>

          {!runtime.blocked && charChecks.length > 0 && (
            <div className="checks-drawer">
              <button
                className="checks-title"
                aria-expanded={showChecks}
                onClick={() => setShowChecks(!showChecks)}
              >
                <Icon app="seta" />
                Manobras de habilidade ({charChecks.length}) · 2d6
              </button>
              {showChecks &&
                charChecks.map((chk) => {
                  const info = game.getCheckModifiers(chk.id, !!spoofSender);
                  const sdef = skillMap[chk.skill];
                  const color = attributeMap[sdef.attribute].color;
                  return (
                    <div key={chk.id} className={"check-card " + chk.kind}>
                      <button
                        type="button"
                        disabled={info.completed || info.locked}
                        className={"check-btn " + chk.kind}
                        onClick={() => {
                          const res = game.attemptDialogueCheck(chk.id, !!spoofSender);
                          if (res.roll && onRoll) onRoll(res.roll);
                          update();
                        }}
                      >
                        <span className="check-skill" style={{ color }}>
                          {sdef.name} · {difficultyLabel(chk.target)} ({chk.target})
                        </span>
                        <span className="check-chance">
                          {info.completed
                            ? "VENCIDO"
                            : info.locked
                              ? chk.kind === "red"
                                ? "PERDIDO"
                                : "TRAVADO (suba skill ou ache pista)"
                              : `${info.chance}%`}
                        </span>
                        <span className="check-label">{chk.label}</span>
                      </button>
                      {info.modifiers.length > 0 && !info.completed && (
                        <div className="mod-list">
                          {info.modifiers.map((mod, idx) => (
                            <span key={idx} className="mod-chip">
                              {mod.value > 0 ? `+${mod.value}` : mod.value} {mod.label}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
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
              <button type="submit" className="btn-accent" disabled={sending || !draft.trim()}>
                {sending ? "…" : "Enviar"} <Icon app="enviar" />
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
