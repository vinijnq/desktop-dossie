import React, { useMemo, useState } from "react";
import type { Game, ServerId } from "../../kernel";
import { hashTargets, serversCatalog, serverMap } from "../../case/servers";
import type { App } from "../icons";
import { RichText } from "../RichText";

type Zone = "Local" | "Público" | "Municipal" | "Corporativo" | "Restrito";

const NODE_COORDS: Record<ServerId, { x: number; y: number }> = {
  "estacao-local": { x: 108, y: 205 },
  "chuva-node.sb": { x: 248, y: 92 },
  "term-mares.sb": { x: 248, y: 318 },
  "farol-tx.sb": { x: 422, y: 356 },
  "mail.jornaldavolta.sb": { x: 422, y: 74 },
  "srv-jan-stage.sb": { x: 422, y: 205 },
  "srv-saude-sync.sb": { x: 604, y: 122 },
  "srv-clara-ops.sb": { x: 604, y: 240 },
  "srv-draga-09.sb": { x: 604, y: 352 },
};

const TOPOLOGY_EDGES: readonly [ServerId, ServerId, boolean][] = [
  ["estacao-local", "chuva-node.sb", false],
  ["estacao-local", "term-mares.sb", false],
  ["estacao-local", "srv-jan-stage.sb", false],
  ["chuva-node.sb", "mail.jornaldavolta.sb", false],
  ["chuva-node.sb", "srv-jan-stage.sb", false],
  ["term-mares.sb", "farol-tx.sb", false],
  ["srv-jan-stage.sb", "srv-saude-sync.sb", true],
  ["srv-jan-stage.sb", "srv-clara-ops.sb", true],
  ["term-mares.sb", "srv-draga-09.sb", false],
];

const ZONE_BANDS: readonly { zone: Zone; x: number; w: number; label: string; cidr: string }[] = [
  { zone: "Local", x: 16, w: 162, label: "LAN · Sala 304", cidr: "127.0.0.0/8" },
  { zone: "Público", x: 188, w: 146, label: "DMZ / Público", cidr: "198.51.100.0/24" },
  { zone: "Corporativo", x: 344, w: 164, label: "Homologação", cidr: "172.16.40 · 10.14.0" },
  { zone: "Restrito", x: 518, w: 166, label: "VLAN / SCADA", cidr: "10.14.99 · 192.0.2" },
];

