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
import { serversCatalog } from "../case/servers";
import { dayBeats, deductionChaptersCatalog, sideGigsCatalog } from "../case/gigs_and_deduction";
import { AudioSettings, FontSizeButton } from "./Preferences";
import { ProfileArt, ThoughtArt } from "./StationArt";
import { Icon, type App } from "./icons";
import { Item, listKeys } from "./Menu";
import { AppMenu, WindowTitle } from "./WindowChrome";
import { isNpcModel } from "../ai/npc-bridge-contract";
import { getNativeNpcBridge, subscribeNativeNpcBridge } from "./npc-bridge";
import { saveStoredAiPrefs } from "./openrouter-storage";
import { RichText } from "./RichText";
import { VoicePlayButton } from "./VoiceControls";

const sheetTabs = {
  skills: "16 Vozes",
  thoughts: "Gabinete de Ideias",
  desk: "Mesa & Consumíveis",
  lore: "Minha História",
};
type SheetTab = keyof typeof sheetTabs;

export function RpgSheetApp({ game, update }: { game: Game; update: () => void }) {
  const [tab, setTab] = useState<SheetTab>("skills");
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
      <WindowTitle>{sheetTabs[tab]}</WindowTitle>
      <AppMenu label="Ir">
        {(Object.keys(sheetTabs) as SheetTab[]).map((id) => (
          <Item key={id} checked={tab === id} onClick={() => setTab(id)}>
            {sheetTabs[id]}
          </Item>
        ))}
      </AppMenu>
      <div className="subtabs">
        {(Object.keys(sheetTabs) as SheetTab[]).map((id) => (
          <button
            key={id}
            type="button"
            className={"subtab" + (tab === id ? " active" : "")}
            onClick={() => setTab(id)}
          >
            {sheetTabs[id]}
          </button>
        ))}
      </div>

      {notice && (
        <div className="inline-banner" role="status">
          <RichText text={notice} />
        </div>
      )}

      <div className="app-page">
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
                          <strong>{s.name}</strong>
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
                    <ThoughtArt progress={prog.phasesDone / activeThought.phasesRequired} />
                    <header className="thought-folio-head">
                      <div>
                        <small className="lore-kicker">{activeThought.tagline}</small>
                        <h3>{activeThought.name}</h3>
                      </div>
                      <div className="thought-folio-right">
                        <VoicePlayButton
                          clipId={`thought_${activeThought.id}`}
                          compact
                          label={activeThought.name}
                        />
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
                      </div>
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
                        <div className="thought-duration">
                          <span>
                            {prog.status === "available"
                              ? "Tempo para internalizar"
                              : "Internalização em andamento"}
                          </span>
                          <strong>{prog.phasesDone} / {activeThought.phasesRequired} turnos</strong>
                        </div>
                        <div className="thought-progress" aria-hidden="true">
                          {Array.from({ length: activeThought.phasesRequired }, (_, i) => (
                            <i key={i} className={i < prog.phasesDone ? "complete" : undefined} />
                          ))}
                        </div>
                        {prog.status === "available" && researchingCount >= game.maxResearchingThoughts && (
                          <p>Aguarde a conclusão de uma das ideias em andamento.</p>
                        )}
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
                <ThoughtArt progress={0} />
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
                  <div key={slot} className={"desk-slot-row" + (eqDef ? "" : " empty")}>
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
      <div className="status-bar">
        <span>
          Nível <strong>{game.level}</strong>, XP <strong>{game.xp}/{game.level * 100}</strong>
        </span>
        <span>
          Pontos para distribuir: <strong className="accent-num">{game.skillPoints}</strong>
        </span>
      </div>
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
    <aside className="flux-sidebar dark-surface" aria-label="Fluxo Mental">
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
                ? "Ouvir o monólogo interno"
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
          const color = sdef ? attributeMap[sdef.attribute].color : "var(--muted)";
          const cleanTitle = entry.title.replace(/^\[([^\]]+)\]\s*/, "$1 — ").replace(/ — $/, "");
          return (
            <article key={entry.id} className={"flux-item " + entry.kind}>
              <div className="flux-meta">
                <span className="flux-voice" style={{ color }}>
                  {sdef ? sdef.name : "Sistema"}
                </span>
                <span className="flux-meta-right">
                  {entry.audioId && (
                    <VoicePlayButton
                      clipId={entry.audioId}
                      compact
                      label={sdef ? sdef.name : entry.title}
                    />
                  )}
                  <small>
                    D{entry.day} · {entry.phase}
                  </small>
                </span>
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
  openBills,
  showPin,
  feedback,
  checkpoint,
  saveToSlot,
  loadFromSlot,
  resume,
  restart,
  advance,
  update,
  openApp,
  openConfig,
}: {
  game: Game;
  saved: Game | null;
  slots: Record<"autosave" | "slot1" | "slot2" | "slot3", SlotSummary | null>;
  openBills: () => void;
  showPin: (id: string) => void;
  feedback: string;
  checkpoint: () => void;
  saveToSlot: (slot: "autosave" | "slot1" | "slot2" | "slot3") => void;
  loadFromSlot: (slot: "autosave" | "slot1" | "slot2" | "slot3") => void;
  resume: () => void;
  restart: () => void;
  advance: () => void;
  update: () => void;
  openApp: (a: App) => void;
  openConfig?: () => void;
}) {
  const [selectedArch, setSelectedArch] = useState<ArchetypeId>(game.archetype);

  const [preferences, setPreferences] = useState(false);

  if (!game.started) {
    const profile = archetypes.find((a) => a.id === selectedArch)!;
    return (
      <div className="noir-app contract-intro">
        <article className="case-brief dark-surface">
          <figure>
            <img src="./assets/evidence_pier4.jpg" alt="Cais 4 sob chuva em Santa Bruma" />
            <figcaption>Cais 4, Santa Bruma <time dateTime="23:47">23h47</time></figcaption>
          </figure>
          <div className="case-story">
            <div className="case-byline">Jornal da Volta</div>
            <div className="contract-voice-row">
              <h2>O Arquivo que Sumiu</h2>
              <VoicePlayButton clipId="intro_case" label="Narração da Abertura" />
            </div>
            <p className="literary">
              Ontem à noite, <strong>Lia Vidal</strong> deixou um celular reserva na redação.
              A analista dizia ter encontrado uma “tabela fantasma” no portal Janela.
            </p>
            <p className="literary">
              Duas horas depois, a Linha Clara a acusou de vazar o orçamento portuário.
              Às 23h47, apareceu uma despedida na conta dela. No Cais 4, encontraram
              a mochila de Lia, dobrada.
            </p>
            <p className="literary">Você tem <strong>7 dias</strong> para descobrir o que aconteceu.</p>
          </div>
        </article>
        <section className="profile-picker">
          <h3>Escolha seu perfil</h3>
          <div className="arch-grid" onKeyDown={listKeys}>
            {archetypes.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={selectedArch === a.id}
                className="arch-card"
                onClick={() => setSelectedArch(a.id)}
              >
                <ProfileArt id={a.id} />
                <span>
                  <strong>{a.name}</strong>
                  <small>{a.epithet}</small>
                </span>
                {selectedArch === a.id && <Icon app="marca" />}
              </button>
            ))}
          </div>
          <div className="profile-detail" aria-live="polite">
            <div className="contract-voice-row">
              <div className="arch-stats">
                {attributes.map(({ id, name }) => (
                  <span key={id}>
                    {name} <b>{profile.attributes[id]}</b>
                    <span className="arch-meter" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <i key={n} className={n <= profile.attributes[id] ? "filled" : undefined} />
                      ))}
                    </span>
                  </span>
                ))}
              </div>
              <VoicePlayButton
                clipId={`intro_arch_${profile.id}`}
                label="Apresentação do perfil"
              />
            </div>
            <p><strong>{profile.subtitle}</strong> {profile.description}</p>
            <div className="arch-traits-strip">
              <span className="arch-trait perk" title={profile.perkDesc}>
                + {profile.perkTitle}
              </span>
              <span className="arch-trait flaw" title={profile.flawDesc}>
                − {profile.flawTitle}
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
              Aceitar Contrato <span>+ R$ 300</span>
            </button>
            {saved && (
              <button type="button" className="btn-ghost" onClick={resume}>
                Retomar Progresso Salvo (dia {saved.day})
              </button>
            )}
            {openConfig && (
              <button type="button" className="btn-ghost" onClick={openConfig}>
                <Icon app="config" /> Configurar IA
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="noir-app contract-dashboard">
      <WindowTitle>{`Dia ${game.day}, ${game.phase}`}</WindowTitle>
      <AppMenu label="Partida">
        <Item keys="Ctrl+S" onClick={checkpoint}>Salvar no Slot 1</Item>
        <Item onClick={() => saveToSlot("slot2")}>Salvar no Slot 2</Item>
        <Item onClick={() => saveToSlot("slot3")}>Salvar no Slot 3</Item>
        <hr />
        {(["autosave", "slot1", "slot2", "slot3"] as const).map((id) => (
          <Item key={id} disabled={!slots[id]} onClick={() => loadFromSlot(id)}>
            Carregar {id === "autosave" ? "automático" : "Slot " + id.slice(-1)}
          </Item>
        ))}
        <hr />
        <Item onClick={advance}>Avançar turno</Item>
        <Item onClick={restart}>Recomeçar caso…</Item>
      </AppMenu>
      <div className="desk-grid">
        <CaseReport game={game} openApp={openApp} openBills={openBills} />
        <div className="desk-work">
          <div className="desk-switch">
            <button aria-pressed={!preferences} onClick={() => setPreferences(false)}>
              Progresso
            </button>
            <button aria-pressed={preferences} onClick={() => setPreferences(true)}>
              Preferências
            </button>
            <FontSizeButton game={game} update={update} />
          </div>
          <div className="desk-page">
          {preferences ? (
            <StationPreferences game={game} update={update} openConfig={openConfig} restart={restart} />
          ) : (
            <>
              <div className="desk-section-head">
                <h3>Partidas salvas</h3>
                <small>Salvamento automático ao amanhecer</small>
              </div>
              <SaveSlots slots={slots} saveToSlot={saveToSlot} loadFromSlot={loadFromSlot} />
              <div className="desk-section-head">
                <h3>Últimas fixações no Mural</h3>
              </div>
              <div className="desk-pins">
                {game.pinCards.length ? game.pinCards.slice(-3).reverse().map((card) => (
                  <button key={card.id} onClick={() => showPin(card.id)}>
                    <Icon app="Mural" /><span>{card.title}</span>
                  </button>
                )) : (
                  <p>Fixe uma mensagem ou um arquivo para reunir as pistas aqui.</p>
                )}
              </div>
            </>
          )}
          </div>
        </div>
      </div>
      <footer className="desk-actions">
        <div className="inline-actions">
          <button type="button" className="btn-accent" aria-label="Salvar Progresso" onClick={checkpoint}>
            Salvar Progresso · Slot 1
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={advance}
          >
            Avançar Turno ({game.phase} →{" "}
            {game.phaseIndex < 2
              ? ["Manhã", "Tarde", "Noite"][game.phaseIndex + 1]
              : `Dia ${Math.min(7, game.day + 1)}`}
            )
          </button>
        </div>
        {feedback && <small role="status" className="muted-note">{feedback}</small>}
      </footer>
    </div>
  );
}

