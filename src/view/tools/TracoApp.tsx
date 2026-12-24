import React, { useState } from "react";
import type { Game, ServerId } from "../../kernel";
import { serversCatalog } from "../../case/servers";
import { RichText } from "../RichText";

function shiftClock(baseH: number, baseM: number, baseS: string, deltaMin: number) {
  const total = baseH * 60 + baseM + deltaMin;
  const normMin = ((total % 1440) + 1440) % 1440;
  const hh = String(Math.floor(normMin / 60)).padStart(2, "0");
  const mm = String(normMin % 60).padStart(2, "0");
  return `${hh}:${mm}:${baseS}`;
}

const NTP_EVENTS = [
  { label: "Embarque iniciado (TC-7720)", rawH: 22, rawM: 50, sec: "12", refH: 22, refM: 36, refStr: "22:36:12" },
  { label: "Cartão TC-8841 (Mauro Costa)", rawH: 22, rawM: 52, sec: "09", refH: 22, refM: 38, refStr: "22:38:09" },
  { label: "Partida Barca 22h40", rawH: 22, rawM: 54, sec: "00", refH: 22, refM: 40, refStr: "22:40:00" },
] as const;

export function TracoApp({
  game,
  update,
}: {
  game: Game;
  update: () => void;
}) {
  const [mode, setMode] = useState<"ntp" | "siem">("ntp");
  const [clockDelta, setClockDelta] = useState(0);
  const [corrA, setCorrA] = useState<ServerId>("term-mares.sb");
  const [corrB, setCorrB] = useState<ServerId>("estacao-local");
  const [consoleOut, setConsoleOut] = useState("");

  // Keep the entire adjustable range visible, including the last event at +30 min.
  const startMinute = 22 * 60 + 20;
  const minToPct = (minute: number) => (minute - startMinute) * 100 / 65;
  const aligned = clockDelta === -14;
  const calibrated = game.discoveredClues.has("clock_skew");
  const discoveredServers = serversCatalog.filter((s) => game.discoveredServers.has(s.id));

  const logsA = game.unlockedServers.has(corrA) ? game.machines[corrA].state.log : [];
  const logsB = game.unlockedServers.has(corrB) ? game.machines[corrB].state.log : [];

  return (
    <div className="noir-app traco-app dark-surface">
      <div className="trc-topbar">
        <div className="tool-topbar-group">
          <span className="trc-wordmark">TRAÇO · NTP/SIEM</span>
          <span className="trc-meta">Sincronia de tempo &amp; correlação</span>
        </div>
        <div className="seg-toggle trc-seg" role="tablist" aria-label="Modo do Traço">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "ntp"}
            className={mode === "ntp" ? "active" : ""}
            onClick={() => setMode("ntp")}
          >
            Calibração NTP {calibrated ? "✓" : ""}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "siem"}
            className={mode === "siem" ? "active" : ""}
            onClick={() => setMode("siem")}
          >
            Correlação Multi-Host
          </button>
        </div>
      </div>

      {mode === "ntp" ? (
        <div className="traco-body">
          <div className="trc-chrono-strip">
            <div className="trc-clock-box">
              <span>Capitania (UTC−3)</span>
              <strong className="trc-blue">22:38:09</strong>
            </div>
            <div className="trc-clock-box">
              <span>Portão B ajustado</span>
              <strong className={aligned ? "trc-green" : "trc-amber"}>
                {shiftClock(22, 52, "09", clockDelta)}
              </strong>
            </div>
            <div className="trc-clock-box">
              <span>Correção aplicada</span>
              <strong className={aligned ? "trc-green" : "trc-amber"}>
                {clockDelta >= 0 ? `+${clockDelta}` : clockDelta}m 00s
              </strong>
            </div>
          </div>

          <div className="traco-timeline-box">
            <div className="traco-ruler">
              {Array.from({ length: 66 }, (_, idx) => {
                const m = startMinute + idx;
                const major = idx % 10 === 0;
                return (
                  <span
                    key={m}
                    className={major ? "major" : "minor"}
                    style={{ left: `${minToPct(m)}%` }}
                  >
                    {major ? `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}` : ""}
                  </span>
                );
              })}
            </div>

            <div className="traco-track">
              <div className="traco-track-label">Rádio Capitania (UTC-3 NTP)</div>
              <div className="traco-rail">
                {NTP_EVENTS.map((ev) => (
                  <i
                    key={ev.label}
                    className="traco-pin ref"
                    style={{ left: `${minToPct(ev.refH * 60 + ev.refM)}%` }}
                    title={`Oficial: ${ev.refStr} · ${ev.label}`}
                  />
                ))}
              </div>
            </div>

            <div className="traco-track">
              <div className="traco-track-label">
                Portão B (Ajuste {clockDelta >= 0 ? `+${clockDelta}` : clockDelta} min)
              </div>
              <div className="traco-rail">
                {NTP_EVENTS.map((ev) => {
                  const refPct = minToPct(ev.refH * 60 + ev.refM);
                  const curPct = minToPct(ev.rawH * 60 + ev.rawM + clockDelta);
                  return (
                    <React.Fragment key={ev.label}>
                      <span
                        className={"traco-guide" + (aligned ? " ok" : "")}
                        style={{ left: `${refPct}%` }}
                      />
                      <i
                        className={"traco-pin local" + (aligned ? " ok" : "")}
                        style={{ left: `${curPct}%` }}
                        title={`Ajustado: ${shiftClock(ev.rawH, ev.rawM, ev.sec, clockDelta)}`}
                      />
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="esp-controls">
            <label htmlFor="traco-skew">
              Ajustar relógio do Portão B{" "}
              <strong className={aligned ? "t-ok" : "t-warn"}>
                {clockDelta >= 0 ? `+${clockDelta}` : clockDelta} min
              </strong>
            </label>
            <div className="esp-slider-bar">
              <button type="button" className="btn-mini" onClick={() => setClockDelta((d) => Math.max(-30, d - 5))}>
                -5m
              </button>
              <button type="button" className="btn-mini" onClick={() => setClockDelta((d) => Math.max(-30, d - 1))}>
                -1m
              </button>
              <input
                id="traco-skew"
                type="range"
                min={-30}
                max={30}
                step={1}
                value={clockDelta}
                onChange={(e) => setClockDelta(Number(e.target.value))}
              />
              <button type="button" className="btn-mini" onClick={() => setClockDelta((d) => Math.min(30, d + 1))}>
                +1m
              </button>
              <button type="button" className="btn-mini" onClick={() => setClockDelta((d) => Math.min(30, d + 5))}>
                +5m
              </button>
              <button
                type="button"
                className="btn-accent"
                onClick={() => {
                  const res = game.alignTracoOffset(clockDelta);
                  setConsoleOut(res.message);
                  update();
                }}
              >
                Confirmar ajuste
              </button>
            </div>
          </div>

          <div className="traco-records">
            <table className="tool-table">
              <thead>
                <tr>
                  <th>Evento</th>
                  <th>Portão B Bruto</th>
                  <th>Ajustado</th>
                  <th>Rádio Oficial</th>
                  <th>Delta</th>
                </tr>
              </thead>
              <tbody>
                {NTP_EVENTS.map((ev) => {
                  const diff = ev.rawH * 60 + ev.rawM + clockDelta - (ev.refH * 60 + ev.refM);
                  return (
                    <tr key={ev.label}>
                      <td>{ev.label}</td>
                      <td className="mono-cell t-muted">
                        {String(ev.rawH).padStart(2, "0")}:{String(ev.rawM).padStart(2, "0")}:{ev.sec}
                      </td>
                      <td className={"mono-cell " + (diff === 0 ? "t-ok" : "t-warn")}>
                        {shiftClock(ev.rawH, ev.rawM, ev.sec, clockDelta)}
                      </td>
                      <td className="mono-cell">{ev.refStr}</td>
                      <td className={"mono-cell " + (diff === 0 ? "t-ok" : "t-warn")}>
                        {diff === 0 ? "0m ✓" : `${diff > 0 ? "+" : ""}${diff}m`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="traco-body">
          <div className="traco-siem-bar">
            <select aria-label="Servidor A" value={corrA} onChange={(e) => setCorrA(e.target.value as ServerId)}>
              {discoveredServers.map((s) => (
                <option key={s.id} value={s.id}>{s.id}</option>
              ))}
            </select>
            <span className="t-muted">×</span>
            <select aria-label="Servidor B" value={corrB} onChange={(e) => setCorrB(e.target.value as ServerId)}>
              {discoveredServers.map((s) => (
                <option key={s.id} value={s.id}>{s.id}</option>
              ))}
            </select>
            <button
              type="button"
              className="btn-accent"
              onClick={() => {
                const res = game.correlateServers(corrA, corrB);
                setConsoleOut(res.report);
                update();
              }}
            >
              Correlacionar registros
            </button>
          </div>

          <div className="traco-siem-grid">
            <div className="traco-log-col">
              <div className="nm-section-label">{corrA}</div>
              {logsA.length ? (
                logsA.slice(-6).map((l, i) => (
                  <div key={i} className="traco-log-row">
                    <span className="mono-cell t-sea">{l.time}</span>
                    <span>{l.text}</span>
                  </div>
                ))
              ) : (
                <p className="t-muted nm-hint">Conecte-se em {corrA} para ler os eventos brutos.</p>
              )}
            </div>
            <div className="traco-log-col">
              <div className="nm-section-label">{corrB}</div>
              {logsB.length ? (
                logsB.slice(-6).map((l, i) => (
                  <div key={i} className="traco-log-row">
                    <span className="mono-cell t-sea">{l.time}</span>
                    <span>{l.text}</span>
                  </div>
                ))
              ) : (
                <p className="t-muted nm-hint">Conecte-se em {corrB} para ler os eventos brutos.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {consoleOut && (
        <div className="tool-console-pane" role="status" aria-live="polite">
          <pre className={aligned || calibrated ? "t-ok" : "t-muted"}>
            <RichText text={consoleOut} />
          </pre>
        </div>
      )}
    </div>
  );
}
