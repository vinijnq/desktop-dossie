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

function SessionDevice({ mobile, active }: { mobile: boolean; active: boolean }) {
  const display = active ? "#a8dec0" : "#c4b897";
  return (
    <svg className="session-device" viewBox="0 0 300 218" aria-hidden="true">
      {mobile ? (
        <g transform="rotate(10 150 109)">
          <rect x="93" y="9" width="114" height="205" rx="27" fill="#08090a" />
          <rect x="93" y="4" width="114" height="205" rx="27" fill="#353940" stroke="#71737a" strokeWidth="2" />
          <rect x="99" y="10" width="102" height="113" rx="22" fill="#171a1d" />
          <path d="M135 21h30" stroke="#565961" strokeWidth="4" strokeLinecap="round" />
          <rect x="108" y="31" width="84" height="61" rx="4" fill={display} />
          <path d="M115 43h3v-3h3v-3h3v-3m49 4h11v5h-11z" fill="none" stroke="#303c32" strokeWidth="2" />
          <text x="150" y="67" textAnchor="middle" fontSize="12" fontFamily="monospace" fill="#28322c">Relay Cais</text>
          <rect x="135" y="100" width="30" height="24" rx="7" fill="#6a6f70" stroke="#acaeab" />
          <path d="M109 111h16" stroke="#8ec2a7" strokeWidth="4" />
          <path d="M175 111h16" stroke="#e68168" strokeWidth="4" />
          {Array.from("123456789*0#").map((key, i) => (
            <g key={key} transform={`translate(${105 + (i % 3) * 31} ${132 + Math.floor(i / 3) * 17})`}>
              <rect width="28" height="14" rx="5" fill="#16181a" />
              <text x="14" y="11" textAnchor="middle" fill="#e3dfd7" fontSize="10">{key}</text>
            </g>
          ))}
        </g>
      ) : (
        <g transform="rotate(-9 150 110)">
          <rect x="24" y="44" width="252" height="156" rx="10" fill="#0a0a0c" />
          <rect x="24" y="39" width="252" height="156" rx="10" fill="#ede9d9" />
          <path d="M24 49q0-10 10-10h232q10 0 10 10v37H24Z" fill="#24555c" />
          <rect x="128" y="46" width="44" height="8" rx="4" fill="#121617" />
          <path d="M138 4h24v46h-24z" fill="#787877" stroke="#aeaeaa" />
          <circle cx="150" cy="33" r="5" fill="#353437" />
          <text x="40" y="75" fill="#f7f1de" fontWeight="700" fontSize="17">Linha Clara</text>
          <rect x="40" y="97" width="58" height="70" fill={display} />
          <circle cx="69" cy="120" r="15" fill="#566064" />
          <path d="M43 167q2-30 26-30t26 30" fill="#566064" />
          <text x="112" y="117" fill="#232626" fontSize="17" fontWeight="700">Mauro Costa</text>
          <text x="112" y="136" fill="#405158" fontSize="13">Plantão-2</text>
          <path d="M112 159h140" stroke="#313637" strokeWidth="19" strokeDasharray="1 3 4 2 1 2 2 3 1 2 5 2" />
        </g>
      )}
    </svg>
  );
}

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
          <span className="cln-wordmark">Gravador de sessões</span>
          <span className={serverOpen || cloned ? "t-ok" : "t-warn"}>
            {cloned ? "Sessão gravada" : serverOpen ? "Pronto para gravar" : "Aguardando acesso"}
          </span>
        </div>
        <div className="tool-topbar-group">
          <span className="tool-meta">{game.unlockedDevices.size} dispositivos ativos</span>
          <button
            type="button"
            className="cln-link-btn"
            onClick={() => openApp("Mensagens")}
          >
            Abrir Mensagens
          </button>
        </div>
      </div>

      <div className="clone-workspace">
        <aside className="clone-targets" aria-label="Tokens mapeados">
          {TARGETS.map((item) => {
            const isCloned = game.unlockedDevices.has(item.id);
            const hasHost = game.unlockedServers.has(item.server);
            return (
              <button
                key={item.id}
                type="button"
                className={"clone-target" + (selectedId === item.id ? " active" : "")}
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
                    {isCloned ? "Ativo" : hasHost ? "Pronto" : "Bloqueado"}
                  </span>
                </div>
              </button>
            );
          })}
        </aside>

        <section className="clone-bench">
          <figure className="clone-preview">
            <SessionDevice mobile={selectedId === "corvo_burner"} active={cloned} />
            <figcaption>
              <strong>{target.identity}</strong>
              {target.protocol}
              <code>{serverOpen ? target.tokenValue : "••••-••••-••••-••••"}</code>
            </figcaption>
          </figure>
          <div className="clone-process">
            <h3>{target.label}</h3>
            <p>{target.summary}</p>
            <ol className="clone-checklist">
              <li className={serverOpen ? "done" : ""}>
                <span>{serverOpen ? "✓" : "1"}</span>
                <div>Acesso ao servidor<code>{target.server}</code></div>
              </li>
              <li className={serverOpen ? "done" : ""}>
                <span>{serverOpen ? "✓" : "2"}</span>
                <div>Arquivo da sessão<code>{target.file}</code></div>
              </li>
              <li className={cloned ? "done" : ""}>
                <span>{cloned ? "✓" : "3"}</span>
                Disponível em Mensagens
              </li>
            </ol>
            {!serverOpen && <p>Abra o servidor no NetMap para liberar a gravação.</p>}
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
