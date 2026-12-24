import React, { useState } from "react";
import type { Game, ServerId } from "../../kernel";
import { hashTargets, serversCatalog, serverMap } from "../../case/servers";
import { Icon, type App } from "../icons";
import { contextAt, Item, listKeys, Menu, type Anchor } from "../Menu";
import { RichText } from "../RichText";
import { AppMenu, WindowTitle } from "../WindowChrome";
import { MachineArt } from "./MachineArt";

// Columns are hops away from the investigator's desk. The order inside each
// one keeps the cables from crossing.
const hops: readonly (readonly ServerId[])[] = [
  ["estacao-local"],
  ["chuva-node.sb", "srv-jan-stage.sb", "term-mares.sb"],
  ["mail.jornaldavolta.sb", "srv-saude-sync.sb", "srv-clara-ops.sb", "srv-draga-09.sb", "farol-tx.sb"],
];
const hopNames = ["Sua mesa", "1 salto", "2 saltos"];

const cables: readonly (readonly [ServerId, ServerId])[] = [
  ["estacao-local", "chuva-node.sb"],
  ["estacao-local", "srv-jan-stage.sb"],
  ["estacao-local", "term-mares.sb"],
  ["chuva-node.sb", "srv-jan-stage.sb"],
  ["chuva-node.sb", "mail.jornaldavolta.sb"],
  ["srv-jan-stage.sb", "srv-saude-sync.sb"],
  ["srv-jan-stage.sb", "srv-clara-ops.sb"],
  ["term-mares.sb", "srv-draga-09.sb"],
  ["term-mares.sb", "farol-tx.sb"],
];

const place = (id: ServerId) => serverMap[id].name.split(" · ")[0];

