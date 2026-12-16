import React, { useLayoutEffect, useRef, useState } from "react";
import { clock, hosts, line, type Host, type Case } from "../kernel";
import { Icon, type App } from "./icons";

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
  select: (file: string) => void;
  choose: (file: string) => void;
  fileRequest: number;
  processRequest: number;
  followJob: () => void;
  run: (cmd: string, terminal?: boolean) => void;
  open: (name: App) => void;
  history: Entry[];
  clearHistory: () => void;
  logTarget: { pid: number } | null;
  showLogs: (pid: number) => void;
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
  Arquivos: "Buscar por nome",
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
  const terminal = app === "Terminal",
    files = app === "Arquivos",
    logs = app === "Logs";
  const [query, search] = useState("");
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
    filter(logs && logTarget ? String(logTarget.pid) : "");
    newest(true);
    show(true);
  }, [request, s, s.online]);
  function clear() {
    search("");
    filter("");
    input.current?.focus();
  }
  function keys(e: React.KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key === "f" && input.current) {
      e.preventDefault();
      input.current.select();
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
      if (query) search("");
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
  const view = {
    ...props,
    query: normalized(query.trim()),
    clear,
    limit,
    latest,
    visible,
    reveal: () => show(true),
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
      <div className="toolbar">
        {files && s.online ? (
          <div className="location">
            <Icon app="Arquivos" />
            {host}
            <span>/</span>Disco local
          </div>
        ) : (
          stations
        )}
        {terminal ? (
          <div className="row">
            <button
              disabled={!props.history.length}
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
                  onChange={(e) => search(e.target.value)}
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
          <div className="places">
            <h4>Estações</h4>
            {stations}
            <h4>Investigação</h4>
            {(["Mensagens", "Mural"] as const).map((a) => (
              <button key={a} onClick={() => open(a)}>
                <Icon app={a} />
                {a}
              </button>
            ))}
          </div>
          <Files {...view} />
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
          <span role="status">Extração em curso · {job.due - s.time} s</span>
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
  query: string;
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
          <div className="inspector">{inspector}</div>
        </>
      )}
    </div>
  );
}

function RecordRow({
  active,
  select,
  reveal,
  children,
}: {
  active: boolean;
  select: () => void;
  reveal: () => void;
  children: React.ReactNode;
}) {
  return (
    <tr
      tabIndex={active ? 0 : -1}
      aria-selected={active}
      onClick={select}
      onDoubleClick={reveal}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select();
          reveal();
          return;
        }
        const row = e.currentTarget;
        const tbody = row.parentElement!;
        const next = (
          {
            Home: tbody.firstElementChild,
            End: tbody.lastElementChild,
            ArrowUp: row.previousElementSibling,
            ArrowDown: row.nextElementSibling,
          } as Record<string, Element | null>
        )[e.key];
        if (next instanceof HTMLTableRowElement) {
          e.preventDefault();
          next.focus();
          next.click();
        }
      }}
    >
      {children}
    </tr>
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

function Files({
  game,
  host,
  query,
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
    s.disk.filter((f) => normalized(f.name).includes(query)),
    (f) => [f.name, rights[f.access]],
  );
  const doc = rows.find((f) => f.name === file) ?? rows[0];
  if (!doc) return <Empty clear={clear} />;
  const event = s.log.find((e) => e.file === doc);
  const proof = s.disk.find((f) => f.proof);
  const pinned =
    doc.proof && game.board.some((e) => e.file?.proof === doc.proof);
  const job = s.processes.some((p) => p.due);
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
    if (host !== "Chuva") return null;
    if (proof)
      return <button onClick={() => select(proof.name)}>Abrir cópia</button>;
    return job ? (
      <button onClick={followJob}>Acompanhar extração</button>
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
            <dd>{rights[doc.access]}</dd>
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
  const [pid, select] = useState<number>();
  const { ordered, header } = useSort();
  const matches = s.processes.filter(
    (p) =>
      (!limit || p.status === limit) &&
      normalized(p.name + " " + p.pid).includes(query),
  );
  const current =
    matches.find((p) => p.pid === pid) ??
    matches.find((p) => p.due) ??
    matches
      .slice()
      .reverse()
      .find((p) => p.name === "extrator") ??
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
  useLayoutEffect(() => {
    inspect(undefined);
  }, [limit, logTarget, s]);
  const rows = s.log
    .map((event, i) => ({ event, i }))
    .filter(
      ({ event }) =>
        (!limit || limit === String(event.pid)) &&
        normalized(line(event)).includes(query),
    );
  if (latest) rows.reverse();
  const chosen = rows.find((row) => row.i === index) ?? rows[0];
  if (!chosen) return <Empty clear={clear} />;
  const item = chosen.event;
  const source = s.processes.find((p) => p.pid === item.pid);
  const file = item.file;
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
              PID {item.pid} · {source?.name}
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
          ) : (
            <p>Evento sem arquivo associado.</p>
          )}
        </>
      }
    >
      <div className="records">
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
                active={chosen.i === i}
                select={() => inspect(i)}
                reveal={reveal}
              >
                <td>{clock(e.time)}</td>
                <td>{e.pid}</td>
                <td>
                  {e.text}
                  {e.file && <Icon app="anexo" />}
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
const commands = [
  ["listar", "Arquivos e permissões"],
  ["ler", "Abrir pelo nome"],
  ["processos", "Consultar estados"],
  ["logs", "Consultar eventos"],
  ["recuperar", "Extrair em Chuva"],
  ["avancar", "Avançar um segundo"],
  ["fixar", "Enviar ao mural"],
  ["salvar", "Salvar snapshot"],
  ["restaurar", "Repor snapshot"],
  ["desligar", "Desligar estação"],
  ["ligar", "Ligar estação"],
  ["reiniciar", "Reiniciar estação"],
  ["ajuda", "Listar comandos"],
];
function ConsoleView({
  host,
  history,
  run,
  help,
  hide,
  game,
}: ToolProps & { help: boolean; hide: () => void }) {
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
  function recall(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.altKey || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    if (cursor.current === history.length)
      draft.current = e.currentTarget.value;
    cursor.current = Math.max(
      0,
      Math.min(history.length, cursor.current + (e.key === "ArrowUp" ? -1 : 1)),
    );
    e.currentTarget.value = history[cursor.current]?.cmd ?? draft.current;
  }
  return (
    <div className="terminal">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const cmd = input.current!.value.trim();
          if (!cmd) return;
          input.current!.value = "";
          input.current!.focus();
          run(cmd, true);
        }}
      >
        <div ref={output} role="log" tabIndex={0} className="scrollback">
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
        <label>
          <b>{host} ›</b>
          <input
            ref={input}
            aria-label="Comando"
            placeholder={s.online ? "Digite um comando" : "Digite ligar"}
            maxLength={160}
            spellCheck={false}
            autoComplete="off"
            onKeyDown={recall}
          />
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
                input.current!.value =
                  cmd === "ler"
                    ? "ler " + (s.online ? (s.disk[0]?.name ?? "") : "")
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
