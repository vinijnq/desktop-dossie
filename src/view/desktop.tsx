import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Case, clock, type Host } from "../kernel";
import Frame, { type Action, type Panel } from "./Frame";
import { apps, Icon, Waves, type App } from "./icons";
import type { Entry } from "./Tools";
import { Content } from "./Content";
import { Harbor } from "./Harbor";

function Desktop() {
  const [game] = useState(() => new Case());
  const [host, setHost] = useState<Host>("Redação");
  const [panels, setPanels] = useState<Panel[]>([
    { name: "Contrato", min: false, max: false },
  ]);
  const menuList = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState("");
  const [file, setFile] = useState("");
  const [verdict, setVerdict] = useState("");
  const [notice, setNotice] = useState("");
  const [, render] = useState(0);
  const history = useRef<Record<Host, Entry[]>>({ Chuva: [], Redação: [] });
  const [logTarget, setLogTarget] = useState<{ pid: number } | null>(null);
  const [processRequest, refreshProcesses] = useState(0);
  function followJob() {
    refreshProcesses((n) => n + 1);
    action("Processos");
  }
  const [fileRequest, refreshFiles] = useState(0);
  function openFile(name: string) {
    setFile(name);
    refreshFiles((n) => n + 1);
  }
  function showLogs(pid: number) {
    setLogTarget({ pid });
    action("Logs");
  }
  const active = panels.filter((p) => !p.min).at(-1);
  const system = game.machines[host].state;
  function action(name: App, op: Action = "focus") {
    setMenu("");
    if (name === "Logs" && op === "close") setLogTarget(null);
    setPanels((all) => {
      const panel = all.find((p) => p.name === name) ?? {
        name,
        min: false,
        max: false,
      };
      const rest = all.filter((p) => p.name !== name);
      if (op === "close") return rest;
      if (op === "min") return [{ ...panel, min: true }, ...rest];
      return [
        ...rest,
        { ...panel, min: false, max: op === "max" ? !panel.max : panel.max },
      ];
    });
  }
  function switchHost(h: Host) {
    if (h === host) return;
    setHost(h);
    setLogTarget(null);
    setFile("");
    setNotice("");
  }
  function run(cmd: string, terminal = false) {
    const time = clock(system.time);
    const hadProof = system.disk.some((f) => f.proof);
    const result = game.execute(host, cmd);
    if (terminal)
      history.current[host] = [
        ...history.current[host].slice(-99),
        { cmd, time, result },
      ];
    const verb = cmd.split(/\s+/)[0];
    if (verb === "restaurar" || !system.online || verb === "reiniciar") {
      refreshProcesses((n) => n + 1);
      setLogTarget(null);
    }
    if (verb === "restaurar") openFile("");
    const proof = system.disk.find((f) => f.proof);
    if (!hadProof && proof) openFile(proof.name);
    if (verb === "fixar" && result === "Prova fixada") action("Mural");
    setNotice(
      !terminal && active?.name === "Máquinas" && verb !== "avancar"
        ? result
        : "",
    );
    render((n) => n + 1);
  }
  function cycle() {
    const next = panels.find((p) => !p.min && p !== active);
    if (next) action(next.name);
  }
  const windowActions: [string, string, () => void][] = [
    ["Alternar janela", "Alt + J", cycle],
    [
      active?.max ? "Restaurar janela" : "Maximizar",
      "Alt + Enter",
      () => active && action(active.name, "max"),
    ],
    ["Minimizar", "Alt + M", () => active && action(active.name, "min")],
    ["Fechar", "Alt + Q", () => active && action(active.name, "close")],
  ];
  useEffect(() => {
    if (menu)
      menuList.current
        ?.querySelector<HTMLButtonElement>("button:enabled")
        ?.focus();
  }, [menu]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (menu && ["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
        const items = Array.from(
          menuList.current!.querySelectorAll<HTMLButtonElement>(
            "button:enabled",
          ),
        );
        if (!items.length) return;
        const i = items.indexOf(document.activeElement as HTMLButtonElement);
        const next =
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? items.length - 1
              : (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
                items.length;
        items[next]?.focus();
        e.preventDefault();
        return;
      }
      if (menu && e.key === "Tab") setMenu("");
      if (e.key === "Escape") {
        if (menu)
          document
            .querySelector<HTMLButtonElement>(
              "header button[aria-expanded=true]",
            )
            ?.focus();
        setMenu("");
        return;
      }
      if (!e.altKey) return;
      const key = e.key.toLowerCase(),
        app = apps[Number(key) - 1];
      if (app) {
        e.preventDefault();
        action(app);
        return;
      }
      if (key === "b") {
        e.preventDefault();
        setMenu(menu === "apps" ? "" : "apps");
        return;
      }
      const item = windowActions[["j", "enter", "m", "q"].indexOf(key)];
      if (item) {
        e.preventDefault();
        item[2]();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <div
      className="desktop"
      onPointerDown={(e) => {
        if (!(e.target as Element).closest("header")) setMenu("");
      }}
    >
      <Harbor />
      <header>
        <button
          className="brand"
          aria-expanded={menu === "apps"}
          onClick={() => setMenu(menu === "apps" ? "" : "apps")}
        >
          <Waves />
          Santa Bruma
        </button>
        <button
          aria-expanded={menu === "windows"}
          onClick={() => setMenu(menu === "windows" ? "" : "windows")}
        >
          Janela
        </button>
        <span className="current">{active?.name}</span>
        <button
          className="status"
          onClick={() => action("Máquinas")}
          title="Abrir Máquinas"
        >
          <i className={system.online ? "on" : "off"} />
          {host}
        </button>
        <time>{clock(system.time)}</time>
        {menu && (
          <div ref={menuList} className={"dropdown " + menu}>
            {menu === "apps" ? (
              apps.map((a, i) => (
                <button key={a} onClick={() => action(a)}>
                  <Icon app={a} />
                  {a}
                  <kbd>Alt + {i + 1}</kbd>
                </button>
              ))
            ) : (
              <>
                {windowActions.map(([label, shortcut, click], i) => (
                  <button
                    key={label}
                    disabled={
                      !active || (!i && panels.filter((p) => !p.min).length < 2)
                    }
                    onClick={click}
                  >
                    {label}
                    <kbd>{shortcut}</kbd>
                  </button>
                ))}
                <hr />
                {panels.map((p) => (
                  <button
                    key={p.name}
                    aria-pressed={p === active}
                    onClick={() => action(p.name)}
                  >
                    <Icon app={p.name} />
                    {p.name}
                    <kbd>{p.min ? "Minimizada" : p === active ? "✓" : ""}</kbd>
                  </button>
                ))}
                <hr />
                <p>
                  Ocupar metade <kbd>Alt + [ ou ]</kbd>
                </p>
                <p>
                  Mover <kbd>Alt + setas</kbd>
                </p>
                <p>
                  Redimensionar <kbd>Alt + Shift + setas</kbd>
                </p>
                <p>
                  Aplicativos <kbd>Alt + B</kbd>
                </p>
              </>
            )}
          </div>
        )}
      </header>
      <main>
        {/* Keep DOM order stable during focus changes to retain pointer capture. */}
        {panels
          .slice()
          .sort((a, b) => apps.indexOf(a.name) - apps.indexOf(b.name))
          .map((p) => (
            <Frame
              key={p.name}
              {...p}
              z={panels.indexOf(p) + 1}
              active={p === active}
              action={(a) => action(p.name, a)}
            >
              <Content
                app={p.name}
                game={game}
                host={host}
                switchHost={switchHost}
                file={file}
                select={openFile}
                choose={setFile}
                fileRequest={fileRequest}
                logTarget={logTarget}
                processRequest={processRequest}
                followJob={followJob}
                showLogs={showLogs}
                clearHistory={() => {
                  history.current[host] = [];
                  render((n) => n + 1);
                }}
                run={run}
                open={action}
                history={history.current[host]}
                notice={notice}
                verdict={verdict}
                setVerdict={setVerdict}
              />
            </Frame>
          ))}
      </main>
      <nav aria-label="Aplicativos">
        {apps.map((a, i) => {
          const p = panels.find((w) => w.name === a);
          return (
            <button
              key={a}
              aria-label={a}
              aria-pressed={a === active?.name}
              data-state={!p ? "closed" : p.min ? "min" : "open"}
              title={`${a} · Alt + ${i + 1}`}
              onClick={() => action(a, a === active?.name ? "min" : "focus")}
            >
              <Icon app={a} />
              <span>{a}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Desktop />);
