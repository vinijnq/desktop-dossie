import React, { useEffect, useState, useSyncExternalStore } from "react";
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
import { Icon } from "./icons";

function maskApiKey(key: string): string {
  const clean = key.trim();
  if (clean.length <= 10) return "••••••••";
  return `${clean.slice(0, 6)}••••${clean.slice(-4)}`;
}

export function ConfigModal({
  game,
  open,
  onClose,
  update,
}: {
  game: Game;
  open: boolean;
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

  useEffect(() => {
    if (!open) return;
    const current = loadStoredOpenRouterKey();
    setSavedKey(current);
    setKeyInput(current);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, onClose]);

  if (!open) return null;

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
    setStatusNotice({
      kind: "info",
      text: `Modelo selecionado: ${modelId}.`,
    });
  }

  async function handleTestConnection() {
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
    <div
      className="modal-backdrop config-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Configurações e OpenRouter"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="config-modal">
        <header className="config-head">
          <div>
            <div className="case-stamp">ESTAÇÃO SANTA BRUMA · CONFIGURAÇÃO</div>
            <h2>Configurações &amp; IA OpenRouter</h2>
          </div>
          <div className="config-head-right">
            <span className={"pill " + (isLive ? "ok" : hasKeyAvailable ? "warn" : "")}>
              {isLive
                ? `OpenRouter Ativo · ${activeModel}`
                : hasKeyAvailable
                  ? "Chave pronta (Offline)"
                  : "Offline Determinístico"}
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

        <div className="config-body">
          {/* Section 1: Mode Toggle */}
          <section className="config-section">
            <div className="record-top">
              <div>
                <h3>1. Modo de Conversa com NPCs</h3>
                <p className="muted-note">
                  Por padrão, todas as 12 personagens funcionam <strong>100% offline</strong> sem
                  custo. Ative a OpenRouter para respostas improvisadas em tempo real (validadas
                  contra as regras do caso).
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
                {game.aiConfig.enabled ? "OpenRouter: ATIVADO" : "Ativar OpenRouter"}
              </button>
            </div>
            <div className="config-bridge-note">
              <i className={"status-dot " + (bridge ? "online" : "offline")} aria-hidden="true" />
              <span>{bridgeLabel}</span>
            </div>
          </section>

          {/* Section 2: API Key Setup */}
          <section className="config-section">
            <div className="record-top">
              <div>
                <h3>
                  <Icon app="chave" /> 2. Chave de API OpenRouter
                </h3>
                <p className="muted-note">
                  Crie ou copie sua chave em <code>openrouter.ai/keys</code>. Ela fica salva apenas
                  neste dispositivo (separada dos arquivos de save).
                </p>
              </div>
              {hasLocalKey && (
                <span className="pill ok" aria-label="Chave local configurada">
                  Salva: {maskApiKey(savedKey)}
                </span>
              )}
            </div>

            {bridge?.hasEnvKey && !hasLocalKey && (
              <div className="inline-banner">
                Chave detectada no ambiente (<code>OPENROUTER_API_KEY</code>). Você já pode ativar a
                IA diretamente ou informar outra chave abaixo.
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
          </section>

          {/* Section 3: Model Selection */}
          <section className="config-section">
            <div className="record-top">
              <div>
                <h3>3. Seleção de Modelo</h3>
                <p className="muted-note">
                  Escolha um modelo recomendado ou digite qualquer identificador da OpenRouter (
                  <code>provedor/modelo</code>).
                </p>
              </div>
              <span className={"pill " + (modelValid ? "ok" : "warn")}>
                {modelValid ? activeModel : "Formato inválido"}
              </span>
            </div>

            <div className="model-preset-grid" role="group" aria-label="Modelos recomendados">
              {openRouterModelPresets.map((preset) => {
                const selected = activeModel.toLowerCase() === preset.id.toLowerCase();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={selected}
                    className={"model-preset-card" + (selected ? " selected" : "")}
                    onClick={() => handleSelectPreset(preset.id)}
                  >
                    <div className="preset-top">
                      <strong>{preset.label}</strong>
                      <span className="preset-badges">
                        <em className="preset-badge">{preset.badge}</em>
                        <em className="preset-cost" title="Faixa de custo relativa">
                          {preset.cost}
                        </em>
                      </span>
                    </div>
                    <code className="preset-id">{preset.id}</code>
                    <small>{preset.summary}</small>
                  </button>
                );
              })}
            </div>

            <div className="custom-model-row">
              <label htmlFor="config-custom-model">Modelo personalizado (OpenRouter ID)</label>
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

          {/* Section 4: Reading & Audio */}
          <section className="config-section">
            <div className="record-top">
              <h3>4. Leitura &amp; Áudio</h3>
              <button
                type="button"
                className="btn-mini"
                onClick={() => {
                  game.settings.fontScale =
                    game.settings.fontScale === "normal" ? "large" : "normal";
                  update();
                }}
              >
                Fonte: {game.settings.fontScale === "large" ? "Grande" : "Normal"}
              </button>
            </div>
            <div className="settings-grid">
              <label className="slider-row">
                <span>Volume SFX ({Math.round(game.settings.sfxVol * 100)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={game.settings.sfxVol}
                  onChange={(e) => {
                    game.settings.sfxVol = Number(e.target.value);
                    update();
                  }}
                />
              </label>
              <label className="slider-row">
                <span>Volume Chuva &amp; Porto ({Math.round(game.settings.rainVol * 100)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={game.settings.rainVol}
                  onChange={(e) => {
                    game.settings.rainVol = Number(e.target.value);
                    update();
                  }}
                />
              </label>
            </div>
          </section>
        </div>

        <footer className="config-foot">
          <small className="muted-note">
            Mensagens de diálogo usam OpenRouter apenas quando ativado; em caso de falha ou falta de
            rede, o jogo continua sem travar no modo offline.
          </small>
          <button type="button" className="btn-accent" onClick={onClose}>
            Concluir
          </button>
        </footer>
      </div>
    </div>
  );
}
