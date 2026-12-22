import React, { useState, useSyncExternalStore } from "react";
import type { ArchetypeId, Game } from "../kernel";
import {
  archetypeMap,
  archetypes,
  attributeMap,
  attributes,
  consumablesCatalog,
  gearCatalog,
  skillMap,
  skills,
  thoughts,
  type ThoughtId,
} from "../rpg/skills";
import { dayBeats } from "../case/gigs_and_deduction";
import { Icon, type App } from "./icons";
import { listKeys } from "./Menu";
import { isNpcModel } from "../ai/npc-bridge-contract";
import { getNativeNpcBridge, subscribeNativeNpcBridge } from "./npc-bridge";
import { saveStoredOpenRouterPrefs } from "./openrouter-storage";
import { RichText } from "./RichText";

export function RpgSheetApp({ game, update }: { game: Game; update: () => void }) {
  const [tab, setTab] = useState<"skills" | "thoughts" | "desk" | "lore">("skills");
  const [selectedThoughtId, setSelectedThoughtId] = useState<ThoughtId | null>(null);
  const [notice, setNotice] = useState("");
  const profile = archetypeMap[game.archetype];

  const discoveredThoughts = thoughts.filter((t) => game.thoughts[t.id].status !== "locked");
  const lockedThoughtsCount = thoughts.length - discoveredThoughts.length;
  const activeThought =
    discoveredThoughts.find((t) => t.id === selectedThoughtId) ?? discoveredThoughts[0] ?? null;

  const researchingCount = Object.values(game.thoughts).filter(
    (t) => t.status === "researching",
  ).length;

  const ownedGearList = gearCatalog.filter((g) => game.ownedGear.includes(g.id));

  return (
    <div className="noir-app rpg-app">
      <div className="panel-bar">
        <span>
          Nível <strong>{game.level}</strong> · XP <strong>{game.xp}/{game.level * 100}</strong> · Pontos:{" "}
          <strong className="accent-num">{game.skillPoints}</strong>
        </span>
        <div className="subtabs">
          <button
            type="button"
            className={"subtab" + (tab === "skills" ? " active" : "")}
            onClick={() => setTab("skills")}
          >
            16 Vozes
          </button>
          <button
            type="button"
            className={"subtab" + (tab === "thoughts" ? " active" : "")}
            onClick={() => setTab("thoughts")}
          >
            Gabinete de Ideias
          </button>
          <button
            type="button"
            className={"subtab" + (tab === "desk" ? " active" : "")}
            onClick={() => setTab("desk")}
          >
            Mesa &amp; Consumíveis
          </button>
          <button
            type="button"
            className={"subtab" + (tab === "lore" ? " active" : "")}
            onClick={() => setTab("lore")}
          >
            Minha História
          </button>
        </div>
      </div>

      {notice && (
        <div className="inline-banner" role="status">
          <RichText text={notice} />
        </div>
      )}

      {tab === "skills" && (
        <div className="attr-ledger">
          {attributes.map((attr) => (
            <section key={attr.id} className="attr-col">
              <header className="attr-head" style={{ borderColor: attr.color }}>
                <h3 style={{ color: attr.color }}>{attr.name}</h3>
                <small>{attr.tagline}</small>
              </header>
              {skills
                .filter((s) => s.attribute === attr.id)
                .map((s) => {
                  const eff = game.getSkill(s.id);
                  const base = game.baseSkills[s.id];
                  const delta = eff - base;
                  return (
                    <div key={s.id} className="skill-row">
                      <div className="skill-info">
                        <div className="skill-name-line">
                          <strong style={{ color: attr.color }}>{s.name}</strong>
                          <span className="score-num">
                            {eff}
                            {delta !== 0 && (
                              <em className={delta > 0 ? "pos" : "neg"}>
                                ({delta > 0 ? `+${delta}` : delta})
                              </em>
                            )}
                          </span>
                        </div>
                        <small>{s.short}</small>
                        <div className="skill-pips" aria-hidden="true">
                          {Array.from({ length: 10 }, (_, idx) => {
                            const n = idx + 1;
                            const isBase = n <= base;
                            const isBonus = delta > 0 && n > base && n <= eff;
                            return (
                              <span
                                key={idx}
                                className={
                                  "skill-pip" +
                                  (isBase ? " filled" : isBonus ? " bonus" : "")
                                }
                                style={
                                  isBase || isBonus ? { backgroundColor: attr.color } : undefined
                                }
                              />
                            );
                          })}
                        </div>
                      </div>
                      {game.skillPoints > 0 && base < 10 && (
                        <button
                          type="button"
                          className="btn-plus"
                          aria-label={`Melhorar ${s.name}`}
                          onClick={() => {
                            game.upgradeSkill(s.id);
                            update();
                          }}
                        >
                          +
                        </button>
                      )}
                    </div>
                  );
                })}
            </section>
          ))}
        </div>
      )}

      {tab === "thoughts" && (
        <div className="thought-cabinet">
          <aside className="thought-rail" aria-label="Ideias descobertas">
            <div className="rail-head">
              <strong>Gabinete</strong>
              <span>
                {researchingCount}/{game.maxResearchingThoughts} ativos
              </span>
            </div>
            {discoveredThoughts.length > 0 ? (
              <div className="thought-rail-list">
                {discoveredThoughts.map((t) => {
                  const prog = game.thoughts[t.id];
                  const isSel = activeThought?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={"thought-rail-item" + (isSel ? " active" : "")}
                      aria-pressed={isSel}
                      onClick={() => setSelectedThoughtId(t.id)}
                    >
                      <strong>{t.name}</strong>
                      <small className={prog.status === "completed" ? "ok-text" : prog.status === "researching" ? "warn-text" : ""}>
                        {prog.status === "available"
                          ? "Disponível"
                          : prog.status === "researching"
                            ? `${prog.phasesDone}/${t.phasesRequired} turnos`
                            : "Internalizado"}
                      </small>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="thought-rail-empty">Nenhuma ideia desperta ainda.</p>
            )}
            <div className="thought-rail-foot">
              {lockedThoughtsCount} {lockedThoughtsCount === 1 ? "ideia" : "ideias"} ainda não despertadas
            </div>
          </aside>

          <section className="thought-sheet">
            {activeThought ? (
              (() => {
                const prog = game.thoughts[activeThought.id];
                return (
                  <article className="thought-folio">
                    <header className="thought-folio-head">
                      <div>
                        <small className="lore-kicker">{activeThought.tagline}</small>
                        <h3>{activeThought.name}</h3>
                      </div>
                      <span
                        className={
                          "status-rule " +
                          (prog.status === "completed"
                            ? "ok"
                            : prog.status === "researching"
                              ? "wait"
                              : "")
                        }
                      >
                        {prog.status === "available"
                          ? "Disponível"
                          : prog.status === "researching"
                            ? `${prog.phasesDone}/${activeThought.phasesRequired} turnos`
                            : "Internalizado"}
                      </span>
                    </header>

                    <p className="literary thought-body">
                      <RichText
                        text={
                          prog.status === "completed"
                            ? activeThought.solutionText
                            : activeThought.problemText
                        }
                      />
                    </p>

                    {prog.status === "completed" ? (
                      <div className="thought-perk-line">
                        <span className="dossier-section-label">Efeito internalizado</span>
                        <p className="ok-text">{activeThought.perkLabel}</p>
                      </div>
                    ) : (
                      <div className="thought-perk-line">
                        <span className="dossier-section-label">
                          Cada turno avançado progride a internalização ({activeThought.phasesRequired} turno{activeThought.phasesRequired > 1 ? "s" : ""})
                        </span>
                        {prog.status === "available" && (
                          <button
                            type="button"
                            className="btn-accent"
                            disabled={researchingCount >= game.maxResearchingThoughts}
                            onClick={() => {
                              if (game.startThought(activeThought.id)) {
                                setNotice(
                                  `Internalizando '${activeThought.name}' (${activeThought.phasesRequired} turno(s)).`,
                                );
                                update();
                              }
                            }}
                          >
                            Internalizar ({activeThought.phasesRequired} turno
                            {activeThought.phasesRequired > 1 ? "s" : ""})
                          </button>
                        )}
                      </div>
                    )}
                  </article>
                );
              })()
            ) : (
              <div className="thought-empty-folio">
                <h3>O arquivo mental está em silêncio</h3>
                <p className="literary">
                  Explore arquivos em servidores, leia documentos no Navegador e pressione fontes em Mensagens. Quando uma contradição grudar na cabeça, ela aparece aqui para internalização.
                </p>
                <small className="muted-note">
                  Espaços simultâneos: {researchingCount}/{game.maxResearchingThoughts}
                </small>
              </div>
            )}
          </section>
        </div>
      )}

      {tab === "desk" && (
        <div className="desk-spread">
          <section className="desk-col">
            <header className="manifest-head">
              <h3>Consumíveis na Escrivaninha</h3>
              <small>Uso imediato</small>
            </header>
            <div className="shop-rows">
              {consumablesCatalog.map((c) => {
                const qty = game.consumables[c.id] ?? 0;
                return (
                  <article key={c.id} className="shop-row compact">
                    <div className="shop-row-main">
                      <div className="shop-row-title">
                        <h4>{c.name}</h4>
                        <span className="iface-tag slot">x{qty}</span>
                      </div>
                      <p className="shop-row-desc">{c.description}</p>
                    </div>
                    <div className="shop-row-side">
                      <button
                        type="button"
                        className="btn-accent"
                        disabled={qty <= 0}
                        onClick={() => {
                          setNotice(game.useConsumable(c.id).message);
                          update();
                        }}
                      >
                        Consumir
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="desk-col">
            <header className="manifest-head">
              <h3>Equipamento</h3>
              <small>Mesa, Vestuário &amp; Bolso</small>
            </header>
            <div className="desk-slots">
              {(["mesa", "vestuario", "bolso"] as const).map((slot) => {
                const eqId = game.equippedGear[slot];
                const eqDef = eqId ? gearCatalog.find((g) => g.id === eqId) : undefined;
                const slotLabel =
                  slot === "mesa" ? "Mesa" : slot === "vestuario" ? "Vestuário" : "Bolso";
                return (
                  <div key={slot} className="desk-slot-row">
                    <span>{slotLabel}</span>
                    <strong>{eqDef ? eqDef.name : "Vazio"}</strong>
                  </div>
                );
              })}
            </div>
            <div className="shop-rows">
              {ownedGearList.map((g) => {
                const eq = game.equippedGear[g.slot] === g.id;
                return (
                  <article key={g.id} className="shop-row compact">
                    <div className="shop-row-main">
                      <div className="shop-row-title">
                        <h4>{g.name}</h4>
                        <span className={"iface-tag " + (eq ? "integrated" : "slot")}>
                          {eq ? "Ativo" : "Guardado"}
                        </span>
                      </div>
                      <small className="shop-row-sub">Espaço: {g.slot}</small>
                    </div>
                    <div className="shop-row-side">
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => {
                          game.toggleEquipGear(g.id);
                          update();
                        }}
                      >
                        {eq ? "Remover" : "Equipar"}
                      </button>
                    </div>
                  </article>
                );
              })}
              {!ownedGearList.length && (
                <p className="muted-note empty-ledger-note">
                  Nenhum equipamento adquirido ainda. Visite a Loja do Cais Escuro.
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {tab === "lore" && (
        <article className="lore-folio">
          <header className="lore-folio-head">
            <div>
              <span className="lore-kicker">Sala 304 — Dossiê Pessoal</span>
              <h3>{profile.name}</h3>
              <p className="lore-epithet">{profile.epithet}</p>
            </div>
            <button
              type="button"
              className="btn-accent"
              onClick={() => {
                const opened = game.openMonologue();
                if (!opened) {
                  setNotice(
                    "Suas vozes internas deram uma trégua por enquanto. Avance o turno ou explore novas pistas.",
                  );
                }
                update();
              }}
            >
              Abrir Monólogo Interno
              {game.queuedMonologues.length > 0 ? ` (${game.queuedMonologues.length})` : ""}
            </button>
          </header>

          <div className="lore-spread">
            <div className="lore-main-col">
              <section className="lore-origin">
                <h4>{profile.originTitle}</h4>
                <p className="literary">{profile.whyThisProfession}</p>
                <p className="lore-debt">
                  <strong>Situação financeira:</strong> {profile.debtSummary}
                </p>
              </section>

              <section className="lore-ledger" aria-label="Vantagem e defeito do perfil">
                <div className="lore-ledger-col perk">
                  <div className="lore-ledger-label">Vantagem ativa</div>
                  <strong>{profile.perkTitle}</strong>
                  <p>{profile.perkDesc}</p>
                </div>
                <div className="lore-ledger-col flaw">
                  <div className="lore-ledger-label">Defeito crônico</div>
                  <strong>{profile.flawTitle}</strong>
                  <p>{profile.flawDesc}</p>
                </div>
              </section>
            </div>

            <aside className="lore-memories">
              <div className="lore-memories-head">
                <h4>Memórias &amp; Decisões</h4>
                <span>{game.personalMemories.length} registradas</span>
              </div>
              {game.personalMemories.length > 0 ? (
                <ol className="memory-list">
                  {game.personalMemories.map((mem, idx) => (
                    <li key={idx}>{mem}</li>
                  ))}
                </ol>
              ) : (
                <p className="muted-note">
                  Abra um Monólogo Interno (aqui ou no Fluxo Mental) para discutir com sua própria cabeça e registrar decisões nesta folha.
                </p>
              )}
            </aside>
          </div>
        </article>
      )}
    </div>
  );
}

export function FluxoMental({
  game,
  update,
  openApp,
}: {
  game: Game;
  update: () => void;
  openApp: (a: App) => void;
}) {
  const pendingMonologues = game.queuedMonologues.length;
  return (
    <aside className="flux-sidebar" aria-label="Fluxo Mental">
      <div className="flux-head">
        <div>
          <strong>Fluxo Mental</strong>
          <small>{archetypeMap[game.archetype].epithet}</small>
        </div>
        <button type="button" className="btn-mini" onClick={() => openApp("Ficha RPG")}>
          Ficha ({game.skillPoints > 0 ? `+${game.skillPoints}` : `Nv ${game.level}`})
        </button>
      </div>

      {game.started && (
        <button
          type="button"
          className={"monologue-callout" + (pendingMonologues > 0 ? " pending" : "")}
          onClick={() => {
            game.openMonologue();
            update();
          }}
        >
          <span className="monologue-dot" aria-hidden="true" />
          <span className="monologue-callout-copy">
            <strong>
              {pendingMonologues > 0
                ? `Voz Insistindo (${pendingMonologues})`
                : "Falar Consigo Mesmo"}
            </strong>
            <small>
              {pendingMonologues > 0
                ? "Sua cabeça quer discutir com você agora"
                : "Abrir debate interno e memórias"}
            </small>
          </span>
        </button>
      )}

      {game.crisisMode && (
        <div className="crisis-banner" role="alert">
          <strong>
            {game.crisisMode === "morale" ? "Crise de Moral" : "Crise de Fôlego"}
          </strong>
          <p>Estabilize agora usando Café ou Chá &amp; Ansiolítico.</p>
          <div className="inline-actions">
            {(game.consumables.cafe_cais ?? 0) > 0 && (
              <button
                type="button"
                className="btn-accent"
                onClick={() => {
                  game.useConsumable("cafe_cais");
                  update();
                }}
              >
                Tomar Café
              </button>
            )}
            {(game.consumables.camomila ?? 0) > 0 && (
              <button
                type="button"
                className="btn-accent"
                onClick={() => {
                  game.useConsumable("camomila");
                  update();
                }}
              >
                Tomar Chá
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flux-stream">
        {game.flux.map((entry) => {
          const sdef = entry.skill ? skillMap[entry.skill] : undefined;
          const color = sdef ? attributeMap[sdef.attribute].color : "#98a0a8";
          const cleanTitle = entry.title.replace(/^\[([^\]]+)\]\s*/, "$1 — ").replace(/ — $/, "");
          return (
            <article key={entry.id} className={"flux-item " + entry.kind}>
              <div className="flux-meta">
                <span className="flux-voice" style={{ color }}>
                  {sdef ? sdef.name : "Sistema"}
                </span>
                <small>
                  D{entry.day} · {entry.phase}
                </small>
              </div>
              <div className="flux-title">{cleanTitle}</div>
              <p className="flux-body">
                <RichText text={entry.text} />
              </p>
            </article>
          );
        })}
        {!game.flux.length && (
          <p className="muted-note">Aceite o contrato para iniciar a investigação.</p>
        )}
      </div>
    </aside>
  );
}

export type SlotSummary = {
  day: number;
  phase: string;
  cash: number;
  solved: number;
};

export function ContractApp({
  game,
  saved,
  slots,
  feedback,
  checkpoint,
  saveToSlot,
  loadFromSlot,
  resume,
  restart,
  update,
  openApp,
  openConfig,
}: {
  game: Game;
  saved: Game | null;
  slots: Record<"autosave" | "slot1" | "slot2" | "slot3", SlotSummary | null>;
  feedback: string;
  checkpoint: () => void;
  saveToSlot: (slot: "autosave" | "slot1" | "slot2" | "slot3") => void;
  loadFromSlot: (slot: "autosave" | "slot1" | "slot2" | "slot3") => void;
  resume: () => void;
  restart: () => void;
  update: () => void;
  openApp: (a: App) => void;
  openConfig?: () => void;
}) {
  const [selectedArch, setSelectedArch] = useState<ArchetypeId>(game.archetype);

  const nativeBridge = useSyncExternalStore(subscribeNativeNpcBridge, getNativeNpcBridge);
  const modelOverride = game.aiConfig.model.trim();
  const validModel = !modelOverride || isNpcModel(modelOverride);

  if (!game.started) {
    const profile = archetypes.find((a) => a.id === selectedArch)!;
    return (
      <div className="noir-app contract-intro">
        <div className="case-brief">
          <figure>
            <img src="./assets/evidence_pier4.jpg" alt="Cais 4 sob chuva em Santa Bruma" />
            <figcaption>Cais 4 · Santa Bruma · 23h47</figcaption>
          </figure>
          <div className="case-story">
            <div>Jornal da Volta · Operação Tabela Zero</div>
            <h2>O Arquivo que Sumiu</h2>
            <p className="literary">
              Ontem à noite, a analista <strong>Lia Vidal</strong> deixou um telefone reserva na redação
              dizendo ter achado uma <em>“tabela fantasma”</em> no portal Janela. Duas horas depois, a
              Linha Clara a acusou de vazar o orçamento portuário, uma despedida apareceu na conta dela
              às 23h47 e sua mochila foi achada dobrada no Cais 4. Você tem <strong>7 dias</strong> para
              descobrir o que realmente aconteceu — sem ser engolido pelas contas nem apagado do sistema.
            </p>
          </div>
        </div>
        <section className="profile-picker">
          <h3>Perfil de investigador</h3>
          <div className="arch-grid" onKeyDown={listKeys}>
            {archetypes.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={selectedArch === a.id}
                className="arch-card"
                onClick={() => setSelectedArch(a.id)}
              >
                <strong>
                  {a.name} <em className="arch-epithet">· {a.epithet}</em>
                </strong>
                <small>{a.subtitle}</small>
              </button>
            ))}
          </div>
          <div className="profile-detail" aria-live="polite">
            <div className="arch-stats">
              <span title="Intelecto">
                INT <b>{profile.attributes.intelecto}</b>
              </span>
              <span title="Psique">
                PSI <b>{profile.attributes.psique}</b>
              </span>
              <span title="Técnica">
                TEC <b>{profile.attributes.tecnica}</b>
              </span>
              <span title="Máscara">
                MAS <b>{profile.attributes.mascara}</b>
              </span>
            </div>
            <p>{profile.description}</p>
            <div className="arch-traits-strip">
              <span className="arch-trait perk" title={profile.perkDesc}>
                + {profile.perkTitle}
              </span>
              <span className="arch-trait flaw" title={profile.flawDesc}>
                ! {profile.flawTitle}
              </span>
            </div>
          </div>
          <div className="inline-actions">
            <button
              type="button"
              className="btn-accent"
              onClick={() => {
                game.startCampaign(selectedArch);
                update();
                openApp("Mensagens");
              }}
            >
              Aceitar Contrato · +R$ 300
            </button>
            {saved && (
              <button type="button" className="btn-ghost" onClick={resume}>
                Retomar Progresso Salvo (Dia {saved.day})
              </button>
            )}
            {openConfig && (
              <button type="button" className="btn-ghost intro-config-btn" onClick={openConfig}>
                <Icon app="config" /> Configurar IA (OpenRouter)
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  const nextBill = dayBeats.find((b) => b.billDue && !game.billsPaid[b.day]);

  return (
    <div className="noir-app contract-dashboard">
      <header className="desk-mast">
        <div className="desk-mast-meta">
          <span>Dia {game.day} de 7 · {game.phase}</span>
          <span>{game.currentBeat.headline}</span>
        </div>
        <p className="literary desk-mast-sub">{game.currentBeat.subhead}</p>
      </header>

      <div className="ledger-summary-strip desk-kpi-strip">
        <div>
          <span>Pistas coletadas</span>
          <strong>{game.totalCluesCount}</strong>
        </div>
        <div>
          <span>Servidores abertos</span>
          <strong>{game.unlockedServers.size} / 9</strong>
        </div>
        <div>
          <span>Bicos feitos</span>
          <strong>{game.completedGigs.size} / 8</strong>
        </div>
        <div>
          <span>Capítulos do Mural</span>
          <strong>{game.solvedChapters.size} / 6</strong>
        </div>
      </div>

      {nextBill?.billDue && (
        <div className="inline-banner">
          Próximo boleto: <strong>{nextBill.billDue.label}</strong> — R$ {game.billAmount(nextBill.day)} (vence na Noite do Dia {nextBill.day}).
        </div>
      )}

      <div className="desk-grid">
        <nav className="desk-nav-list" aria-label="Atalhos da investigação">
          <div className="dossier-section-label">Mesa de trabalho</div>
          <button type="button" className="desk-nav-item" onClick={() => openApp("Mensagens")}>
            <Icon app="Mensagens" />
            <span>Mensagens &amp; Celular de Lia</span>
          </button>
          <button type="button" className="desk-nav-item" onClick={() => openApp("Navegador")}>
            <Icon app="Navegador" />
            <span>Navegador (10 sites)</span>
          </button>
          <button type="button" className="desk-nav-item" onClick={() => openApp("NetMap")}>
            <Icon app="NetMap" />
            <span>NetMap (Rede &amp; VLAN)</span>
          </button>
          <button type="button" className="desk-nav-item" onClick={() => openApp("Terminal")}>
            <Icon app="Terminal" />
            <span>Terminal (CLI &amp; Chaveiro)</span>
          </button>
          <button type="button" className="desk-nav-item" onClick={() => openApp("Bicos")}>
            <Icon app="Bicos" />
            <span>Bicos Laterais (8 contratos)</span>
          </button>
          <button type="button" className="desk-nav-item" onClick={() => openApp("Loja")}>
            <Icon app="Loja" />
            <span>Loja do Cais Escuro</span>
          </button>
          <button
            type="button"
            className="desk-nav-item accent"
            onClick={() => openApp("Mural")}
          >
            <Icon app="Mural" />
            <span>Mural de Dedução &amp; Entrega</span>
          </button>
        </nav>

        <div className="desk-right-col">
          <section className="desk-section">
            <div className="desk-section-head">
              <h3>Espaços de Salvamento</h3>
              <small>Autosave a cada amanhecer</small>
            </div>
            <div className="save-slots-list">
              {(
                [
                  ["autosave", "Autosave (Dia)"],
                  ["slot1", "Slot 1"],
                  ["slot2", "Slot 2"],
                  ["slot3", "Slot 3"],
                ] as const
              ).map(([id, label]) => {
                const info = slots[id];
                return (
                  <div key={id} className="save-slot-row">
                    <div>
                      <strong>{label}</strong>
                      <small>
                        {info
                          ? `Dia ${info.day} (${info.phase}) · R$ ${info.cash} · ${info.solved}/6 Cap.`
                          : "Vazio"}
                      </small>
                    </div>
                    <div className="inline-actions">
                      {id !== "autosave" && (
                        <button
                          type="button"
                          className="btn-mini"
                          onClick={() => saveToSlot(id)}
                        >
                          Salvar
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-mini"
                        disabled={!info}
                        onClick={() => loadFromSlot(id)}
                      >
                        Carregar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="desk-section">
            <div className="desk-section-head">
              <h3>Leitura &amp; Áudio</h3>
              <button
                type="button"
                className="btn-mini"
                onClick={() => {
                  game.settings.fontScale =
                    game.settings.fontScale === "normal" ? "large" : "normal";
                  update();
                }}
              >
                Fonte: {game.settings.fontScale === "large" ? "Grande" : "Normal"}
              </button>
            </div>
            <div className="settings-grid">
              <label className="slider-row">
                <span>Volume SFX ({Math.round(game.settings.sfxVol * 100)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={game.settings.sfxVol}
                  onChange={(e) => {
                    game.settings.sfxVol = Number(e.target.value);
                    update();
                  }}
                />
              </label>
              <label className="slider-row">
                <span>Volume Chuva &amp; Porto ({Math.round(game.settings.rainVol * 100)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={game.settings.rainVol}
                  onChange={(e) => {
                    game.settings.rainVol = Number(e.target.value);
                    update();
                  }}
                />
              </label>
            </div>
          </section>

          <section className="desk-section">
            <div className="desk-section-head">
              <h3>OpenRouter IA</h3>
              <span
                className={
                  "status-rule " + (game.aiConfig.enabled && nativeBridge && validModel ? "ok" : "")
                }
              >
                {game.aiConfig.enabled && nativeBridge && validModel
                  ? "OpenRouter Nativo Ativo"
                  : "Offline Determinístico"}
              </span>
            </div>
            <div className="connect-row">
              <input
                type="text"
                aria-label="Modelo OpenRouter"
                placeholder={nativeBridge?.model}
                disabled={!nativeBridge}
                aria-invalid={!validModel}
                maxLength={128}
                value={game.aiConfig.model}
                onChange={(e) => {
                  game.aiConfig.model = e.target.value;
                  saveStoredOpenRouterPrefs({
                    enabled: game.aiConfig.enabled,
                    model: game.aiConfig.model,
                  });
                  update();
                }}
              />
              <button
                type="button"
                className="btn-ghost"
                disabled={!nativeBridge || (!game.aiConfig.enabled && !validModel)}
                onClick={() => {
                  game.aiConfig.enabled = !game.aiConfig.enabled;
                  saveStoredOpenRouterPrefs({
                    enabled: game.aiConfig.enabled,
                    model: game.aiConfig.model,
                  });
                  update();
                }}
              >
                {game.aiConfig.enabled ? "Desativar ponte OpenRouter" : "Habilitar ponte OpenRouter"}
              </button>
              {openConfig && (
                <button type="button" className="btn-mini" onClick={openConfig}>
                  Configurar chave
                </button>
              )}
            </div>
            {!validModel && <p className="muted-note">Use um modelo no formato provedor/modelo.</p>}
          </section>
        </div>
      </div>

      <footer className="desk-actions">
        <div className="inline-actions">
          <button type="button" className="btn-accent" onClick={checkpoint}>
            Salvar Progresso
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              game.advancePhase("Descanso / Avanço manual de turno");
              update();
            }}
          >
            Avançar Turno ({game.phase} →{" "}
            {game.phaseIndex < 2
              ? ["Manhã", "Tarde", "Noite"][game.phaseIndex + 1]
              : `Dia ${Math.min(7, game.day + 1)}`}
            )
          </button>
          <button type="button" className="btn-danger" onClick={restart}>
            Recomeçar Caso
          </button>
        </div>
        {feedback && <small className="muted-note">{feedback}</small>}
      </footer>
    </div>
  );
}
