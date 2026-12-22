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
} from "../rpg/skills";
import { dayBeats } from "../case/gigs_and_deduction";
import { Icon, type App } from "./icons";
import { listKeys } from "./Menu";
import { isNpcModel } from "../ai/npc-bridge-contract";
import { getNativeNpcBridge, subscribeNativeNpcBridge } from "./npc-bridge";
import { saveStoredOpenRouterPrefs } from "./openrouter-storage";

export function RpgSheetApp({ game, update }: { game: Game; update: () => void }) {
  const [tab, setTab] = useState<"skills" | "thoughts" | "desk" | "lore">("skills");
  const [notice, setNotice] = useState("");
  const profile = archetypeMap[game.archetype];

  const researchingCount = Object.values(game.thoughts).filter(
    (t) => t.status === "researching",
  ).length;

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
          {notice}
        </div>
      )}

      {tab === "skills" && (
        <div className="attr-grid">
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
                        <strong style={{ color: attr.color }}>{s.name}</strong>
                        <small>{s.short}</small>
                      </div>
                      <div className="skill-score">
                        <span className="score-num">
                          {eff}
                          {delta !== 0 && (
                            <em className={delta > 0 ? "pos" : "neg"}>
                              ({delta > 0 ? `+${delta}` : delta})
                            </em>
                          )}
                        </span>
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
                    </div>
                  );
                })}
            </section>
          ))}
        </div>
      )}

      {tab === "thoughts" && (
        <div className="thoughts-panel">
          <p className="muted-note">
            Internalizando agora: <strong>{researchingCount}/{game.maxResearchingThoughts}</strong> espaços. Cada turno avançado progride seus pensamentos ativos.
          </p>
          <div className="shop-grid">
            {thoughts.map((t) => {
              const prog = game.thoughts[t.id];
              return (
                <article key={t.id} className={"record-card thought-card " + prog.status}>
                  <div className="record-top">
                    <div>
                      <h3>{t.name}</h3>
                      <small>{t.tagline}</small>
                    </div>
                    <span className={"pill " + (prog.status === "completed" ? "ok" : prog.status === "researching" ? "warn" : "")}>
                      {prog.status === "locked"
                        ? "Não descoberto"
                        : prog.status === "available"
                          ? "Disponível"
                          : prog.status === "researching"
                            ? `${prog.phasesDone}/${t.phasesRequired} turnos`
                            : "Internalizado"}
                    </span>
                  </div>
                  {prog.status === "locked" ? (
                    <p className="muted-note">Explore arquivos, sites e conversas para despertar esta ideia.</p>
                  ) : prog.status === "completed" ? (
                    <>
                      <p className="literary">{t.solutionText}</p>
                      <small className="ok-text">{t.perkLabel}</small>
                    </>
                  ) : (
                    <>
                      <p className="literary">{t.problemText}</p>
                      {prog.status === "available" && (
                        <button
                          type="button"
                          className="btn-accent"
                          disabled={researchingCount >= game.maxResearchingThoughts}
                          onClick={() => {
                            if (game.startThought(t.id)) {
                              setNotice(`Internalizando '${t.name}' (${t.phasesRequired} turno(s)).`);
                              update();
                            }
                          }}
                        >
                          Internalizar ({t.phasesRequired} turno{t.phasesRequired > 1 ? "s" : ""})
                        </button>
                      )}
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === "desk" && (
        <div className="desk-panel">
          <h3>Consumíveis na Escrivaninha</h3>
          <div className="shop-grid">
            {consumablesCatalog.map((c) => {
              const qty = game.consumables[c.id] ?? 0;
              return (
                <article key={c.id} className="record-card">
                  <div className="record-top">
                    <strong>{c.name}</strong>
                    <span className="pill">x{qty}</span>
                  </div>
                  <p>{c.description}</p>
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
                </article>
              );
            })}
          </div>
          <h3>Equipamento Equipado</h3>
          <div className="shop-grid">
            {gearCatalog
              .filter((g) => game.ownedGear.includes(g.id))
              .map((g) => {
                const eq = game.equippedGear[g.slot] === g.id;
                return (
                  <article key={g.id} className="record-card">
                    <div className="record-top">
                      <strong>{g.name}</strong>
                      <span className={"pill " + (eq ? "ok" : "")}>{eq ? "Ativo" : "Guardado"}</span>
                    </div>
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
                  </article>
                );
              })}
            {!game.ownedGear.length && (
              <p className="muted-note">Nenhum equipamento adquirido ainda. Visite a Loja do Cais Escuro.</p>
            )}
          </div>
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
                  setNotice("Suas vozes internas deram uma trégua por enquanto. Avance o turno ou explore novas pistas.");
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
              <div className="flux-title">{entry.title}</div>
              <p className="flux-body">{entry.text}</p>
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
              Aceitar Contrato · +R$ 300 <Icon app="passo" />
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
      <div className="case-stamp">
        DIA {game.day} DE 7 · {game.phase.toUpperCase()} · {game.currentBeat.headline}
      </div>
      <p className="literary">{game.currentBeat.subhead}</p>

      <div className="stat-strip">
        <div>
          <small>Pistas Coletadas</small>
          <strong>{game.totalCluesCount}</strong>
        </div>
        <div>
          <small>Servidores Abertos</small>
          <strong>{game.unlockedServers.size} / 9</strong>
        </div>
        <div>
          <small>Bicos Feitos</small>
          <strong>{game.completedGigs.size} / 8</strong>
        </div>
        <div>
          <small>Capítulos do Mural</small>
          <strong>{game.solvedChapters.size} / 6</strong>
        </div>
      </div>

      {nextBill?.billDue && (
        <div className="inline-banner">
          Próximo boleto: <strong>{nextBill.billDue.label}</strong> — R$ {game.billAmount(nextBill.day)} (vence na Noite do Dia {nextBill.day}).
        </div>
      )}

      <div className="quick-nav-grid">
        <button type="button" className="btn-ghost" onClick={() => openApp("Mensagens")}>
          Mensagens & Celular de Lia
        </button>
        <button type="button" className="btn-ghost" onClick={() => openApp("Navegador")}>
          Navegador (10 Sites)
        </button>
        <button type="button" className="btn-ghost" onClick={() => openApp("Ferramentas")}>
          Bancada de Hacking (10 Ferramentas)
        </button>
        <button type="button" className="btn-ghost" onClick={() => openApp("Bicos")}>
          Bicos Laterais (8 Contratos)
        </button>
        <button type="button" className="btn-ghost" onClick={() => openApp("Loja")}>
          Loja do Cais Escuro
        </button>
        <button type="button" className="btn-accent" onClick={() => openApp("Mural")}>
          Mural de Dedução & Entrega
        </button>
      </div>

      <div className="record-card">
        <div className="record-top">
          <h3>Espaços de Salvamento & Autosave</h3>
          <small>Autosave automático a cada amanhecer</small>
        </div>
        <div className="save-slots-grid">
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
      </div>

      <div className="record-card">
        <div className="record-top">
          <h3>Preferências de Leitura & Áudio</h3>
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
            <span>Volume Chuva & Porto ({Math.round(game.settings.rainVol * 100)}%)</span>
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
      </div>

      <div className="record-card">
        <div className="record-top">
          <h3>Motor de IA (OpenRouter) &amp; Modo Offline</h3>
          <span className={"pill " + (game.aiConfig.enabled && nativeBridge && validModel ? "ok" : "")}>
            {game.aiConfig.enabled && nativeBridge && validModel
              ? "OpenRouter Nativo Ativo"
              : "Offline Determinístico"}
          </span>
        </div>
        <p className="muted-note">
          Sem chave externa, todas as 12 personagens respondem offline com suporte completo a dispositivos emprestados e testes 2d6. Para usar IA ao vivo, configure sua chave de API e escolha um modelo na tela de Configurações (funciona em <code>npm run play</code> e no app nativo <code>npm run dev</code>).
        </p>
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
            <button type="button" className="btn-accent" onClick={openConfig}>
              <Icon app="config" /> Configurar chave &amp; modelos
            </button>
          )}
        </div>
        {!validModel && <p className="muted-note">Use um modelo no formato provedor/modelo.</p>}
      </div>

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
          Avançar Turno ({game.phase} → {game.phaseIndex < 2 ? ["Manhã", "Tarde", "Noite"][game.phaseIndex + 1] : `Dia ${Math.min(7, game.day + 1)}`})
        </button>
        <button type="button" className="btn-danger" onClick={restart}>
          Recomeçar Caso
        </button>
      </div>
      {feedback && <small className="muted-note">{feedback}</small>}
    </div>
  );
}
