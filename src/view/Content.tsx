import React, { useState } from "react";
import {
  clock,
  hosts,
  decisions,
  type Case,
  type Reader,
  type Decision,
} from "../kernel";
import { Icon, Waves, type App } from "./icons";
import { Tools, type ToolProps } from "./Tools";
interface Props extends ToolProps {
  notice: string;
  saved: Case | null;
  feedback: string;
  checkpoint: () => void;
  resume: () => void;
  restart: () => void;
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
    saved,
    feedback,
    checkpoint,
    resume,
    restart,
    update,
  } = props;
  const [confirm, setConfirm] = useState(false);
  const mark = (who: Reader) => {
    game.read[who] = !game.read[who];
    update();
  };
  const decide = (choice: Decision) => {
    game.decision = choice;
    update();
  };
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
          {game.accepted && (
            <div className="steps">
              <span>
                {Number(game.read.Lia) + Number(game.read.Nina)} de 2 mensagens
                lidas
              </span>
              <span>{proof ? "CH-07 fixada" : "Cópia pendente"}</span>
              <span>
                {game.decision === "parcial" ? "Entregue" : "Em apuração"}
              </span>
            </div>
          )}
          {(game.accepted || saved) && (
            <small className="saveNote" role="status">
              {feedback ||
                "Guarda o contrato, leituras e mural. As estações reiniciam ao retomar."}
            </small>
          )}
        </div>
        <footer>
          {game.accepted ? (
            <>
              <button onClick={checkpoint}>Salvar progresso</button>
              {link("Mural")}
              {link("Mensagens", "Ler mensagens")}
            </>
          ) : (
            <>
              {saved ? (
                <button onClick={resume}>Retomar progresso</button>
              ) : (
                <span>À espera de resposta</span>
              )}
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
                <button
                  className="mark"
                  aria-pressed={game.read.Lia}
                  onClick={() => mark("Lia")}
                >
                  {game.read.Lia ? "Marcar como não lida" : "Marcar como lida"}
                </button>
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
                <button
                  className="mark"
                  aria-pressed={game.read.Nina}
                  onClick={() => mark("Nina")}
                >
                  {game.read.Nina ? "Marcar como não lida" : "Marcar como lida"}
                </button>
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
                  game.read.Lia = true;
                  update();
                  switchHost("Redação");
                  select("revisao.txt", "Fontes", "Redação");
                  open("Arquivos");
                }}
              >
                Ver revisão
              </button>
              <button onClick={() => open("Máquinas")}>Máquinas</button>
              <button
                className="primary"
                onClick={() => {
                  game.read.Nina = true;
                  update();
                  switchHost("Chuva");
                  select("indice.txt", "Fontes", "Chuva");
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
      <article
        className="board"
        onKeyDown={(e) => {
          if (e.key === "Escape") setConfirm(false);
        }}
      >
        {game.findings.map((name) => (
          <div key={name} className="finding">
            <div>
              <b>Redação / {name}</b>
              <p>
                {
                  game.machines.Redação.state.disk.find((f) => f.name === name)
                    ?.body
                }
              </p>
            </div>
            <button
              onClick={() => {
                game.findings = game.findings.filter((n) => n !== name);
                update();
              }}
            >
              Desafixar
            </button>
          </div>
        ))}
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
                    "Fontes",
                    "Chuva",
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
            {game.decision ? (
              <>
                <p role="status">{decisions[game.decision]}</p>
                <footer>
                  <button onClick={() => decide("")}>Rever conclusão</button>
                  {confirm ? (
                    <>
                      <span>Apagar o progresso?</span>
                      <button onClick={() => setConfirm(false)}>
                        Cancelar
                      </button>
                      <button onClick={restart}>Recomeçar</button>
                    </>
                  ) : (
                    <button onClick={() => setConfirm(true)}>Novo caso</button>
                  )}
                </footer>
              </>
            ) : (
              <>
                <p>Qual conclusão enviar ao editor?</p>
                <div className="row">
                  <button onClick={() => decide("fraca")}>
                    Lia publicou às 23h14
                  </button>
                  <button className="primary" onClick={() => decide("parcial")}>
                    O anexo já era público
                  </button>
                </div>
              </>
            )}
          </>
        )}
        {game.accepted && (
          <div className="row save">
            <button onClick={checkpoint}>Salvar progresso</button>
            <small role="status">
              {feedback || "Somente o caso e o mural"}
            </small>
          </div>
        )}
      </article>
    );
  if (app !== "Máquinas") return <Tools {...props} />;
  const tick = (
    <footer>
      {job?.due ? (
        <span role="status">
          {job.name === "extrator" ? "Extração" : "Catálogo"} em curso ·{" "}
          {job.due - s.time} s
        </span>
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
      <small>
        Agora · {s.work.length} arquivos de trabalho ·{" "}
        {s.processes.filter((p) => p.status !== "encerrado").length} processos
        em execução
      </small>
      <p>
        {clock(m.snapshot.time)} · {m.snapshot.online ? "Ligada" : "Desligada"}{" "}
        · {m.snapshot.work.length} arquivos de trabalho. Restaurar substitui o
        estado desta máquina e preserva o mural.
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
