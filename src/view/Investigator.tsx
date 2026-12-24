import React, { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { sources } from "../ai/investigator";
import type { Game } from "../kernel";
import { getNativeNpcBridge } from "./npc-bridge";
import { Icon } from "./icons";

export function Investigator({ game, update, source }: {
  game: Game;
  update: () => void;
  source?: string;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const conversation = useRef<HTMLDivElement>(null);
  const bridge = getNativeNpcBridge();
  const online = game.aiConfig.enabled && bridge?.hasApiKey;
  const recent = [...game.examined].reverse();

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    node.showModal();
    node.querySelector("textarea")?.focus();
    return () => node.close();
  }, [open]);

  useLayoutEffect(() => {
    const el = conversation.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [open, game.investigating, game.investigatorHistory.length]);

  function send() {
    if (!draft.trim() || game.investigating) return;
    const engine = online ? bridge.engineFor(game.aiConfig.model.trim() || undefined) : undefined;
    const pending = game.discuss(draft, selected, engine);
    setDraft("");
    update();
    void pending.finally(update);
  }

  return <>
    <button type="button" className="iris-open" onClick={() => {
      if (source) game.examine(source);
      setSelected([...game.examined].reverse().slice(0, 4));
      setOpen(true);
      update();
    }}>
      <Icon app="Mensagens" /> {source ? "Conversar com Íris" : "Íris"}
    </button>
    {open && createPortal(
      <dialog className="iris-dialog" aria-label="Íris" ref={dialog}
        onKeyDown={e => e.stopPropagation()} onCancel={() => setOpen(false)}>
        <header>
          <strong>Íris</strong>
          <span>Parceira de investigação · {online ? "OpenRouter" : "Modo local"}</span>
          <button aria-label="Fechar" onClick={() => setOpen(false)}><Icon app="fechar" /></button>
        </header>
        <div className="iris-history" ref={conversation} role="log">
          <p>O que você acha que aconteceu? Vou conferir sua leitura com as fontes que você escolher. Se faltar respaldo, a ideia continua como hipótese.</p>
          {game.investigatorHistory.map((entry, i) => (
            <p key={i} data-from={entry.from}><b>{entry.from === "player" ? "Você" : "Íris"}</b>{entry.text}</p>
          ))}
          {game.investigating && <p>Conferindo as fontes…</p>}
        </div>
        <details>
          <summary>Fontes da conversa ({selected.length}) · {selected.length ? sources.get(selected[0])?.title : "Sem anexos"}</summary>
          <div>
            {recent.length === 0 && "Abra um arquivo ou converse comigo a partir de um recorte."}
            {recent.map(key => {
              const item = sources.get(key)!;
              const active = selected.includes(key);
              return <label key={key}>
                <input type="checkbox" checked={active} disabled={!active && selected.length >= 12}
                  onChange={() => setSelected(active ? selected.filter(x => x !== key) : [...selected, key])} />
                {item.title}{item.clue && game.discoveredClues.has(item.clue) && " · registrada"}
              </label>;
            })}
          </div>
        </details>
        <form onSubmit={e => { e.preventDefault(); send(); }}>
          <textarea rows={3} value={draft} maxLength={600} aria-label="Sua interpretação"
            placeholder="O que você deduziu e por quê?" onChange={e => setDraft(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }} />
          <footer>
            <small>{online ? "O histórico recente e as fontes marcadas vão para a OpenRouter." : "Análise local por palavras e relações. Use detalhes concretos."}</small>
            <button type="submit" disabled={game.investigating || !draft.trim() || !!game.ending}>Enviar</button>
          </footer>
        </form>
      </dialog>, document.body)}
  </>;
}
