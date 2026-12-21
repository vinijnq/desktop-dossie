import React, { useState } from "react";
import type { CharacterId, DeviceId, Game, RollResult } from "../kernel";
import {
  charactersCatalog,
  devicesCatalog,
  dialogueChecksCatalog,
} from "../case/characters";
import { attributeMap, difficultyLabel, skillMap } from "../rpg/skills";
import type { NpcEngine } from "../ai/npc-contracts";

declare global {
  interface Window {
    __dossieNpcBridge?: NpcEngine;
  }
}

export function CommsApp({
  game,
  update,
  onRoll,
}: {
  game: Game;
  update: () => void;
  onRoll?: (roll: RollResult) => void;
}) {
  const [selectedId, setSelectedId] = useState<CharacterId>("helena");
  const [draft, setDraft] = useState("");
  const [spoofSender, setSpoofSender] = useState("");
  const [sending, setSending] = useState(false);

  const unlockedChars = charactersCatalog.filter((c) => game.unlockedNpcs.has(c.id));
  const activeNpc =
    unlockedChars.find((c) => c.id === selectedId) ?? unlockedChars[0];
  const runtime = game.npcs[activeNpc.id];

  const charChecks = dialogueChecksCatalog.filter(
    (chk) =>
      chk.character === activeNpc.id &&
      (!chk.requiresClue || game.discoveredClues.has(chk.requiresClue)) &&
      (!chk.requiresDevice || game.activeDevice === chk.requiresDevice),
  );

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim() || sending || runtime.blocked) return;
    setSending(true);
    const text = draft;
    setDraft("");
    const engine =
      game.aiConfig.enabled && typeof window !== "undefined" && window.__dossieNpcBridge
        ? window.__dossieNpcBridge
        : undefined;
    await game.sendFreeMessage(activeNpc.id, text, {
      spoofedSender:
        game.ownedTools.has("correio") && spoofSender ? spoofSender : undefined,
      engine,
    });
    setSending(false);
    update();
  }

  return (
    <div className="noir-app comms-app">
      <div className="device-bar" role="region" aria-label="Dispositivo ativo">
        <span className="device-label">Identidade / Aparelho:</span>
        {devicesCatalog
          .filter((d) => game.unlockedDevices.has(d.id))
          .map((d) => (
            <button
              key={d.id}
              type="button"
              className={"device-pill" + (game.activeDevice === d.id ? " active" : "")}
              onClick={() => {
                game.activeDevice = d.id as DeviceId;
                update();
              }}
              title={d.description}
            >
              <strong>{d.label}</strong>
              <small>{d.badge}</small>
            </button>
          ))}
      </div>

      <div className="comms-split">
        <aside className="contact-list" aria-label="Contatos">
          {unlockedChars.map((c) => {
            const st = game.npcs[c.id];
            const onlineNow = c.activePhases.includes(game.phase);
            return (
              <button
                key={c.id}
                type="button"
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
                  alt={c.name}
                  style={{ borderColor: c.avatarColor }}
                />
                <div className="contact-meta">
                  <strong>
                    {c.name} {st.unread ? "•" : ""}
                  </strong>
                  <small>
                    {c.channel.toUpperCase()} · {onlineNow ? "Ativo agora" : c.activePhases.join("/")}
                  </small>
                </div>
              </button>
            );
          })}
        </aside>

        <section className="thread-pane" aria-label={`Conversa com ${activeNpc.name}`}>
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
                  {activeNpc.role} · {activeNpc.handle}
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

          <div className="thread-messages">
            {runtime.messages.map((m) => (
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
                    <strong>{m.roll.total}</strong> / {m.roll.target} ·{" "}
                    {m.roll.outcome.toUpperCase()}
                  </div>
                )}
                <p>{m.text}</p>
                {m.moodCue && <em className="mood-cue">Leitura: {m.moodCue}</em>}
                {m.from === "npc" && (
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => {
                      game.pinCard({
                        id: `chat_${activeNpc.id}_${m.id}`,
                        title: `Fala: ${activeNpc.name}`,
                        source: m.time,
                        excerpt: m.text.slice(0, 170),
                        category: "chat",
                      });
                      update();
                    }}
                  >
                    Fixar fala no Mural
                  </button>
                )}
              </article>
            ))}
          </div>

          {!runtime.blocked && charChecks.length > 0 && (
            <div className="checks-drawer">
              <div className="checks-title">Manobras de Habilidade (2d6 · Disco RPG)</div>
              {charChecks.map((chk) => {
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
                  <option value="helena.prado@jornaldavolta.sb">Forjar: helena.prado@jornaldavolta.sb</option>
                </select>
              )}
              <input
                type="text"
                aria-label={`Mensagem para ${activeNpc.name}`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Escrever livremente para ${activeNpc.name.split(" ")[0]}...`}
              />
              <button type="submit" className="btn-accent" disabled={sending || !draft.trim()}>
                {sending ? "..." : "Enviar"}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
