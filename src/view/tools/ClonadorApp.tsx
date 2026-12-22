import React, { useState } from "react";
import type { DeviceId, Game, ServerId } from "../../kernel";
import type { App } from "../icons";
import { RichText } from "../RichText";

type CloneTarget = {
  id: "mauro_session" | "corvo_burner";
  label: string;
  identity: string;
  server: ServerId;
  file: string;
  tokenValue: string;
  protocol: string;
  summary: string;
};

const TARGETS: readonly CloneTarget[] = [
  {
    id: "mauro_session",
    label: "Plantão-2 (Mauro Costa)",
    identity: "mauro.costa@linhaclara.sb",
    server: "srv-jan-stage.sb",
    file: "sessao-plantao2.tok",
    tokenValue: "SB-PLT2-9941-MAURO",
    protocol: "JWT / Sessão Operacional",
    summary: "Permite enviar protocolos e confrontar operadores se passando pelo turno Plantão-2 da Linha Clara.",
  },
  {
    id: "corvo_burner",
    label: "Burner @corvo_mar (Dário Braga)",
    identity: "@corvo_mar · Relay Cais",
    server: "srv-draga-09.sb",
    file: "burner-corvo.key",
    tokenValue: "CORVO-MAR-7731",
    protocol: "Relay Key / Radio-SMS",
    summary: "Clona o aparelho descartável do operador da draga para desviar rotas e interceptar despachos.",
  },
];

export function ClonadorApp({
  game,
  update,
  openApp,
}: {
  game: Game;
  update: () => void;
  openApp: (app: App) => void;
}) {
  const [selectedId, setSelectedId] = useState<"mauro_session" | "corvo_burner">("mauro_session");
  const [statusOut, setStatusOut] = useState("");

  const target = TARGETS.find((t) => t.id === selectedId)!;
  const serverOpen = game.unlockedServers.has(target.server);
  const cloned = game.unlockedDevices.has(target.id);

  function doClone() {
    const res = game.cloneDevice(target.id);
    setStatusOut(res.message);
    update();
  }

  return (
    <div className="noir-app clonador-app">
      <div className="cln-topbar">
        <div className="tool-topbar-group">
          <span className="cln-wordmark">CLONADOR // RF-SIM</span>
          <div className="cln-leds" aria-label="Estado do gravador">
            <span className={!serverOpen ? "lit-wait" : ""}>STANDBY</span>
            <span className={serverOpen && !cloned ? "lit-ready" : ""}>PRONTO</span>
            <span className={cloned ? "lit-ok" : ""}>GRAVADO</span>
          </div>
        </div>
        <div className="tool-topbar-group">
          <span className="tool-meta">{game.unlockedDevices.size}/4 slots ativos</span>
          <button
            type="button"
            className="cln-link-btn"
            onClick={() => openApp("Mensagens")}
          >
            Abrir Mensagens
          </button>
        </div>
      </div>

      <div className="comp-split">
        <aside className="comp-rail" aria-label="Tokens mapeados">
          {TARGETS.map((item) => {
            const isCloned = game.unlockedDevices.has(item.id);
            const hasHost = game.unlockedServers.has(item.server);
            return (
              <button
                key={item.id}
                type="button"
                className={"comp-target" + (selectedId === item.id ? " active" : "")}
                aria-pressed={selectedId === item.id}
                onClick={() => {
                  setSelectedId(item.id);
                  setStatusOut("");
                }}
              >
                <strong>{item.label}</strong>
                <div className="cln-target-foot">
                  <small>{item.file}</small>
                  <span className={isCloned ? "t-ok" : hasHost ? "t-sea" : "t-muted"}>
                    {isCloned ? "Ativo" : hasHost ? "Pronto" : "Bloq."}
                  </span>
                </div>
              </button>
            );
          })}
        </aside>

        <section className="clone-bench">
          <div className={"sim-card" + (cloned ? " active" : "")}>
            <div className="sim-chip" aria-hidden="true" />
            <div className="sim-meta">
              <span className="mono-cell t-muted">{target.protocol}</span>
              <h3>{target.label}</h3>
              <span className="mono-cell">{target.identity}</span>
              <code className="sim-token">
                {serverOpen ? target.tokenValue : "••••-••••-••••-••••"}
              </code>
            </div>
          </div>

          <p className="nm-insp-desc">{target.summary}</p>

          <ul className="clone-checklist">
            <li className={serverOpen ? "done" : ""}>
              <span>{serverOpen ? "✓" : "○"}</span>
              Acesso SSH ao host <code>{target.server}</code>
            </li>
            <li className={serverOpen ? "done" : ""}>
              <span>{serverOpen ? "✓" : "○"}</span>
              Payload capturado: <code>{target.file}</code>
            </li>
            <li className={cloned ? "done" : ""}>
              <span>{cloned ? "✓" : "○"}</span>
              Provisionado no seletor de Mensagens
            </li>
          </ul>

          <div className="inline-actions">
            {cloned ? (
              <button
                type="button"
                className="btn-accent"
                onClick={() => {
                  game.activeDevice = target.id as DeviceId;
                  update();
                  openApp("Mensagens");
                }}
              >
                Usar em Mensagens
              </button>
            ) : (
              <button
                type="button"
                className="btn-accent"
                disabled={!serverOpen}
                onClick={doClone}
              >
                Clonar Sessão
              </button>
            )}
            {!serverOpen && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => openApp("NetMap")}
              >
                Abrir NetMap
              </button>
            )}
          </div>
        </section>
      </div>

      {statusOut && (
        <div className="tool-console-pane" role="status" aria-live="polite">
          <div className={cloned ? "t-ok" : "t-warn"}>
            <RichText text={statusOut} />
          </div>
        </div>
      )}
    </div>
  );
}
