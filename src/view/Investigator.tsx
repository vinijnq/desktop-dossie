import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { sources } from "../ai/investigator";
import {
  maxInvestigatorDefaultSources,
  maxInvestigatorSources,
  maxNpcMessageChars,
} from "../ai/npc-bridge-contract";
import type { Game } from "../kernel";
import { liveEngine } from "./npc-bridge";
import { DialogWindow } from "./Dialog";
import { Icon } from "./icons";

export function Investigator({ game, update, source }: {
  game: Game;
  update: () => void;
  source?: string;
}) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className="btn-ghost iris-open" onClick={() => {
      if (source) game.examine(source);
      setOpen(true);
      update();
    }}>
      <Icon app="Mensagens" /> {source ? "Conversar com Íris" : "Íris"}
      {!source && game.irisUnread && <b>1</b>}
    </button>
    {open && <InvestigatorDialog game={game} update={update} close={() => setOpen(false)} />}
  </>;
}

export function InvestigatorDialog({ game, update, close }: {
  game: Game;
  update: () => void;
  close: () => void;
}) {
  const [selected, setSelected] = useState(() => [...game.examined].reverse().slice(0, maxInvestigatorDefaultSources));
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const conversation = useRef<HTMLDivElement>(null);
  const engine = liveEngine(game.aiConfig);
  const online = Boolean(engine);
  const providerLabel = game.aiConfig.provider === "mistral" ? "Mistral" : "OpenRouter";
  const recent = [...game.examined].reverse();

  useLayoutEffect(() => {
    input.current?.focus();
  }, []);

  useLayoutEffect(() => {
    if (!game.irisUnread) return;
    game.irisUnread = false;
    update();
  }, [game.irisUnread]);

  useLayoutEffect(() => {
    const el = conversation.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [game.investigating, game.investigatorHistory.length]);

  function send() {
    if (!draft.trim() || game.investigating) return;
    const pending = game.discuss(draft, selected, engine);
    setDraft("");
    update();
    void pending.finally(update);
  }

  return createPortal(
      <DialogWindow title={`Íris – ${online ? providerLabel : "Modo local"}`} label="Íris"
        icon={<Icon app="Mensagens" />} className="iris-dialog" close={close}>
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
            <small>{online ? `O histórico e as fontes marcadas vão para a ${providerLabel}; Íris também pode consultar por conta própria as que você abrir.` : "Análise local por palavras e relações. Use detalhes concretos."}</small>
            <button type="submit" className="btn-accent" disabled={game.investigating || !draft.trim() || !!game.ending}>Enviar</button>
          </footer>
        </form>
      </DialogWindow>, document.querySelector(".desktop")!);
}
