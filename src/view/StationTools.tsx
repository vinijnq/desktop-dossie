import { Investigator } from "./Investigator";
import React, { useEffect, useRef, useState } from "react";
import { folders, terminalCommands, type Game, type ServerId } from "../kernel";
import { hashTargets, serversCatalog, toolsCatalog } from "../case/servers";
import { apps, Icon, toolApps, type App } from "./icons";
import { below, contextAt, listKeys, Menu, type Anchor } from "./Menu";
import { matchFile, searchStation, searchTerms } from "./file-search";
import { RichText } from "./RichText";
import { AudioMessageCard } from "./VoiceControls";

type FilesProps = {
  showPin: (id: string) => void;
  openApp: (a: App) => void;
  game: Game;
  host: ServerId;
  setHost: (h: ServerId) => void;
  update: () => void;
};

function FileHostSelector({
  game,
  host,
  setHost,
}: Omit<FilesProps, "update" | "showPin" | "openApp">) {
  const canAccessHost = game.unlockedServers.has(host);
  return (
    <select
      aria-label="Servidor ativo"
      value={host}
      onChange={(e) => setHost(e.target.value as ServerId)}
    >
      {!canAccessHost && (
        <option value={host} disabled>
          {host} (bloqueado)
        </option>
      )}
      {serversCatalog
        .filter((srv) => game.unlockedServers.has(srv.id))
        .map((srv) => (
          <option key={srv.id} value={srv.id}>
            {srv.id} ({srv.zone})
          </option>
        ))}
    </select>
  );
}

export function FilesApp(props: FilesProps) {
  const { game, host, setHost } = props;
  // Terminal can select a discovered host before it is unlocked. Never mount
  // the file list, search, or inspector for that disk until access is granted.
  if (!game.unlockedServers.has(host)) {
    return (
      <div className="noir-app files-app">
        <div className="toolbar-row">
          <FileHostSelector game={game} host={host} setHost={setHost} />
        </div>
        <p className="inline-banner" role="status">
          Conecte-se primeiro em {host}.
        </p>
      </div>
    );
  }
  return <AccessibleFilesApp key={host} {...props} />;
}

