import React, { useState } from "react";
import type { Game } from "../../kernel";
import { RichText } from "../RichText";

type DiffKey = "porto_07" | "saude_2021";

const DIFF_DATASETS: Record<
  DiffKey,
  {
    title: string;
    subtitle: string;
    leftRev: string;
    rightRev: string;
    pinId: string;
    pinExcerpt: string;
    lines: readonly { num: number; left: string; right: string; changed: boolean }[];
  }
> = {
  porto_07: {
    title: "porto-07.ods",
    subtitle: "Nota Pública 07 · r4 × r5",
    leftRev: "ARQUIVADO · 22h53 (Arquivo da Chuva · CH-07)",
    rightRev: "AO VIVO · 23h09 (Portal Janela · scrub_r5.sh)",
    pinId: "comparador_porto_07",
    pinExcerpt: "Linha 14 (R$ 4,2M -> Maré Viva / Lote 14-B) e comentário sobre tabela_zero removidos às 23h09.",
    lines: [
      {
        num: 12,
        left: "Manutenção Comportas Baixada · R$ 1.850.000 · Prefeitura",
        right: "Manutenção Comportas Baixada · R$ 1.850.000 · Prefeitura",
        changed: false,
      },
      {
        num: 13,
        left: "Reparo Píer 2 · R$ 940.000 · Consórcio Porto Sul",
        right: "Reparo Píer 2 · R$ 940.000 · Consórcio Porto Sul",
        changed: false,
      },
      {
        num: 14,
        left: "Lote 14-B Dragagem · R$ 4.200.000 · Maré Viva [CONGELADO]",
        right: "[REMOVIDA 23h09 · SUBSTITUÍDA POR 'RESERVA TÉCNICA']",
        changed: true,
      },
      {
        num: 15,
        left: "NOTA r4 (Lia, 22h36): 'Endereço da Maré Viva cai sobre casas. Conferir tabela_zero.'",
        right: "[APAGADA EM scrub_r5.sh]",
        changed: true,
      },
    ],
  },
  saude_2021: {
    title: "Boletim Saúde 2021",
    subtitle: "Posto Central da Baixada",
    leftRev: "ARQUIVADO · 19/11/2021 (Laudo Original)",
    rightRev: "AO VIVO · Sincronizado (sync-obito.sh)",
    pinId: "comparador_saude_2021",
    pinExcerpt: "14 óbitos confirmados na enchente de 2021 foram reescritos para '0 óbitos · 14 emigrados'.",
    lines: [
      {
        num: 1,
        left: "POSTO CENTRAL DA BAIXADA · BOLETIM HIDROLÓGICO NOV/2021",
        right: "POSTO CENTRAL DA BAIXADA · BOLETIM SINCRONIZADO (ATUAL)",
        changed: false,
      },
      {
        num: 2,
        left: "ÓBITOS CONFIRMADOS (18-19/11/2021): 14 MORADORES (BECO DA MARÉ)",
        right: "ÓBITOS CONFIRMADOS (18-19/11/2021): 0 (ZERO) · 14 EMIGRADOS",
        changed: true,
      },
      {
        num: 3,
        left: "OBS. CLÍNICA (Dr. Otávio): 'Afogamento em porões — Comporta 3 travada.'",
        right: "OBS. CLÍNICA: [REESCRITA VIA sync-obito.sh · ENDEREÇO INVÁLIDO]",
        changed: true,
      },
    ],
  },
};

export function ComparadorApp({
  game,
  update,
  showPin,
}: {
  game: Game;
  update: () => void;
  showPin: (id: string) => void;
}) {
  const [dataset, setDataset] = useState<DiffKey>("porto_07");
  const [statusOut, setStatusOut] = useState("Clique na linha adulterada para autenticar a diferença.");

  const current = DIFF_DATASETS[dataset];
  const solved = game.comparadorSolved.has(dataset);
  const changedCount = current.lines.filter((l) => l.changed).length;

  return (
    <div className="noir-app comparador-app light-surface">
      <div className="cmp-topbar">
        <div className="tool-topbar-group">
          <span className="cmp-wordmark">Comparador Forense</span>
          <span className="cmp-meta">{current.title} ({changedCount} {changedCount === 1 ? "divergência" : "divergências"})</span>
        </div>
        <div className="tool-topbar-group">
          <span className={"cmp-stamp " + (solved ? "ok" : "warn")}>
            {solved ? "Autenticado" : "A verificar"}
          </span>
          {solved && (
            <button
              type="button"
              className="cmp-action-btn"
              onClick={() => {
                game.pinCard({
                  id: current.pinId,
                  title: `Diff: ${current.title}`,
                  source: "Comparador",
                  excerpt: current.pinExcerpt,
                  category: "prova",
                });
                update();
                showPin(current.pinId);
              }}
            >
              Fixar no Mural
            </button>
          )}
        </div>
      </div>

      <div className="comp-split">
        <aside className="comp-rail" aria-label="Pares de documentos">
          {(["porto_07", "saude_2021"] as const).map((key) => {
            const item = DIFF_DATASETS[key];
            const isDone = game.comparadorSolved.has(key);
            return (
              <button
                key={key}
                type="button"
                className={"comp-target" + (dataset === key ? " active" : "")}
                aria-pressed={dataset === key}
                onClick={() => {
                  setDataset(key);
                  setStatusOut(
                    isDone
                      ? `${item.title}: adulteração já autenticada.`
                      : "Clique na linha adulterada para autenticar a diferença.",
                  );
                }}
              >
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </div>
                <span className={isDone ? "t-ok" : "t-warn"}>{isDone ? "✓" : "≠"}</span>
              </button>
            );
          })}
        </aside>

        <section className="comp-pane">
          <div className="comp-rev-head">
            <div className="comp-rev-col left"><strong>Original</strong>{current.leftRev}</div>
            <div className="comp-rev-col right"><strong>Revisão</strong>{current.rightRev}</div>
          </div>

          <div className="comp-lines">
            {current.lines.map((row, idx) => {
              const verified = row.changed && solved;
              return (
                <button
                  key={row.num}
                  type="button"
                  className={
                    "diff-line-btn comp-row" +
                    (row.changed ? " changed" : " same") +
                    (verified ? " confirmed" : "")
                  }
                  onClick={() => {
                    const res = game.flagComparadorLine(dataset, idx);
                    setStatusOut(res.message);
                    update();
                  }}
                >
                  <span className="comp-cell left">
                    <i className="comp-ln">{row.num}</i>
                    <i className="comp-mark">{row.changed ? "−" : " "}</i>
                    <span className="comp-txt">{row.left}</span>
                  </span>
                  <span className="comp-cell right">
                    <i className="comp-ln">{row.num}</i>
                    <i className="comp-mark">{row.changed ? "+" : " "}</i>
                    <span className="comp-txt">{row.right}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <div className="tool-console-pane" role="status" aria-live="polite">
        <div className={solved ? "t-ok" : "t-muted"}>
          <RichText text={statusOut} />
        </div>
      </div>
    </div>
  );
}
