import { RecordRow } from "./RecordRow";
import React, { useLayoutEffect, useRef, useState } from "react";
import {
  clock,
  hosts,
  line,
  folders,
  commands,
  isJob,
  type Change,
  type WorkFile,
  type Folder,
  type Host,
  type Case,
} from "../kernel";
import { Icon, type App } from "./icons";
import {
  canReadSource,
  matchFile,
  searchStation,
  searchTerms,
} from "./file-search";
import { isFinding } from "../pilot.ts";

export interface Entry {
  cmd: string;
  time: string;
  result: string;
}
export interface ToolProps {
  app: App;
  game: Case;
  host: Host;
  switchHost: (h: Host) => void;
  file: string;
  select: (file: string, folder?: Folder, station?: Host) => void;
  update: () => void;
  choose: (file: string) => void;
  fileRequest: number;
  processRequest: number;
  processPid?: number;
  followJob: (pid: number) => void;
  run: (cmd: string, terminal?: boolean) => string;
  open: (name: App) => void;
  history: Entry[];
  clearHistory: () => void;
  logTarget: { pid: number; index?: number } | null;
  showLogs: (pid: number, index?: number) => void;
}

function normalized(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}
function count(n: number, what: string) {
  return n + " " + what + (n === 1 ? "" : "s");
}

function Empty({ clear }: { clear: () => void }) {
  return (
    <div className="empty">
      <b role="status">Nenhum resultado</b>
      <span>Altere a busca ou remova os filtros.</span>
      <button onClick={clear}>Limpar filtros</button>
    </div>
  );
}

const hints: Record<string, string> = {
  Arquivos: "Buscar arquivos",
  Processos: "Nome ou PID",
  Logs: "Buscar eventos",
};
export function Tools(props: ToolProps) {
  return (
    <ToolsBody
      key={
        props.app === "Processos"
          ? props.host + props.processRequest
          : props.host
      }
      {...props}
    />
  );
}