function AccessibleFilesApp({ game, host, setHost, update, showPin, openApp }: FilesProps) {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"pasta" | "disco">("pasta");
  const [selected, setSelected] = useState("");
  const [editing, setEditing] = useState<{
    mode: "criar" | "editar";
    name: string;
    body: string;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const [extraOut, setExtraOut] = useState("");

  const [menu, setMenu] = useState<Anchor | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const m = game.machines[host];
  const s = m.state;
  const terms = searchTerms(query);
  const acrossDisk = scope === "disco" && terms.length > 0;
  const sources = s.disk.map((f) => ({
    ...f,
    key: "source:" + f.name,
    folder: "Fontes" as const,
    locked: !!(f.lockedByHash && !game.crackedHashes.has(f.lockedByHash)),
  }));
  const work = s.work.map((f) => ({ ...f, key: "work:" + f.id, locked: false }));
  const items = [...sources, ...work];
  const matches = acrossDisk
    ? searchStation(
        sources.map((f) => (f.locked ? { ...f, access: "sistema" as const, body: "" } : f)),
        s.work,
        true,
        terms,
      )
    : [];
  const visible = items.filter((f) =>
    acrossDisk
      ? matches.some((r) => r.key === f.key)
      : f.folder === s.folder &&
        (!terms.length || matchFile(f.name, f.locked ? undefined : f.body, terms)),
  );
  const current = visible.find((f) => f.key === selected) ?? visible[0];
  const source = current && "access" in current ? current : undefined;
  const pinId =
    current && "id" in current ? `work_${host}_${current.id}` : `file_${host}_${current?.name}`;
  const pinned = game.pinCards.some((c) => c.id === pinId);

  function clearPreview() {
    setNotice("");
    setEditing(null);
    setExtraOut("");
    setMenu(null);
  }

  function open(item: typeof current) {
    clearPreview();
    m.navigate(item.folder);
    setScope("pasta");
    setSelected(item.key);
    if (item.folder === "Fontes") {
      const res = game.readServerFile(host, item.name);
      if (!res.ok) setNotice(res.error ?? "");
    }
    update();
  }

  function pin() {
    if (pinned) return showPin(pinId);
    if (source) {
      const res = game.readServerFile(host, source.name);
      if (!res.ok) {
        setNotice(res.error ?? "");
        return;
      }
    }
    game.pinCard({
      id: pinId,
      title: current.name,
      source: source ? host : `${host}/${current.folder}`,
      excerpt: current.body.slice(0, 180),
      category: source ? "prova" : "nota",
    });
    setNotice(`${current.name} fixado no Mural.`);
    update();
  }

  function keys(e: React.KeyboardEvent) {
    if (e.target === search.current && !e.altKey) {
      if (e.key === "Escape") {
        e.preventDefault();
        setQuery("");
        setScope("pasta");
      } else if (e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault();
        const row = list.current?.querySelector<HTMLButtonElement>(".file-row");
        row?.focus();
        if (e.key === "Enter") row?.click();
      }
    }
  }

  return (
    <div className="noir-app files-app" onKeyDown={keys}>
      <div className="toolbar-row">
        <FileHostSelector game={game} host={host} setHost={setHost} />
        <div className="tabs">
          {folders.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={s.folder === f && !acrossDisk}
              onClick={() => {
                m.navigate(f);
                setSelected("");
                setScope("pasta");
                clearPreview();
                update();
              }}
            >
              {f}
            </button>
          ))}
        </div>
        <label className="file-search">
          <Icon app="busca" />
          <input
            ref={search}
            data-window-search
            type="search"
            aria-label="Buscar arquivos"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setExtraOut("");
              setNotice("");
              if (!e.target.value.trim()) setScope("pasta");
            }}
            placeholder="Buscar arquivos"
            title="Buscar arquivos (Ctrl+F)"
          />
        </label>
        {s.folder !== "Fontes" && !acrossDisk && (
          <button
            type="button"
            className="btn-mini"
            onClick={() => {
              clearPreview();
              setEditing({ mode: "criar", name: "nota.txt", body: "" });
            }}
          >
            + Nova nota
          </button>
        )}
      </div>
      {terms.length > 0 && (
        <div className="search-scope">
          Buscar em
          <button aria-pressed={!acrossDisk} onClick={() => setScope("pasta")}>
            Pasta {s.folder}
          </button>
          <button aria-pressed={acrossDisk} onClick={() => setScope("disco")}>
            Disco de {host}
          </button>
        </div>
      )}
      <div className="split-pane">
        <div className="file-list-pane" ref={list} onKeyDown={listKeys} aria-label="Lista de arquivos">
          {visible.map((item) => {
            const active = current.key === item.key;
            function actions(anchor: Anchor) {
              setSelected(item.key);
              if (!active) clearPreview();
              setMenu(anchor);
            }
            return (
              <button
                key={item.key}
                className={"file-row" + (active ? " active" : "")}
                data-format={item.name.split(".").pop()}
                data-window-primary-focus={active || undefined}
                aria-pressed={active}
                aria-haspopup="menu"
                onClick={() => open(item)}
                onContextMenu={(e) => actions(contextAt(e))}
                onKeyDown={(e) => {
                  if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
                    e.preventDefault();
                    actions(below(e.currentTarget));
                  }
                }}
              >
                <Icon
                  app={
                    item.locked
                      ? "cadeado"
                      : item.name.endsWith(".eml")
                        ? "Mensagens"
                        : "id" in item
                          ? "nota"
                          : "Contrato"
                  }
                />
                <span>
                  {item.name}
                  {item.locked && <small>Cifrado</small>}
                  {acrossDisk && (
                    <small>
                      {item.folder} · {matches.find((r) => r.key === item.key)?.match}
                    </small>
                  )}
                </span>
              </button>
            );
          })}
          {!visible.length && (
            <p className="muted-note">{terms.length ? "Nenhum resultado." : "Pasta vazia."}</p>
          )}
        </div>
        <div className="file-inspector-pane" key={current?.key ?? "empty"}>
          {editing ? (
            <form
              className="work-editor"
              onSubmit={(e) => {
                e.preventDefault();
                const res = m.change({
                  op: editing.mode,
                  name: editing.name,
                  body: editing.body,
                });
                if (res.error) setNotice(res.error);
                else {
                  setSelected("work:" + res.file!.id);
                  setQuery("");
                  setScope("pasta");
                  setEditing(null);
                  setNotice(`Salvo: ${res.file!.folder}/${res.file!.name}`);
                  update();
                }
              }}
            >
              <input
                type="text"
                autoFocus={editing.mode === "criar"}
                aria-label="Nome do arquivo"
                placeholder="Nome do arquivo"
                value={editing.name}
                disabled={editing.mode === "editar"}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
              <textarea
                autoFocus={editing.mode === "editar"}
                aria-label="Conteúdo da nota"
                placeholder="Escreva uma nota…"
                rows={9}
                value={editing.body}
                onChange={(e) => setEditing({ ...editing, body: e.target.value })}
              />
              <div className="inline-actions">
                <button type="submit" className="btn-accent">
                  Salvar
                </button>
                <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>
                  Cancelar
                </button>
              </div>
            </form>
          ) : current ? (
            <div className="inspector-content">
              <div className="inspector-head">
                <div>
                  <h3>{current.name}</h3>
                  <small>
                    {host} / {current.folder}
                  </small>
                </div>
                {pinned && (
                  <button className="pin-action" onClick={() => showPin(pinId)}>
                    <Icon app="marca" />
                    Ver no Mural
                  </button>
                )}
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={!!menu}
                  aria-label="Ações do arquivo"
                  title="Ações do arquivo (Shift+F10 na lista)"
                  className="file-actions"
                  onClick={(e) => setMenu(menu ? null : below(e.currentTarget))}
                >
                  <Icon app="mais" />
                </button>
              </div>
              {current.locked ? (
                <div className="locked-msg">
                  <p>
                    Arquivo cifrado (<code className="inline-code">{source?.lockedByHash}</code>).
                    Quebre a chave pelo Terminal executando{" "}
                    <code className="inline-code">
                      chaveiro {source?.lockedByHash} &lt;palavra&gt;
                    </code>
                    .
                  </p>
                  <div className="inline-actions">
                    <button
                      type="button"
                      className="btn-mini"
                      onClick={() => openApp("Terminal")}
                    >
                      Abrir Terminal
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {source?.audioId && (
                    <AudioMessageCard
                      clipId={source.audioId}
                      title={source.audioLabel ?? current.name}
                      durationLabel={source.audioDuration}
                      speakerColor="#d9a84e"
                    />
                  )}
                  <pre className="doc-pre">{current.body || "(vazio)"}</pre>
                  {source && <Investigator key={pinId} game={game} source={pinId} update={update} />}
                  {source?.clueId && game.discoveredClues.has(source.clueId) && (
                    <small role="status"> Pista registrada</small>
                  )}
                  {source?.clueId === "briefing_helena" && (
                    <p>Abra os documentos e conte a Íris o que você deduziu. Fixar no Mural guarda uma cópia para consultar depois.</p>
                  )}
                </>
              )}
              {extraOut && <pre className="tool-console">{extraOut}</pre>}
            </div>
          ) : (
            <p className="muted-note">
              {terms.length
                ? "Tente outro termo ou amplie a busca para o disco."
                : "Crie uma nota para registrar suas hipóteses."}
            </p>
          )}
        </div>
      </div>
      <div className="file-status" role="status">
        <span>{notice ? <RichText text={notice} /> : acrossDisk ? host : host + " / " + s.folder}</span>
        <span>
          {visible.length} {visible.length === 1 ? "item" : "itens"}
        </span>
      </div>
      {menu && current && (
        <Menu label={current.name} anchor={menu} dismiss={() => setMenu(null)}>
          <button role="menuitem" onClick={() => open(current)}>
            <Icon app="Arquivos" />
            {acrossDisk ? "Mostrar na pasta" : "Abrir"}
            <small>Enter</small>
          </button>
          {!source && (
            <button
              role="menuitem"
              onClick={() => {
                open(current);
                setEditing({ mode: "editar", name: current.name, body: current.body });
              }}
            >
              <Icon app="nota" />
              Editar
            </button>
          )}
          <button role="menuitem" disabled={current.locked} onClick={pin}>
            <Icon app={pinned ? "Mural" : "fixar"} />
            {pinned ? "Ver no Mural" : "Fixar no Mural"}
          </button>
          {source && !source.locked && (source.exif || source.diffAgainst || source.hexPayload) && (
            <hr />
          )}
          {source?.exif && !source.locked && (
            <button
              role="menuitem"
              onClick={() => {
                const res = game.inspectFileExif(host, source.name);
                setExtraOut(
                  res.ok
                    ? Object.entries(res.exif!)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join("\n")
                    : res.message,
                );
                update();
              }}
            >
              <Icon app="busca" />
              ExifScope
            </button>
          )}
          {source?.diffAgainst && !source.locked && (
            <button
              role="menuitem"
              onClick={() => {
                const res = game.runDiff(host, source.name);
                setExtraOut(
                  res.ok
                    ? `${res.diff!.label}\n--- ARQUIVADO ---\n${res.diff!.original}\n--- AO VIVO ---\n${res.diff!.altered}`
                    : res.message,
                );
                update();
              }}
            >
              <Icon app="Comparador" />
              Comparador
            </button>
          )}
          {source?.hexPayload && !source.locked && (
            <button
              role="menuitem"
              onClick={() => {
                const res = game.decodeWithEspectro(host, source.name);
                setExtraOut(res.ok ? `SINAL DECODIFICADO:\n${res.decoded}` : res.message);
                update();
              }}
            >
              <Icon app="Espectro" />
              Espectro Hex
            </button>
          )}
        </Menu>
      )}
    </div>
  );
}

