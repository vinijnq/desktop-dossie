import React, { useState, useSyncExternalStore } from "react";
import type { Game } from "../kernel";
import {
  defaultAiProvider,
  defaultModelForProvider,
  isAiProvider,
  isApiKeyForProvider,
  isNpcModel,
  modelPresetsForProvider,
  type AiProvider,
} from "../ai/npc-bridge-contract";
import {
  clearStoredAiKey,
  loadStoredAiKey,
  saveStoredAiKey,
  saveStoredAiPrefs,
} from "./openrouter-storage";
import { getNativeNpcBridge, subscribeNativeNpcBridge, type BridgeTestResult } from "./npc-bridge";
import { AudioSettings, FontSizeButton } from "./Preferences";
import { accents, appearances, setDeskPrefs, useDeskPrefs } from "./desk-prefs";
import { DialogWindow } from "./Dialog";
import { Icon } from "./icons";
import { listKeys } from "./Menu";

const sections = [
  ["Aparência", "olho"],
  ["Conexão", "celular"],
  ["Modelos", "mente"],
  ["Leitura e áudio", "voz"],
] as const;
export type ConfigSection = (typeof sections)[number][0];

const providerLabels: Record<AiProvider, string> = {
  openrouter: "OpenRouter",
  mistral: "Mistral AI",
};

const providerKeyUrls: Record<AiProvider, string> = {
  openrouter: "openrouter.ai/keys",
  mistral: "console.mistral.ai",
};

const providerKeyPlaceholders: Record<AiProvider, string> = {
  openrouter: "sk-or-v1-...",
  mistral: "sua-chave-mistral-...",
};

const providerEnvVars: Record<AiProvider, string> = {
  openrouter: "OPENROUTER_API_KEY",
  mistral: "MISTRAL_API_KEY",
};

function maskApiKey(key: string): string {
  const clean = key.trim();
  if (clean.length <= 10) return "••••••••";
  return `${clean.slice(0, 6)}••••${clean.slice(-4)}`;
}

