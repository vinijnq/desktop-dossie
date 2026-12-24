import React, { useSyncExternalStore } from "react";
import { Icon, type App } from "./icons";
import { Item, listKeys } from "./Menu";
import { AppMenu, WindowTitle } from "./WindowChrome";
import type { CharacterId } from "../kernel";
import { charactersCatalog } from "../case/characters";
import { threadKey } from "../case/devices";
import { defaultAiProvider, defaultModelForProvider, isApiKeyForProvider, isNpcModel } from "../ai/npc-bridge-contract";
import { getNativeNpcBridge, subscribeNativeNpcBridge } from "./npc-bridge";
import { loadStoredAiKey } from "./openrouter-storage";
import {
  ChecksDrawer,
  Composer,
  MessageLog,
  Meter,
  plainText,
  portrait,
  useDrafts,
  type ConversationHost,
} from "./Conversation";

export function CommsApp({
  host,
  selectedId,
  onSelectContact,
  isWindowActive,
  onAskQuickTopic,
  openConfig,
  openApp,
}: {
  host: ConversationHost;
  selectedId: CharacterId;
  onSelectContact: (id: CharacterId) => void;
  isWindowActive: boolean;
  onAskQuickTopic: (topicId: string) => void;
  openConfig: () => void;
  openApp: (app: App) => void;
}) {
  const { game, update, pendingReplies, send } = host;
  const { drafts, setDraft } = useDrafts();
  const bridge = useSyncExternalStore(subscribeNativeNpcBridge, getNativeNpcBridge);
  const contacts = charactersCatalog.filter((c) => game.unlockedNpcs.has(c.id));
  const npc = contacts.find((c) => c.id === selectedId) ?? contacts[0];
  const state = game.npcs[npc.id];
  const firstName = npc.name.split(" ")[0];
  const pending = pendingReplies[threadKey("detetive", npc.id)];
  const online = npc.activePhases.includes(game.phase);
  const quickTopics = state.blocked ? [] : game.getQuickTopics(npc.id);

  const provider = game.aiConfig.provider ?? defaultAiProvider;
  const model = game.aiConfig.model.trim() || bridge?.model || defaultModelForProvider(provider);
  const hasKey = Boolean(
    isApiKeyForProvider(loadStoredAiKey(), provider) || bridge?.hasApiKey || bridge?.hasEnvKey,
  );
  const aiLive = Boolean(game.aiConfig.enabled && bridge && hasKey && isNpcModel(model, provider));

  return (
    <div className="noir-app comms-app">
      <WindowTitle>{npc.name}</WindowTitle>
      <AppMenu label="Conversa">
        {contacts.map((c) => (
          <Item
            key={c.id}
            checked={c.id === npc.id}
            onClick={() => {
              onSelectContact(c.id);
              game.npcs[c.id].unread = false;
              update();
            }}
          >
            {c.name}
          </Item>
        ))}
        <hr />
        <Item icon={<Icon app="config" />} onClick={openConfig}>
          Respostas por IA…
        </Item>
      </AppMenu>
      <div className="comms-split">
        <div className="contacts-pane">
          <aside className="contact-list" aria-label="Contatos" onKeyDown={listKeys}>
            {contacts.map((c) => {
              const thread = game.npcs[c.id];
              const reply = pendingReplies[threadKey("detetive", c.id)];
              const last = thread.messages.at(-1);
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={c.id === npc.id}
                  className={
                    "contact-row" +
                    (c.id === npc.id ? " active" : "") +
                    (thread.unread ? " has-unread" : "")
                  }
                  onClick={() => {
                    onSelectContact(c.id);
                    thread.unread = false;
                    update();
                  }}
                >
                  <span className={"presence" + (c.activePhases.includes(game.phase) ? " on" : "")}>
                    <img className="contact-portrait" src={portrait(c.id)} alt="" />
                  </span>
                  <div className="contact-meta">
                    <strong>{c.name}</strong>
                    {reply ? (
                      <small className="live-status">{reply.shortStatus}</small>
                    ) : game.hasPendingVoiceFollowUp(c.id) ? (
                      <small className="live-status">Gravando áudio…</small>
                    ) : drafts[c.id]?.trim() && c.id !== npc.id ? (
                      <small className="draft-label">Rascunho: {drafts[c.id]}</small>
                    ) : (
                      <small>
                        {last
                          ? (last.from === "player" ? "Você: " : "") +
                            (last.isVoiceNote ? "Nota de voz" : plainText(last.text))
                          : "Nenhuma conversa"}
                      </small>
                    )}
                  </div>
                  {thread.unread && <i className="unread" aria-label="Não lida" />}
                </button>
              );
            })}
          </aside>
          <button
            type="button"
            className={"comms-ai-pill" + (aiLive ? " live" : "")}
            title="Configurar chave e modelo da IA"
            onClick={openConfig}
          >
            <Icon app="config" />
            <span>{aiLive ? `Respostas por ${model.split("/").pop()}` : "Respostas offline"}</span>
          </button>
        </div>

        <section className="thread-pane" aria-label={`Conversa com ${npc.name}`}>
          <div className="thread-header">
            <div className="thread-id-row">
              <img className="hero-portrait" src={portrait(npc.id)} alt={npc.name} />
              <div>
                <h3>{npc.name}</h3>
                <small>{npc.role}</small>
                <small>
                  {npc.handle}
                  {!state.blocked && (
                    <span className={"shift-note" + (online ? " on" : "")}>
                      {online ? "Ativo agora" : `Responde melhor: ${npc.activePhases.join(", ")}`}
                    </span>
                  )}
                </small>
              </div>
            </div>
            {state.blocked ? (
              <span className="pill danger">Linha encerrada</span>
            ) : (
              <div className="stance">
                <Meter label="Confiança" value={state.trust} tone="ok" />
                <Meter label="Suspeita" value={state.suspicion} tone="warn" />
              </div>
            )}
          </div>

          <MessageLog
            host={host}
            line="detetive"
            characterId={npc.id}
            visible={isWindowActive}
            empty={
              <div className="thread-empty">
                <h4>{firstName} não conhece a sua linha</h4>
                <p>
                  {npc.id === "joana"
                    ? "As conversas dela com Lia estão no celular de Lia. Se escrever daqui, você escreve como você mesmo."
                    : "Escreva a primeira mensagem abaixo."}
                </p>
                {npc.id === "joana" && (
                  <button type="button" className="btn-ghost" onClick={() => openApp("Acesso Remoto")}>
                    Abrir Acesso Remoto
                  </button>
                )}
              </div>
            }
          />

          <ChecksDrawer host={host} line="detetive" characterId={npc.id} />

          {quickTopics.length > 0 && (
            <div className="quick-topics-row" role="group" aria-label="Perguntas rápidas dubladas">
              <span className="qt-label">Perguntar:</span>
              {quickTopics.map((qt) => (
                <button
                  key={qt.id}
                  type="button"
                  className="quick-topic-chip"
                  disabled={Boolean(pending)}
                  onClick={() => onAskQuickTopic(qt.id)}
                >
                  <Icon app="voz" />
                  <span>{qt.label}</span>
                </button>
              ))}
            </div>
          )}

          {!state.blocked && (
            <Composer
              label={`Mensagem para ${npc.name}`}
              placeholder={`Mensagem para ${firstName}…`}
              draft={drafts[npc.id] ?? ""}
              setDraft={(text) => setDraft(npc.id, text)}
              waiting={Boolean(pending)}
              onSend={(text) => send("detetive", npc.id, text)}
            />
          )}
        </section>
      </div>
    </div>
  );
}