function ToolsBody(props: ToolProps) {
  const { app, game, host, switchHost, run, open, fileRequest, logTarget } =
    props;
  const s = game.machines[host].state;
  const job = s.processes.find((p) => p.due);
  const m = game.machines[host];
  function navigate(folder: Folder) {
    props.select("", folder);
  }
  function step(forward: boolean) {
    m.history(forward);
    navigate(s.folder);
  }
  const terminal = app === "Terminal",
    files = app === "Arquivos",
    logs = app === "Logs";
  const [query, search] = useState("");
  const [wholeDisk, setWholeDisk] = useState(false);
  const terms = files ? searchTerms(query) : [];
  const diskSearch = terms.length > 0 && wholeDisk;
  const [editing, setEditing] = useState(false);
  const [help, toggle] = useState(false);
  const [visible, show] = useState(true);
  const [limit, filter] = useState("");
  const [latest, newest] = useState(true);
  const station = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const request = files ? fileRequest : logs ? logTarget : null;
  useLayoutEffect(() => {
    if (station.current?.closest(".active"))
      station.current.querySelector("input")?.focus({ preventScroll: true });
  }, [s.online]);
  useLayoutEffect(() => {
    search("");
    setWholeDisk(false);
    filter(logs && logTarget ? String(logTarget.pid) : "");
    newest(true);
    show(true);
  }, [request, s, s.online]);
  function clear() {
    search("");
    setWholeDisk(false);
    filter("");
    input.current?.focus();
  }
  function keys(e: React.KeyboardEvent) {
    if (files && station.current?.querySelector(".editor")) {
      if (e.key === "Escape") {
        station.current
          .querySelector<HTMLButtonElement>(".editor button[type=button]")
          ?.click();
        e.stopPropagation();
      }
      return;
    }
    if (
      files &&
      !diskSearch &&
      (e.ctrlKey || e.metaKey) &&
      e.key === "v" &&
      !(e.target instanceof HTMLInputElement)
    ) {
      e.preventDefault();
      station.current
        ?.querySelector<HTMLButtonElement>(".work .paste")
        ?.click();
      return;
    }
    if (
      files &&
      !diskSearch &&
      s.folder !== "Fontes" &&
      e.ctrlKey &&
      e.key === "n"
    ) {
      e.preventDefault();
      station.current
        ?.querySelector<HTMLButtonElement>(".work .commands button")
        ?.click();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "f" && input.current) {
      e.preventDefault();
      input.current.select();
    }
    if (
      files &&
      s.online &&
      e.ctrlKey &&
      ["ArrowLeft", "ArrowRight"].includes(e.key) &&
      !(
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
    ) {
      e.preventDefault();
      step(e.key === "ArrowRight");
    }
    if (e.key === "F9") {
      e.preventDefault();
      if (terminal) toggle(!help);
      else show(!visible);
    }
    if (e.key === "Escape") {
      if (help) {
        toggle(false);
        station.current?.querySelector("input")?.focus();
      }
      if (query) {
        search("");
        setWholeDisk(false);
        if (files) input.current?.focus();
      }
    }
    if (
      !e.altKey &&
      e.target === input.current &&
      ["ArrowDown", "Enter"].includes(e.key)
    ) {
      e.preventDefault();
      station.current
        ?.querySelector<HTMLElement>("tr[aria-selected=true]")
        ?.focus();
    }
  }
  function revealFile(name: string, folder: Folder) {
    search("");
    setWholeDisk(false);
    props.select(name, folder);
    requestAnimationFrame(() => {
      if (!station.current?.closest(".active")) return;
      station.current
        .querySelector<HTMLElement>("tr[aria-selected=true]")
        ?.focus();
    });
  }
  const view = {
    ...props,
    setEditing,
    query: normalized(query.trim()),
    terms,
    clear,
    limit,
    latest,
    visible,
    reveal: () => {
      show(true);
      requestAnimationFrame(() => {
        if (!station.current?.closest(".active")) return;
        const inspector =
          station.current.querySelector<HTMLElement>(".inspector");
        inspector?.focus({ preventScroll: true });
        inspector?.scrollTo(0, 0);
      });
    },
  };
  const stations = (
    <div className="tabs">
      {hosts.map((h) => (
        <button key={h} aria-pressed={host === h} onClick={() => switchHost(h)}>
          <Icon app="Máquinas" />
          {h}
        </button>
      ))}
    </div>
  );
  return (
    <article
      ref={station}
      className={"station " + (terminal ? "shell" : files ? "finder" : "")}
      onKeyDown={keys}
    >
      <div
        className="toolbar"
        inert={editing}
        title={editing ? "Salve ou cancele a edição para navegar" : undefined}
      >
        {files && s.online ? (
          <div className="location">
            <button
              title={
                s.back.length ? "Pasta anterior" : "Nenhuma pasta anterior"
              }
              aria-label="Voltar"
              disabled={!s.back.length}
              onClick={() => step(false)}
            >
              ‹
            </button>
            <button
              title={
                s.forward.length ? "Próxima pasta" : "Nenhuma pasta seguinte"
              }
              aria-label="Avançar pasta"
              disabled={!s.forward.length}
              onClick={() => step(true)}
            >
              ›
            </button>
            <Icon app="Arquivos" />
            <span>{host} / </span>
            {s.folder}
          </div>
        ) : (
          stations
        )}
        {terminal ? (
          <div className="row">
            <button
              disabled={!props.history.length}
              title={
                props.history.length
                  ? "Limpar comandos desta estação"
                  : "Nenhum comando nesta estação"
              }
              onClick={props.clearHistory}
            >
              Limpar histórico
            </button>
            <button
              aria-expanded={help}
              title="Ajuda (F9)"
              onClick={() => toggle(!help)}
            >
              {help ? "Ocultar ajuda" : "Ajuda"}
            </button>
          </div>
        ) : (
          s.online && (
            <>
              {!files && (
                <select
                  aria-label={logs ? "Filtrar por PID" : "Estado"}
                  value={limit}
                  onChange={(e) => filter(e.target.value)}
                >
                  {logs ? (
                    <>
                      <option value="">Todos os PIDs</option>
                      {s.processes.map((p) => (
                        <option key={p.pid} value={p.pid}>
                          PID {p.pid} · {p.name}
                        </option>
                      ))}
                    </>
                  ) : (
                    <>
                      <option value="">Todos os estados</option>
                      <option value="ativo">Ativos</option>
                      <option value="aguardando">Aguardando</option>
                      <option value="pausado">Pausados</option>
                      <option value="encerrado">Encerrados</option>
                    </>
                  )}
                </select>
              )}
              {logs && (
                <button className="order" onClick={() => newest(!latest)}>
                  {latest ? "↓ Recentes" : "↑ Antigos"}
                </button>
              )}
              <label className="search">
                <Icon app="busca" />
                <input
                  ref={input}
                  type="search"
                  aria-label={hints[app]}
                  placeholder={hints[app]}
                  value={query}
                  onChange={(e) => {
                    const value = e.target.value;
                    search(value);
                    if (files && !value.trim()) setWholeDisk(false);
                  }}
                />
                {!query && <kbd>Ctrl F</kbd>}
              </label>
              <button
                className="toggle"
                aria-label="Inspetor"
                title="Inspetor (F9)"
                aria-pressed={visible}
                onClick={() => show(!visible)}
              >
                <Icon app="painel" />
              </button>
            </>
          )
        )}
      </div>
      {terminal ? (
        <ConsoleView {...props} help={help} hide={() => toggle(false)} />
      ) : !s.online ? (
        <div className="empty">
          <Icon app="Máquinas" />
          <b>{host} está desligada</b>
          <span>Ligue a estação para consultar os dados.</span>
          <button className="primary" onClick={() => run("ligar")}>
            Ligar
          </button>
        </div>
      ) : files ? (
        <div className="browser">
          <div
            className="places"
            inert={editing}
            title={
              editing ? "Salve ou cancele a edição para navegar" : undefined
            }
          >
            <h4>Estações</h4>
            {stations}
            <h4>Disco local</h4>
            <div className="folders">
              {folders.map((f) => (
                <button
                  key={f}
                  aria-pressed={s.folder === f}
                  onClick={() => navigate(f)}
                >
                  <Icon app="Arquivos" />
                  {f}
                </button>
              ))}
            </div>
            <h4>Investigação</h4>
            {(["Mensagens", "Mural"] as const).map((a) => (
              <button key={a} onClick={() => open(a)}>
                <Icon app={a} />
                {a}
              </button>
            ))}
          </div>
          <div className="finder-folder">
            {!!terms.length && (
              <div
                className="file-scope"
                role="group"
                aria-label="Escopo da busca"
                inert={editing}
              >
                <span>Buscar em</span>
                <button
                  type="button"
                  aria-pressed={!wholeDisk}
                  onClick={() => setWholeDisk(false)}
                >
                  {s.folder}
                </button>
                <button
                  type="button"
                  aria-pressed={wholeDisk}
                  onClick={() => setWholeDisk(true)}
                >
                  Disco de {host}
                </button>
              </div>
            )}
            {diskSearch ? (
              <FileSearch {...view} revealFile={revealFile} />
            ) : s.folder === "Fontes" ? (
              <Files {...view} />
            ) : (
              <Work key={s.folder} {...view} />
            )}
          </div>
        </div>
      ) : logs ? (
        <Logs {...view} />
      ) : (
        <Processes {...view} />
      )}
      <footer>
        <time>
          <i className={s.online ? "on" : "off"} />
          {s.online ? clock(s.time) : "Desligada"}
        </time>
        {job?.due ? (
          <span role="status">
            {job.name === "extrator" ? "Extração" : "Catálogo"} em curso ·{" "}
            {job.due - s.time} s
          </span>
        ) : terminal ? (
          <span>↑ ↓ &nbsp; Histórico</span>
        ) : (
          <span>Relógio de {host}</span>
        )}
        {s.online ? (
          <button onClick={() => run("avancar")}>+1 segundo</button>
        ) : (
          <button onClick={() => open("Máquinas")}>Máquinas</button>
        )}
      </footer>
    </article>
  );
}

type View = ToolProps & {
  setEditing: (active: boolean) => void;
  query: string;
  terms: string[];
  clear: () => void;
  limit: string;
  latest: boolean;
  visible: boolean;
  reveal: () => void;
};

function Split({
  visible,
  children,
  inspector,
}: {
  visible: boolean;
  children: React.ReactNode;
  inspector: React.ReactNode;
}) {
  const node = useRef<HTMLDivElement>(null);
  const [percent, resize] = useState(44);
  const clamp = (v: number) => Math.max(31, Math.min(57, Math.round(v)));
  return (
    <div
      ref={node}
      className="split"
      style={{ "--pane": percent + "%" } as React.CSSProperties}
    >
      {children}
      {visible && (
        <>
          <div
            role="separator"
            aria-label="Largura do inspetor"
            aria-orientation="vertical"
            aria-valuemin={31}
            aria-valuemax={57}
            aria-valuenow={percent}
            tabIndex={0}
            className="divider"
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const b = node.current!.getBoundingClientRect();
              resize(clamp((100 * (b.right - e.clientX)) / b.width));
            }}
            onDoubleClick={() => resize(44)}
            onKeyDown={(e) => {
              if (
                !e.altKey &&
                ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
              ) {
                e.preventDefault();
                resize(
                  clamp(
                    e.key === "Home"
                      ? 31
                      : e.key === "End"
                        ? 57
                        : percent + (e.key === "ArrowLeft" ? 3 : -3),
                  ),
                );
              }
            }}
          />
          <div className="inspector" tabIndex={-1}>
            {inspector}
          </div>
        </>
      )}
    </div>
  );
}

