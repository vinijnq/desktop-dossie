import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { sources } from "../ai/investigator";
import {
  maxInvestigatorDefaultSources,
  maxInvestigatorSources,
  maxNpcMessageChars,
} from "../ai/npc-bridge-contract";
import type { Game } from "../kernel";
import { getNativeNpcBridge } from "./npc-bridge";
import { DialogWindow } from "./Dialog";
import { Icon } from "./icons";

export function Investigator({ game, update, source }: {
  game: Game;
  update: () => void;
  source?: string;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const conversation = useRef<HTMLDivElement>(null);
  const bridge = getNativeNpcBridge();
  const online = game.aiConfig.enabled && bridge?.hasApiKey;
  const providerLabel = game.aiConfig.provider === "mistral" ? "Mistral" : "OpenRouter";
  const recent = [...game.examined].reverse();

  useLayoutEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useLayoutEffect(() => {
    const el = conversation.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [open, game.investigating, game.investigatorHistory.length]);

  function send() {
    if (!draft.trim() || game.investigating) return;
    const engine = online ? bridge.engineFor(game.aiConfig.model.trim() || undefined, undefined, game.aiConfig.provider) : undefined;
    const pending = game.discuss(draft, selected, engine);
    setDraft("");
    update();
    void pending.finally(update);
  }

  return <>
    <button type="button" className="btn-ghost iris-open" onClick={() => {
      if (source) game.examine(source);
      setSelected([...game.examined].reverse().slice(0, maxInvestigatorDefaultSources));
      setOpen(true);
      update();
    }}>
      <Icon app="Mensagens" /> {source ? "Conversar com Íris" : "Íris"}
    </button>
    {open && createPortal(
      <DialogWindow title={`Íris – ${online ? providerLabel : "Modo local"}`} label="Íris"
        icon={<Icon app="Mensagens" />} className="iris-dialog" close={() => setOpen(false)}>
        <div className="iris-history" ref={conversation} role="log">
          <p>O que você acha que aconteceu? Vou conferir sua leitura com as fontes que você escolher. Se faltar respaldo, a ideia continua como hipótese.</p>
          {game.investigatorHistory.map((entry, i) => (
            <p key={i} data-from={entry.from}><b>{entry.from === "player" ? "Você" : "Íris"}</b>{entry.text}</p>
          ))}
          {game.investigating && <p>Conferindo as fontes…</p>}
        </div>
        <details className="iris-sources">
          <summary>Fontes da conversa ({selected.length}) · {selected.length ? sources.get(selected[0])?.title : "Sem anexos"}</summary>
          <div>
            {recent.length === 0 && "Abra um arquivo ou converse comigo a partir de um recorte."}
            {recent.map(key => {
              const item = sources.get(key)!;
              const active = selected.includes(key);
              return <label key={key}>
                <input type="checkbox" checked={active} disabled={!active && selected.length >= maxInvestigatorSources}
                  onChange={() => setSelected(active ? selected.filter(x => x !== key) : [...selected, key])} />
                {item.title}{item.clue && game.discoveredClues.has(item.clue) && " · registrada"}
              </label>;
            })}
          </div>
        </details>
        <form className="iris-form" onSubmit={e => { e.preventDefault(); send(); }}>
          <textarea ref={input} rows={3} value={draft} maxLength={maxNpcMessageChars} aria-label="Sua interpretação"
            placeholder="O que você deduziu e por quê?" onChange={e => setDraft(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }} />
          <footer className="dialog-foot">
            <small>{online ? `O histórico e as fontes marcadas vão para a ${providerLabel}; Íris pode consultá-las por tool calling.` : "Análise local por palavras e relações. Use detalhes concretos."}</small>
            <button type="submit" className="btn-accent" disabled={game.investigating || !draft.trim() || !!game.ending}>Enviar</button>
          </footer>
        </form>
      </DialogWindow>, document.querySelector(".desktop")!)}
  </>;
}
