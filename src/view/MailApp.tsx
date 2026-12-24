import React, { useState } from "react";
import { Icon } from "./icons";
import { listKeys } from "./Menu";
import type { AliasId, CharacterId } from "../kernel";
import { characterMap } from "../case/characters";
import { mailAliasesCatalog, mailLine, threadKey } from "../case/devices";
import {
  CoverPanel,
  MessageText,
  PinMessage,
  RollTag,
  portrait,
  useDrafts,
  useThreadScroll,
  type ConversationHost,
} from "./Conversation";

export type MailView = { alias: AliasId; recipient: CharacterId | null };

const mailAddress = (id: CharacterId) =>
  id === "dario" ? "corvo_mar@cais-escuro.onion.sb" : characterMap[id].handle;

export function MailApp({
  host,
  view,
  setView,
  isWindowActive,
}: {
  host: ConversationHost;
  view: MailView;
  setView: (view: MailView) => void;
  isWindowActive: boolean;
}) {
  const { game, update } = host;
  const alias = mailAliasesCatalog.find((a) => a.id === view.alias) ?? mailAliasesCatalog[0];
  const line = mailLine(alias.id);
  const reachable = game.contactsOn(line);
  const recipient = reachable.find((id) => id === view.recipient) ?? reachable[0];

  function open(aliasId: AliasId, id: CharacterId | null) {
    if (id) game.thread(mailLine(aliasId), id).unread = false;
    setView({ alias: aliasId, recipient: id });
    update();
  }

  return (
    <div className="noir-app mail-app">
      <nav className="mail-senders" aria-label="Remetentes forjados" onKeyDown={listKeys}>
        <h3>Escrever como</h3>
        {mailAliasesCatalog.map((a) => {
          const unread = game.unreadOn(mailLine(a.id));
          return (
            <button
              key={a.id}
              type="button"
              aria-pressed={a.id === alias.id}
              onClick={() => open(a.id, game.contactsOn(mailLine(a.id))[0] ?? null)}
            >
              <strong>{a.name}</strong>
              <small>{a.address}</small>
              {unread > 0 && <i className="unread" aria-label="Resposta não lida" />}
            </button>
          );
        })}
      </nav>

      {recipient ? (
        <>
          <div className="mail-main">
            <div className="mail-recipients" role="group" aria-label="Destinatário" onKeyDown={listKeys}>
              <span>Para</span>
              {reachable.map((id) => {
                const thread = game.thread(line, id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={id === recipient}
                    onClick={() => open(alias.id, id)}
                  >
                    <img src={portrait(id)} alt="" />
                    {characterMap[id].name.replace(/ \(.*/, "")}
                    {thread.unread && <i className="unread" aria-label="Resposta não lida" />}
                  </button>
                );
              })}
            </div>
            <MailThread
              key={threadKey(line, recipient)}
              host={host}
              alias={alias}
              recipient={recipient}
              visible={isWindowActive}
            />
          </div>
          <CoverPanel host={host} line={line} characterId={recipient} />
        </>
      ) : (
        <div className="thread-empty">
          <h4>Você ainda não conhece ninguém para enganar com este endereço</h4>
          <p>Os destinatários aparecem aqui conforme você encontra as pessoas do caso.</p>
        </div>
      )}
    </div>
  );
}

function MailThread({
  host,
  alias,
  recipient,
  visible,
}: {
  host: ConversationHost;
  alias: (typeof mailAliasesCatalog)[number];
  recipient: CharacterId;
  visible: boolean;
}) {
  const { game, pendingReplies, send } = host;
  const line = mailLine(alias.id);
  const key = threadKey(line, recipient);
  const npc = characterMap[recipient];
  const { messages, blocked } = game.thread(line, recipient);
  const pending = pendingReplies[key];
  const lastSubject = messages.findLast((m) => m.subject)?.subject;
  const [subject, setSubject] = useState<string | null>(null);
  const { drafts, setDraft } = useDrafts();
  const body = drafts[key] ?? "";
  const subjectValue = subject ?? (lastSubject ? `Re: ${lastSubject.replace(/^Re:\s*/i, "")}` : "");
  const log = useThreadScroll(game, key, messages, recipient, visible, Boolean(pending));

  return (
    <>
      <div className="mail-thread" ref={log} tabIndex={0} aria-label="Histórico">
        {!messages.length && (
          <div className="thread-empty">
            <h4>Nenhum e-mail entre {alias.name} e {npc.name.split(" ")[0]}</h4>
            <p>As respostas a este endereço voltam só para cá. Suas outras conversas não mudam.</p>
          </div>
        )}
        {messages.map((m) =>
          m.from === "system" ? (
            <div className="thread-divider closed" role="separator" key={m.id}>
              <span>{m.text}</span>
            </div>
          ) : (
            <article key={m.id} className={"letter " + m.from}>
              <header>
                <h4>{m.subject ?? (m.roll ? "Pedido formal" : "(sem assunto)")}</h4>
                <time>{m.time}</time>
                <span>
                  {m.from === "npc"
                    ? `${npc.name.replace(/ \(.*/, "")} <${mailAddress(recipient)}>`
                    : `${alias.name} <${alias.address}>`}
                </span>
              </header>
              {m.roll && <RollTag roll={m.roll} />}
              <MessageText text={m.text} />
              {m.moodCue && <em className="mood-cue">{m.moodCue}</em>}
              {m.from === "npc" && <PinMessage host={host} characterId={recipient} message={m} />}
            </article>
          ),
        )}
        {pending && (
          <div className="typing-indicator" role="status" aria-live="polite">
            <span className="typing-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>E-mail entregue. Aguardando {npc.name.split(" ")[0]}…</span>
          </div>
        )}
      </div>
      {!blocked && (
        <form
          className="mail-compose"
          onSubmit={(e) => {
            e.preventDefault();
            if (!body.trim() || pending) return;
            send(line, recipient, body, subjectValue.trim() || undefined);
            setDraft(key, "");
            setSubject(null);
          }}
        >
          <label>
            <span>De</span>
            <output>{alias.address}</output>
          </label>
          <label>
            <span>Assunto</span>
            <input
              type="text"
              value={subjectValue}
              maxLength={90}
              onChange={(e) => setSubject(e.target.value)}
            />
          </label>
          <textarea
            aria-label={`E-mail para ${npc.name}`}
            value={body}
            maxLength={500}
            rows={3}
            placeholder={`Escreva como ${alias.name} escreveria.`}
            onChange={(e) => setDraft(key, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) e.currentTarget.form?.requestSubmit();
            }}
          />
          <button type="submit" className="btn-accent" disabled={Boolean(pending) || !body.trim()}>
            Enviar e-mail <Icon app="enviar" />
          </button>
        </form>
      )}
    </>
  );
}