function useSort() {
  const [sort, set] = useState({ key: 0, dir: 1 });
  function header(labels: string[]) {
    return (
      <thead>
        <tr>
          {labels.map((label, key) => (
            <th
              key={label}
              aria-sort={
                key !== sort.key
                  ? "none"
                  : sort.dir === 1
                    ? "ascending"
                    : "descending"
              }
            >
              <button
                onClick={() =>
                  set({ key, dir: key === sort.key ? -sort.dir : 1 })
                }
              >
                {label}
                {key === sort.key && (
                  <span aria-hidden="true">{sort.dir === 1 ? "⌃" : "⌄"}</span>
                )}
              </button>
            </th>
          ))}
        </tr>
      </thead>
    );
  }
  function ordered<T>(list: T[], values: (x: T) => (string | number)[]) {
    return list.sort(
      (a, b) =>
        sort.dir *
        String(values(a)[sort.key]).localeCompare(
          String(values(b)[sort.key]),
          "pt-BR",
          { numeric: true },
        ),
    );
  }
  return { header, ordered };
}

const labels = {
  criar: "Novo arquivo",
  editar: "Editar",
  renomear: "Renomear",
  mover: "Mover",
  copiar: "Duplicar",
  colar: "Colar como",
};
type Edit = Change["op"] | "colar";
function Work({
  update,
  open,
  setEditing,
  game,
  host,
  query,
  terms,
  clear,
  select,
  choose,
  file,
  visible,
  reveal,
  showLogs,
  run,
  followJob,
}: View) {
  const m = game.machines[host],
    s = m.state;
  const { ordered, header } = useSort();
  const rows = ordered(
    m.working.filter((f) => matchFile(f.name, f.body, terms)),
    (f) => [f.name, f.body.length],
  );
  const doc = rows.find((f) => f.name === file) ?? rows[0];
  const [edit, mode] = useState<{ op: Edit; id?: number; body?: string }>();
  useLayoutEffect(() => {
    setEditing(!!edit);
    return () => setEditing(false);
  }, [edit, setEditing]);
  const [error, fail] = useState("");
  const [status, notify] = useState("");

  const area = useRef<HTMLDivElement>(null);

  const field = useRef<HTMLFormElement>(null);
  const source = m.working.find((f) => f.id === edit?.id);

  const inventory = s.processes.find((p) => isJob(p) && p.name === "catálogo");
  useLayoutEffect(() => {
    if (edit)
      field.current
        ?.querySelector("input,textarea,select")
        ?.scrollIntoView({ block: "nearest" });
  }, [edit]);
  useLayoutEffect(() => {
    if (!status) return;
    const t = setTimeout(() => notify(""), 2600);
    return () => clearTimeout(t);
  }, [status]);
  function restoreFocus() {
    requestAnimationFrame(() => {
      if (!area.current?.closest(".active")) return;
      const target =
        area.current.querySelector<HTMLElement>("tr[aria-selected=true]") ??
        area.current.querySelector<HTMLElement>(".commands button:enabled");
      target?.focus();
    });
  }
  function start(op: Edit, target = doc) {
    notify("");
    fail("");
    if (op !== "criar" && op !== "colar" && !target) return;
    mode({
      op,
      id: op === "criar" || op === "colar" ? undefined : target.id,
      body: op === "editar" ? target.body : undefined,
    });
  }
  function cancel() {
    mode(undefined);

    fail("");
    restoreFocus();
  }
  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!edit) return;
    if (edit.id && !source) {
      fail("O arquivo mudou de pasta. Cancele para atualizar.");
      return;
    }
    if (edit.op === "editar" && source?.body !== edit.body) {
      fail("Arquivo alterado no Terminal. Copie seu texto antes de cancelar.");
      return;
    }
    const form = new FormData(e.currentTarget);
    const name = String(form.get("dest") ?? "").trim();
    const result =
      edit.op === "colar"
        ? m.paste(name)
        : m.change({
            op: edit.op,
            name: source?.name ?? name,
            target: name,
            body: String(form.get("body") ?? ""),
          });
    if (!result.file) {
      fail(result.error);
      return;
    }
    mode(undefined);
    notify("Salvo em " + result.file.folder + " / " + result.file.name);
    select(result.file.name, result.file.folder);
    restoreFocus();
  }
  function copy(f: WorkFile) {
    if (m.copy(f.id)) {
      notify("Copiado · " + f.name);
      update();
    }
  }
  function paste() {
    const result = m.paste();
    if (result.file) {
      select(result.file.name, result.file.folder);
      notify("Colado · " + result.file.name);
      restoreFocus();
    } else if (m.clipboard) {
      start("colar");
      fail(result.error);
    } else notify(result.error);
  }
  function actions(f: WorkFile) {
    const i = s.log.map((e) => e.workId).lastIndexOf(f.id);
    const event = s.log[i];
    return [
      { label: "Editar", key: "Enter", run: () => start("editar", f) },
      { label: "Renomear", key: "F2", run: () => start("renomear", f) },
      { label: "Copiar", key: "Ctrl C", group: true, run: () => copy(f) },
      { label: "Duplicar", key: "Ctrl D", run: () => start("copiar", f) },
      { label: "Mover", run: () => start("mover", f) },
      { label: "Exibir detalhes", group: true, run: reveal },
      ...(event
        ? [{ label: "Ver registros", run: () => showLogs(event.pid, i) }]
        : []),
      ...(game.accepted
        ? [
            {
              label: "Fixar nota no mural",
              run: () => {
                game.pinNote(host, f);
                update();
                open("Mural");
              },
            },
          ]
        : []),
    ];
  }
  const editor = edit ? (
    <form ref={field} className="editor" onSubmit={save}>
      <h3>
        {labels[edit.op]} {source?.name}
      </h3>
      {edit.op === "mover" ? (
        <>
          <input
            type="hidden"
            name="dest"
            value={s.folder === "Trabalho" ? "Arquivo" : "Trabalho"}
          />
          <span>
            {s.folder} → {s.folder === "Trabalho" ? "Arquivo" : "Trabalho"}
          </span>
        </>
      ) : (
        edit.op !== "editar" && (
          <label>
            Nome
            <input
              name="dest"
              required
              maxLength={48}
              autoFocus
              defaultValue={
                edit.op === "colar"
                  ? m.clipboard?.name
                  : edit.op === "copiar"
                    ? ("copia-" + source?.name).slice(0, 48)
                    : (source?.name ?? "")
              }
              onFocus={(e) => e.target.select()}
              placeholder="nota.txt"
            />
          </label>
        )
      )}
      {["criar", "editar"].includes(edit.op) && (
        <textarea
          name="body"
          aria-label="Conteúdo"
          autoFocus={edit.op === "editar"}
          maxLength={4000}
          defaultValue={source?.body}
          placeholder="Escreva uma nota do caso"
          onKeyDown={(e) => {
            if (e.ctrlKey && e.key === "Enter")
              e.currentTarget.form?.requestSubmit();
          }}
        />
      )}
      {error && <span role="alert">{error}</span>}
      <div className="row">
        <button type="button" onClick={cancel}>
          Cancelar
        </button>
        <button className="primary" autoFocus={edit.op === "mover"}>
          {edit.op === "mover"
            ? "Mover"
            : edit.op === "colar"
              ? "Colar"
              : "Salvar"}
        </button>
      </div>
    </form>
  ) : null;
  return (
    <div
      ref={area}
      className="work"
      onKeyDown={(e) => {
        if (e.key === "Escape" && edit) {
          e.stopPropagation();
          cancel();
          return;
        }
        if (edit) return;
        if (
          (e.ctrlKey || e.metaKey) &&
          doc &&
          ["c", "d"].includes(e.key) &&
          !window.getSelection()?.toString()
        ) {
          e.preventDefault();
          if (e.key === "c") copy(doc);
          else start("copiar");
        }
        if (e.key === "F2" && doc) {
          e.preventDefault();
          start("renomear");
        }
      }}
    >
      <div className="commands">
        <button
          onClick={() => start("criar")}
          disabled={!!edit}
          title={edit ? "Salve ou cancele a edição" : "Novo arquivo (Ctrl+N)"}
        >
          ＋ Novo arquivo
        </button>
        <button
          onClick={() => {
            if (!inventory) notify(run("catalogar"));
            else followJob(inventory.pid);
          }}
          disabled={!!edit || !s.work.length}
          title={
            edit
              ? "Salve ou cancele a edição"
              : !s.work.length
                ? "Crie um arquivo primeiro"
                : "Gera um índice de Trabalho e Arquivo"
          }
        >
          {inventory ? "Ver tarefa" : "Catalogar"}
        </button>
        <button
          className="paste"
          disabled={!!edit || !m.clipboard}
          title={
            edit
              ? "Termine a edição"
              : m.clipboard
                ? "Colar " + m.clipboard.name + " (Ctrl+V)"
                : "Copie um arquivo nesta estação"
          }
          onClick={paste}
        >
          Colar
        </button>
        <small role="status" title={status}>
          {status || count(rows.length, "arquivo")}
        </small>
      </div>
      {!doc ? (
        (editor ??
        (query ? (
          <Empty clear={clear} />
        ) : (
          <div className="empty">
            <Icon app="Arquivos" />
            <b>Pasta vazia</b>
            <span>Crie uma nota ou mova um arquivo para cá.</span>
          </div>
        )))
      ) : (
        <Split
          visible={!!edit || visible}
          inspector={
            editor ?? (
              <>
                <h3>
                  <Icon app="Contrato" />
                  {doc.name}
                </h3>
                <small>
                  {doc.body.length} caracteres · {s.folder}
                </small>
                <pre className="note">{doc.body || "Arquivo vazio"}</pre>
              </>
            )
          }
        >
          <div className="records" inert={!!edit}>
            <table aria-label={"Arquivos de " + s.folder}>
              {header(["Nome", "Caracteres"])}
              <tbody>
                {rows.map((f) => (
                  <RecordRow
                    key={f.id}
                    active={doc === f}
                    select={() => choose(f.name)}
                    reveal={() => start("editar", f)}
                    label={f.name}
                    actions={actions(f)}
                  >
                    <td>
                      <span className="doc">
                        <Icon app="Contrato" />
                        {f.name}
                      </span>
                    </td>
                    <td className="size">{f.body.length}</td>
                  </RecordRow>
                ))}
              </tbody>
            </table>
          </div>
        </Split>
      )}
    </div>
  );
}

