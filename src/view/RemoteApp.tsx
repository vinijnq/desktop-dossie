import React, { useState } from "react";
import { Icon, type App } from "./icons";
import { Item, listKeys } from "./Menu";
import { AppMenu, WindowTitle } from "./WindowChrome";
import { RichText } from "./RichText";
import type { CharacterId } from "../kernel";
import { characterMap } from "../case/characters";
import {
  remoteDeviceMap,
  remoteDevicesCatalog,
  threadKey,
  type RemoteDevice,
  type RemoteDeviceId,
} from "../case/devices";
import {
  Composer,
  CoverPanel,
  MessageLog,
  MessageText,
  plainText,
  portrait,
  useDrafts,
  type ConversationHost,
} from "./Conversation";

export type RemoteView = { device: RemoteDeviceId | null; contact: CharacterId | null };

const tabs = ["Mensagens", "Notas", "Atividade"] as const;
type Tab = (typeof tabs)[number];

function Machine({ id }: { id: RemoteDeviceId }) {
  if (id === "lia_phone")
    return (
      <svg className="machine-art" viewBox="0 0 120 96" aria-hidden="true">
        <g transform="rotate(-8 60 48)">
          <rect x="37" y="5" width="46" height="88" rx="9" fill="#4a3550" />
          <rect x="40" y="9" width="40" height="80" rx="6" fill="#f7eff5" />
          <path d="M55 12h10" stroke="#4a3550" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="44" y="22" width="23" height="10" rx="5" fill="#dccbdc" />
          <rect x="53" y="36" width="23" height="10" rx="5" fill="#8a4c7d" />
          <rect x="44" y="50" width="28" height="10" rx="5" fill="#dccbdc" />
          <path d="M42 72 57 58l6 7 14-13" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="1.4" />
        </g>
      </svg>
    );
  if (id === "mauro_session")
    return (
      <svg className="machine-art" viewBox="0 0 120 96" aria-hidden="true">
        <rect x="14" y="9" width="92" height="62" rx="4" fill="#c9cfcc" />
        <rect x="19" y="14" width="82" height="50" fill="#f3f6f4" />
        <path d="M19 14h82v9H19z" fill="#24555c" />
        <path d="M24 32h20M24 39h16M24 46h20M52 32h42M52 39h34M52 46h39M52 53h24" stroke="#90a7a7" strokeWidth="2.6" />
        <path d="M50 71h20l3 11H47z" fill="#a4aca8" />
        <path d="M36 82h48v5H36z" fill="#c9cfcc" />
        <rect x="80" y="55" width="20" height="16" fill="#f5dc77" transform="rotate(4 90 63)" />
      </svg>
    );
  return (
    <svg className="machine-art" viewBox="0 0 120 96" aria-hidden="true">
      <g transform="rotate(7 60 48)">
        <path d="M44 14V0" stroke="#2b2f2c" strokeWidth="5" strokeLinecap="round" />
        <rect x="38" y="10" width="44" height="82" rx="8" fill="#343a36" />
        <rect x="43" y="17" width="34" height="27" rx="2" fill="#aebd98" />
        <path d="M47 24h20M47 30h25M47 36h13" stroke="#26301f" strokeWidth="2.2" />
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2].map((col) => (
            <rect key={`${row}${col}`} x={44 + col * 11.5} y={50 + row * 9.5} width="9" height="6.5" rx="2" fill="#69736a" />
          )),
        )}
      </g>
    </svg>
  );
}

