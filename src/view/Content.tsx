import React, { useLayoutEffect, useRef } from "react";
import { clock, hosts, type Host, type Case } from "../kernel";
import { Icon, Waves, type App } from "./icons";

interface Props {
  app: App;
  game: Case;
  host: Host;
  switchHost: (h: Host) => void;
  file: string;
  select: (file: string) => void;
  run: (cmd: string, terminal?: boolean) => void;
  open: (name: App) => void;
  history: string;
  notice: string;
  verdict: string;
  setVerdict: (v: string) => void;
}
function Console({ host, history, run }: Props) {
  const output = useRef<HTMLPreElement>(null);
  useLayoutEffect(() => {
    const el = output.current!;
    el.scrollTop = el.scrollHeight;
  }, [history, host]);
  return (
    <form
      className="console"
      onSubmit={(e) => {
        e.preventDefault();
        const input = e.currentTarget.querySelector("input")!;
        if (input.value.trim()) run(input.value.trim(), true);
        input.value = "";
      }}
    >
      <pre ref={output}>
        Console de {host} · Digite ajuda.
        {"\n\n"}
        {history.trimEnd()}
      </pre>
      <label>
        ›{" "}
        <input
          key={host}
          autoComplete="off"
          aria-label="Comando"
          placeholder="Digite um comando"
        />
      </label>
    </form>
  );
}

