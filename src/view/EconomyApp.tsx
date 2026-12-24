import React, { useState } from "react";
import type { Game } from "../kernel";
import { dayBeats, sideGigsCatalog } from "../case/gigs_and_deduction";
import { toolsCatalog } from "../case/servers";
import {
  intelDropsCatalog,
  officeUpgradesCatalog,
  retainersCatalog,
  toolUpgradesCatalog,
} from "../case/economy";
import { consumablesCatalog, gearCatalog, skillMap, type SkillId } from "../rpg/skills";
import { Item } from "./Menu";
import { RichText } from "./RichText";
import { AppMenu, WindowTitle } from "./WindowChrome";
import type { App } from "./icons";

export function GigsApp({ game, update }: { game: Game; update: () => void }) {
  const [selectedId, setSelectedId] = useState(sideGigsCatalog[0].id);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [resolution, setResolution] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState("");

  const active = sideGigsCatalog.find((g) => g.id === selectedId) ?? sideGigsCatalog[0];
  const done = game.completedGigs.has(active.id);
  const available = game.day >= active.dayAvailable;
  const activeResList = active.resolutions ?? [];
  const selectedResId = resolution[active.id] ?? activeResList[0]?.id;
  const selectedRes = activeResList.find((r) => r.id === selectedResId) ?? activeResList[0];
  const previewPay = Math.max(0, active.payout + (selectedRes?.cashDelta ?? 0));

  return (
    <div className="noir-app gigs-app">
      <div className="gigs-shell">
        <aside className="gig-rail" aria-label="Lista de bicos">
          <div className="rail-head">
            <strong>Despachos</strong>
            <span>
              {game.completedGigs.size}/{sideGigsCatalog.length} feitos
            </span>
          </div>
          {sideGigsCatalog.map((g) => {
            const isDone = game.completedGigs.has(g.id);
            const isOpen = game.day >= g.dayAvailable;
            const isSelected = g.id === active.id;
            return (
              <button
                key={g.id}
                type="button"
                className={
                  "gig-rail-item" +
                  (isSelected ? " active" : "") +
                  (isDone ? " done" : !isOpen ? " locked" : "")
                }
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedId(g.id);
                  setFeedback("");
                }}
              >
                <div className="gig-rail-top">
                  <span className="gig-rail-title">{g.title}</span>
                  <span className="gig-rail-status">
                    {isDone ? "✓" : isOpen ? `R$ ${g.payout}` : `D${g.dayAvailable}`}
                  </span>
                </div>
                <small>
                  {g.client} · +{g.xp} XP
                </small>
              </button>
            );
          })}
        </aside>

        <section className="gig-dossier">
          <header className="gig-dossier-head">
            <div>
              <small className="gig-client-line">
                {active.client} · Base R$ {active.payout} · Custo 1 turno
              </small>
              <h3>{active.title}</h3>
            </div>
            <span className={"status-rule " + (done ? "ok" : available ? "open" : "wait")}>
              {done ? "Concluído" : available ? "Aberto" : `Dia ${active.dayAvailable}`}
            </span>
          </header>

          <p className="literary gig-briefing">
            <RichText text={active.briefing} />
          </p>

          <div className="gig-tools-line">
            <span>Ferramentas úteis</span>
            <span>{active.recommendedTools.join(" · ")}</span>
          </div>

          {feedback && (
            <div className="inline-banner" role="status">
              <RichText text={feedback} />
            </div>
          )}

          {done ? (
            <div className="gig-debrief">
              <div className="dossier-section-label">Relatório entregue</div>
              <p className="literary">
                <RichText text={active.rewards.debriefNote} />
              </p>
            </div>
          ) : !available ? (
            <p className="muted-note gig-locked-note">
              Este contrato chega na manhã do Dia {active.dayAvailable}. Avance o turno quando estiver pronto.
            </p>
          ) : (
            <form
              className="gig-form"
              onSubmit={(e) => {
                e.preventDefault();
                const res = game.submitSideGig(active.id, choice[active.id] ?? "", selectedResId);
                setFeedback(res.feedback);
                update();
              }}
            >
              <div className="gig-stage">
                <div className="dossier-section-label">Etapa 1 — {active.question}</div>
                <div className="ruled-options">
                  {active.options.map((opt) => (
                    <label
                      key={opt.id}
                      className={"ruled-opt" + (choice[active.id] === opt.id ? " chosen" : "")}
                    >
                      <input
                        type="radio"
                        name={active.id}
                        checked={choice[active.id] === opt.id}
                        onChange={() => setChoice({ ...choice, [active.id]: opt.id })}
                      />
                      <span>
                        <RichText text={opt.label} />
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {activeResList.length > 0 && (
                <div className="gig-stage">
                  <div className="dossier-section-label">
                    Etapa 2 — Como conduzir a entrega deste contrato?
                  </div>
                  <div className="ruled-options">
                    {activeResList.map((r) => (
                      <label
                        key={r.id}
                        className={
                          "ruled-opt tone-" +
                          r.tone +
                          (selectedResId === r.id ? " chosen" : "")
                        }
                      >
                        <input
                          type="radio"
                          name={`${active.id}_res`}
                          checked={selectedResId === r.id}
                          onChange={() => setResolution({ ...resolution, [active.id]: r.id })}
                        />
                        <span>
                          <em className={"tone-word " + r.tone}>
                            {r.tone === "limpo"
                              ? "Limpo"
                              : r.tone === "comunidade"
                                ? "Comunidade"
                                : "Submundo"}
                          </em>
                          {" — "}
                          <RichText text={r.label} />
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="gig-submit-row">
                <button
                  type="submit"
                  className="btn-accent"
                  disabled={!choice[active.id]}
                >
                  Entregar Bico (Avança 1 turno · R$ {previewPay})
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

export type ShopTab = "tools" | "office" | "intel" | "gear" | "consumables" | "bills" | "ledger";

export function ShopApp({
  tab,
  setTab,
  game,
  update,
  openApp,
}: {
  tab: ShopTab;
  setTab: (tab: ShopTab) => void;
  game: Game;
  update: () => void;
  openApp: (a: App) => void;
}) {
  const [notice, setNotice] = useState("");

  const surge = game.getHeatSurgeMultiplier();
  const surgePct = Math.round((surge - 1) * 100);
  const availableIntel = intelDropsCatalog.filter((d) =>
    game.discoveredClues.has(d.requiredClue),
  );
  const dailyRetainerBurn = [...game.activeRetainers].reduce((sum, id) => {
    const r = retainersCatalog.find((x) => x.id === id);
    return sum + (r?.dailyCost ?? 0);
  }, 0);
  const pendingBillsTotal = dayBeats.reduce(
    (sum, b) => sum + (!game.billsPaid[b.day] ? game.billAmount(b.day) : 0),
    0,
  );

  const navItems: readonly [ShopTab, string][] = [
    ["tools", "Ferramentas & Mk.II"],
    ["office", "Escritório & Assin."],
    ["intel", `Corretora (${availableIntel.length})`],
    ["gear", "Equipamento"],
    ["consumables", "Consumíveis"],
    ["bills", "Boletos & Agiota"],
    ["ledger", "Extrato"],
  ];

  return (
    <div className="noir-app shop-app">
      <WindowTitle>{navItems.find(([id]) => id === tab)![1]}</WindowTitle>
      <AppMenu label="Ir">
        {navItems.map(([id, label]) => (
          <Item key={id} checked={tab === id} onClick={() => setTab(id)}>
            {label}
          </Item>
        ))}
      </AppMenu>
      <div className="shop-shell">
        <aside className="shop-rail" aria-label="Categorias da Loja">
          <div className="shop-rail-brand">
            <strong>Cais Escuro</strong>
            <small>@ponte_zero</small>
          </div>
          <div className="shop-rail-balance">
            <div>
              <span>Saldo</span>
              <strong>R$ {game.cash}</strong>
            </div>
            {game.loanDue > 0 && (
              <div className="warn-line">
                <span>Dívida (D6)</span>
                <strong>R$ {game.loanDue}</strong>
              </div>
            )}
            <div>
              <span>Assin./dia</span>
              <strong>R$ {dailyRetainerBurn}</strong>
            </div>
          </div>
          <nav className="shop-rail-nav">
            {navItems.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={"shop-nav-btn" + (tab === id ? " active" : "")}
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </nav>
        </aside>

        <section className="shop-main">
          {surgePct > 0 && (
            <div className="inline-banner warn-banner" role="alert">
              <strong>Taxa de Risco por Calor (+{surgePct}%):</strong> Com Calor em {game.heat}%, @ponte_zero cobra sobrepreço em ferramentas e equipamento. Reduza o Calor com <code className="inline-code">ghosttrace</code> ou opere à Noite.
            </div>
          )}

          {game.loanDefaulted && (
            <div className="inline-banner warn-banner" role="alert">
              <strong>Calote no Cais Escuro:</strong> Compras bloqueadas até quitar os R$ {game.loanDue} em <em>Boletos &amp; Agiota</em>.
            </div>
          )}

          {notice && (
            <div className="inline-banner" role="status">
              <RichText text={notice} />
            </div>
          )}

          {tab === "tools" && (
            <div className="shop-manifest">
              <header className="manifest-head">
                <h3>Catálogo de Ferramentas</h3>
                <small>Apps dedicados, utilitários de Terminal e módulos integrados</small>
              </header>
              <div className="shop-rows">
                {toolsCatalog.map((t) => {
                  const owned = game.ownedTools.has(t.id);
                  const effCost = game.getEffectivePrice(t.cost);
                  const mk2 = toolUpgradesCatalog.find((u) => u.baseTool === t.id);
                  const mk2Owned = mk2 ? game.toolUpgrades.has(mk2.id) : false;
                  const mk2Cost = mk2 ? game.getEffectivePrice(mk2.cost) : 0;
                  const modeLabel =
                    t.interfaceMode === "app"
                      ? `App Desktop · ${t.appName}`
                      : t.interfaceMode === "cli"
                        ? `Terminal · ${t.cliCommand}`
                        : t.interfaceMode;

                  return (
                    <article key={t.id} className="shop-row">
                      <div className="shop-row-main">
                        <div className="shop-row-title">
                          <h4>{t.name}</h4>
                          <span className={"iface-tag " + t.interfaceMode}>{modeLabel}</span>
                        </div>
                        <small className="shop-row-sub">{t.subtitle}</small>
                        <p className="shop-row-desc">
                          <RichText text={t.description} />
                        </p>
                        {mk2 && (
                          <div className="shop-subrow">
                            <span className={mk2Owned ? "ok-text" : "muted-note"}>
                              <strong>{mk2.name}:</strong> {mk2.effectLabel}
                              {mk2Owned ? " (ativo)" : ""}
                            </span>
                            {owned && !mk2Owned && (
                              <button
                                type="button"
                                className="btn-mini"
                                onClick={() => {
                                  setNotice(game.buyToolUpgrade(mk2.id).message);
                                  update();
                                }}
                              >
                                Upgrade Mk.II · R$ {mk2Cost}
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="shop-row-side">
                        <span className={"shop-price" + (owned ? " owned" : "")}>
                          {owned ? (mk2Owned ? "Mk.II" : "Instalada") : `R$ ${effCost}`}
                        </span>
                        {!owned ? (
                          <button
                            type="button"
                            className="btn-accent"
                            onClick={() => {
                              setNotice(game.buyTool(t.id).message);
                              update();
                            }}
                          >
                            Comprar
                          </button>
                        ) : t.interfaceMode === "app" && t.appName ? (
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => openApp(t.appName as App)}
                          >
                            Abrir {t.appName}
                          </button>
                        ) : t.interfaceMode === "cli" ? (
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => openApp("Terminal")}
                          >
                            Abrir Terminal
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => openApp("Mensagens")}
                          >
                            Abrir Mensagens
                          </button>
                        )}
                        {owned && t.id === "proxychain" && (
                          <button
                            type="button"
                            className="btn-mini"
                            onClick={() => {
                              setNotice(game.refillProxy().message);
                              update();
                            }}
                          >
                            Recarregar +3 (R$ {game.getEffectivePrice(100)}) · {game.proxyCharges}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "office" && (
            <div className="shop-manifest">
              <header className="manifest-head">
                <h3>Hardware &amp; Melhorias da Sala 304</h3>
                <small>Sem taxa de Calor</small>
              </header>
              <div className="shop-rows">
                {officeUpgradesCatalog.map((u) => {
                  const owned = game.officeUpgrades.has(u.id);
                  return (
                    <article key={u.id} className="shop-row">
                      <div className="shop-row-main">
                        <div className="shop-row-title">
                          <h4>{u.name}</h4>
                        </div>
                        <small className="shop-row-sub">{u.subtitle}</small>
                        <p className="shop-row-desc">
                          <RichText text={u.description} />
                        </p>
                        <small className="ok-text">{u.effectLabel}</small>
                      </div>
                      <div className="shop-row-side">
                        <span className={"shop-price" + (owned ? " owned" : "")}>
                          {owned ? "Instalado" : `R$ ${u.cost}`}
                        </span>
                        {!owned && (
                          <button
                            type="button"
                            className="btn-accent"
                            onClick={() => {
                              setNotice(game.buyOfficeUpgrade(u.id).message);
                              update();
                            }}
                          >
                            Instalar
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              <header className="manifest-head section-gap">
                <h3>Assinaturas Diárias</h3>
                <small>Custo recorrente: R$ {dailyRetainerBurn}/dia</small>
              </header>
              <div className="shop-rows">
                {retainersCatalog.map((r) => {
                  const active = game.activeRetainers.has(r.id);
                  return (
                    <article key={r.id} className="shop-row">
                      <div className="shop-row-main">
                        <div className="shop-row-title">
                          <h4>{r.name}</h4>
                        </div>
                        <small className="shop-row-sub">{r.subtitle}</small>
                        <p className="shop-row-desc">
                          <RichText text={r.description} />
                        </p>
                        <small className="ok-text">{r.effectLabel}</small>
                      </div>
                      <div className="shop-row-side">
                        <span className={"shop-price" + (active ? " owned" : "")}>
                          {active ? "Ativa" : `R$ ${r.dailyCost}/dia`}
                        </span>
                        <button
                          type="button"
                          className={active ? "btn-ghost" : "btn-accent"}
                          onClick={() => {
                            setNotice(game.toggleRetainer(r.id).message);
                            update();
                          }}
                        >
                          {active ? "Cancelar" : `Ativar · R$ ${r.dailyCost}/dia`}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "intel" && (
            <div className="shop-manifest">
              <header className="manifest-head">
                <h3>Corretora de Inteligência</h3>
                <small>
                  Camila (imprensa), @ponte_zero (dinheiro alto, +Calor) ou Nina (blindagem pública, +Moral)
                </small>
              </header>
              {!availableIntel.length ? (
                <p className="muted-note empty-ledger-note">
                  Nenhum pacote pronto para negociação ainda. Faça diffs no Comparador, extraia EXIF da Maré Viva ou invada servidores corporativos para destravar dossiês negociáveis.
                </p>
              ) : (
                <div className="shop-rows">
                  {availableIntel.map((drop) => {
                    const sold = game.brokeredIntel.has(drop.id);
                    return (
                      <article key={drop.id} className="shop-row intel-row">
                        <div className="shop-row-main">
                          <div className="shop-row-title">
                            <h4>
                              <RichText text={drop.title} />
                            </h4>
                            <span className={"iface-tag " + (sold ? "integrated" : "app")}>
                              {sold ? "Negociado" : "Disponível"}
                            </span>
                          </div>
                          <small className="shop-row-sub">
                            <RichText text={drop.sourceLabel} />
                          </small>
                          <p className="shop-row-desc">
                            <RichText text={drop.description} />
                          </p>
                          {!sold && (
                            <div className="intel-offers">
                              {(["camila", "rui", "nina"] as const).map((buyer) => {
                                const o = drop.offers[buyer];
                                return (
                                  <button
                                    key={buyer}
                                    type="button"
                                    className={"btn-mini intel-btn tone-" + buyer}
                                    onClick={() => {
                                      setNotice(game.brokerIntel(drop.id, buyer).message);
                                      update();
                                    }}
                                  >
                                    <strong>{o.label}</strong>
                                    <span>
                                      {o.cash > 0 ? `+R$ ${o.cash}` : "R$ 0"} ·{" "}
                                      {o.heatDelta > 0
                                        ? `+${o.heatDelta}% Calor`
                                        : o.heatDelta < 0
                                          ? `${o.heatDelta}% Calor`
                                          : "0 Calor"}
                                      {o.moraleDelta !== 0
                                        ? ` · ${o.moraleDelta > 0 ? `+${o.moraleDelta}` : o.moraleDelta} Moral`
                                        : ""}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "gear" && (
            <div className="shop-manifest">
              <header className="manifest-head">
                <h3>Equipamento Pessoal</h3>
                <small>Bônus passivos para testes 2d6 (slots Mesa, Vestuário e Bolso)</small>
              </header>
              <div className="shop-rows">
                {gearCatalog.map((g) => {
                  const owned = game.ownedGear.includes(g.id);
                  const equipped = game.equippedGear[g.slot] === g.id;
                  const effCost = game.getEffectivePrice(g.cost);
                  return (
                    <article key={g.id} className="shop-row">
                      <div className="shop-row-main">
                        <div className="shop-row-title">
                          <h4>{g.name}</h4>
                          <span className="iface-tag slot">{g.slot}</span>
                        </div>
                        <p className="shop-row-desc">{g.description}</p>
                        <div className="mod-list">
                          {(Object.entries(g.modifiers) as [SkillId, number][]).map(([sk, val]) => (
                            <span key={sk} className="mod-chip">
                              {val > 0 ? `+${val}` : val} {skillMap[sk].name}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="shop-row-side">
                        <span className={"shop-price" + (equipped ? " owned" : "")}>
                          {equipped ? "Equipado" : owned ? "Guardado" : `R$ ${effCost}`}
                        </span>
                        {owned ? (
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => {
                              game.toggleEquipGear(g.id);
                              update();
                            }}
                          >
                            {equipped ? "Remover" : "Equipar"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-accent"
                            onClick={() => {
                              setNotice(game.buyGear(g.id).message);
                              update();
                            }}
                          >
                            Comprar
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "consumables" && (
            <div className="shop-manifest">
              <header className="manifest-head">
                <h3>Consumíveis</h3>
                <small>Recuperação de Fôlego e Moral</small>
              </header>
              <div className="shop-rows">
                {consumablesCatalog.map((c) => {
                  const qty = game.consumables[c.id] ?? 0;
                  return (
                    <article key={c.id} className="shop-row">
                      <div className="shop-row-main">
                        <div className="shop-row-title">
                          <h4>{c.name}</h4>
                          <span className="iface-tag slot">Estoque: {qty}</span>
                        </div>
                        <p className="shop-row-desc">{c.description}</p>
                      </div>
                      <div className="shop-row-side">
                        <span className="shop-price">R$ {c.cost}</span>
                        <button
                          type="button"
                          className="btn-accent"
                          onClick={() => {
                            setNotice(game.buyConsumable(c.id).message);
                            update();
                          }}
                        >
                          Comprar
                        </button>
                        {qty > 0 && (
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => {
                              setNotice(game.useConsumable(c.id).message);
                              update();
                            }}
                          >
                            Consumir agora
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "bills" && (
            <div className="shop-manifest">
              {(game.fiberCut || game.powerSaverMode) && (
                <div className="shop-outage-rule">
                  <h3>Cortes de Serviço por Atraso</h3>
                  <div className="inline-actions">
                    {game.fiberCut && (
                      <>
                        <button
                          type="button"
                          className="btn-accent"
                          onClick={() => {
                            setNotice(game.payReconnectFiber().message);
                            update();
                          }}
                        >
                          Religar Fibra Óptica (R$ 140)
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => {
                            setNotice(game.togglePierWifi().message);
                            update();
                          }}
                        >
                          {game.pierWifiActive
                            ? "Desconectar Wi-Fi Público do Cais"
                            : "Usar Wi-Fi Aberto do Cais (Grátis · +6% Calor)"}
                        </button>
                      </>
                    )}
                    {game.powerSaverMode && (
                      <button
                        type="button"
                        className="btn-accent"
                        onClick={() => {
                          setNotice(game.payEmergencyPower().message);
                          update();
                        }}
                      >
                        Restabelecer Energia Elétrica (R$ 160)
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="shop-loan-note">
                <div className="shop-row-title">
                  <h3>Empréstimo · @ponte_zero</h3>
                  <span className={"shop-price" + (game.loanDue > 0 ? " warn" : " owned")}>
                    {game.loanDue > 0 ? `Deve R$ ${game.loanDue}` : "Sem Dívida"}
                  </span>
                </div>
                <p>
                  R$ 500 na mão agora; quitação de R$ 700 (40% juros) na Noite do Dia 6. Sem pagamento, Rui trava a Loja e avisa Dário Braga (+25% Calor).
                </p>
                <div className="inline-actions">
                  {game.loanDue === 0 ? (
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => {
                        setNotice(game.takeLoan().message);
                        update();
                      }}
                    >
                      Pegar R$ 500 Emprestado (Pagar R$ 700 no Dia 6)
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-accent"
                      onClick={() => {
                        setNotice(game.repayLoan().message);
                        update();
                      }}
                    >
                      Quitar Dívida Agora (R$ {game.loanDue})
                    </button>
                  )}
                </div>
              </div>

              <header className="manifest-head section-gap">
                <h3>Cronograma de Boletos</h3>
                <small>Pendentes: R$ {pendingBillsTotal}</small>
              </header>
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>Vencimento</th>
                    <th>Descrição</th>
                    <th className="num">Valor</th>
                    <th className="num">Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {dayBeats
                    .filter((b) => b.billDue)
                    .map((b) => {
                      const paid = !!game.billsPaid[b.day];
                      const amount = game.billAmount(b.day);
                      return (
                        <tr key={b.day}>
                          <td className="mono-cell">Dia {b.day} · Noite</td>
                          <td>{b.billDue!.label}</td>
                          <td className="num mono-cell">
                            {paid ? "Pago" : amount === 0 ? "Isento" : `R$ ${amount}`}
                          </td>
                          <td className="num">
                            {!paid && (
                              <button
                                type="button"
                                className="btn-mini"
                                onClick={() => {
                                  setNotice(game.payBillNow(b.day).message);
                                  update();
                                }}
                              >
                                {amount === 0 ? "Aplicar isenção" : `Pagar R$ ${amount}`}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          )}

          {tab === "ledger" && (
            <div className="shop-manifest">
              <div className="ledger-summary-strip">
                <div>
                  <span>Saldo atual</span>
                  <strong>R$ {game.cash}</strong>
                </div>
                <div>
                  <span>Boletos pendentes</span>
                  <strong>R$ {pendingBillsTotal}</strong>
                </div>
                <div>
                  <span>Assinaturas / dia</span>
                  <strong>R$ {dailyRetainerBurn}</strong>
                </div>
                <div>
                  <span>Dívida Cais Escuro</span>
                  <strong>R$ {game.loanDue}</strong>
                </div>
              </div>

              <table className="ledger-table bank-ledger">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Descrição</th>
                    <th className="num">Valor</th>
                    <th className="num">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {game.ledger.map((row) => (
                    <tr key={row.id}>
                      <td className="mono-cell">
                        D{row.day} · {row.phase}
                      </td>
                      <td>{row.label}</td>
                      <td className={"num mono-cell " + (row.amount >= 0 ? "ok-text" : "warn-text")}>
                        {row.amount >= 0 ? `+R$ ${row.amount}` : `-R$ ${Math.abs(row.amount)}`}
                      </td>
                      <td className="num mono-cell">R$ {row.balanceAfter}</td>
                    </tr>
                  ))}
                  {!game.ledger.length && (
                    <tr>
                      <td colSpan={4} className="muted-note">
                        Nenhuma movimentação financeira registrada ainda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
