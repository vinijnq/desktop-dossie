import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { maxNpcMessageChars } from "../ai/npc-bridge-contract";
import { Icon } from "./icons";
import type { CharacterId, ChatMessage, Game, LineId, ReplyKind } from "../kernel";
import { characterMap } from "../case/characters";
import { lineContact, lineLabel, threadKey } from "../case/devices";
import { attributeMap, difficultyLabel, skillMap } from "../rpg/skills";
import { AudioMessageCard, VoicePlayButton } from "./VoiceControls";
import { voiceEngine } from "./voice-engine";

export type PendingReplyView = {
  statusText: string;
  shortStatus: string;
  onShift: boolean;
  kind: ReplyKind;
};

// Shared by every app that talks to people. Replies are tracked per thread:
// the same contact can be answering two lines at once.
export type ConversationHost = {
  game: Game;
  update: () => void;
  showPin: (id: string) => void;
  pendingReplies: Record<string, PendingReplyView>;
  send: (line: LineId, characterId: CharacterId, text: string, subject?: string) => void;
  attempt: (checkId: string, line: LineId) => void;
};

export const portrait = (id: CharacterId) => `./assets/portrait_${id}.jpg`;
export const plainText = (text: string) => text.replace(/`/g, "");

export function useDrafts() {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  return {
    drafts,
    setDraft: (key: string, text: string) => setDrafts((all) => ({ ...all, [key]: text })),
  };
}

export function MessageText({ text }: { text: string }) {
  return (
    <p>
      {text.split(/(`[^`]+`)/g).map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
          <code key={i} className="msg-inline-code">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </p>
  );
}

export function RollTag({ roll }: { roll: NonNullable<ChatMessage["roll"]> }) {
  return (
    <div className={"roll-tag " + (roll.success ? "ok" : "fail")}>
      2d6 [{roll.d1}+{roll.d2}] + {roll.total - roll.d1 - roll.d2} = <strong>{roll.total}</strong> /{" "}
      {roll.target}, {roll.outcome}
    </div>
  );
}

export function PinMessage({
  host: { game, update, showPin },
  characterId,
  message,
}: {
  host: ConversationHost;
  characterId: CharacterId;
  message: ChatMessage;
}) {
  const pinId = `chat_${characterId}_${message.id}`;
  const pinned = game.pinCards.some((card) => card.id === pinId);
  return (
    <button
      type="button"
      className="pin-action"
      onClick={() => {
        if (pinned) return showPin(pinId);
        game.pinCard({
          id: pinId,
          title: `Fala: ${characterMap[characterId].name}`,
          source: message.time,
          excerpt: message.text.slice(0, 170),
          category: "chat",
        });
        update();
      }}
    >
      <Icon app={pinned ? "marca" : "fixar"} />
      {pinned ? "Ver no Mural" : "Fixar fala no Mural"}
    </button>
  );
}