export function NetMapApp({
  game,
  activeHost,
  setHost,
  update,
  openApp,
}: {
  game: Game;
  activeHost: ServerId;
  setHost: (h: ServerId) => void;
  update: () => void;
  openApp: (app: App) => void;
}) {
  const [view, setView] = useState<"topology" | "table">("topology");
  const [selectedId, setSelectedId] = useState<ServerId>(activeHost);
  const [passInput, setPassInput] = useState<Record<string, string>>({});
  const [scanLog, setScanLog] = useState<string[]>([
    `[*] NetMap 4.2 pronto · pivô ativo: ${activeHost} (${serverMap[activeHost].ip})`,
  ]);

  const discovered = serversCatalog.filter((s) => game.discoveredServers.has(s.id));
  const selected = discovered.find((s) => s.id === selectedId) ?? serverMap[activeHost];
  const selectedUnlocked = game.unlockedServers.has(selected.id);
  const relatedHash = hashTargets.find((h) => h.server === selected.id);

  const visibleEdges = useMemo(
    () =>
      TOPOLOGY_EDGES.filter(
        ([a, b]) => game.discoveredServers.has(a) && game.discoveredServers.has(b),
      ),
    [game.discoveredServers.size],
  );

  function appendLog(lines: string[]) {
    setScanLog((prev) => [...prev.slice(-18), ...lines]);
  }

  function runScan(from: ServerId) {
    const found = game.scanNetwork(from);
    if (found.length) {
      appendLog([
        `$ nmap -sV --pivot ${from}`,
        `[+] ${found.length} novo(s) host(s) mapeado(s):`,
        ...found.map((f) => `    ${f}`),
      ]);
    } else {
      appendLog([
        `$ nmap -sV --pivot ${from}`,
        `[*] Nenhum novo salto direto a partir de ${from} (${serverMap[from].ports.length} portas locais).`,
      ]);
    }
    update();
  }

  function tryConnect(id: ServerId) {
    const res = game.connectServer(id, passInput[id] ?? "");
    appendLog([
      `$ ssh ${id}`,
      res.ok ? `[+] ${res.message}` : `[-] ${res.message}`,
    ]);
    if (res.ok) {
      setHost(id);
      setSelectedId(id);
    }
    update();
  }

  const effectiveHeat = (() => {
    let h = selected.heatCost;
    if (h === 0) return 0;
    if (game.phase === "Noite") {
      h = Math.round(h * (game.thoughts.vigilia_salobra.status === "completed" ? 0.35 : 0.5));
      if (game.officeUpgrades.has("trava_porta")) h = Math.max(1, h - 2);
    } else if (game.activeRetainers.has("vpn_dedicada")) {
      h = Math.round(h * 0.6);
    }
    if (game.proxyEnabled && game.proxyCharges > 0) h = Math.round(h * 0.45);
    return Math.max(2, h);
  })();

  return (
    <div className="noir-app netmap-app">
      <div className="nm-topbar">
        <div className="tool-topbar-group">
          <span className="nm-wordmark">Rede de Santa Bruma</span>
          <span className="nm-nic">eth0 · {serverMap[activeHost].ip}</span>
          <span className="tool-meta">
            {discovered.length}/{serversCatalog.length} nós · {game.unlockedServers.size} abertos
          </span>
        </div>
        <div className="tool-topbar-group">
          <button
            type="button"
            className="tool-status-btn"
            title="Gerenciar Tormenta ProxyChain no Terminal"
            onClick={() => openApp("Terminal")}
          >
            TUN0:{" "}
            <strong className={game.proxyEnabled ? "t-ok" : "t-muted"}>
              {game.proxyEnabled ? `UP (${game.proxyCharges})` : "DOWN"}
            </strong>
          </button>
          <div className="seg-toggle nm-seg" role="tablist" aria-label="Modo de visualização">
            <button
              type="button"
              role="tab"
              aria-selected={view === "topology"}
              className={view === "topology" ? "active" : ""}
              onClick={() => setView("topology")}
            >
              Topologia
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "table"}
              className={view === "table" ? "active" : ""}
              onClick={() => setView("table")}
            >
              Tabela
            </button>
          </div>
          <button
            type="button"
            className="nm-scan-btn"
            onClick={() => runScan(activeHost)}
          >
            Varrer de {activeHost}
          </button>
        </div>
      </div>

      <div className="netmap-split">
        <div className="netmap-canvas-pane">
          {view === "topology" ? (
            <svg
              viewBox="0 0 700 430"
              className="netmap-svg"
              role="group"
              aria-label="Mapa de topologia da rede de Santa Bruma"
            >
              <defs>
                <pattern id="nm-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#2dd4bf0d" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="700" height="430" fill="#061117" />
              <rect width="700" height="430" fill="url(#nm-grid)" />

              {ZONE_BANDS.map((band) => (
                <g key={band.zone}>
                  <rect
                    x={band.x}
                    y={24}
                    width={band.w}
                    height={382}
                    fill="#2dd4bf05"
                    stroke="#2dd4bf22"
                    strokeDasharray="3 4"
                  />
                  <text
                    x={band.x + 10}
                    y={41}
                    fill="#5eead4"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="ui-monospace, monospace"
                  >
                    {band.label}
                  </text>
                  <text
                    x={band.x + 10}
                    y={54}
                    fill="#87b4ba"
                    fontSize="10"
                    fontFamily="ui-monospace, monospace"
                  >
                    {band.cidr}
                  </text>
                </g>
              ))}

              {visibleEdges.map(([a, b, isVlan]) => {
                const pa = NODE_COORDS[a];
                const pb = NODE_COORDS[b];
                const bothOpen = game.unlockedServers.has(a) && game.unlockedServers.has(b);
                return (
                  <line
                    key={`${a}-${b}`}
                    x1={pa.x}
                    y1={pa.y}
                    x2={pb.x}
                    y2={pb.y}
                    stroke={bothOpen ? "#63b38d" : isVlan ? "#c99b52" : "#4b6275"}
                    strokeWidth={bothOpen ? 1.8 : 1.2}
                    strokeDasharray={isVlan ? "5 4" : undefined}
                    opacity="0.72"
                  />
                );
              })}

              {discovered.map((srv) => {
                const pos = NODE_COORDS[srv.id];
                const open = game.unlockedServers.has(srv.id);
                const isSel = selected.id === srv.id;
                const isPivot = activeHost === srv.id;
                const shortLabel = srv.id.replace(/\.sb$/, "");
                return (
                  <g
                    key={srv.id}
                    className={"nm-node" + (isSel ? " selected" : "")}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isSel}
                    aria-label={`${srv.id} (${open ? "aberto" : "trancado"})`}
                    onClick={() => setSelectedId(srv.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(srv.id);
                      }
                    }}
                  >
                    {isSel && (
                      <rect
                        x={pos.x - 66}
                        y={pos.y - 30}
                        width={132}
                        height={60}
                        fill="none"
                        stroke="#91d5cd"
                        strokeWidth="1.5"
                      />
                    )}
                    <rect
                      x={pos.x - 62}
                      y={pos.y - 26}
                      width={124}
                      height={52}
                      fill={open ? "#132024" : "#1d1814"}
                      stroke={open ? (isPivot ? "#83c99e" : "#4c756b") : "#9a743b"}
                      strokeWidth={isPivot ? 2 : 1.1}
                    />
                    <circle
                      cx={pos.x - 50}
                      cy={pos.y - 12}
                      r={3.5}
                      fill={open ? "#83c99e" : "#e3a951"}
                    />
                    <text
                      x={pos.x - 41}
                      y={pos.y - 9}
                      fill="#eef1f3"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="ui-monospace, monospace"
                    >
                      {shortLabel}
                    </text>
                    <text
                      x={pos.x - 52}
                      y={pos.y + 6}
                      fill="#95a4b3"
                      fontSize="10"
                      fontFamily="ui-monospace, monospace"
                    >
                      {srv.ip}
                    </text>
                    <text
                      x={pos.x - 52}
                      y={pos.y + 19}
                      fill={open ? "#83c99e" : "#e3b86d"}
                      fontSize="10"
                      fontFamily="ui-monospace, monospace"
                    >
                      {isPivot ? "Pivô ativo" : open ? "Sessão aberta" : `Bloqueado +${srv.heatCost}%`}
                    </text>
                  </g>
                );
              })}
            </svg>
          ) : (
            <div className="nm-table-wrap">
              <table className="tool-table">
                <thead>
                  <tr>
                    <th>Host</th>
                    <th>IP</th>
                    <th>Zona</th>
                    <th>Portas</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {discovered.map((srv) => {
                    const open = game.unlockedServers.has(srv.id);
                    return (
                      <tr
                        key={srv.id}
                        className={selected.id === srv.id ? "selected" : ""}
                        onClick={() => setSelectedId(srv.id)}
                      >
                        <td className="mono-cell">
                          <button type="button" aria-pressed={selected.id === srv.id}>
                            {activeHost === srv.id ? "* " : ""}{srv.id}
                          </button>
                        </td>
                        <td className="mono-cell">{srv.ip}</td>
                        <td>{srv.zone}</td>
                        <td className="mono-cell">{srv.ports.join("  ")}</td>
                        <td>
                          <span className={open ? "t-ok" : "t-warn"}>
                            {open ? "Aberto" : "Trancado"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="netmap-inspector" aria-label="Detalhes do host">
          <div className="nm-insp-head">
            <div>
              <h3>{selected.id}</h3>
              <span className="mono-cell t-muted">
                {selected.ip} · {selected.zone}
              </span>
            </div>
            <span className={"tool-flag " + (selectedUnlocked ? "ok" : "warn")}>
              {selectedUnlocked ? "Aberto" : "Trancado"}
            </span>
          </div>

          <p className="nm-insp-desc">
            <RichText text={selected.description} />
          </p>

          <div className="nm-ports">
            <div className="nm-section-label">Portas e serviços</div>
            <table className="tool-table compact">
              <thead>
                <tr>
                  <th>Porta</th>
                  <th>Serviço</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {selected.ports.map((p) => {
                  const [port, svc] = p.split("/");
                  return (
                    <tr key={p}>
                      <td className="mono-cell">{port}</td>
                      <td className="mono-cell">{svc ?? "tcp"}</td>
                      <td className={selectedUnlocked ? "t-ok" : "t-warn"}>
                        {selectedUnlocked ? "open" : "filtered"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="nm-heat-row">
            <span>Calor estimado na invasão</span>
            <strong className={effectiveHeat >= 20 ? "t-warn" : "t-ok"}>
              {selected.heatCost === 0 ? "0%" : `+${effectiveHeat}%`}
            </strong>
          </div>

          {selectedUnlocked ? (
            <div className="nm-actions">
              <button
                type="button"
                className="btn-accent"
                onClick={() => {
                  setHost(selected.id);
                  appendLog([`[*] Host pivô alterado para ${selected.id}.`]);
                  update();
                }}
              >
                {activeHost === selected.id ? "Pivô ativo" : "Definir como pivô"}
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => runScan(selected.id)}
              >
                Varrer VLAN
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setHost(selected.id);
                  openApp("Arquivos");
                }}
              >
                Abrir em Arquivos
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setHost(selected.id);
                  openApp("Terminal");
                }}
              >
                Abrir no Terminal
              </button>
            </div>
          ) : (
            <form
              className="nm-auth-form"
              onSubmit={(e) => {
                e.preventDefault();
                tryConnect(selected.id);
              }}
            >
              <label htmlFor="nm-ssh-pass">Credencial SSH / token</label>
              <div className="nm-auth-row">
                <input
                  id="nm-ssh-pass"
                  type="text"
                  placeholder="Senha, token ou 2FA"
                  value={passInput[selected.id] ?? ""}
                  onChange={(e) =>
                    setPassInput({ ...passInput, [selected.id]: e.target.value })
                  }
                />
                <button type="submit" className="btn-accent">
                  Conectar
                </button>
              </div>
              <small className="nm-hint">
                <RichText text={selected.accessHint} />
              </small>
              {relatedHash && !game.crackedHashes.has(relatedHash.id) && (
                <div className="nm-cli-callout">
                  <span>Hash capturado. Quebre pelo Terminal:</span>
                  <code>chaveiro {relatedHash.id} &lt;palavra&gt;</code>
                </div>
              )}
            </form>
          )}
        </aside>
      </div>

      <div className="tool-console-pane" role="status" aria-live="polite">
        {scanLog.slice(-5).map((line, i) => (
          <div
            key={i}
            className={
              line.startsWith("[+]")
                ? "t-ok"
                : line.startsWith("[-]")
                  ? "t-err"
                  : line.startsWith("$ ")
                    ? "t-cmd"
                    : "t-muted"
            }
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}