export function ConfigModal({
  game,
  initial,
  onClose,
  update,
}: {
  game: Game;
  initial: ConfigSection;
  onClose: () => void;
  update: () => void;
}) {
  const bridge = useSyncExternalStore(subscribeNativeNpcBridge, getNativeNpcBridge);
  const [savedKey, setSavedKey] = useState(() => loadStoredAiKey());
  const [keyInput, setKeyInput] = useState(() => loadStoredAiKey());
  const [showKey, setShowKey] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{ kind: "ok" | "warn" | "info"; text: string } | null>(
    null,
  );
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<BridgeTestResult | null>(null);

  const prefs = useDeskPrefs();
  const [section, setSection] = useState<ConfigSection>(initial);

  const activeProvider: AiProvider = game.aiConfig.provider ?? defaultAiProvider;
  const activeModel = game.aiConfig.model.trim() || bridge?.model || defaultModelForProvider(activeProvider);
  const modelValid = isNpcModel(activeModel, activeProvider);
  const hasLocalKey = isApiKeyForProvider(savedKey, activeProvider);
  const hasKeyAvailable = hasLocalKey || Boolean(bridge?.hasApiKey || bridge?.hasEnvKey);
  const isLive = Boolean(game.aiConfig.enabled && bridge && hasKeyAvailable && modelValid);
  const presets = modelPresetsForProvider(activeProvider);
  const providerLabel = providerLabels[activeProvider];

  const bridgeLabel = !bridge
    ? `Somente offline (execute com npm run play ou npm run dev para conectar à ${providerLabel})`
    : bridge.mode === "local-server"
      ? "Ponte local ativa (npm run play)"
      : "Ponte nativa ativa (Electrobun)";

  function persistPrefs(enabled: boolean, model: string, provider: AiProvider) {
    game.aiConfig.enabled = enabled;
    game.aiConfig.model = model;
    game.aiConfig.provider = provider;
    saveStoredAiPrefs({ enabled, model, provider });
    bridge?.syncConfig({
      model: isNpcModel(model, provider) ? model : undefined,
      provider,
    });
    update();
  }

  function handleProviderChange(provider: AiProvider) {
    setTestResult(null);
    setStatusNotice(null);
    const defaultModel = defaultModelForProvider(provider);
    persistPrefs(game.aiConfig.enabled, defaultModel, provider);
  }

  function handleSaveKey(e?: React.FormEvent) {
    e?.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) {
      handleClearKey();
      return;
    }
    if (!isApiKeyForProvider(trimmed, activeProvider)) {
      setStatusNotice({
        kind: "warn",
        text: `Formato de chave inválido. Cole sua chave completa da ${providerLabel} sem espaços.`,
      });
      return;
    }
    saveStoredAiKey(trimmed);
    setSavedKey(trimmed);
    setKeyInput(trimmed);
    setShowKey(false);
    setTestResult(null);
    bridge?.syncConfig({
      apiKey: trimmed,
      model: modelValid ? activeModel : defaultModelForProvider(activeProvider),
      provider: activeProvider,
    });
    if (bridge && modelValid && !game.aiConfig.enabled) {
      persistPrefs(true, activeModel, activeProvider);
      setStatusNotice({
        kind: "ok",
        text: `Chave salva localmente (${maskApiKey(trimmed)}) e ${providerLabel} ativada com ${activeModel}.`,
      });
    } else {
      setStatusNotice({
        kind: "ok",
        text: `Chave ${providerLabel} salva localmente (${maskApiKey(trimmed)}).`,
      });
    }
    update();
  }

  function handleClearKey() {
    clearStoredAiKey();
    setSavedKey("");
    setKeyInput("");
    setShowKey(false);
    setTestResult(null);
    bridge?.syncConfig({ apiKey: null });
    if (!bridge?.hasEnvKey && game.aiConfig.enabled) {
      persistPrefs(false, activeModel, activeProvider);
    }
    setStatusNotice({
      kind: "info",
      text: "Chave local removida. O jogo volta ao modo offline determinístico quando nenhuma chave de ambiente estiver presente.",
    });
    update();
  }

  function handleSelectPreset(modelId: string) {
    setTestResult(null);
    persistPrefs(game.aiConfig.enabled, modelId, activeProvider);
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
        message: activeProvider === "mistral"
          ? "Corrija o nome do modelo (ex.: mistral-5-flash) antes de testar."
          : "Corrija o formato do modelo (provedor/modelo) antes de testar.",
      });
      return;
    }
    if (!bridge) {
      setTesting(false);
      setTestResult({
        ok: false,
        message: `Nenhuma ponte ativa neste ambiente. Inicie o jogo com 'npm run play' ou 'npm run dev' para testar e usar a ${providerLabel}.`,
      });
      return;
    }
    if (!isApiKeyForProvider(candidateKey, activeProvider) && !bridge.hasApiKey && !bridge.hasEnvKey) {
      setTesting(false);
      setTestResult({
        ok: false,
        message: `Informe e salve sua chave de API da ${providerLabel} antes de testar a conexão.`,
      });
      return;
    }
    try {
      const res = await bridge.testConnection({
        apiKey: isApiKeyForProvider(candidateKey, activeProvider) ? candidateKey : undefined,
        model: activeModel,
        provider: activeProvider,
      });
      setTestResult(res);
    } finally {
      setTesting(false);
    }
  }

  return (
    <DialogWindow
      title="Configurações"
      label="Configurações e IA"
      icon={<Icon app="config" />}
      close={onClose}
      className="config-window"
    >
      <div className="config-split">
        <nav className="config-nav side-list" aria-label="Preferências" onKeyDown={listKeys}>
          {sections.map(([name, icon]) => (
            <button key={name} aria-pressed={name === section} onClick={() => setSection(name)}>
              <Icon app={icon} />
              {name}
            </button>
          ))}
        </nav>
        <div className="config-body" key={section}>
          {section === "Aparência" && (
            <>
              <section className="config-section">
                <h3>Cores do sistema</h3>
                <div className="appearance-options" role="radiogroup" aria-label="Cores do sistema">
                  {appearances.map(([id, name]) => (
                    <label key={id} className={"appearance-option " + id}>
                      <i aria-hidden="true"><b /><b /></i>
                      <span>
                        <input
                          type="radio"
                          name="appearance"
                          checked={prefs.appearance === id}
                          onChange={() => setDeskPrefs({ appearance: id })}
                        />
                        {name}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="muted-note">
                  Acompanhando o turno, a estação fica clara de manhã e à tarde e escurece à noite.
                </p>
              </section>
              <section className="config-section">
                <h3>Cor de destaque</h3>
                <div className="accent-options" role="radiogroup" aria-label="Cor de destaque">
                  {accents.map(([id, name]) => (
                    <label key={id} data-accent={id}>
                      <input
                        type="radio"
                        name="accent"
                        checked={prefs.accent === id}
                        onChange={() => setDeskPrefs({ accent: id })}
                      />
                      <i aria-hidden="true" />
                      {name}
                    </label>
                  ))}
                </div>
              </section>
              <section className="config-section">
                <h3>Espaçamento</h3>
                <label className="check-line">
                  <input
                    type="checkbox"
                    checked={prefs.compact}
                    onChange={(e) => setDeskPrefs({ compact: e.target.checked })}
                  />
                  Layout compacto
                </label>
              </section>
            </>
          )}
          {section === "Conexão" && (
            <>
              <section className="config-section">
                <h3>Provedor de IA</h3>
                <div className="appearance-options" role="radiogroup" aria-label="Provedor de IA">
                  {(["openrouter", "mistral"] as const).map((provider) => (
                    <label key={provider} className={"appearance-option " + provider}>
                      <i aria-hidden="true"><b /><b /></i>
                      <span>
                        <input
                          type="radio"
                          name="ai-provider"
                          checked={activeProvider === provider}
                          onChange={() => handleProviderChange(provider)}
                        />
                        {providerLabels[provider]}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="muted-note">
                  {activeProvider === "openrouter"
                    ? "Acesse dezenas de modelos de diferentes fabricantes com uma única chave."
                    : "Use o SDK oficial da Mistral diretamente, sem intermediários."}
                </p>
              </section>

              <section className="config-section">
                <span className={"status-rule " + (isLive ? "ok" : hasKeyAvailable ? "wait" : "")}>
                  {isLive ? `${providerLabel} ativo` : hasKeyAvailable ? "Chave pronta (Offline)" : "Modo offline"}
                </span>
                <div className="record-top">
                  <div>
                    <h3>Conversas com personagens</h3>
                    <p className="muted-note">
                      Os personagens respondem mesmo sem internet. Com a IA ativada, o modelo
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
                      persistPrefs(next, activeModel, activeProvider);
                      setStatusNotice({
                        kind: next ? "ok" : "info",
                        text: next
                          ? `IA ${providerLabel} ativada com ${activeModel}.`
                          : "Modo offline determinístico reativado.",
                      });
                    }}
                  >
                    {game.aiConfig.enabled ? `Desativar ${providerLabel}` : `Ativar ${providerLabel}`}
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
                      <Icon app="chave" /> Chave de API {providerLabel}
                    </h3>
                    <p className="muted-note">
                      Crie ou copie sua chave em <code className="inline-code">{providerKeyUrls[activeProvider]}</code>.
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
                    Chave detectada no ambiente (<code className="inline-code">{providerEnvVars[activeProvider]}</code>).
                    Você já pode ativar a IA diretamente ou informar outra chave abaixo.
                  </div>
                )}

                <form className="key-input-row" onSubmit={handleSaveKey}>
                  <input
                    type={showKey ? "text" : "password"}
                    aria-label={`Chave de API ${providerLabel}`}
                    placeholder={providerKeyPlaceholders[activeProvider]}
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
                    Escolha um modelo da lista {providerLabel} ou digite o identificador no campo abaixo.
                  </p>
                </div>
              </div>

              <div className="model-preset-list" role="group" aria-label="Modelos recomendados">
                {presets.map((preset) => {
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
                <label htmlFor="config-custom-model">
                  Modelo personalizado {activeProvider === "mistral" ? "(nome do modelo)" : "(provedor/modelo)"}
                </label>
                <div className="connect-row">
                  <input
                    id="config-custom-model"
                    type="text"
                    aria-label={`Modelo ${providerLabel} personalizado`}
                    aria-invalid={!modelValid}
                    placeholder={defaultModelForProvider(activeProvider)}
                    maxLength={128}
                    value={game.aiConfig.model}
                    onChange={(e) => {
                      const nextModel = e.target.value;
                      setStatusNotice(null);
                      setTestResult(null);
                      persistPrefs(game.aiConfig.enabled, nextModel, activeProvider);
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
                    {activeProvider === "mistral"
                      ? "Use o nome do modelo (ex.: mistral-5-flash)."
                      : "Use o formato provedor/modelo (ex.: mistralai/mistral-5-flash)."}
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

      </div>
      <footer className="dialog-foot">
          <small className="muted-note">
            {section === "Leitura e áudio" || section === "Aparência"
              ? "As mudanças já estão em uso."
              : "Se a conexão cair, a conversa continua no modo offline."}
          </small>
          <button type="button" className="btn-accent" onClick={onClose}>
            Concluir
          </button>
      </footer>
    </DialogWindow>
  );
}