// Opens at the last message, follows new ones, and reads fresh replies aloud.
export function useThreadScroll(
  game: Game,
  key: string,
  messages: readonly ChatMessage[],
  characterId: CharacterId,
  visible: boolean,
  waiting: boolean,
) {
  const log = useRef<HTMLDivElement>(null);
  const heard = useRef<Record<string, string>>({});
  useLayoutEffect(() => {
    const node = log.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [key, messages.length, waiting]);
  useEffect(() => {
    if (!visible) return;
    const newest = messages.findLast((m) => m.from === "npc");
    if (!newest) return;
    const previous = heard.current[key];
    heard.current[key] = newest.id;
    if (!previous || previous === newest.id) return;
    if (!game.settings.autoPlayVoice || !newest.audioId) return;
    void voiceEngine.playClip(newest.audioId, characterMap[characterId].name, { auto: true });
  }, [key, characterId, game.settings.autoPlayVoice, visible, messages.length]);
  return log;
}

export function MessageLog({
  host,
  line,
  characterId,
  visible,
  empty,
}: {
  host: ConversationHost;
  line: LineId;
  characterId: CharacterId;
  visible: boolean;
  empty?: React.ReactNode;
}) {
  const { game, pendingReplies } = host;
  const npc = characterMap[characterId];
  const key = threadKey(line, characterId);
  const { messages } = game.thread(line, characterId);
  const pending = pendingReplies[key];
  const recording = line === "detetive" && game.hasPendingVoiceFollowUp(characterId);
  const contact = lineContact(line, characterId);
  const name = contact?.savedAs ?? npc.name;
  const log = useThreadScroll(game, key, messages, characterId, visible, Boolean(pending) || recording);
  const firstMine = messages.findIndex((m) => m.from === "player");

  return (
    <div className="thread-messages" ref={log} tabIndex={0} aria-label="Histórico">
      {!messages.length && empty}
      {messages.map((m, idx) => {
        if (m.from === "system") {
          return (
            <div className="thread-divider closed" role="separator" key={m.id}>
              <span>{m.text}</span>
            </div>
          );
        }
        const speaker =
          m.from === "npc" ? name : m.from === "owner" ? contact?.speakAs ?? "Você" : contact ? `Você, como ${contact.speakAs}` : "Você";
        return (
          <React.Fragment key={m.id}>
            {contact && idx === firstMine && (
              <div className="thread-divider" role="separator">
                <span>Daqui em diante, é você quem escreve</span>
              </div>
            )}
            <article
              className={
                "msg-bubble " + m.from + (m.isVoiceNote ? " is-voice-note" : "")
              }
            >
              <div className="msg-top">
                <strong className="msg-sender">{speaker}</strong>
                <span className="msg-top-right">
                  {m.from !== "player" && !m.isVoiceNote && m.audioId && (
                    <VoicePlayButton clipId={m.audioId} compact label={speaker} />
                  )}
                  <small>{m.time}</small>
                </span>
              </div>
              {m.roll && <RollTag roll={m.roll} />}
              {m.isVoiceNote && m.audioId ? (
                <AudioMessageCard
                  clipId={m.audioId}
                  title={m.audioLabel ?? `Nota de Voz · ${name}`}
                  durationLabel={m.audioDuration}
                  speakerColor={m.from === "owner" ? "#6cb4d8" : npc.avatarColor}
                  transcript={m.text}
                />
              ) : (
                <MessageText text={m.text} />
              )}
              {m.moodCue && <em className="mood-cue">{m.moodCue}</em>}
              {m.from === "npc" && <PinMessage host={host} characterId={characterId} message={m} />}
            </article>
          </React.Fragment>
        );
      })}
      {(pending || recording) && (
        <div
          className={"typing-indicator" + (pending && !pending.onShift ? " offshift" : "")}
          role="status"
          aria-live="polite"
        >
          <span className="typing-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>
            {pending ? pending.statusText : `${npc.name.split(" ")[0]} está gravando um áudio…`}
          </span>
        </div>
      )}
    </div>
  );
}

export function ChecksDrawer({
  host: { game, attempt, pendingReplies },
  line,
  characterId,
}: {
  host: ConversationHost;
  line: LineId;
  characterId: CharacterId;
}) {
  const drawer = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true);
  const checks = game.thread(line, characterId).blocked ? [] : game.checksOn(line, characterId);
  const shown = checks.length > 0;
  useLayoutEffect(() => {
    const pane = drawer.current?.parentElement;
    if (!pane) return;
    let wasSmall: boolean | undefined;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      const small = pane.classList.contains("cover-panel")
        ? width > 330
        : width < 460 || height < 450;
      if (small !== wasSmall) setOpen(!small);
      wasSmall = small;
    });
    observer.observe(pane);
    return () => observer.disconnect();
  }, [shown]);
  if (!shown) return null;
  const waiting = Boolean(pendingReplies[threadKey(line, characterId)]);

  return (
    <div className="checks-drawer" ref={drawer}>
      <button
        type="button"
        className="checks-title"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon app="seta" />
        <span>Manobras de habilidade ({checks.length})</span>
        <small className="checks-sub">rolagem 2d6</small>
      </button>
      {open && (
        <div className="checks-list">
          {checks.map((chk) => {
            const info = game.getCheckModifiers(chk.id, line);
            const skill = skillMap[chk.skill];
            const color = attributeMap[skill.attribute].color;
            const state = info.completed ? " won" : info.locked ? " locked" : "";
            return (
              <div key={chk.id} className={"check-card " + chk.kind}>
                <button
                  type="button"
                  disabled={info.completed || info.locked || waiting}
                  className={"check-btn " + chk.kind + state}
                  style={{ ["--check-ink" as string]: color }}
                  onClick={() => attempt(chk.id, line)}
                >
                  <span className="check-main">
                    <span className="check-header">
                      <span className="check-meta">
                        <span className="check-skill" style={{ color }}>
                          {skill.name}
                        </span>
                        <span className="check-diff">
                          {difficultyLabel(chk.target)} ({chk.target})
                        </span>
                        {chk.kind === "red" && <span className="check-flag red">Teste único</span>}
                        {chk.archetypeOnly && (
                          <span className="check-flag arch">Perfil exclusivo</span>
                        )}
                      </span>
                      <span className={"check-chance" + state}>
                        {info.completed
                          ? "Vencido"
                          : info.locked
                            ? chk.kind === "red"
                              ? "Perdido"
                              : "Travado"
                            : `${info.chance}%`}
                      </span>
                    </span>
                    <span className="check-label">{chk.label.replace(/^\[[^\]]+\]\s*/, "")}</span>
                    {info.locked && chk.kind === "white" && (
                      <span className="check-lock-hint">
                        Suba {skill.name} ou descubra uma nova pista para tentar novamente.
                      </span>
                    )}
                    {info.modifiers.length > 0 && !info.completed && (
                      <span className="mod-list">
                        {info.modifiers
                          .map((mod) => `${mod.value > 0 ? "+" : ""}${mod.value} ${plainText(mod.label)}`)
                          .join(", ")}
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
  );
}

export function Meter({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className={"stance-meter " + tone}>
      <span>{label}</span>
      <meter min={0} max={100} value={value} aria-label={label} />
      <strong>{value}</strong>
    </div>
  );
}

// The investigator's side of an impersonation. It sits outside the borrowed
// screen because none of it is visible to the person on the other end.
export function CoverPanel({
  host,
  line,
  characterId,
}: {
  host: ConversationHost;
  line: LineId;
  characterId: CharacterId;
}) {
  const state = host.game.thread(line, characterId);
  const contact = lineContact(line, characterId)!;
  const first = characterMap[characterId].name.split(" ")[0];
  const status = state.blocked
    ? `${first} parou de responder a ${lineLabel(line)}.`
    : state.revealed
      ? `${first} sabe que é você quem escreve.`
      : state.suspicion >= 75
        ? `${first} está a um deslize de descobrir você.`
        : state.suspicion >= 45
          ? `${first} está desconfiando.`
          : `${first} acredita em você.`;
  return (
    <aside className="cover-panel" aria-label="Seu disfarce">
      <div className="cover-head">
        <small>{state.revealed ? "Escrevendo pela linha de" : `Para ${first}, você é`}</small>
        <h3>{contact.speakAs}</h3>
        <p className={state.blocked || (!state.revealed && state.suspicion >= 75) ? "danger" : ""}>
          {status}
        </p>
      </div>
      <div className="cover-meters">
        <Meter label="Suspeita" value={state.suspicion} tone="warn" />
        <Meter label="Confiança" value={state.trust} tone="ok" />
        {!state.revealed && !state.blocked && (
          <small>Com suspeita em 100, o disfarce cai e esta conversa se encerra.</small>
        )}
      </div>
      <ChecksDrawer host={host} line={line} characterId={characterId} />
    </aside>
  );
}

export function Composer({
  label,
  placeholder,
  draft,
  setDraft,
  waiting,
  onSend,
}: {
  label: string;
  placeholder: string;
  draft: string;
  setDraft: (text: string) => void;
  waiting: boolean;
  onSend: (text: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <form
      className="compose-bar"
      onSubmit={(e) => {
        e.preventDefault();
        if (!draft.trim() || waiting) return;
        input.current?.focus();
        onSend(draft);
        setDraft("");
      }}
    >
      <input
        type="text"
        ref={input}
        aria-label={label}
        value={draft}
        maxLength={maxNpcMessageChars}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={placeholder}
      />
      <button type="submit" className="btn-accent" disabled={waiting || !draft.trim()}>
        {waiting ? "…" : "Enviar"} <Icon app="enviar" />
      </button>
    </form>
  );
}
