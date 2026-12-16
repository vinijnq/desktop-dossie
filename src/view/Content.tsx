import React from "react";
import { clock, hosts } from "../kernel";
import { Icon, Waves, type App } from "./icons";
import { Tools, type ToolProps } from "./Tools";
interface Props extends ToolProps {
  notice: string;
  verdict: string;
  setVerdict: (v: string) => void;
}
export function Content(props: Props) {
  const {
    app,
    game,
    host,
    switchHost,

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
              <Icon app="Mensagens" />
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
              <Icon app="Mensagens" />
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
              <button
                onClick={() => {
                  switchHost("Redação");
                  select("revisao.txt");
                  open("Arquivos");
                }}
              >
                Ver revisão
              </button>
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
            {game.accepted ? (
              <button
                className="primary"
                onClick={() => {
                  switchHost("Chuva");
                  select(
                    game.machines.Chuva.state.disk.find((f) => f.proof)?.name ??
                      "indice.txt",
                  );
                  open("Arquivos");
                }}
              >
                Abrir Chuva
              </button>
            ) : (
              link("Contrato")
            )}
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
  if (app !== "Máquinas") return <Tools {...props} />;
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
      <div className="row">
        <button onClick={() => run(s.online ? "desligar" : "ligar")}>
          {s.online ? "Desligar" : "Ligar"}
        </button>
        <button onClick={() => run("reiniciar")}>Reiniciar</button>
        {link("Terminal", "Abrir console")}
      </div>
      <h3>Snapshot de {host}</h3>
      <p>
        {clock(m.snapshot.time)} · {m.snapshot.online ? "Ligada" : "Desligada"}{" "}
        · {m.snapshot.disk.length} arquivos. Restaurar substitui o estado desta
        máquina e preserva o mural.
      </p>
      <div className="row">
        <button onClick={() => run("salvar")}>Salvar snapshot</button>
        <button onClick={() => run("restaurar")}>Restaurar</button>
      </div>
      {notice && <aside role="status">{notice}</aside>}
      {s.online && tick}
    </article>
  );
}