function FileSearch({
  host,
  game,
  terms,
  clear,
  visible,
  reveal,
  revealFile,
}: View & { revealFile: (name: string, folder: Folder) => void }) {
  const { disk, work } = game.machines[host].state;
  const { ordered, header } = useSort();
  const results = ordered(searchStation(disk, work, game.accepted, terms), (f) => [
    f.name,
    f.folder,
  ]);
  const [selected, chooseResult] = useState("");
  const doc = results.find((item) => item.key === selected) ?? results[0];
  if (!doc) return <Empty clear={clear} />;

  const iconFor = (item: typeof doc) =>
    item.body === undefined ? "cadeado" : item.proof ? "anexo" : "Contrato";

  return (
    <Split
      visible={visible}
      inspector={
        <div className="file-result">
          <h3>
            <Icon app={iconFor(doc)} />
            {doc.name}
          </h3>
          <dl>
            <dt>Local</dt>
            <dd>{host} / {doc.folder}</dd>
            <dt>Encontrado em</dt>
            <dd>{doc.match}</dd>
            <dt>Acesso</dt>
            <dd>
              {doc.access === "trabalho" ? "Leitura e edição" : "Somente leitura"}
            </dd>
          </dl>
          <h4>Prévia</h4>
          {doc.body !== undefined ? (
            <pre className="note">{doc.body || "Arquivo vazio"}</pre>
          ) : (
            <p>
              {doc.access === "contrato"
                ? "Aceite o contrato para ler este arquivo."
                : "Leitura reservada ao sistema."}
            </p>
          )}
        </div>
      }
    >
      <div className="records file-results">
        <table aria-label={"Resultados em " + host}>
          {header(["Nome", "Pasta"])}
          <tbody>
            {results.map((item) => (
              <RecordRow
                key={item.key}
                label={item.name + " em " + item.folder}
                active={doc.key === item.key}
                select={() => chooseResult(item.key)}
                reveal={() => revealFile(item.name, item.folder)}
                actions={[
                  {
                    label: "Mostrar na pasta",
                    key: "Enter",
                    run: () => revealFile(item.name, item.folder),
                  },
                  { label: "Exibir detalhes", run: reveal },
                ]}
              >
                <td>
                  <span className="doc">
                    <Icon app={iconFor(item)} />
                    <span title={item.name}>{item.name}</span>
                  </span>
                </td>
                <td>
                  <span className="file-result-location">
                    <Icon app="Arquivos" />
                    {item.folder}
                  </span>
                </td>
              </RecordRow>
            ))}
          </tbody>
        </table>
        <small className="file-result-count" role="status">
          {results.length === 1 ? "1 resultado" : results.length + " resultados"}
        </small>
      </div>
    </Split>
  );
}