type ContractProps = React.ComponentProps<typeof ContractApp>;

function CaseReport({ game, openApp, openBills }: Pick<ContractProps, "game" | "openApp" | "openBills">) {
  const nextBill = dayBeats.find((beat) => beat.billDue && !game.billsPaid[beat.day]);
  const entries = [
    ["Arquivos", "Pistas coletadas", game.totalCluesCount],
    ["NetMap", "Servidores abertos", `${game.unlockedServers.size} / ${serversCatalog.length}`],
    ["Bicos", "Bicos concluídos", `${game.completedGigs.size} / ${sideGigsCatalog.length}`],
    ["Mural", "Capítulos resolvidos", `${game.solvedChapters.size} / ${deductionChaptersCatalog.length}`],
  ] as const;

  return (
    <article className="case-report">
      <header>
        <strong>Jornal da Volta</strong>
        <span>Dia {game.day} de 7 · {game.phase}</span>
      </header>
      <h2>{game.currentBeat.headline}</h2>
      <p>{game.currentBeat.subhead}</p>
      <nav aria-label="Andamento da investigação">
        {entries.map(([app, label, amount]) => (
          <button key={app} onClick={() => openApp(app)} title={app}>
            <Icon app={app} />
            <span>{label}</span>
            <strong>{amount}</strong>
            <span aria-hidden="true">→</span>
          </button>
        ))}
      </nav>
      {nextBill?.billDue && (
        <button className="case-bill" onClick={openBills}>
          <span>{nextBill.billDue.label.replace(/ \(Dia \d+\)$/, "")}<small>Vence na noite do dia {nextBill.day}</small></span>
          <strong>R$ {game.billAmount(nextBill.day)}</strong>
          <span aria-hidden="true">→</span>
        </button>
      )}
    </article>
  );
}