export function Content(props: Props) {
  const {
    app,
    game,
    host,
    switchHost,
    file,
    select,
    run,
    open,
    notice,
    verdict,
    setVerdict,
  } = props;
  const m = game.machines[host],
    s = m.state;
  const job = s.processes.find((p) => p.due);
  const selected = s.disk.find((f) => f.name === file);
  const proof = game.board[0];
  const link = (a: App, label: string = a) => (
    <button className="primary" onClick={() => open(a)}>
      {label}
    </button>
  );
  if (app === "Contrato")
    return (
      <article className="contract">
        <div className="paper">
          <div className="mast">
            <Waves />
            <div className="byline">
              <b>Jornal da Volta</b>
              <small>Caso 01</small>
            </div>
          </div>
          <h1>O arquivo que sumiu</h1>
          <p>
            O orçamento interno das obras do cais apareceu numa página pública.
            A Linha Clara diz que Lia publicou a planilha às{" "}
            <strong>23h14</strong>.
          </p>
          <blockquote>
            “A edição fecha à meia-noite. Temos base pra repetir essa acusação?
            Preciso de uma cópia com horário.”
          </blockquote>
        </div>
        <footer>
          {game.accepted ? (
            <>
              <span>Contrato aceito</span>
              {link("Mensagens", "Ler mensagens")}
            </>
          ) : (
            <>
              <span>À espera de resposta</span>
              <button
                className="primary"
                onClick={() => {
                  game.accepted = true;
                  open("Mensagens");
                }}
              >
                Aceitar contrato
              </button>
            </>
          )}
        </footer>
      </article>
    );
  if (app === "Mensagens")
    return (
      <article>
        {!game.accepted ? (
          <>
            <p>Aceite o contrato para abrir a caixa de entrada.</p>
            {link("Contrato")}
          </>
        ) : (
          <>
            <div className="message">
              <i>L</i>
              <div>
                <b>Lia</b>
                <time>23h19</time>
                <p>
                  Revisei a planilha antes da última barca. Não publiquei nada.
                  Deixei o histórico na Redação. Pergunta pra Nina se a página
                  ficou no arquivo.
                </p>
              </div>
            </div>
            <div className="message">
              <i>N</i>
              <div>
                <b>Nina</b>
                <time>23h22</time>
                <p>
                  Achei a nota 07 na estação Chuva. Em Arquivos, recupere a
                  cópia e avance o relógio duas vezes. Veja se o anexo já estava
                  lá.
                </p>
              </div>
            </div>
            <footer>
              <button onClick={() => open("Máquinas")}>Máquinas</button>
              <button
                className="primary"
                onClick={() => {
                  switchHost("Chuva");
                  select("indice.txt");
                  open("Arquivos");
                }}
              >
                Abrir Chuva
              </button>
            </footer>
          </>
        )}
      </article>
    );
  if (app === "Mural")
    return (
      <article className="board">
        {!proof ? (
          <>
            <h2>Nenhuma prova fixada</h2>
            <p>
              Recupere a cópia da página na estação Chuva e fixe o arquivo no
              mural.
            </p>
            {link(game.accepted ? "Arquivos" : "Contrato")}
          </>
        ) : (
          <>
            <div className="paper evidence">
              <div className="byline">
                <b>Chuva / {proof.file?.proof}</b>
                <small>PID {proof.pid}</small>
              </div>
              <p>{proof.file?.body}</p>
              <small>Extraída às {clock(proof.time)}</small>
            </div>
            {verdict ? (
              <>
                <p role="status">{verdict}</p>
                <footer>
                  <button onClick={() => setVerdict("")}>
                    Rever conclusão
                  </button>
                  <button onClick={() => location.reload()}>Novo caso</button>
                </footer>
              </>
            ) : (
              <>
                <p>Qual conclusão enviar ao editor?</p>
                <div className="row">
                  <button
                    onClick={() =>
                      setVerdict(
                        "Conclusão fraca. A revisão não comprova publicação. Confira o horário da cópia.",
                      )
                    }
                  >
                    Lia publicou às 23h14
                  </button>
                  <button
                    className="primary"
                    onClick={() =>
                      setVerdict(
                        "Dossiê parcial entregue. A cópia antecede as 23h14 em 21 minutos. O jornal suspendeu a acusação. A autoria segue em aberto.",
                      )
                    }
                  >
                    O anexo já era público
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </article>
    );
  const tick = (
    <footer>
      {job?.due ? (
        <span role="status">Extração em curso · {job.due - s.time} s</span>
      ) : (
        <span>Relógio da estação</span>
      )}
      <button onClick={() => run("avancar")}>+1 segundo</button>
    </footer>
  );
  return (
    <article className="tool">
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
        <time>
          <i className={s.online ? "on" : "off"} />
          {s.online ? clock(s.time) : "Desligada"}
        </time>
      </div>
      {app === "Terminal" ? (
        <Console {...props} />
      ) : app === "Máquinas" ? (
        <>
          <div className="row">
            <button onClick={() => run(s.online ? "desligar" : "ligar")}>
              {s.online ? "Desligar" : "Ligar"}
            </button>
            <button onClick={() => run("reiniciar")}>Reiniciar</button>
            {link("Terminal", "Abrir console")}
          </div>
          <h3>Snapshot de {host}</h3>
          <p>
            {clock(m.snapshot.time)} ·{" "}
            {m.snapshot.online ? "Ligada" : "Desligada"} ·{" "}
            {m.snapshot.disk.length} arquivos. Restaurar substitui o estado
            desta máquina e preserva o mural.
          </p>
          <div className="row">
            <button onClick={() => run("salvar")}>Salvar snapshot</button>
            <button onClick={() => run("restaurar")}>Restaurar</button>
          </div>
        </>
      ) : !s.online ? (
        <button className="primary" onClick={() => run("ligar")}>
          Ligar
        </button>
      ) : app === "Arquivos" ? (
        <>
          <div className="row files">
            {s.disk.map((f) => (
              <button
                key={f.name}
                aria-pressed={file === f.name}
                onClick={() => select(f.name)}
              >
                <Icon app="Logs" />
                {f.name}
              </button>
            ))}
          </div>
          {selected ? (
            <div className="reader">
              <small>Leitura · {selected.access}</small>
              <div>{game.execute(host, "ler " + file)}</div>
            </div>
          ) : (
            <p>Escolha um arquivo para abrir.</p>
          )}
          {selected?.proof ? (
            <button className="primary" onClick={() => run("fixar")}>
              Fixar no mural
            </button>
          ) : (
            host === "Chuva" &&
            !s.disk.some((f) => f.proof) &&
            !job && (
              <button className="primary" onClick={() => run("recuperar")}>
                Recuperar cópia
              </button>
            )
          )}
        </>
      ) : app === "Processos" ? (
        <table>
          <thead>
            <tr>
              <th>PID</th>
              <th>Processo</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {s.processes.map((p) => (
              <tr key={p.pid}>
                <td>{p.pid}</td>
                <td>{p.name}</td>
                <td>
                  {p.status}
                  {p.due ? " até " + clock(p.due) : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="log">
          {s.log
            .slice()
            .reverse()
            .map((e, i) => (
              <div key={i}>
                <time>{clock(e.time)}</time>
                <small>PID {e.pid}</small>
                <b>{e.text}</b>
                {e.file && (
                  <p>
                    {e.file.name} · {e.file.body}
                  </p>
                )}
              </div>
            ))}
        </div>
      )}
      {notice && app !== "Terminal" && <aside role="status">{notice}</aside>}
      {s.online && app !== "Terminal" && tick}
    </article>
  );
}