function Files({
  update,
  game,
  host,
  query,
  terms,
  file,
  select,
  choose,
  open,
  clear,
  run,
  visible,
  reveal,
  showLogs,
  followJob,
}: View) {
  const s = game.machines[host].state;
  const { ordered, header } = useSort();
  const rights = { livre: "Livre", sistema: "Sistema", contrato: "Contrato" };
  const rows = ordered(
    s.disk.filter((f) =>
      matchFile(
        f.name,
        canReadSource(f, game.accepted) ? f.body : undefined,
        terms,
      ),
    ),
    (f) => [f.name, rights[f.access]],
  );
  const doc = rows.find((f) => f.name === file) ?? rows[0];
  if (!doc) return <Empty clear={clear} />;
  const event = s.log.find((e) => e.file === doc);
  const proof = s.disk.find((f) => f.proof);
  const pinned =
    doc.proof && game.board.some((e) => e.file?.proof === doc.proof);
  const job = s.processes.find((p) => p.name === "extrator" && isJob(p));
  const action = () => {
    if (!game.accepted && (host === "Chuva" || doc.access === "contrato"))
      return <button onClick={() => open("Contrato")}>Abrir contrato</button>;
    if (doc.proof)
      return (
        <button
          className="primary"
          onClick={() => (pinned ? open("Mural") : run("fixar"))}
        >
          {pinned ? "Ver no mural" : "Fixar no mural"}
        </button>
      );
    if (host === "Redação") {
      const name = doc.name;
      if (!isFinding(name)) return null;
      return game.findings.includes(name) ? (
        <button onClick={() => open("Mural")}>Ver no mural</button>
      ) : (
        <button
          onClick={() => {
            game.pinFinding(host, name);
            update();
          }}
        >
          Fixar referência
        </button>
      );
    }
    if (proof)
      return <button onClick={() => select(proof.name)}>Abrir cópia</button>;
    return job ? (
      <button onClick={() => followJob(job.pid)}>Acompanhar extração</button>
    ) : (
      <button className="primary" onClick={() => run("recuperar")}>
        Recuperar cópia
      </button>
    );
  };
  return (
    <Split
      visible={visible}
      inspector={
        <>
          <h3>
            <Icon app={doc.proof ? "anexo" : "Contrato"} />
            {doc.name}
          </h3>
          <dl>
            <dt>Acesso</dt>
            <dd>{rights[doc.access]} · Somente leitura</dd>
            {doc.proof && (
              <>
                <dt>Prova</dt>
                <dd>{doc.proof}</dd>
              </>
            )}
          </dl>
          <h4>Prévia</h4>
          <p className="document">{game.execute(host, "ler " + doc.name)}</p>
          {event ? (
            <small>
              Extração às {clock(event.time)} · PID {event.pid}
            </small>
          ) : doc.access === "sistema" ? (
            <small>Abra indice.txt para recuperar uma cópia legível.</small>
          ) : null}
          <div className="row">
            {event && (
              <button onClick={() => showLogs(event.pid)}>Ver registros</button>
            )}
            {action()}
          </div>
        </>
      }
    >
      <div className="records">
        <table aria-label="Disco local">
          {header(["Nome", "Acesso"])}
          <tbody>
            {rows.map((f) => (
              <RecordRow
                key={f.name}
                label={f.name}
                actions={[
                  { label: "Exibir detalhes", run: reveal },
                  ...(f.proof
                    ? [
                        {
                          label: "Ver registros",
                          run: () =>
                            showLogs(s.log.find((e) => e.file === f)!.pid),
                        },
                      ]
                    : []),
                ]}
                active={doc === f}
                select={() => choose(f.name)}
                reveal={reveal}
              >
                <td>
                  <span className="doc">
                    <Icon
                      app={
                        f.proof
                          ? "anexo"
                          : f.access === "sistema"
                            ? "cadeado"
                            : "Contrato"
                      }
                    />
                    {f.name}
                  </span>
                </td>
                <td>{rights[f.access]}</td>
              </RecordRow>
            ))}
          </tbody>
        </table>
        <small className="total">
          {count(rows.length, "arquivo")}
          {query && " de " + s.disk.length}
        </small>
      </div>
    </Split>
  );
}