// The cables that lead from the desk to a host.
function routeTo(id: ServerId, known: (id: ServerId) => boolean) {
  const route = new Set<string>();
  let at: ServerId | undefined = id;
  while (at && at !== "estacao-local") {
    const cable: readonly [ServerId, ServerId] | undefined = cables.find(([a, b]) => b === at && known(a));
    if (!cable) break;
    route.add(cable.join());
    at = cable[0];
  }
  return route;
}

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
  const [view, setView] = useState<"map" | "list">("map");
  const [selectedId, setSelectedId] = useState<ServerId>(activeHost);
  const [passwords, setPasswords] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<{ text: string; tone?: "ok" | "danger" } | null>(null);
  const [fresh, setFresh] = useState<readonly ServerId[]>([]);
  const [menu, setMenu] = useState<Anchor | null>(null);

  const known = (id: ServerId) => game.discoveredServers.has(id);
  const isOpen = (id: ServerId) => game.unlockedServers.has(id);
  const discovered = serversCatalog.filter((s) => known(s.id));
  const selected = discovered.find((s) => s.id === selectedId) ?? serverMap[activeHost];
  const selectedOpen = isOpen(selected.id);
  const hash = hashTargets.find((h) => h.server === selected.id && !game.crackedHashes.has(h.id));

  const columns = hops.map((ids) => ids.filter(known)).filter((ids) => ids.length);
  const spots = new Map<ServerId, { x: number; y: number }>();
  columns.forEach((ids, col) =>
    ids.forEach((id, row) =>
      spots.set(id, {
        x: ((col + 0.5) / columns.length) * 100,
        // The top strip holds the column names.
        y: 6 + ((row + 0.5) / ids.length) * 94,
      }),
    ),
  );
  const route = routeTo(selected.id, known);
  // Cables share trunks: draw the closed ones first and the route on top.
  const rank = ([a, b]: readonly [ServerId, ServerId]) => (route.has([a, b].join()) ? 2 : isOpen(b) ? 1 : 0);
  const drawn = cables.filter(([a, b]) => known(a) && known(b)).sort((x, y) => rank(x) - rank(y));

  function select(id: ServerId) {
    setSelectedId(id);
    setNotice(null);
  }

  function scan(from: ServerId) {
    const before = new Set(game.discoveredServers);
    const found = game.scanNetwork(from);
    setFresh([...game.discoveredServers].filter((id) => !before.has(id)));
    setNotice(
      found.length
        ? { text: `${found.length} ${found.length === 1 ? "máquina nova" : "máquinas novas"} a partir de ${from}.`, tone: "ok" }
        : { text: `Nada novo ao alcance de ${from}. Tente varrer de outra máquina aberta.` },
    );
    update();
  }

  function connect(id: ServerId) {
    const res = game.connectServer(id, passwords[id] ?? "");
    setNotice({ text: res.message, tone: res.ok ? "ok" : "danger" });
    if (res.ok) {
      setHost(id);
      setSelectedId(id);
    }
    update();
  }

  function use(id: ServerId) {
    setHost(id);
    setNotice({ text: `As varreduras agora saem de ${id}.` });
    update();
  }

  function openIn(app: App) {
    setHost(selected.id);
    openApp(app);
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

  const commands = selectedOpen ? (
    <>
      <Item icon={<Icon app="Arquivos" />} onClick={() => openIn("Arquivos")}>Abrir em Arquivos</Item>
      <Item icon={<Icon app="Terminal" />} onClick={() => openIn("Terminal")}>Abrir no Terminal</Item>
      <hr />
      <Item icon={<Icon app="recarregar" />} onClick={() => scan(selected.id)}>Varrer daqui</Item>
      <Item checked={activeHost === selected.id} onClick={() => use(selected.id)}>
        Ponto de partida
      </Item>
    </>
  ) : (
    <Item icon={<Icon app="chave" />} onClick={() => document.getElementById("nm-ssh-pass")?.focus()}>
      Informar credencial…
    </Item>
  );

  const machineState = (id: ServerId) =>
    activeHost === id ? "Ponto de partida" : isOpen(id) ? "Aberta" : "Trancada";

  return (
    <div className="noir-app netmap-app">
      <WindowTitle>{selected.id}</WindowTitle>
      <AppMenu label="Rede">
        <Item icon={<Icon app="recarregar" />} onClick={() => scan(activeHost)}>Varrer de {activeHost}</Item>
        <hr />
        <Item checked={view === "map"} onClick={() => setView("map")}>Ver como mapa</Item>
        <Item checked={view === "list"} onClick={() => setView("list")}>Ver como lista</Item>
      </AppMenu>
      <AppMenu label="Máquina">{commands}</AppMenu>

      <div className="toolbar nm-toolbar">
        <button type="button" className="btn-accent" onClick={() => scan(activeHost)}>
          <Icon app="recarregar" /> Varrer rede
        </button>
        <label className="nm-from">
          <span>a partir de</span>
          <select
            aria-label="Ponto de partida da varredura"
            value={activeHost}
            onChange={(e) => use(e.target.value as ServerId)}
          >
            {discovered.filter((s) => isOpen(s.id)).map((s) => <option key={s.id}>{s.id}</option>)}
          </select>
        </label>
        <div className="seg-toggle" role="group" aria-label="Modo de visualização">
          <button type="button" aria-pressed={view === "map"} onClick={() => setView("map")}>Mapa</button>
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>Lista</button>
        </div>
      </div>

      <div className="nm-split">
        {view === "map" ? (
          <div className="nm-map" onKeyDown={listKeys} role="group" aria-label="Mapa da rede de Santa Bruma">
            <div className={"nm-plane" + (discovered.length > 6 ? " full" : "")}>
              <div className="nm-hops" aria-hidden="true">
                {columns.map((_, i) => <span key={i}>{hopNames[i]}</span>)}
              </div>
              <svg className="nm-cables" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {drawn.map(([a, b]) => {
                  const from = spots.get(a)!;
                  const to = spots.get(b)!;
                  const mid = (from.x + to.x) / 2;
                  return (
                    <path
                      key={a + b}
                      className={(isOpen(b) ? "open" : "") + (route.has([a, b].join()) ? " route" : "")}
                      d={`M${from.x} ${from.y}H${mid}V${to.y}H${to.x}`}
                    />
                  );
                })}
              </svg>
              {discovered.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={"nm-node" + (fresh.includes(s.id) ? " fresh" : "") + (isOpen(s.id) ? "" : " shut")}
                  style={{ left: spots.get(s.id)!.x + "%", top: spots.get(s.id)!.y + "%" }}
                  aria-pressed={selected.id === s.id}
                  aria-label={`${s.id}, ${place(s.id)}, ${machineState(s.id)}`}
                  onClick={() => select(s.id)}
                  onDoubleClick={() => isOpen(s.id) && openIn("Arquivos")}
                  onContextMenu={(e) => {
                    select(s.id);
                    setMenu(contextAt(e));
                  }}
                >
                  <span className="nm-machine">
                    <MachineArt id={s.id} />
                    {!isOpen(s.id) && <i className="nm-lock"><Icon app="cadeado" /></i>}
                    {activeHost === s.id && <i className="nm-here" title="Ponto de partida"><Icon app="marca" /></i>}
                  </span>
                  <strong>{place(s.id)}</strong>
                  <small>{s.id}</small>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="nm-list">
            <table className="data-table">
              <thead>
                <tr><th>Máquina</th><th>IP</th><th>Zona</th><th>Portas</th><th>Acesso</th></tr>
              </thead>
              <tbody onKeyDown={listKeys}>
                {discovered.map((s) => (
                  <tr key={s.id} className={selected.id === s.id ? "selected" : ""} onClick={() => select(s.id)}>
                    <td>
                      <button type="button" aria-pressed={selected.id === s.id}>
                        <MachineArt id={s.id} /> {s.id}
                      </button>
                    </td>
                    <td>{s.ip}</td>
                    <td>{s.zone}</td>
                    <td>{s.ports.map((p) => p.split("/")[0]).join(", ")}</td>
                    <td>{machineState(s.id)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {menu && (
          <Menu label={`Comandos de ${selected.id}`} anchor={menu} dismiss={() => setMenu(null)}>
            {commands}
          </Menu>
        )}

        <aside className="nm-inspector" aria-label="Detalhes da máquina" key={selected.id}>
          <header>
            <MachineArt id={selected.id} />
            <div>
              <h3>{selected.id}</h3>
              <small><RichText text={selected.name} /></small>
            </div>
          </header>
          <p><RichText text={selected.description} /></p>

          {selectedOpen ? (
            <div className="nm-actions">
              <button type="button" className="btn-accent" onClick={() => openIn("Arquivos")}>
                <Icon app="Arquivos" /> Abrir em Arquivos
              </button>
              <button type="button" className="btn-ghost" onClick={() => openIn("Terminal")}>
                <Icon app="Terminal" /> Abrir no Terminal
              </button>
              <button type="button" className="btn-ghost" onClick={() => scan(selected.id)}>
                <Icon app="recarregar" /> Varrer daqui
              </button>
            </div>
          ) : (
            <form
              className="nm-access"
              onSubmit={(e) => {
                e.preventDefault();
                connect(selected.id);
              }}
            >
              <label htmlFor="nm-ssh-pass">Senha, token ou código 2FA</label>
              <div>
                <input
                  id="nm-ssh-pass"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={passwords[selected.id] ?? ""}
                  onChange={(e) => setPasswords({ ...passwords, [selected.id]: e.target.value })}
                />
                <button type="submit" className="btn-accent">Conectar</button>
              </div>
              <small><RichText text={selected.accessHint} /></small>
              {hash && (
                <small>
                  Há um hash capturado. No Terminal: <code className="inline-code">chaveiro {hash.id} palavra</code>
                </small>
              )}
            </form>
          )}

          <dl>
            <div><dt>Endereço</dt><dd>{selected.ip}</dd></div>
            <div><dt>Zona</dt><dd>{selected.zone}</dd></div>
            <div><dt>Acesso</dt><dd className={selectedOpen ? "ok-text" : "warn-text"}>{machineState(selected.id)}</dd></div>
            {!selectedOpen && (
              <div><dt>Calor ao invadir</dt><dd className={effectiveHeat >= 20 ? "danger-text" : ""}>+{effectiveHeat}%</dd></div>
            )}
          </dl>
          <h4>Serviços</h4>
          <dl>
            {selected.ports.map((p) => {
              const [port, service] = p.split("/");
              return <div key={p}><dt>{port}</dt><dd>{service ?? "tcp"}</dd></div>;
            })}
          </dl>
        </aside>
      </div>

      <div className="status-bar">
        <span role="status" className={notice?.tone ? notice.tone + "-text" : ""}>
          {notice?.text ??
            (route.size
              ? `${selected.id} fica a ${route.size} ${route.size > 1 ? "saltos" : "salto"} da sua mesa.`
              : "Esta é a sua máquina.")}
        </span>
        <span>
          Tormenta {game.proxyEnabled ? `ativa (${game.proxyCharges})` : "desligada"}
        </span>
        <span>{discovered.length} de {serversCatalog.length} máquinas</span>
      </div>
    </div>
  );
}
