import React, { useState } from "react";
import {
  clock,
  hosts,
  type Case,
  type Reader,
} from "../kernel";
import { Icon, Waves, type App } from "./icons";
import { Tools, type ToolProps } from "./Tools";
import { CaseTimeline, Dossier, InterviewPane } from "./Investigation";
import { CaseLab } from "./CaseLab";
import { interviews, newsroom } from "../pilot.ts";
interface Props extends ToolProps {
  notice: string;
  saved: Case | null;
  feedback: string;
  checkpoint: () => void;
  resume: () => void;
  restart: () => void;
}
const mail = [
  {
    who: "Lia",
    time: "23h19",
    text: "Revisei a planilha antes da última barca. Não publiquei nada. Deixei o histórico na Redação. Pergunta pra Nina se a página ficou no arquivo.",
    file: "revisao.txt",
    station: "Redação",
    action: "Ver revisão",
  },
  {
    who: "Nina",
    time: "23h22",
    text: "Achei a nota 07 na estação Chuva. Em Arquivos, recupere a cópia e avance o relógio duas vezes. Veja se o anexo já estava lá.",
    file: "indice.txt",
    station: "Chuva",
    action: "Abrir Chuva",
  },
  {
    who: "Mauro",
    time: "Plantão",
    text: "Ainda estou no fechamento da nota 07. Se for sobre a publicação, me manda a pergunta por aqui.",
    file: "publicacao.txt",
    station: "Redação",
    action: "Ver registro da publicação",
  },
] as const;
function Mailbox({ game, switchHost, select, open, update }: Props) {
  const [query, search] = useState("");
  const [view, filter] = useState("Todas");
  const [person, edit] = useState<Reader>();
  const [thread, showThread] = useState<Reader>();
  const contacts = game.canContactMauro ? mail : mail.filter(({ who }) => who !== "Mauro");
  const messages = contacts.filter(
    ({ who, text }) =>
      (view === "Todas" ||
        (view === "Não lidas" ? !game.read[who] : game.drafts[who])) &&
      [who, text, game.drafts[who], ...game.interviews
        .filter((id) => interviews[id].who === who)
        .flatMap((id) => [interviews[id].question, interviews[id].answer])]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <article
      className="mailbox"
      onKeyDown={(e) => {
        if (e.ctrlKey && e.key === "f") {
          e.preventDefault();
          e.currentTarget.querySelector("input")?.select();
        }
        if (e.key === "Escape") {
          if (person) edit(undefined);
          else if (thread) showThread(undefined);
          else search("");
        }
      }}
    >
      <div className="toolbar">
        <div className="tabs">
          {["Todas", "Não lidas", "Rascunhos"].map((v) => (
            <button
              key={v}
              aria-pressed={v === view}
              onClick={() => {
                edit(undefined);
                showThread(undefined);
                filter(v);
              }}
            >
              {v}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Buscar mensagens"
          aria-label="Buscar mensagens"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      {!messages.length && (
        <div className="empty">
          <b>Nenhuma mensagem</b>
          <button
            onClick={() => {
              filter("Todas");
              search("");
            }}
          >
            Mostrar todas
          </button>
        </div>
      )}
      {messages.map(({ who, text, station, time, file, action }) => (
        <div className="message" key={who}>
          <i className={game.read[who] ? "read" : "unread"} />
          <div>
            <b>{who}</b>
            <time>{time}</time>
            <button
              className="mark"
              aria-pressed={game.read[who]}
              onClick={() => {
                game.read[who] = !game.read[who];
                update();
              }}
            >
              {game.read[who] ? "Marcar como não lida" : "Marcar como lida"}
            </button>
            <p>{text}</p>
            <div className="row">
              <button
                onClick={() => {
                  game.read[who] = true;
                  update();
                  switchHost(station);
                  select(file, "Fontes", station);
                  open("Arquivos");
                }}
              >
                <Icon app="Arquivos" />
                {action}
              </button>
              <button
                aria-expanded={thread === who}
                onClick={() => {
                  game.read[who] = true;
                  search("");
                  filter("Todas");
                  edit(undefined);
                  showThread(thread === who ? undefined : who);
                  update();
                }}
              >
                {thread === who ? "Fechar conversa" : "Conversar com " + who}
              </button>
              <button
                className="inline"
                onClick={() => {
                  search("");
                  filter("Todas");
                  edit(person === who ? undefined : who);
                }}
              >
                {person === who
                  ? "Fechar rascunho"
                  : game.drafts[who]
                    ? "Continuar rascunho"
                    : "Rascunho"}
              </button>
            </div>
            {thread === who && <InterviewPane key={who} who={who} game={game} update={update} />}
            {person === who && (
              <div className="draft">
                <textarea
                  aria-label={"Rascunho de " + who}
                  placeholder="Anotação local sobre a mensagem"
                  maxLength={2000}
                  autoFocus
                  value={game.drafts[who]}
                  onChange={(e) => {
                    game.drafts[who] = e.target.value;
                    update();
                  }}
                />
                <small>
                  {game.drafts[who].length} / 2000 · Só nesta estação de
                  investigação
                </small>
                {game.drafts[who] && (
                  <button
                    onClick={() => {
                      game.drafts[who] = "";
                      edit(undefined);
                      update();
                    }}
                  >
                    Descartar
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
      <footer>
        <small>
          {contacts.filter(({ who }) => game.read[who]).length} de {contacts.length} lidas
        </small>
        <button onClick={() => open("Máquinas")}>Máquinas</button>
      </footer>
    </article>
  );
}
function SaveOptions({ game, update }: Props) {
  return (
    <label className="saveOption">
      <input
        type="checkbox"
        checked={game.includeStations}
        onChange={(e) => {
          game.includeStations = e.target.checked;
          update();
        }}
      />
      Incluir estações, notas e rascunhos locais
    </label>
  );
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
  const [restore, confirmRestore] = useState<string>();
  const [brief, showBrief] = useState(false);
  const [organize, arrange] = useState(false);
  const m = game.machines[host],
    s = m.state;
  const job = s.processes.find((p) => p.due);

  const proof = game.board[0];
  const readers = game.canContactMauro ? (["Lia", "Nina", "Mauro"] as const) : (["Lia", "Nina"] as const);
  const openSource = (station: typeof host, file: string, folder: "Fontes" | "Trabalho" = "Fontes") => {
    switchHost(station);
    select(file, folder, station);
    open("Arquivos");
  };
  const link = (a: App, label: string = a) => (
    <button className="primary" onClick={() => open(a)}>
      {label}
    </button>
  );
  if (app === "Laboratório") return <CaseLab embedded />;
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
          {!game.accepted || brief ? (
            <>
              <p>
                O orçamento interno das obras do cais apareceu numa página
                pública. A Linha Clara diz que Lia publicou a planilha às{" "}
                <strong>23h14</strong>.
              </p>
              <blockquote>
                “A edição fecha à meia-noite. Temos base pra repetir essa
                acusação? Preciso de uma cópia com horário.”
              </blockquote>
            </>
          ) : (
            <>
              <strong className="phase">
                {game.decision === "fraca"
                  ? "Revisão solicitada"
                  : game.decision
                    ? "Entregue"
                    : game.knownSources.length
                      ? "Em apuração · fontes fixadas"
                      : "Em apuração"}
              </strong>
              <div className="milestones">
                <button onClick={() => open("Mensagens")}>
                  Mensagens
                  <span>
                    {readers.filter((who) => game.read[who]).length} de {readers.length} lidas
                  </span>
                </button>
                <button
                  onClick={() => {
                    if (proof) {
                      open("Mural");
                      return;
                    }
                    switchHost("Chuva");
                    select("indice.txt", "Fontes", "Chuva");
                    open("Arquivos");
                  }}
                >
                  Página da Linha Clara
                  <span>{proof ? "CH-07 fixada" : "Conferir em Chuva"}</span>
                </button>
                <button onClick={() => openSource("Redação", "publicacao.txt")}>
                  Registro da publicação
                  <span>{game.findings.includes("publicacao.txt") ? "LC-48 fixado" : "Consultar Redação"}</span>
                </button>
                <button onClick={() => openSource("Redação", "recibo-turno.txt")}>
                  Recibo da mesa
                  <span>{game.findings.includes("recibo-turno.txt") ? "RT-50 fixado" : "Consultar Redação"}</span>
                </button>
                <button onClick={() => open("Mural")}>
                  Dossiê
                  <span>
                    {game.decision
                      ? "Ver devolutiva"
                      : game.knownSources.length
                        ? "Escrever conclusão"
                        : "Aguarda prova"}
                  </span>
                </button>
              </div>
            </>
          )}
          {game.accepted && (
            <>
              <SaveOptions {...props} />
            </>
          )}
          {(game.accepted || saved) && (
            <small className="saveNote" role="status">
              {feedback ||
                (game.accepted
                  ? game.includeStations
                    ? "Inclui arquivos virtuais. Use apenas dados fictícios."
                    : "Salva só o caso e as referências. As máquinas reiniciam."
                  : saved?.includeStations
                    ? "Partida com estações salvas"
                    : "Progresso editorial disponível")}
            </small>
          )}
        </div>
        <footer>
          <button className="inline" onClick={() => open("Laboratório")}>Laboratório de casos</button>
          {game.accepted ? (
            <>
              <button className="inline" onClick={() => showBrief(!brief)}>
                {brief ? "Ver acompanhamento" : "Ler pedido original"}
              </button>
              <button className="primary" onClick={checkpoint}>
                Salvar progresso
              </button>
            </>
          ) : (
            <>
              {saved ? (
                <button onClick={resume}>Retomar progresso</button>
              ) : (
                <span>Disponível</span>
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
    return game.accepted ? (
      <Mailbox {...props} />
    ) : (
      <article>
        <p>Aceite o contrato para abrir a caixa de entrada.</p>
        {link("Contrato")}
      </article>
    );
  function organization<T>(items: T[], i: number, label: string, remove?: () => void, locked = false) {
    function swap(to: number) {
      const source = items[i];
      items[i] = items[to];
      items[to] = source;
      update();
    }
    return (
      organize && (
        <div className="row sequence">
          {i > 0 && (
            <button onClick={() => swap(i - 1)} aria-label={"Subir " + label}>
              ↑
            </button>
          )}
          {i < items.length - 1 && (
            <button onClick={() => swap(i + 1)} aria-label={"Descer " + label}>
              ↓
            </button>
          )}
          <button disabled={locked} title={locked ? "Reveja a entrega antes de desafixar uma fonte citada" : undefined}
            onClick={() => {
              if (remove) remove();
              else items.splice(i, 1);
              update();
            }}
          >
            Desafixar
          </button>
        </div>
      )
    );
  }
  if (app === "Mural")
    return (
      <article
        className="board"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            arrange(false);
          }
        }}
      >
        {game.accepted && <CaseTimeline game={game} openSource={openSource} openMail={() => open("Mensagens")} />}
        {(game.findings.length > 0 || game.notes.length > 0) && (
          <div className="toolbar">
            <b>Material de apoio</b>
            <button aria-pressed={organize} onClick={() => arrange(!organize)}>
              {organize ? "Concluir organização" : "Organizar"}
            </button>
          </div>
        )}
        {game.notes.map((n, i) => (
          <div className="finding" key={i}>
            <div>
              <b>
                Nota · {n.host} / {n.name}
              </b>
              <p>{n.body || "Nota vazia"}</p>
            </div>
            {organization(game.notes, i, n.name)}
          </div>
        ))}
        {game.findings.map((name, i) => (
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
            {organization(game.findings, i, name, () => game.unpinFinding(name),
              game.report?.citations.includes(newsroom[name].id))}
          </div>
        ))}
        {!proof && !game.knownSources.length && (
          <div className="board-empty">
            <h2>Nenhuma prova fixada</h2>
            <p>Abra documentos de Redação ou recupere uma cópia em Chuva para começar a comparar as fontes.</p>
            {game.accepted ? (
              <button className="primary" onClick={() => openSource(
                "Chuva",
                game.machines.Chuva.state.disk.find((f) => f.proof)?.name ?? "indice.txt",
              )}>Abrir Chuva</button>
            ) : link("Contrato")}
          </div>
        )}
        {proof && (
          <div className="paper evidence">
            <div className="byline">
              <b>Chuva / {proof.file?.proof}</b>
              <small>PID {proof.pid}</small>
            </div>
            <p>{proof.file?.body}</p>
            <small>Extraída às {clock(proof.time)}</small>
          </div>
        )}
        <Dossier game={game} update={update} restart={restart} openSource={openSource} />
        {game.accepted && (
          <>
            <SaveOptions {...props} />
            <div className="row save">
              <button onClick={checkpoint}>Salvar progresso</button>
              <small role="status">
                {feedback ||
                  (game.includeStations
                    ? "Só use dados fictícios"
                    : "Sem notas digitadas e estações")}
              </small>
            </div>
          </>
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
    <article
      className="tool"
      onKeyDown={(e) => {
        if (e.key === "Escape") confirmRestore(undefined);
      }}
    >
      <div className="toolbar">
        <div className="tabs">
          {hosts.map((h) => (
            <button
              key={h}
              aria-pressed={host === h}
              onClick={() => {
                confirmRestore(undefined);
                switchHost(h);
              }}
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
      <table className="snap">
        <thead>
          <tr>
            <th>{host}</th>
            <th>Agora</th>
            <th>Snapshot</th>
          </tr>
        </thead>
        <tbody>
          {[
            "Energia",
            "Relógio",
            "Arquivos de trabalho",
            "Tarefas pendentes",
          ].map((label, i) => (
            <tr key={label}>
              <td>{label}</td>
              {[s, m.snapshot].map((state, k) => (
                <td key={k}>
                  {
                    [
                      state.online ? "Ligada" : "Desligada",
                      clock(state.time),
                      state.work.length,
                      state.processes.filter(
                        (p) => p.duration && p.status !== "encerrado",
                      ).length,
                    ][i]
                  }
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {restore === host ? (
        <div className="restore">
          <small>
            Substituir o disco, as tarefas e o relógio de {host}? O mural será
            preservado.
          </small>
          <div className="row">
            <button autoFocus onClick={() => confirmRestore(undefined)}>
              Cancelar
            </button>
            <button
              onClick={() => {
                run("restaurar");
                confirmRestore(undefined);
              }}
            >
              Confirmar restauração
            </button>
          </div>
        </div>
      ) : (
        <div className="row">
          <button onClick={() => run("salvar")}>Salvar snapshot</button>
          <button onClick={() => confirmRestore(host)}>Restaurar</button>
          {s.online && (
            <button className="inline" onClick={() => open("Processos")}>
              Ver processos
            </button>
          )}
        </div>
      )}
      {notice && <aside role="status">{notice}</aside>}
      {s.online && tick}
    </article>
  );
}
