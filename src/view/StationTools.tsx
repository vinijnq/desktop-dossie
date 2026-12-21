import React, { useRef, useState } from "react";
import {
  folders,
  terminalCommands,
  type Folder,
  type Game,
  type ServerId,
  type WorkFile,
} from "../kernel";
import { serversCatalog } from "../case/servers";
import { matchFile, searchStation, searchTerms } from "./file-search";

type FilesProps = {
  game: Game;
  host: ServerId;
  setHost: (h: ServerId) => void;
  update: () => void;
};

function FileHostSelector({ game, host, setHost }: Omit<FilesProps, "update">) {
  const canAccessHost = game.unlockedServers.has(host);
  return (
    <select
      aria-label="Servidor ativo"
      value={host}
      onChange={(e) => setHost(e.target.value as ServerId)}
    >
      {!canAccessHost && <option value={host} disabled>{host} (bloqueado)</option>}
      {serversCatalog.filter((srv) => game.unlockedServers.has(srv.id)).map((srv) => (
        <option key={srv.id} value={srv.id}>{srv.id} ({srv.zone})</option>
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
        <p className="inline-banner" role="status">Conecte-se primeiro em {host}.</p>
      </div>
    );
  }
  return <AccessibleFilesApp key={host} {...props} />;
}

function AccessibleFilesApp({ game, host, setHost, update }: FilesProps) {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"pasta" | "disco">("pasta");
  const [selected, setSelected] = useState("");
  const [editing, setEditing] = useState<{ mode: "criar" | "editar"; name: string; body: string } | null>(null);
  const [notice, setNotice] = useState("");
  const [extraOut, setExtraOut] = useState("");

  const m = game.machines[host];
  const s = m.state;
  const terms = searchTerms(query);

  const folderItems =
    s.folder === "Fontes"
      ? s.disk
          .map((f) => ({
            key: "source:" + f.name,
            name: f.name,
            folder: "Fontes" as Folder,
            isSource: true,
            locked: !!(f.lockedByHash && !game.crackedHashes.has(f.lockedByHash)),
            body: f.body,
            source: f,
          }))
          .filter((item) => !terms.length || !!matchFile(item.name, item.locked ? undefined : item.body, terms))
      : m.working
          .map((f) => ({
            key: "work:" + f.id,
            name: f.name,
            folder: f.folder as Folder,
            isSource: false,
            locked: false,
            body: f.body,
            work: f,
          }))
          .filter((item) => !terms.length || !!matchFile(item.name, item.body, terms));

  const diskResults =
    scope === "disco" && terms.length
      ? searchStation(
          s.disk.map((f) => ({
            name: f.name,
            body: f.lockedByHash && !game.crackedHashes.has(f.lockedByHash) ? "" : f.body,
            access: f.lockedByHash && !game.crackedHashes.has(f.lockedByHash) ? "sistema" : f.access,
            clueId: f.clueId,
          })),
          s.work,
          true,
          terms,
        )
      : [];

  const activeSource =
    s.folder === "Fontes"
      ? s.disk.find((f) => f.name === selected) ?? s.disk[0]
      : undefined;
  const activeWork: WorkFile | undefined =
    s.folder !== "Fontes"
      ? m.working.find((f) => f.name === selected) ?? m.working[0]
      : undefined;

  function openSourceFile(name: string) {
    setExtraOut("");
    const res = game.readServerFile(host, name);
    setNotice(res.ok ? "" : (res.error ?? ""));
    if (!res.ok) return;
    setSelected(name);
    setEditing(null);
    update();
  }

  return (
    <div className="noir-app files-app">
      <div className="toolbar-row">
        <FileHostSelector game={game} host={host} setHost={setHost} />

        <div className="tabs">
          {folders.map((f) => (
            <button
              key={f}
              type="button"
              className={"chip" + (s.folder === f ? " active" : "")}
              onClick={() => {
                m.navigate(f);
                setSelected("");
                setEditing(null);
                setExtraOut("");
                update();
              }}
            >
              {f}
            </button>
          ))}
        </div>

        <input
          type="search"
          aria-label="Buscar arquivos"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nome ou texto..."
        />
        {terms.length > 0 && (
          <button
            type="button"
            className="btn-mini"
            onClick={() => setScope((sc) => (sc === "pasta" ? "disco" : "pasta"))}
          >
            {scope === "pasta" ? `Disco de ${host}` : `Pasta ${s.folder}`}
          </button>
        )}
        {s.folder !== "Fontes" && (
          <button
            type="button"
            className="btn-accent"
            onClick={() => setEditing({ mode: "criar", name: "nota.txt", body: "" })}
          >
            + Nova nota
          </button>
        )}
      </div>

      {notice && (
        <div className="inline-banner" role="status">
          {notice}
        </div>
      )}

      <div className="split-pane">
        <div className="file-list-pane">
          {scope === "disco" && terms.length > 0 ? (
            diskResults.length ? (
              diskResults.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  className="file-row"
                  onClick={() => {
                    m.navigate(r.folder);
                    setScope("pasta");
                    if (r.folder === "Fontes") openSourceFile(r.name);
                    else {
                      setSelected(r.name);
                      update();
                    }
                  }}
                >
                  <strong>{r.name}</strong>
                  <small>
                    {r.folder} · {r.match}
                  </small>
                </button>
              ))
            ) : (
              <p className="muted-note">Nenhum arquivo no disco corresponde à busca.</p>
            )
          ) : folderItems.length ? (
            folderItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className={
                  "file-row" +
                  ((activeSource?.name === item.name || activeWork?.name === item.name)
                    ? " active"
                    : "")
                }
                onClick={() => {
                  if (item.isSource) openSourceFile(item.name);
                  else {
                    setSelected(item.name);
                    setEditing(null);
                    setExtraOut("");
                    update();
                  }
                }}
              >
                <strong>
                  {item.name} {item.locked ? "[CIFRADO]" : ""}
                </strong>
                <small>{item.isSource ? host : item.folder}</small>
              </button>
            ))
          ) : (
            <p className="muted-note">Pasta vazia.</p>
          )}
        </div>

        <div className="file-inspector-pane">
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
                  setSelected(res.file!.name);
                  setEditing(null);
                  setNotice(`Salvo: ${res.file!.folder}/${res.file!.name}`);
                  update();
                }
              }}
            >
              <input
                type="text"
                aria-label="Nome do arquivo"
                value={editing.name}
                disabled={editing.mode === "editar"}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
              <textarea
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
          ) : activeSource ? (
            <div className="inspector-content">
              <div className="inspector-head">
                <div>
                  <h3>{activeSource.name}</h3>
                  <small>
                    {host} / Fontes
                  </small>
                </div>
                <div className="inline-actions">
                  <button
                    type="button"
                    className="btn-mini"
                    onClick={() => {
                      const res = game.readServerFile(host, activeSource.name);
                      if (!res.ok) {
                        setNotice(res.error ?? "");
                        return;
                      }
                      game.pinCard({
                        id: `file_${host}_${activeSource.name}`,
                        title: activeSource.name,
                        source: host,
                        excerpt: activeSource.body.slice(0, 180),
                        category: "prova",
                      });
                      setNotice(`${activeSource.name} fixado no Mural.`);
                      update();
                    }}
                  >
                    Fixar no Mural
                  </button>
                  {activeSource.exif && (
                    <button
                      type="button"
                      className="btn-mini"
                      onClick={() => {
                        const res = game.inspectFileExif(host, activeSource.name);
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
                      ExifScope
                    </button>
                  )}
                  {activeSource.diffAgainst && (
                    <button
                      type="button"
                      className="btn-mini"
                      onClick={() => {
                        const res = game.runDiff(host, activeSource.name);
                        setExtraOut(
                          res.ok
                            ? `${res.diff!.label}\n--- ARQUIVADO ---\n${res.diff!.original}\n--- AO VIVO ---\n${res.diff!.altered}`
                            : res.message,
                        );
                        update();
                      }}
                    >
                      Comparador
                    </button>
                  )}
                  {activeSource.hexPayload && (
                    <button
                      type="button"
                      className="btn-mini"
                      onClick={() => {
                        const res = game.decodeWithEspectro(host, activeSource.name);
                        setExtraOut(res.ok ? `SINAL DECODIFICADO:\n${res.decoded}` : res.message);
                        update();
                      }}
                    >
                      Espectro Hex
                    </button>
                  )}
                </div>
              </div>
              {activeSource.lockedByHash && !game.crackedHashes.has(activeSource.lockedByHash) ? (
                <p className="locked-msg">
                  Arquivo cifrado (`{activeSource.lockedByHash}`). Abra <strong>Ferramentas → Chaveiro</strong> para quebrar com o salt de Lia ou código 2FA.
                </p>
              ) : (
                <pre className="doc-pre">{activeSource.body}</pre>
              )}
              {extraOut && <pre className="tool-console">{extraOut}</pre>}
            </div>
          ) : activeWork ? (
            <div className="inspector-content">
              <div className="inspector-head">
                <div>
                  <h3>{activeWork.name}</h3>
                  <small>
                    {host} / {activeWork.folder}
                  </small>
                </div>
                <div className="inline-actions">
                  <button
                    type="button"
                    className="btn-mini"
                    onClick={() =>
                      setEditing({ mode: "editar", name: activeWork.name, body: activeWork.body })
                    }
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn-mini"
                    onClick={() => {
                      game.pinCard({
                        id: `work_${host}_${activeWork.id}`,
                        title: activeWork.name,
                        source: `${host}/${activeWork.folder}`,
                        excerpt: activeWork.body.slice(0, 180),
                        category: "nota",
                      });
                      setNotice("Nota fixada no Mural.");
                      update();
                    }}
                  >
                    Fixar no Mural
                  </button>
                </div>
              </div>
              <pre className="doc-pre">{activeWork.body || "(vazio)"}</pre>
            </div>
          ) : (
            <p className="muted-note">Selecione um arquivo para inspecionar.</p>
          )}
        </div>
      </div>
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