function MachineList({
  host: { game },
  connect,
  openApp,
}: {
  host: ConversationHost;
  connect: (id: RemoteDeviceId) => void;
  openApp: (app: App) => void;
}) {
  return (
    <div className="machine-list">
      <header>
        <h2>Máquinas de outras pessoas</h2>
        <p>Conecte-se para ler o que está nelas. O que você enviar sai com o nome do dono.</p>
      </header>
      <ul>
        {remoteDevicesCatalog.map((d) => {
          const open = game.unlockedDevices.has(d.id);
          const unread = game.unreadOn(d.id);
          return (
            <li key={d.id} className={open ? "" : "locked"}>
              <Machine id={d.id} />
              <div>
                <h3>{d.label}</h3>
                <small>
                  {d.ownerName}, {d.system}
                </small>
                <p>
                  <RichText text={open ? d.description : d.lockedHint} />
                </p>
              </div>
              <div className="machine-action">
                {open ? (
                  <>
                    <button
                      type="button"
                      className="btn-accent"
                      aria-label={`Conectar a ${d.label}`}
                      onClick={() => connect(d.id)}
                    >
                      Conectar
                    </button>
                    {unread > 0 && (
                      <small>{unread === 1 ? "1 conversa não lida" : `${unread} conversas não lidas`}</small>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => openApp(game.ownedTools.has("clonador") ? "Clonador" : "Loja")}
                  >
                    {game.ownedTools.has("clonador") ? "Abrir Clonador" : "Comprar Clonador"}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function DeviceScreen({
  host,
  device,
  contactId,
  selectContact,
  visible,
}: {
  host: ConversationHost;
  device: RemoteDevice;
  contactId: CharacterId;
  selectContact: (id: CharacterId) => void;
  visible: boolean;
}) {
  const { game, update, pendingReplies, send } = host;
  const [tab, setTab] = useState<Tab>("Mensagens");
  const [closedId, setClosedId] = useState<string | null>(null);
  const { drafts, setDraft } = useDrafts();
  const closed = device.closedChats.find((c) => c.id === closedId);
  const contact = device.contacts.find((c) => c.character === contactId)!;
  const state = game.thread(device.id, contactId);
  const name = contact.savedAs ?? characterMap[contactId].name;

  return (
    <>
      <section className="device-screen" data-device={device.id} aria-label={`Tela: ${device.label}`}>
        <div className="device-status">
          <strong>{device.system}</strong>
          <span>{device.signal}</span>
          {device.battery !== undefined && (
            <span className="device-battery" aria-label={`Bateria em ${device.battery}%`}>
              <i>
                <b style={{ width: `${device.battery}%` }} />
              </i>
              {device.battery}%
            </span>
          )}
        </div>
        <div className="device-tabs" role="group" aria-label="Aplicativos do aparelho" onKeyDown={listKeys}>
          {tabs.map((t) => (
            <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>

        {tab === "Mensagens" && (
          <div className="device-chat">
            <aside className="contact-list" aria-label={`Contatos de ${device.ownerName}`} onKeyDown={listKeys}>
              {device.contacts.map((c) => {
                const thread = game.thread(device.id, c.character);
                const last = thread.messages.at(-1);
                const reply = pendingReplies[threadKey(device.id, c.character)];
                const active = !closed && c.character === contactId;
                return (
                  <button
                    key={c.character}
                    type="button"
                    aria-pressed={active}
                    className={"contact-row" + (active ? " active" : "") + (thread.unread ? " has-unread" : "")}
                    onClick={() => {
                      setClosedId(null);
                      selectContact(c.character);
                      thread.unread = false;
                      update();
                    }}
                  >
                    <img className="contact-portrait" src={portrait(c.character)} alt="" />
                    <div className="contact-meta">
                      <strong>{c.savedAs ?? characterMap[c.character].name}</strong>
                      <small>{reply ? reply.shortStatus : last ? plainText(last.text) : "Nenhuma conversa"}</small>
                    </div>
                    {thread.unread && <i className="unread" aria-label="Não lida" />}
                  </button>
                );
              })}
              {device.closedChats.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={closedId === c.id}
                  className={"contact-row" + (closedId === c.id ? " active" : "")}
                  onClick={() => setClosedId(c.id)}
                >
                  <span className="contact-initial" aria-hidden="true">
                    {c.name[0]}
                  </span>
                  <div className="contact-meta">
                    <strong>{c.name}</strong>
                    <small>{c.messages.at(-1)!.text}</small>
                  </div>
                </button>
              ))}
            </aside>
            <div className="thread-pane">
              <h3 className="device-thread-name">{closed?.name ?? name}</h3>
              {closed ? (
                <>
                  <div className="thread-messages" tabIndex={0} aria-label="Histórico">
                    {closed.messages.map((m) => (
                      <article key={m.id} className={"msg-bubble " + m.from}>
                        <div className="msg-top">
                          <strong className="msg-sender">{m.from === "owner" ? device.ownerName : closed.name}</strong>
                          <small>{m.time}</small>
                        </div>
                        <MessageText text={m.text} />
                      </article>
                    ))}
                  </div>
                  <p className="device-readonly">Só leitura. {closed.name} não faz parte do caso.</p>
                </>
              ) : (
                <>
                  <MessageLog host={host} line={device.id} characterId={contactId} visible={visible} />
                  {!state.blocked && (
                    <Composer
                      label={`Mensagem para ${name}`}
                      placeholder={state.revealed ? `Escrever para ${name}…` : `Escrever como ${contact.speakAs}…`}
                      draft={drafts[contactId] ?? ""}
                      setDraft={(text) => setDraft(contactId, text)}
                      waiting={Boolean(pendingReplies[threadKey(device.id, contactId)])}
                      onSend={(text) => send(device.id, contactId, text)}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {tab === "Notas" && (
          <div className="device-notes">
            {device.notes.map((n) => (
              <article key={n.title}>
                <h3>{n.title}</h3>
                <small>{n.time}</small>
                <p>{n.body}</p>
              </article>
            ))}
          </div>
        )}

        {tab === "Atividade" && (
          <ol className="device-log">
            {device.log.map((entry) => (
              <li key={entry.time + entry.text}>
                <time>{entry.time}</time>
                <span>{entry.text}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
      {tab === "Mensagens" && !closed && <CoverPanel host={host} line={device.id} characterId={contactId} />}
    </>
  );
}

export function RemoteApp({
  host,
  view,
  setView,
  isWindowActive,
  openApp,
}: {
  host: ConversationHost;
  view: RemoteView;
  setView: (view: RemoteView) => void;
  isWindowActive: boolean;
  openApp: (app: App) => void;
}) {
  const { game, update } = host;
  const device = view.device && game.unlockedDevices.has(view.device) ? remoteDeviceMap[view.device] : null;
  const contactId = device
    ? (device.contacts.find((c) => c.character === view.contact) ?? device.contacts[0]).character
    : null;

  if (!device || !contactId) {
    return (
      <div className="noir-app remote-app">
        <MachineList
          host={host}
          openApp={openApp}
          connect={(id) => {
            const first = remoteDeviceMap[id].contacts[0].character;
            game.thread(id, first).unread = false;
            setView({ device: id, contact: first });
            update();
          }}
        />
      </div>
    );
  }

  return (
    <div className="noir-app remote-app connected">
      <WindowTitle>{device.label}</WindowTitle>
      <AppMenu label="Sessão">
        {device.contacts.map((c) => (
          <Item
            key={c.character}
            checked={c.character === contactId}
            onClick={() => {
              game.thread(device.id, c.character).unread = false;
              setView({ device: device.id, contact: c.character });
              update();
            }}
          >
            {c.savedAs ?? characterMap[c.character].name}
          </Item>
        ))}
        <hr />
        <Item onClick={() => setView({ device: null, contact: null })}>Desconectar</Item>
      </AppMenu>
      <div className="remote-bar">
        <span className="remote-live" aria-hidden="true" />
        <span className="remote-where">
          <strong>{device.label}</strong>
          <small>{device.access}</small>
        </span>
        <button type="button" className="btn-ghost" onClick={() => setView({ device: null, contact: null })}>
          <Icon app="fechar" />
          Desconectar
        </button>
      </div>
      <div className="remote-stage">
        <DeviceScreen
          key={device.id}
          host={host}
          device={device}
          contactId={contactId}
          selectContact={(contact) => setView({ device: device.id, contact })}
          visible={isWindowActive}
        />
      </div>
    </div>
  );
}
