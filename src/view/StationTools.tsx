import React, { useRef, useState } from "react";
import { folders, terminalCommands, type Game, type ServerId } from "../kernel";
import { serversCatalog } from "../case/servers";
import { Icon } from "./icons";
import { below, contextAt, listKeys, Menu, type Anchor } from "./Menu";
import { matchFile, searchStation, searchTerms } from "./file-search";

type FilesProps = {
  showPin: (id: string) => void;
  game: Game;
  host: ServerId;
  setHost: (h: ServerId) => void;
  update: () => void;
};

function FileHostSelector({ game, host, setHost }: Omit<FilesProps, "update" | "showPin">) {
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

function AccessibleFilesApp({ game, host, setHost, update, showPin }: FilesProps) {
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
                value={editing.name}
                disabled={editing.mode === "editar"}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
              <textarea
                autoFocus={editing.mode === "editar"}
                aria-label="Conteúdo da nota"
                rows={9}
                value={editing.body}
                onChange={(e) => setEditing({ ...editing, body: e.target.value })}
                placeholder="Escreva hipóteses, senhas, timestamps..."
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
                <p className="locked-msg">
                  Arquivo cifrado ({source?.lockedByHash}). Abra <strong>Ferramentas → Chaveiro</strong>{" "}
                  para quebrar com o salt de Lia ou código 2FA.
                </p>
              ) : (
                <pre className="doc-pre">{current.body || "(vazio)"}</pre>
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
        <span>{notice || (acrossDisk ? host : host + " / " + s.folder)}</span>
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
              <Icon app="painel" />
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
              <Icon app="fluxo" />
              Espectro Hex
            </button>
          )}
        </Menu>
      )}
    </div>
  );
}

export function TerminalApp({
  game,
  host,
  setHost,
  update,
}: {
  game: Game;
  host: ServerId;
  setHost: (h: ServerId) => void;
  update: () => void;
}) {
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<{ host: string; cmd: string; out: string }[]>([
    {
      host,
      cmd: "status",
      out: game.execute(host, "status"),
    },
  ]);
  const [histIdx, setHistIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  function run(commandText: string) {
    const clean = commandText.trim();
    if (!clean) return;
    // Allow switching host seamlessly if connect succeeds
    const out = game.execute(host, clean);
    const parts = clean.split(/\s+/);
    if ((parts[0].toLowerCase() === "connect" || parts[0].toLowerCase() === "ssh") && parts[1]) {
      const target = serversCatalog.find((s) => s.id.toLowerCase() === parts[1].toLowerCase());
      if (target && game.unlockedServers.has(target.id)) {
        setHost(target.id);
      }
    }
    setLines((prev) => [...prev.slice(-40), { host, cmd: clean, out }]);
    setInput("");
    setHistIdx(-1);
    update();
  }

  return (
    <div className="noir-app terminal-app">
      <div className="toolbar-row">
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
                {s.id} {game.unlockedServers.has(s.id) ? "●" : "🔒"}
              </option>
            ))}
        </select>
        <div className="quick-cmds">
          {["ajuda", "scan", "listar", "logs", "proxy"].map((c) => (
            <button key={c} type="button" className="btn-mini" onClick={() => run(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="term-output" onClick={() => inputRef.current?.focus()}>
        {lines.map((entry, idx) => (
          <div key={idx} className="term-block">
            <div className="term-prompt-line">
              <span className="term-host">{entry.host}$</span> {entry.cmd}
            </div>
            <pre className="term-res">{entry.out}</pre>
          </div>
        ))}
      </div>

      <form
        className="term-input-row"
        onSubmit={(e) => {
          e.preventDefault();
          run(input);
        }}
      >
        <span className="term-host">{host}$</span>
        <input
          ref={inputRef}
          type="text"
          aria-label="Comando do terminal"
          data-window-primary-focus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.altKey) return;
            if (e.key === "Tab") {
              e.preventDefault();
              const match = terminalCommands.find(([c]) => c.startsWith(input.toLowerCase()));
              if (match) setInput(match[0] + " ");
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              const next = Math.min(lines.length - 1, histIdx + 1);
              if (lines[lines.length - 1 - next]) {
                setHistIdx(next);
                setInput(lines[lines.length - 1 - next].cmd);
              }
            }
          }}
          placeholder="Digite comando (ex.: scan, connect srv-jan-stage.sb janela2021, hexdump farol-telemetria.bin)..."
        />
        <button type="submit" className="btn-accent">
          Executar
        </button>
      </form>
    </div>
  );
}
