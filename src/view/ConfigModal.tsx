import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Game } from "../kernel";
import {
  defaultOpenRouterModel,
  isNpcModel,
  isOpenRouterApiKey,
  openRouterModelPresets,
} from "../ai/npc-bridge-contract";
import {
  clearStoredOpenRouterKey,
  loadStoredOpenRouterKey,
  saveStoredOpenRouterKey,
  saveStoredOpenRouterPrefs,
} from "./openrouter-storage";
import { getNativeNpcBridge, subscribeNativeNpcBridge, type BridgeTestResult } from "./npc-bridge";
import { AudioSettings, FontSizeButton } from "./Preferences";
import { Icon } from "./icons";

function maskApiKey(key: string): string {
  const clean = key.trim();
  if (clean.length <= 10) return "••••••••";
  return `${clean.slice(0, 6)}••••${clean.slice(-4)}`;
}

export function ConfigModal({
  game,
  onClose,
  update,
}: {
  game: Game;
  onClose: () => void;
  update: () => void;
}) {
  const bridge = useSyncExternalStore(subscribeNativeNpcBridge, getNativeNpcBridge);
  const [savedKey, setSavedKey] = useState(() => loadStoredOpenRouterKey());
  const [keyInput, setKeyInput] = useState(() => loadStoredOpenRouterKey());
  const [showKey, setShowKey] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{ kind: "ok" | "warn" | "info"; text: string } | null>(
    null,
  );
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<BridgeTestResult | null>(null);

  const dialog = useRef<HTMLDialogElement>(null);
  const [section, setSection] = useState<"Conexão" | "Modelos" | "Leitura e áudio">("Conexão");
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  const activeModel = game.aiConfig.model.trim() || bridge?.model || defaultOpenRouterModel;
  const modelValid = isNpcModel(activeModel);
  const hasLocalKey = isOpenRouterApiKey(savedKey);
  const hasKeyAvailable = hasLocalKey || Boolean(bridge?.hasApiKey || bridge?.hasEnvKey);
  const isLive = Boolean(game.aiConfig.enabled && bridge && hasKeyAvailable && modelValid);

  const bridgeLabel = !bridge
    ? "Somente offline (execute com npm run play ou npm run dev para conectar à OpenRouter)"
    : bridge.mode === "local-server"
      ? "Ponte local ativa (npm run play)"
      : "Ponte nativa ativa (Electrobun)";

  function persistPrefs(enabled: boolean, model: string) {
    game.aiConfig.enabled = enabled;
    game.aiConfig.model = model;
    saveStoredOpenRouterPrefs({ enabled, model });
    bridge?.syncConfig({ model: isNpcModel(model) ? model : undefined });
    update();
  }

  function handleSaveKey(e?: React.FormEvent) {
    e?.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) {
      handleClearKey();
      return;
    }
    if (!isOpenRouterApiKey(trimmed)) {
      setStatusNotice({
        kind: "warn",
        text: "Formato de chave inválido. Cole sua chave completa da OpenRouter sem espaços (ex.: sk-or-v1-...).",
      });
      return;
    }
    saveStoredOpenRouterKey(trimmed);
    setSavedKey(trimmed);
    setKeyInput(trimmed);
    setShowKey(false);
    setTestResult(null);
    bridge?.syncConfig({ apiKey: trimmed, model: modelValid ? activeModel : defaultOpenRouterModel });
    if (bridge && modelValid && !game.aiConfig.enabled) {
      persistPrefs(true, activeModel);
      setStatusNotice({
        kind: "ok",
        text: `Chave salva localmente (${maskApiKey(trimmed)}) e OpenRouter ativada com ${activeModel}.`,
      });
    } else {
      setStatusNotice({
        kind: "ok",
        text: `Chave OpenRouter salva localmente (${maskApiKey(trimmed)}).`,
      });
    }
    update();
  }

  function handleClearKey() {
    clearStoredOpenRouterKey();
    setSavedKey("");
    setKeyInput("");
    setShowKey(false);
    setTestResult(null);
    bridge?.syncConfig({ apiKey: null });
    if (!bridge?.hasEnvKey && game.aiConfig.enabled) {
      persistPrefs(false, activeModel);
    }
    setStatusNotice({
      kind: "info",
      text: "Chave local removida. O jogo volta ao modo offline determinístico quando nenhuma chave de ambiente estiver presente.",
    });
    update();
  }

  function handleSelectPreset(modelId: string) {
    setTestResult(null);
    persistPrefs(game.aiConfig.enabled, modelId);
    setStatusNotice(null);
  }

  async function handleTestConnection() {
    setStatusNotice(null);
    setTesting(true);
    setTestResult(null);
    const candidateKey = keyInput.trim() || savedKey;
    if (!modelValid) {
      setTesting(false);
      setTestResult({
        ok: false,
        message: "Corrija o formato do modelo (provedor/modelo) antes de testar.",
      });
      return;
    }
    if (!bridge) {
      setTesting(false);
      setTestResult({
        ok: false,
        message:
          "Nenhuma ponte ativa neste ambiente. Inicie o jogo com 'npm run play' ou 'npm run dev' para testar e usar a OpenRouter.",
      });
      return;
    }
    if (!isOpenRouterApiKey(candidateKey) && !bridge.hasApiKey && !bridge.hasEnvKey) {
      setTesting(false);
      setTestResult({
        ok: false,
        message: "Informe e salve sua chave de API da OpenRouter antes de testar a conexão.",
      });
      return;
    }
    try {
      const res = await bridge.testConnection({
        apiKey: isOpenRouterApiKey(candidateKey) ? candidateKey : undefined,
        model: activeModel,
      });
      setTestResult(res);
    } finally {
      setTesting(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      className="modal-backdrop config-backdrop"
      aria-label="Configurações e OpenRouter"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="config-modal">
        <header className="config-head">
          <div>
            <h2>Configurações</h2>
          </div>
          <div className="config-head-right">
            <span className={"status-rule " + (isLive ? "ok" : hasKeyAvailable ? "wait" : "")}>
              {isLive
                ? "OpenRouter ativo"
                : hasKeyAvailable
                  ? "Chave pronta (Offline)"
                  : "Modo offline"}
            </span>
            <button
              type="button"
              className="btn-mini config-close-btn"
              aria-label="Fechar configurações"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </header>

        <nav className="config-nav" aria-label="Preferências">
          {(["Conexão", "Modelos", "Leitura e áudio"] as const).map((name) => (
            <button key={name} aria-pressed={name === section} onClick={() => setSection(name)}>
              {name}
            </button>
          ))}
        </nav>
        <div className="config-body" key={section}>
          {section === "Conexão" && (
            <>
              <section className="config-section">
                <div className="record-top">
                  <div>
                    <h3>Conversas com personagens</h3>
                    <p className="muted-note">
                      Os personagens respondem mesmo sem internet. Com a OpenRouter, o modelo
                      improvisa respostas e confere suas hipóteses com Íris usando o histórico recente e as fontes selecionadas.
                    </p>
                  </div>
                  <button
                    type="button"
                    className={game.aiConfig.enabled ? "btn-accent" : "btn-ghost"}
                    aria-pressed={game.aiConfig.enabled}
                    disabled={!modelValid || (!game.aiConfig.enabled && !hasKeyAvailable)}
                    onClick={() => {
                      const next = !game.aiConfig.enabled;
                      persistPrefs(next, activeModel);
                      setStatusNotice({
                        kind: next ? "ok" : "info",
                        text: next
                          ? `IA OpenRouter ativada com ${activeModel}.`
                          : "Modo offline determinístico reativado.",
                      });
                    }}
                  >
                    {game.aiConfig.enabled ? "Desativar OpenRouter" : "Ativar OpenRouter"}
                  </button>
                </div>
                <div className="config-bridge-note">
                  <i className={"status-dot " + (bridge ? "online" : "offline")} aria-hidden="true" />
                  <span>{bridgeLabel}</span>
                </div>
                <button className="config-model-link" onClick={() => setSection("Modelos")}>
                  <span>Modelo de conversa</span>
                  <strong>{activeModel}</strong>
                  <span aria-hidden="true">→</span>
                </button>
              </section>

              <section className="config-section">
                <div className="record-top">
                  <div>
                    <h3>
                      <Icon app="chave" /> Chave de API OpenRouter
                    </h3>
                    <p className="muted-note">
                      Crie ou copie sua chave em <code className="inline-code">openrouter.ai/keys</code>.
                      A chave fica neste dispositivo, separada do progresso salvo.
                    </p>
                  </div>
                  {hasLocalKey && (
                    <span className="ok-text saved-key" aria-label="Chave local configurada">
                      Salva: {maskApiKey(savedKey)}
                    </span>
                  )}
                </div>

                {bridge?.hasEnvKey && !hasLocalKey && (
                  <div className="inline-banner">
                    Chave detectada no ambiente (<code className="inline-code">OPENROUTER_API_KEY</code>).
                    Você já pode ativar a IA diretamente ou informar outra chave abaixo.
                  </div>
                )}

                <form className="key-input-row" onSubmit={handleSaveKey}>
                  <input
                    type={showKey ? "text" : "password"}
                    aria-label="Chave de API OpenRouter"
                    placeholder="sk-or-v1-..."
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={256}
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-ghost"
                    aria-label={showKey ? "Ocultar chave" : "Mostrar chave"}
                    onClick={() => setShowKey((v) => !v)}
                  >
                    <Icon app="olho" />
                    <span>{showKey ? "Ocultar" : "Mostrar"}</span>
                  </button>
                  <button type="submit" className="btn-accent">
                    Salvar chave
                  </button>
                  {(hasLocalKey || keyInput.trim()) && (
                    <button type="button" className="btn-danger" onClick={handleClearKey}>
                      Limpar chave
                    </button>
                  )}
                </form>
                {statusNotice && (
                  <div
                    className={
                      "inline-banner" + (statusNotice.kind === "warn" ? " warn-banner" : "")
                    }
                    role="status"
                  >
                    {statusNotice.text}
                  </div>
                )}
              </section>
            </>
          )}
          {section === "Modelos" && (
            <section className="config-section">
              <div className="record-top">
                <div>
                  <h3>Modelo de conversa</h3>
                  <p className="muted-note">
                    Escolha um modelo da lista ou digite o identificador no campo abaixo.
                  </p>
                </div>
              </div>

              <div className="model-preset-list" role="group" aria-label="Modelos recomendados">
                {openRouterModelPresets.map((preset) => {
                  const selected = activeModel.toLowerCase() === preset.id.toLowerCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={selected}
                      className={"model-preset-row" + (selected ? " selected" : "")}
                      onClick={() => handleSelectPreset(preset.id)}
                    >
                      <div className="preset-main">
                        <strong>{preset.label}</strong>
                        <small>{preset.summary}</small>
                      </div>
                      {selected && <Icon app="marca" />}
                    </button>
                  );
                })}
              </div>

              <div className="custom-model-row">
                <label htmlFor="config-custom-model">Modelo personalizado (provedor/modelo)</label>
                <div className="connect-row">
                  <input
                    id="config-custom-model"
                    type="text"
                    aria-label="Modelo OpenRouter personalizado"
                    aria-invalid={!modelValid}
                    placeholder={defaultOpenRouterModel}
                    maxLength={128}
                    value={game.aiConfig.model}
                    onChange={(e) => {
                      const nextModel = e.target.value;
                      setStatusNotice(null);
                      setTestResult(null);
                      persistPrefs(game.aiConfig.enabled, nextModel);
                    }}
                  />
                  <button
                    type="button"
                    className="btn-ghost"
                    disabled={testing}
                    onClick={handleTestConnection}
                  >
                    {testing ? "Testando..." : "Testar conexão"}
                  </button>
                </div>
                {!modelValid && (
                  <small className="warn-text">
                    Use o formato provedor/modelo (ex.: mistralai/mistral-5-nano).
                  </small>
                )}
              </div>

              {testResult && (
                <div
                  className={
                    "inline-banner " + (testResult.ok ? "ok-banner" : "warn-banner")
                  }
                  role="status"
                >
                  <strong>{testResult.ok ? "Conexão OK: " : "Falha no teste: "}</strong>
                  {testResult.message}
                </div>
              )}
            </section>
          )}
          {section === "Leitura e áudio" && (
            <>
              <section className="config-section">
                <div className="record-top">
                  <h3>Tamanho do texto</h3>
                  <FontSizeButton game={game} update={update} />
                </div>
                <p className="literary config-sample">A chuva apaga as luzes do outro lado do canal.</p>
              </section>
              <section className="config-section">
                <h3>Áudio</h3>
                <AudioSettings game={game} update={update} />
              </section>
            </>
          )}
        </div>

        <footer className="config-foot">
          <small className="muted-note">
            {section === "Leitura e áudio"
              ? "As mudanças já estão em uso."
              : "Se a conexão cair, a conversa continua no modo offline."}
          </small>
          <button type="button" className="btn-accent" onClick={onClose}>
            Concluir
          </button>
        </footer>
      </div>
    </dialog>
  );
}