function SaveSlots({ slots, saveToSlot, loadFromSlot }: Pick<ContractProps, "slots" | "saveToSlot" | "loadFromSlot">) {
  return (
    <div className="save-slots-list">
      {(
        [
          ["autosave", "Automático"],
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
                  ? `Dia ${info.day} (${info.phase}) · R$ ${info.cash} · ${info.solved}/${deductionChaptersCatalog.length} cap.`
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
  );
}

function StationPreferences({
  game, update, openConfig, restart,
}: Pick<ContractProps, "game" | "update" | "openConfig" | "restart">) {
  const nativeBridge = useSyncExternalStore(subscribeNativeNpcBridge, getNativeNpcBridge);
  const modelOverride = game.aiConfig.model.trim();
  const validModel = !modelOverride || isNpcModel(modelOverride, game.aiConfig.provider);

  return (
    <>
      <section className="desk-section">
        <h3>Áudio</h3>
        <AudioSettings game={game} update={update} />
      </section>

      <section className="desk-section">
        <div className="desk-section-head">
          <h3>IA {game.aiConfig.provider === "mistral" ? "Mistral" : "OpenRouter"}</h3>
          <span
            className={
              "status-rule " + (game.aiConfig.enabled && nativeBridge && validModel ? "ok" : "")
            }
          >
            {game.aiConfig.enabled && nativeBridge && validModel
              ? `${game.aiConfig.provider === "mistral" ? "Mistral" : "OpenRouter"} Nativo Ativo`
              : "Offline Determinístico"}
          </span>
        </div>
        <div className="connect-row">
          <input
            type="text"
            aria-label="Modelo de IA"
            placeholder={nativeBridge?.model}
            disabled={!nativeBridge}
            aria-invalid={!validModel}
            maxLength={128}
            value={game.aiConfig.model}
            onChange={(e) => {
              game.aiConfig.model = e.target.value;
              saveStoredAiPrefs({
                enabled: game.aiConfig.enabled,
                model: game.aiConfig.model,
                provider: game.aiConfig.provider,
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
              saveStoredAiPrefs({
                enabled: game.aiConfig.enabled,
                model: game.aiConfig.model,
                provider: game.aiConfig.provider,
              });
              update();
            }}
          >
            {game.aiConfig.enabled ? "Desativar ponte de IA" : "Habilitar ponte de IA"}
          </button>
          {openConfig && (
            <button type="button" className="btn-mini" onClick={openConfig}>
              Configurar chave
            </button>
          )}
        </div>
        {!validModel && <p className="muted-note">Use um modelo no formato correto para o provedor.</p>}
      </section>
      <button type="button" className="btn-danger" onClick={restart}>
        Recomeçar Caso
      </button>
    </>
  );
}
