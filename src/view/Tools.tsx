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

function navigate(e: React.KeyboardEvent) {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const list = e.currentTarget;
  const rows = Array.from(
    list.querySelectorAll<HTMLButtonElement>("[aria-pressed]"),
  );
  const current = rows.findIndex((row) => row === e.target);
  if (current < 0) return;
  const to = (
    {
      ArrowDown: current + 1,
      ArrowUp: current - 1,
      Home: 0,
      End: rows.length - 1,
    } as Record<string, number>
  )[e.key];
  if (to === undefined) return;
  e.preventDefault();
  rows[to]?.focus();
  rows[to]?.click();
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
  Logs: "Buscar nos eventos",
};
export function Tools(props: ToolProps) {
  return (
    <Station
      key={
        props.app === "Processos"
          ? props.host + props.processRequest
          : props.host
      }
      {...props}
    />
  );
}
function Station(props: ToolProps) {
  const { app, game, host, switchHost, run, open, fileRequest, logTarget } =
    props;
  const s = game.machines[host].state;
  const job = s.processes.find((p) => p.due);
  const [query, search] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const terminal = app === "Terminal";
  const [help, toggle] = useState(false);
  const station = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const element = station.current;
    if (element?.closest(".active"))
      element.querySelector("input")?.focus({ preventScroll: true });
  }, [s.online]);

  const filter = {
    query: normalized(query.trim()),
    clear: () => {
      search("");
      input.current?.focus();
    },
  };
  useLayoutEffect(() => {
    search("");
  }, [app === "Arquivos" ? fileRequest : app === "Logs" ? logTarget : s]);
  function keys(e: React.KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key === "f" && input.current) {
      e.preventDefault();
      input.current.select();
    }
    if (e.key === "Escape") {
      if (help) {
        toggle(false);
        station.current?.querySelector("input")?.focus();
      }
      if (query) filter.clear();
    }
    if (
      !e.altKey &&
      e.target === input.current &&
      (e.key === "ArrowDown" || e.key === "Enter")
    ) {
      e.preventDefault();
      e.currentTarget
        .querySelector<HTMLButtonElement>(".listing [aria-pressed=true]")
        ?.focus();
    }
  }
  return (
    <article ref={station} className="station" onKeyDown={keys}>
      <div className="toolbar">
        <div className="tabs">
          {hosts.map((h) => (
            <button
              key={h}
              aria-pressed={host === h}
              onClick={() => switchHost(h)}
            >
              {h}
            </button>
          ))}
        </div>
        {terminal ? (
          <div className="row">
            <button
              className="subtle"
              disabled={!props.history.length}
              onClick={props.clearHistory}
            >
              Limpar histórico
            </button>
            <button aria-expanded={help} onClick={() => toggle(!help)}>
              {help ? "Ocultar ajuda" : "Ajuda"}
            </button>
          </div>
        ) : (
          s.online && (
            <label className="search">
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 20 20"
                stroke="currentColor"
                fill="none"
                strokeWidth="1.7"
              >
                <circle cx="8" cy="8" r="5.6" />
                <path d="m12 12 5 5" />
              </svg>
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
      ) : app === "Arquivos" ? (
        <Files {...props} {...filter} />
      ) : app === "Processos" ? (
        <Processes {...props} {...filter} />
      ) : (
        <Logs {...props} {...filter} />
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
type Filtered = ToolProps & { query: string; clear: () => void };
function Files({
  game,
  host,
  file,
  followJob,
  select,
  choose,
  open,
  query,
  clear,
  run,
  showLogs,
}: Filtered) {
  const s = game.machines[host].state;
  const files = s.disk.filter((f) => normalized(f.name).includes(query));
  const doc = files.find((f) => f.name === file) ?? files[0];
  const event = s.log.find((e) => e.file === doc);
  const needsContract = doc?.access === "contrato" && !game.accepted;
  const task = s.processes.find((p) => p.due);
  const proof = s.disk.find((f) => f.proof);
  const pinned =
    doc?.proof && game.board.some((e) => e.file?.proof === doc.proof);
  if (!doc) return <Empty clear={clear} />;
  return (
    <div className="split archive">
      <div className="listing" onKeyDown={navigate}>
        <div className="caption">
          <Icon app="Arquivos" />
          Disco de {host}
        </div>
        {files.map((f) => (
          <button
            key={f.name}
            aria-pressed={doc === f}
            onClick={() => choose(f.name)}
          >
            <svg
              aria-hidden="true"
              width="26"
              height="32"
              viewBox="0 0 26 32"
              strokeWidth="1.5"
              strokeLinejoin="round"
              stroke="#28304b"
            >
              <path
                fill={
                  f.proof
                    ? "#ffcf79"
                    : f.access === "sistema"
                      ? "#adb5d3"
                      : "#c0dbff"
                }
                d="M3 2H16L23 9V30H3Z"
              />
              <path fill="#fff8e7" d="M16 2V9H23" />
              {f.access === "sistema" ? (
                <path
                  d="M9 17H17V23H9ZM11 17V15a2 2 0 0 1 4 0V17"
                  fill="none"
                />
              ) : (
                <path d="M7 14H19M7 18H19M7 22H14" />
              )}
            </svg>
            <span>
              {f.name}
              <small>
                {f.proof
                  ? "Prova · " + f.proof
                  : {
                      livre: "Acesso livre",
                      contrato: "Sob contrato",
                      sistema: "Só o sistema",
                    }[f.access]}
              </small>
            </span>
          </button>
        ))}
        <small className="total">
          {count(files.length, "arquivo")} {query && "de " + s.disk.length}
        </small>
      </div>
      <div className="preview">
        <div className="paper">
          <div className="byline">
            <b>{doc.name}</b>
            <small>{doc.proof || "Leitura"}</small>
          </div>
          <p>{game.execute(host, "ler " + doc.name)}</p>
          {event ? (
            <small>
              Extração às {clock(event.time)} · PID {event.pid}
            </small>
          ) : doc.access === "sistema" ? (
            <small>Abra indice.txt para recuperar uma cópia legível.</small>
          ) : null}
        </div>
        <div className="row">
          {event && (
            <button onClick={() => showLogs(event.pid)}>Ver registros</button>
          )}
          {needsContract ? (
            <button className="primary" onClick={() => open("Contrato")}>
              Abrir contrato
            </button>
          ) : doc.proof ? (
            <button
              className="primary"
              onClick={() => (pinned ? open("Mural") : run("fixar"))}
            >
              {pinned ? "Ver no mural" : "Fixar no mural"}
            </button>
          ) : (
            host === "Chuva" &&
            (proof ? (
              <button onClick={() => select(proof.name)}>Abrir cópia</button>
            ) : task ? (
              <button onClick={followJob}>Acompanhar extração</button>
            ) : game.accepted ? (
              <button className="primary" onClick={() => run("recuperar")}>
                Recuperar cópia
              </button>
            ) : (
              <button onClick={() => open("Contrato")}>Abrir contrato</button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function Processes({ game, host, query, clear, showLogs }: Filtered) {
  const s = game.machines[host].state;
  const [status, setStatus] = useState("");
  const [pid, select] = useState<number>();
  const rows = s.processes.filter(
    (p) =>
      (!status || p.status === status) &&
      normalized(p.name + " " + p.pid).includes(query),
  );
  const current =
    rows.find((p) => p.pid === pid) ??
    rows.find((p) => p.due) ??
    rows
      .slice()
      .reverse()
      .find((p) => p.name === "extrator") ??
    rows[0];
  const last = s.log.filter((e) => e.pid === current?.pid).at(-1);
  return (
    <div className="monitor">
      <div className="controls">
        <strong>{count(rows.length, "processo")}</strong>
        <select
          aria-label="Estado"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Todos os estados</option>
          <option value="ativo">Ativos</option>
          <option value="aguardando">Aguardando</option>
          <option value="encerrado">Encerrados</option>
        </select>
      </div>
      {!current ? (
        <Empty
          clear={() => {
            setStatus("");
            clear();
          }}
        />
      ) : (
        <>
          <div className="listing" onKeyDown={navigate}>
            <div className="columns caption">
              <span>PID</span>
              <span>Processo</span>
              <span>Estado</span>
              <span>Prazo</span>
            </div>
            {rows.map((p) => (
              <button
                className="columns"
                key={p.pid}
                aria-pressed={current === p}
                onClick={() => select(p.pid)}
              >
                <code>{p.pid}</code>
                <b>{p.name}</b>
                <span className={"state " + p.status}>{p.status}</span>
                <time>{p.due ? clock(p.due) : "—"}</time>
              </button>
            ))}
          </div>
          <div className="inspector">
            <div>
              <strong>
                PID {current.pid} · {current.name}
              </strong>
              <p>
                {last
                  ? last.text + " às " + clock(last.time)
                  : "Nenhum evento deste processo."}
              </p>
            </div>
            {last && (
              <button onClick={() => showLogs(current.pid)}>
                Ver registros
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Logs({ game, host, query, clear, open, select, logTarget }: Filtered) {
  const s = game.machines[host].state;
  const [pid, filter] = useState("");
  const [latest, reverse] = useState(true);
  const [index, inspect] = useState<number>();
  useLayoutEffect(() => {
    filter(logTarget ? String(logTarget.pid) : "");
    inspect(undefined);
    reverse(true);
  }, [logTarget, s]);
  const rows = s.log
    .map((event, i) => ({ event, i }))
    .filter(
      ({ event }) =>
        (!pid || pid === String(event.pid)) &&
        normalized(line(event)).includes(query),
    );
  if (latest) rows.reverse();
  const chosen = rows.find((row) => row.i === index) ?? rows[0];
  const item = chosen?.event;
  const source = s.processes.find((p) => p.pid === item?.pid);
  return (
    <div className="journal">
      <div className="controls">
        <strong>{count(rows.length, "evento")}</strong>
        <select
          aria-label="Filtrar por PID"
          value={pid}
          onChange={(e) => {
            filter(e.target.value);
            inspect(undefined);
          }}
        >
          <option value="">Todos os PIDs</option>
          {s.processes.map((p) => (
            <option key={p.pid} value={p.pid}>
              PID {p.pid} · {p.name}
            </option>
          ))}
        </select>
        <button className="subtle" onClick={() => reverse(!latest)}>
          {latest ? "↓ Recentes" : "↑ Antigos"}
        </button>
      </div>
      {!item ? (
        <Empty
          clear={() => {
            filter("");
            clear();
          }}
        />
      ) : (
        <div className="split">
          <div className="listing" onKeyDown={navigate}>
            {rows.map(({ event: e, i }) => (
              <button
                key={i}
                aria-pressed={chosen.i === i}
                onClick={() => inspect(i)}
              >
                <time>{clock(e.time)}</time>
                <small>PID {e.pid}</small>
                <b>{e.text}</b>
              </button>
            ))}
          </div>
          <div className="detail">
            <small>
              {clock(item.time)} &nbsp; / &nbsp; PID {item.pid} · {source?.name}
            </small>
            <h2>{item.text}</h2>
            {item.file ? (
              <>
                <p>{item.file.body}</p>
                <button
                  onClick={() => {
                    select(item.file!.name);
                    open("Arquivos");
                  }}
                >
                  <Icon app="Arquivos" />
                  Abrir {item.file.name}
                </button>
              </>
            ) : (
              <p>Evento sem arquivo associado.</p>
            )}
          </div>
        </div>
      )}
    </div>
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
              <p>
                Digite ajuda para listar os comandos ou abra a ajuda para
                escolher um.
              </p>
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
