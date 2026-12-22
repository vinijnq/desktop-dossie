import React, { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { EvidenceBoard } from "./EvidenceBoard";
import { RichText } from "./RichText";
import { AudioMessageCard } from "./VoiceControls";
import { voiceEngine } from "./voice-engine";
import type { DossierRecipient, Game } from "../kernel";
import {
  deductionChaptersCatalog,
  endingsCatalog,
  sideGigsCatalog,
} from "../case/gigs_and_deduction";

export function DeductionBoard({
  game,
  request,
  onReveal,
  update,
  restart,
}: {
  game: Game;
  request: { id: string } | null;
  onReveal: () => void;
  update: () => void;
  restart: () => void;
}) {
  const [delivery, setDelivery] = useState(false);
  const [recipient, setRecipient] = useState<DossierRecipient>("mp");
  const [protectJoana, setProtectJoana] = useState(true);
  const [protectMauro, setProtectMauro] = useState(true);
  const lastEnding = useRef<string | null>(null);

  useEffect(() => {
    if (!game.ending) {
      lastEnding.current = null;
      return;
    }
    if (lastEnding.current === game.ending) return;
    lastEnding.current = game.ending;
    const end = endingsCatalog[game.ending];
    if (game.settings.autoPlayVoice) {
      void voiceEngine.playClip(`ending_${game.ending}`, `Epílogo · ${end.title}`, {
        auto: true,
      });
    }
  }, [game.ending, game.settings.autoPlayVoice]);

  if (game.ending) {
    const end = endingsCatalog[game.ending];
    return (
      <div className="noir-app ending-screen">
        <article className="epilogue-body">
          <header className="broadsheet-mast">
            <span>Jornal da Volta</span>
            <span>Edição final · Santa Bruma</span>
          </header>
          <h2>{end.headline}</h2>
          <AudioMessageCard
            clipId={`ending_${game.ending}`}
            title={`Narração do Epílogo · ${end.title}`}
          />
          {end.epilogue.map((paragraph, i) => (
            <p key={i} className="literary">
              <RichText text={paragraph} />
            </p>
          ))}
        </article>
        <aside className="closing-record">
          <img
            src={
              end.tone === "triunfo" || end.tone === "frio"
                ? "./assets/evidence_flood_2021.jpg"
                : "./assets/evidence_pier4.jpg"
            }
            alt="Santa Bruma · Epílogo"
          />
          <div className="case-stamp">Desfecho</div>
          <h3>{end.title}</h3>
          <dl>
            <div><dt>Capítulos resolvidos</dt><dd>{game.solvedChapters.size} / {deductionChaptersCatalog.length}</dd></div>
            <div><dt>Bicos concluídos</dt><dd>{game.completedGigs.size} / {sideGigsCatalog.length}</dd></div>
            <div><dt>Saldo final</dt><dd>R$ {game.cash}</dd></div>
            <div><dt>Nível RPG</dt><dd>{game.level}</dd></div>
          </dl>
          <button type="button" className="btn-accent" onClick={restart}>
            Jogar Nova Investigação
          </button>
        </aside>
      </div>
    );
  }

  return (
    <div className="noir-app mural-app">
      {(!delivery || request) && (
        <EvidenceBoard
          game={game}
          request={request}
          onReveal={() => {
            setDelivery(false);
            onReveal();
          }}
          update={update}
          deliver={() => setDelivery(true)}
        />
      )}
      {delivery && !request && (
        <>
          <div className="panel-bar">
            <button className="btn-ghost" onClick={() => setDelivery(false)}>
              <Icon app="voltar" /> Voltar ao mural
            </button>
          </div>
          <div className="delivery-panel">
            <div className="delivery-brief">
              <div className="case-byline">Operação Tabela Zero</div>
              <h3>Entrega do dossiê</h3>
              <small>
                {game.solvedChapters.size} de 6 capítulos confirmados
              </small>
              <p className="literary">
                Situação de Lia Vidal:{" "}
                <strong>
                  {game.flags.has("lia_saved") || game.discoveredClues.has("lia_rescued")
                    ? "Resgatada / Draga desviada ✓"
                    : game.discoveredClues.has("lia_sos_decoded") ||
                        game.discoveredClues.has("farol_discovered")
                      ? "Em perigo no Farol Velho!"
                      : "Desaparecida (paradeiro ainda em apuração)"}
                </strong>
              </p>

            </div>
            <div className="delivery-form">
              <div className="gig-stage" role="radiogroup" aria-label="Para quem entregar o Dossiê Final?">
                <div className="dossier-section-label">Para quem entregar o Dossiê Final?</div>
                <div className="ruled-options">
                  <label className={"ruled-opt" + (recipient === "mp" ? " chosen" : "")}>
                    <input
                      type="radio"
                      name="recipient"
                      checked={recipient === "mp"}
                      onChange={() => setRecipient("mp")}
                    />
                    <span>
                      <strong>Ministério Público + Arquivo da Chuva</strong> — Fura o bloqueio editorial e força prisão imediata.
                    </span>
                  </label>
                  <label className={"ruled-opt" + (recipient === "chuva" ? " chosen" : "")}>
                    <input
                      type="radio"
                      name="recipient"
                      checked={recipient === "chuva"}
                      onChange={() => setRecipient("chuva")}
                    />
                    <span>
                      <strong>Vazamento Público no Arquivo da Chuva</strong> — Entrega a verdade direto aos moradores de Santa Bruma.
                    </span>
                  </label>
                  <label className={"ruled-opt" + (recipient === "helena" ? " chosen" : "")}>
                    <input
                      type="radio"
                      name="recipient"
                      checked={recipient === "helena"}
                      onChange={() => setRecipient("helena")}
                    />
                    <span>
                      <strong>Helena Prado · Jornal da Volta</strong> — Cumpre o contrato original com sua cliente.
                    </span>
                  </label>
                  {game.flags.has("viana_bribe_available") && (
                    <label
                      className={
                        "ruled-opt danger-opt" + (recipient === "viana_bribe" ? " chosen" : "")
                      }
                    >
                      <input
                        type="radio"
                        name="recipient"
                        checked={recipient === "viana_bribe"}
                        onChange={() => setRecipient("viana_bribe")}
                      />
                      <span>
                        <strong>Aceitar Acordo de Carlos Viana (+R$ 4.000)</strong> — Enterrar o dossiê e garantir sua sobrevivência.
                      </span>
                    </label>
                  )}
                </div>
              </div>

              {recipient !== "viana_bribe" && (
                <div className="delivery-checks">
                  <label>
                    <input
                      type="checkbox"
                      checked={protectJoana}
                      onChange={(e) => setProtectJoana(e.target.checked)}
                    />
                    <span>Proteger a identidade de <strong>Joana Reis (@marebaixa)</strong> com sigilo de fonte</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={protectMauro}
                      onChange={(e) => setProtectMauro(e.target.checked)}
                    />
                    <span>Documentar a coação sofrida por <strong>Mauro Costa</strong> para protegê-lo de um processo criminal</span>
                  </label>
                </div>
              )}

              <div>
                <button
                  type="button"
                  className="btn-accent"
                  onClick={() => {
                    game.deliverFinalDossier({
                      recipient,
                      protectJoana,
                      protectMauro,
                    });
                    update();
                  }}
                >
                  Publicar e Encerrar Operação
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