type TermEntry = {
  host: ServerId;
  folder: string;
  cmd: string;
  out: string;
};

function stripAccents(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function classifyTermLine(line: string): "ok" | "err" | "info" | "warn" | "head" | "norm" {
  const t = line.trim();
  if (!t) return "norm";
  if (/^\[\+\]|\[ABERTO\]|\[CRACKED\]|\[OK\]|ATIVAD[OA]|desbloquead[oa]|quebrad[oa]/i.test(t)) {
    return "ok";
  }
  if (/^\[-\]|\[TRANCADO\]|\[CIFRADO\]|\[ERRO\]|\[FALHA\]|ALERTA|EXPURGO|negad[oa]|inválid[oa]|não encontrad[oa]/i.test(t)) {
    return "err";
  }
  if (/^\[\*\]|^===|^---|^Host:|^Uso:/i.test(t)) return "info";
  if (/AVISO|Calor|SOBREPREÇO|bloquead[oa]|\[LOCKED\]|\[PENDENTE\]|DESLIGAD[OA]/i.test(t)) {
    return "warn";
  }
  if (/^[A-ZÀ-Ú0-9 _./:-]{4,}:$/.test(t) || /^(COMANDOS|FERRAMENTAS|HOSTS|ARQUIVOS|HASHES)/i.test(t)) {
    return "head";
  }
  return "norm";
}

const cliToolSpecs = [
  { id: "chaveiro", cmd: "chaveiro" },
  { id: "proxychain", cmd: "proxy" },
  { id: "ghosttrace", cmd: "ghosttrace" },
  { id: "exifscope", cmd: "exif" },
] as const;

export function TerminalApp({
  game,
  host,
  setHost,
  update,
  openApp,
}: {
  game: Game;
  host: ServerId;
  setHost: (h: ServerId) => void;
  update: () => void;
  openApp: (a: App) => void;
}) {
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<TermEntry[]>(() => [
    {
      host,
      folder: game.machines[host].state.folder,
      cmd: "status",
      out: game.execute(host, "status"),
    },
  ]);
  const [history, setHistory] = useState<string[]>(["status"]);
  const [histIdx, setHistIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeFolder = game.machines[host].state.folder;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines.length]);

  function completeInput(current: string): string {
    const trailingSpace = /\s$/.test(current);
    const tokens = current.trimStart().split(/\s+/);
    const cmdNames = Array.from(
      new Set([
        ...terminalCommands.map(([c]) => c),
        "ajuda",
        "clear",
        "limpar",
        "open",
        "abrir",
        "hosts",
        "tools",
        "ferramentas",
        "chaveiro",
        "proxy",
        "ghosttrace",
        "wipe-log",
        "exif",
        "cd",
        "pasta",
      ]),
    );

    if (tokens.length <= 1 && !trailingSpace) {
      const prefix = (tokens[0] ?? "").toLowerCase();
      const match = cmdNames.find((c) => c.startsWith(prefix));
      return match ? `${match} ` : current;
    }

    const head = tokens[0].toLowerCase();
    const partial = trailingSpace ? "" : (tokens[tokens.length - 1] ?? "");
    const prefixTokens = trailingSpace ? tokens : tokens.slice(0, -1);

    let candidates: string[] = [];
    if (["connect", "ssh", "correlate", "traco"].includes(head)) {
      candidates = serversCatalog
        .filter((s) => game.discoveredServers.has(s.id))
        .map((s) => s.id);
    } else if (["chaveiro", "crack", "john"].includes(head) && prefixTokens.length === 1) {
      candidates = ["--list", ...hashTargets.map((h) => h.id)];
    } else if (["proxy", "tormenta", "proxychain"].includes(head)) {
      candidates = ["status", "on", "off"];
    } else if (["exif", "exifscope"].includes(head)) {
      const files = game.unlockedServers.has(host)
        ? game.machines[host].state.disk.map((f) => f.name)
        : [];
      const domains = Array.from(game.discoveredWebsites);
      candidates = ["--list", ...files, ...domains];
    } else if (["cat", "ler", "hexdump", "diff"].includes(head)) {
      candidates = game.unlockedServers.has(host)
        ? game.machines[host].state.disk.map((f) => f.name)
        : [];
    } else if (["cd", "pasta"].includes(head)) {
      candidates = ["..", ...folders.map((f) => f.toLowerCase())];
    } else if (["open", "abrir"].includes(head)) {
      candidates = [...apps];
    }

    const found = candidates.find((c) =>
      stripAccents(c).startsWith(stripAccents(partial)),
    );
    if (!found) return current;
    return `${prefixTokens.join(" ")} ${found}`;
  }

  function run(commandText: string) {
    const clean = commandText.trim();
    if (!clean) return;
    const entryFolder = game.machines[host].state.folder;
    const parts = clean.split(/\s+/);
    const cmd = parts[0].toLowerCase();

    setHistory((prev) => [...prev.slice(-60), clean]);
    setInput("");
    setHistIdx(-1);

    if (cmd === "clear" || cmd === "limpar") {
      setLines([]);
      return;
    }

    if (cmd === "open" || cmd === "abrir") {
      const query = stripAccents(parts.slice(1).join(" "));
      if (!query) {
        setLines((prev) => [
          ...prev.slice(-60),
          {
            host,
            folder: entryFolder,
            cmd: clean,
            out: "Uso: open <aplicativo> (ex.: open NetMap, open Espectro, open Mural)",
          },
        ]);
        return;
      }
      const target = apps.find(
        (name) => stripAccents(name) === query || stripAccents(name).startsWith(query),
      );
      if (!target) {
        setLines((prev) => [
          ...prev.slice(-60),
          {
            host,
            folder: entryFolder,
            cmd: clean,
            out: `[-] Aplicativo não encontrado: '${parts.slice(1).join(" ")}'. Disponíveis: ${apps.join(", ")}`,
          },
        ]);
        return;
      }
      if ((toolApps as readonly string[]).includes(target)) {
        const toolDef = toolsCatalog.find((t) => t.appName === target);
        if (toolDef && !game.ownedTools.has(toolDef.id)) {
          setLines((prev) => [
            ...prev.slice(-60),
            {
              host,
              folder: entryFolder,
              cmd: clean,
              out: `[-] ${target} ainda não está instalado. Adquira em Loja do Cais Escuro (R$ ${game.getEffectivePrice(toolDef.cost)}).`,
            },
          ]);
          return;
        }
      }
      openApp(target);
      setLines((prev) => [
        ...prev.slice(-60),
        {
          host,
          folder: entryFolder,
          cmd: clean,
          out: `[+] Abrindo ${target}...`,
        },
      ]);
      return;
    }

    const out = game.execute(host, clean);
    let nextHost: ServerId = host;
    if ((cmd === "connect" || cmd === "ssh") && parts[1]) {
      const target = serversCatalog.find((s) => s.id.toLowerCase() === parts[1].toLowerCase());
      if (target && game.unlockedServers.has(target.id)) {
        nextHost = target.id;
        setHost(target.id);
      }
    }

    setLines((prev) => [
      ...prev.slice(-60),
      { host, folder: entryFolder, cmd: clean, out },
    ]);
    if (nextHost !== host) {
      inputRef.current?.focus();
    }
    update();
  }

  const installedCli = cliToolSpecs.filter((t) => game.ownedTools.has(t.id));

  return (
    <div className="noir-app terminal-app">
      <div className="term-tabs">
        <div className="term-tab-left">
          <Icon app="Terminal" />
          <select
            aria-label="Host do terminal"
            value={host}
            onChange={(e) => {
              setHost(e.target.value as ServerId);
              update();
            }}
          >
            {serversCatalog
              .filter((s) => game.discoveredServers.has(s.id))
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id}{game.unlockedServers.has(s.id) ? "" : " (bloqueado)"}
                </option>
              ))}
          </select>
        </div>
        <div className="term-tab-stats">
          <span className={game.proxyEnabled ? "t-ok" : "t-muted"}>
            Tormenta {game.proxyEnabled ? "ativa" : "inativa"} ({game.proxyCharges})
          </span>
          <span className={game.heat >= 60 ? "t-err" : game.heat >= 30 ? "t-warn" : "t-sea"}>
            Calor {game.heat}%
          </span>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="term-scroll"
        onClick={() => {
          if (!window.getSelection()?.toString()) inputRef.current?.focus();
        }}
      >
        <div className="term-motd">
          <strong>BrumaOS 4.18.2-lts</strong> &nbsp; Sala 304
          <br />Digite <b>ajuda</b> para ver os comandos ou <b>tools</b> para listar ferramentas.
        </div>

        {lines.map((entry, idx) => (
          <div key={idx} className="term-entry">
            <div className="term-cmd-echo">
              <span className="term-ps1">
                investigador@{entry.host}
                <span className="ps-sep">:</span>
                <span className="ps-path">~/{entry.folder.toLowerCase()}</span>
                <span className="ps-sep">$ </span>
              </span>
              {entry.cmd}
            </div>
            <pre className="term-out">
              {entry.out.split("\n").map((line, lidx) => (
                <span key={lidx} className={"term-out-line " + classifyTermLine(line)}>
                  {line}
                  {"\n"}
                </span>
              ))}
            </pre>
          </div>
        ))}

        <form
          className="term-inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            run(input);
          }}
        >
          <span className="term-ps1">
            investigador@{host}
            <span className="ps-sep">:</span>
            <span className="ps-path">~/{activeFolder.toLowerCase()}</span>
            <span className="ps-sep">$</span>
          </span>
          <input
            ref={inputRef}
            className="term-inline-input"
            type="text"
            aria-label="Comando do terminal"
            data-window-primary-focus
            spellCheck={false}
            autoComplete="off"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.altKey) return;
              if (e.key === "Tab") {
                e.preventDefault();
                setInput((cur) => completeInput(cur));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                if (!history.length) return;
                const next = Math.min(history.length - 1, histIdx + 1);
                setHistIdx(next);
                setInput(history[history.length - 1 - next]);
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                if (histIdx <= 0) {
                  setHistIdx(-1);
                  setInput("");
                } else {
                  const next = histIdx - 1;
                  setHistIdx(next);
                  setInput(history[history.length - 1 - next]);
                }
              }
            }}
          />
        </form>
      </div>

      <div className="term-statusbar">
        <span>
          {host}:~/{activeFolder.toLowerCase()}
        </span>
        <span>
          Ferramentas{" "}
          {installedCli.length ? installedCli.map((t) => t.cmd).join(" · ") : "nenhuma instalada"}
        </span>
      </div>
    </div>
  );
}