function Processes({
  processPid,
  run,
  game,
  host,
  query,
  limit,
  clear,
  showLogs,
  visible,
  reveal,
}: View) {
  const s = game.machines[host].state;
  const [pid, select] = useState(processPid);
  const { ordered, header } = useSort();
  const matches = s.processes.filter(
    (p) =>
      (!limit || p.status === limit) &&
      normalized(p.name + " " + p.pid).includes(query),
  );
  const current =
    matches.find((p) => p.pid === pid) ??
    [...matches].reverse().find(isJob) ??
    [...matches].reverse().find((p) => p.duration) ??
    matches[0];
  if (!current) return <Empty clear={clear} />;
  const events = s.log.filter((e) => e.pid === current.pid);
  const rows = ordered(matches, (p) => [p.pid, p.name, p.status, p.due ?? 0]);
  return (
    <Split
      visible={visible}
      inspector={
        <>
          <h3>
            <Icon app="Processos" />
            PID {current.pid} · {current.name}
          </h3>
          <dl>
            <dt>Estação</dt>
            <dd>{host}</dd>
            <dt>Estado</dt>
            <dd>{current.status}</dd>
            {current.due && (
              <>
                <dt>Prazo</dt>
                <dd>{clock(current.due)}</dd>
              </>
            )}
          </dl>
          {isJob(current) && (
            <div className="job">
              <progress
                max={current.duration}
                value={
                  current.duration! - (current.left ?? current.due! - s.time)
                }
              />
              <small>
                {current.left ? "Pausada" : "Em curso"} ·{" "}
                {current.left ?? current.due! - s.time} s
              </small>
              <div className="row">
                <button
                  onClick={() =>
                    run((current.left ? "retomar " : "pausar ") + current.pid)
                  }
                >
                  {current.left ? "Retomar" : "Pausar"}
                </button>
              </div>
            </div>
          )}
          {current.status === "ativo" && (
            <small>Processo protegido da estação</small>
          )}
          <h4>Atividade</h4>
          {!events.length ? (
            <p>Nenhum evento deste processo.</p>
          ) : (
            <>
              {events.map((e, i) => (
                <div className="event" key={i}>
                  <time>{clock(e.time)}</time>
                  {e.text}
                </div>
              ))}
              <div className="row">
                <button onClick={() => showLogs(current.pid)}>
                  Ver registros
                </button>
              </div>
            </>
          )}
        </>
      }
    >
      <div className="records">
        <table className="process" aria-label="Processos">
          {header(["PID", "Processo", "Estado", "Prazo"])}
          <tbody>
            {rows.map((p) => (
              <RecordRow
                key={p.pid}
                label={"PID " + p.pid}
                actions={[
                  { label: "Inspecionar processo", run: reveal },
                  ...(isJob(p)
                    ? [
                        {
                          label: p.left ? "Retomar" : "Pausar",
                          group: true,
                          run: () =>
                            run((p.left ? "retomar " : "pausar ") + p.pid),
                        },
                        {
                          label: "Cancelar tarefa",
                          run: () => run("cancelar " + p.pid),
                        },
                      ]
                    : []),
                  ...(s.log.some((e) => e.pid === p.pid)
                    ? [
                        {
                          label: "Ver registros",
                          group: true,
                          run: () => showLogs(p.pid),
                        },
                      ]
                    : []),
                ]}
                active={p === current}
                select={() => select(p.pid)}
                reveal={reveal}
              >
                <td>{p.pid}</td>
                <td>{p.name}</td>
                <td>
                  <span className={"state " + p.status}>{p.status}</span>
                </td>
                <td>{p.due ? clock(p.due) : "—"}</td>
              </RecordRow>
            ))}
          </tbody>
        </table>
        <small className="total">{count(rows.length, "processo")}</small>
      </div>
    </Split>
  );
}

function Logs({
  followJob,
  update,
  game,
  host,
  query,
  limit,
  clear,
  open,
  select,
  visible,
  reveal,
  latest,
  logTarget,
}: View) {
  const s = game.machines[host].state;
  const [index, inspect] = useState<number>();
  const logList = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (logTarget?.index !== undefined)
      logList.current
        ?.querySelector("tr[aria-selected=true]")
        ?.scrollIntoView({ block: "nearest" });
  }, [logTarget, index]);
  const [exported, report] = useState("");
  const [attachments, only] = useState(false);
  useLayoutEffect(() => {
    inspect(logTarget?.index);
    report("");
  }, [limit, logTarget, s]);
  useLayoutEffect(() => report(""), [attachments, query]);
  useLayoutEffect(() => {
    only(false);
  }, [logTarget, s]);
  const rows = s.log
    .map((event, i) => ({ event, i }))
    .filter(
      ({ event }) =>
        (!attachments || event.file || event.workId) &&
        (!limit || limit === String(event.pid)) &&
        normalized(line(event)).includes(query),
    );
  if (latest) rows.reverse();
  const chosen = rows.find((row) => row.i === index) ?? rows[0];
  const controls = (
    <div className="commands logActions">
      <button aria-pressed={attachments} onClick={() => only(!attachments)}>
        Com arquivo
      </button>
      <button
        disabled={!rows.length}
        title={
          rows.length
            ? "Salvar resultados em Trabalho"
            : "Nenhum evento para exportar"
        }
        onClick={() => {
          const output = game.machines[host].exportLog(rows.map((r) => r.i));
          update();
          if (output && chosen) inspect(chosen.i);
          report(
            output
              ? "Salvo em Trabalho / " + output.name
              : "Sem espaço ou mais de 4.000 caracteres. Reduza o filtro.",
          );
        }}
      >
        Exportar eventos ({rows.length})
      </button>
    </div>
  );
  if (!chosen)
    return (
      <div className="records">
        {controls}
        <Empty
          clear={() => {
            only(false);
            clear();
          }}
        />
      </div>
    );
  function destination(e: (typeof s.log)[number]) {
    const f = s.work.find((f) => f.id === e.workId);
    const name = e.file?.name ?? f?.name;
    if (!name) return;
    return {
      label: "Abrir " + name,
      run: () => {
        select(name, f?.folder ?? "Fontes");
        open("Arquivos");
      },
    };
  }
  const item = chosen.event;
  const source = s.processes.find((p) => p.pid === item.pid);
  const file = item.file;
  const work = s.work.find((f) => f.id === item.workId);
  return (
    <Split
      visible={visible}
      inspector={
        <>
          <h3>
            <Icon app="Logs" />
            {item.text}
          </h3>
          <dl>
            <dt>Hora</dt>
            <dd>{clock(item.time)}</dd>
            <dt>Origem</dt>
            <dd>
              <button className="inline" onClick={() => followJob(item.pid)}>
                PID {item.pid} · {source?.name}
              </button>
            </dd>
          </dl>
          {file ? (
            <>
              <h4>Anexo</h4>
              <p className="document">{file.body}</p>
              <button
                onClick={() => {
                  select(file.name);
                  open("Arquivos");
                }}
              >
                <Icon app="Arquivos" />
                Abrir {file.name}
              </button>
            </>
          ) : work ? (
            <>
              <h4>Arquivo atual</h4>
              <p>
                {work.folder} / {work.name}
              </p>
              <button
                onClick={() => {
                  select(work.name, work.folder);
                  open("Arquivos");
                }}
              >
                Abrir {work.name}
              </button>
            </>
          ) : (
            <p>Evento sem arquivo associado.</p>
          )}
        </>
      }
    >
      <div ref={logList} className="records logTable">
        {controls}
        {exported && (
          <small role="status" className="exported">
            {exported}
          </small>
        )}
        <table className="events" aria-label="Eventos">
          <thead>
            <tr>
              <th aria-sort={latest ? "descending" : "ascending"}>
                Hora {latest ? "↓" : "↑"}
              </th>
              <th>PID</th>
              <th>Evento</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ event: e, i }) => (
              <RecordRow
                key={i}
                label={"evento " + (i + 1)}
                actions={[
                  ...(destination(e) ? [destination(e)!] : []),
                  { label: "Inspecionar evento", run: reveal },
                  {
                    label: "Ver PID " + e.pid,
                    group: true,
                    run: () => followJob(e.pid),
                  },
                ]}
                active={chosen.i === i}
                select={() => inspect(i)}
                reveal={destination(e)?.run ?? reveal}
              >
                <td>{clock(e.time)}</td>
                <td>{e.pid}</td>
                <td title={e.text}>
                  {e.text}
                  {(e.file || e.workId) && <Icon app="anexo" />}
                </td>
              </RecordRow>
            ))}
          </tbody>
        </table>
        <small className="total">{count(rows.length, "evento")}</small>
      </div>
    </Split>
  );
}
function ConsoleView({
  host,
  history,
  run,
  help,
  hide,
  game,
}: ToolProps & { help: boolean; hide: () => void }) {
  const machine = game.machines[host];
  const [recents, showRecents] = useState(false);
  const [term, search] = useState("");
  const hits = history
    .filter((x) => normalized(x.cmd).includes(normalized(term)))
    .reverse();
  const output = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const cursor = useRef(history.length);
  const draft = useRef("");
  const s = game.machines[host].state;
  useLayoutEffect(() => {
    cursor.current = history.length;
  }, [history]);
  useLayoutEffect(() => {
    output.current!.scrollTop = output.current!.scrollHeight;
  }, [history, help]);
  const [suggestions, hint] = useState("");
  function recall(e: React.KeyboardEvent<HTMLInputElement>) {
    const field = e.currentTarget;
    if (e.ctrlKey && e.key === "r") {
      e.preventDefault();
      showRecents(true);
      search("");
      return;
    }
    if (e.key === "Escape") {
      field.value = machine.commandLine = "";
      hint("");
      cursor.current = history.length;
      return;
    }
    if (e.key === "Tab" && !e.shiftKey && field.value.trim()) {
      const [verb, part, third] = field.value.split(/\s+/);
      const pool =
        part === undefined
          ? commands.map(([v]) => v)
          : verb === "pasta" || (verb === "mover" && third !== undefined)
            ? folders
            : ["ler", "editar", "copiar", "mover", "renomear"].includes(verb) &&
                third === undefined &&
                s.online
              ? (s.folder === "Fontes"
                  ? s.disk
                  : game.machines[host].working
                ).map((f) => f.name)
              : [];
      const prefix = field.value.split(/\s+/).at(-1)!;
      const hits = pool.filter(
        (v) => normalized(v).startsWith(normalized(prefix)) && v !== prefix,
      );
      if (hits.length) {
        e.preventDefault();
        if (hits.length === 1)
          field.value =
            field.value.slice(0, field.value.length - prefix.length) + hits[0];
        machine.commandLine = field.value;
        hint(hits.length > 1 ? hits.join("   ") : "");
      }
      return;
    }
    hint("");
    if (e.altKey || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    if (cursor.current === history.length)
      draft.current = e.currentTarget.value;
    cursor.current = Math.max(
      0,
      Math.min(history.length, cursor.current + (e.key === "ArrowUp" ? -1 : 1)),
    );
    machine.commandLine = e.currentTarget.value =
      history[cursor.current]?.cmd ?? draft.current;
  }
  return (
    <div className="terminal">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const cmd = input.current!.value.trim();
          if (!cmd) return;
          input.current!.value = machine.commandLine = "";
          input.current!.focus();
          hint("");
          run(cmd, true);
        }}
      >
        {recents && (
          <div
            className="historySearch"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                showRecents(false);
                input.current!.focus();
              }
              if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
                e.preventDefault();
                if (hits.length)
                  e.currentTarget.querySelector("button")?.click();
              }
            }}
          >
            <input
              autoFocus
              type="search"
              aria-label="Pesquisar histórico"
              placeholder="Pesquisar comandos desta estação"
              value={term}
              onChange={(e) => search(e.target.value)}
            />
            {hits.map((h, i) => (
              <button
                type="button"
                key={i}
                onClick={() => {
                  machine.commandLine = input.current!.value = h.cmd;
                  showRecents(false);
                  input.current!.focus();
                }}
              >
                {h.cmd}
              </button>
            ))}
            {!hits.length && <small>Nenhum comando encontrado</small>}
            <button
              type="button"
              onClick={() => {
                showRecents(false);
                input.current!.focus();
              }}
            >
              Fechar pesquisa
            </button>
          </div>
        )}
        <div
          ref={output}
          role="log"
          tabIndex={0}
          className="scrollback"
          onClick={() => {
            if (!window.getSelection()?.toString()) input.current?.focus();
          }}
        >
          {!history.length && (
            <div className="intro">
              <Icon app="Terminal" />
              <b>Console de {host}</b>
              <p>Digite ajuda ou use F9 para inserir um comando.</p>
            </div>
          )}
          {history.map(({ cmd, time, result }, i) => (
            <div key={i} className="entry">
              <div>
                <b>{host} ›</b> {cmd}
                <time>{time}</time>
              </div>
              <pre>{result}</pre>
            </div>
          ))}
        </div>
        {suggestions && <output>{suggestions}</output>}
        <label>
          <b>
            {host} / {s.folder} ›
          </b>
          <input
            ref={input}
            aria-label="Comando"
            defaultValue={machine.commandLine}
            onChange={(e) => (machine.commandLine = e.currentTarget.value)}
            placeholder={s.online ? "Digite um comando" : "Digite ligar"}
            maxLength={160}
            spellCheck={false}
            autoComplete="off"
            onKeyDown={recall}
          />
          <button
            type="button"
            aria-label="Histórico"
            title="Pesquisar histórico (Ctrl+R)"
            onClick={() => {
              search("");
              showRecents(!recents);
            }}
          >
            <Icon app="busca" />
          </button>
          <button aria-label="Executar comando">↵</button>
        </label>
      </form>
      {help && (
        <div className="manual">
          <div className="caption">Inserir comando</div>
          {commands.map(([cmd, hint]) => (
            <button
              key={cmd}
              onClick={() => {
                machine.commandLine = input.current!.value =
                  cmd === "ler"
                    ? "ler " +
                      (s.online
                        ? ((s.folder === "Fontes"
                            ? s.disk
                            : game.machines[host].working)[0]?.name ?? "")
                        : "")
                    : cmd;
                cursor.current = history.length;
                hide();
                input.current!.focus();
              }}
            >
              <code>{cmd}</code>
              <span>{hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
