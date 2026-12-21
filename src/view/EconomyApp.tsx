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
      <div className="split-pane">
        <aside className="file-list-pane" aria-label="Lista de bicos">
          {sideGigsCatalog.map((g) => {
            const isDone = game.completedGigs.has(g.id);
            const isOpen = game.day >= g.dayAvailable;
            return (
              <button
                key={g.id}
                type="button"
                className={"file-row" + (g.id === active.id ? " active" : "")}
                onClick={() => {
                  setSelectedId(g.id);
                  setFeedback("");
                }}
              >
                <strong>
                  {g.title} {isDone ? "✓" : !isOpen ? `(Dia ${g.dayAvailable})` : ""}
                </strong>
                <small>
                  R$ {g.payout} · +{g.xp} XP · {g.client}
                </small>
              </button>
            );
          })}
        </aside>

        <section className="file-inspector-pane">
          <div className="inspector-head">
            <div>
              <h3>{active.title}</h3>
              <small>
                {active.client} · Base: R$ {active.payout} · Custo: 1 turno
              </small>
            </div>
            <span className={"pill " + (done ? "ok" : available ? "" : "warn")}>
              {done ? "Concluído" : available ? "Aberto" : `Abre no Dia ${active.dayAvailable}`}
            </span>
          </div>

          <p>{active.briefing}</p>
          <p className="muted-note">
            Ferramentas sugeridas: <strong>{active.recommendedTools.join(", ")}</strong>
          </p>

          {feedback && (
            <div className="inline-banner" role="status">
              {feedback}
            </div>
          )}

          {done ? (
            <div className="forensic-box diff-box">
              <strong>Relatório Entregue</strong>
              <p>{active.rewards.debriefNote}</p>
            </div>
          ) : !available ? (
            <p className="locked-msg">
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
              <fieldset>
                <legend>Etapa 1 · {active.question}</legend>
                {active.options.map((opt) => (
                  <label key={opt.id} className="radio-opt">
                    <input
                      type="radio"
                      name={active.id}
                      checked={choice[active.id] === opt.id}
                      onChange={() => setChoice({ ...choice, [active.id]: opt.id })}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </fieldset>

              {activeResList.length > 0 && (
                <fieldset className="gig-resolution-box">
                  <legend>Etapa 2 · Como conduzir a entrega deste contrato?</legend>
                  {activeResList.map((r) => (
                    <label key={r.id} className={"radio-opt res-tone-" + r.tone}>
                      <input
                        type="radio"
                        name={`${active.id}_res`}
                        checked={selectedResId === r.id}
                        onChange={() => setResolution({ ...resolution, [active.id]: r.id })}
                      />
                      <span>
                        <em className={"tone-tag " + r.tone}>
                          {r.tone === "limpo" ? "Limpo" : r.tone === "comunidade" ? "Comunidade" : "Submundo"}
                        </em>{" "}
                        {r.label}
                      </span>
                    </label>
                  ))}
                </fieldset>
              )}

              <button
                type="submit"
                className="btn-accent"
                disabled={!choice[active.id]}
              >
                Entregar Bico (Avança 1 turno · R$ {previewPay})
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

export function ShopApp({ game, update }: { game: Game; update: () => void }) {
  const [tab, setTab] = useState<
    "tools" | "office" | "intel" | "gear" | "consumables" | "bills" | "ledger"
  >("tools");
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

  return (
    <div className="noir-app shop-app">
      <div className="panel-bar">
        <span>
          Cais Escuro (@ponte_zero) · Saldo: <strong>R$ {game.cash}</strong>
          {game.loanDue > 0 && (
            <em className="warn-text"> · Dívida: R$ {game.loanDue} (Dia 6)</em>
          )}
        </span>
        <div className="subtabs">
          {(
            [
              ["tools", "Ferramentas & Mk.II"],
              ["office", "Escritório & Assin."],
              ["intel", `Corretora (${availableIntel.length})`],
              ["gear", "Equipamento"],
              ["consumables", "Consumíveis"],
              ["bills", "Boletos & Agiota"],
              ["ledger", "Extrato"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={"subtab" + (tab === id ? " active" : "")}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {surgePct > 0 && (
        <div className="inline-banner warn-banner" role="alert">
          <strong>Taxa de Risco por Calor (+{surgePct}%):</strong> Com Calor em {game.heat}%, @ponte_zero está cobrando sobrepreço em ferramentas e equipamento. Reduza o Calor com GhostTrace ou opere à Noite!
        </div>
      )}

      {game.loanDefaulted && (
        <div className="inline-banner warn-banner" role="alert">
          <strong>CALOTE NO CAIS ESCURO:</strong> Compras bloqueadas até quitar os R$ {game.loanDue} na aba <em>Boletos & Agiota</em>!
        </div>
      )}

      {notice && (
        <div className="inline-banner" role="status">
          {notice}
        </div>
      )}

      {tab === "tools" && (
        <div className="shop-sections">
          <div className="shop-grid">
            {toolsCatalog.map((t) => {
              const owned = game.ownedTools.has(t.id);
              const effCost = game.getEffectivePrice(t.cost);
              const mk2 = toolUpgradesCatalog.find((u) => u.baseTool === t.id);
              const mk2Owned = mk2 ? game.toolUpgrades.has(mk2.id) : false;
              const mk2Cost = mk2 ? game.getEffectivePrice(mk2.cost) : 0;
              return (
                <article key={t.id} className="record-card">
                  <div className="record-top">
                    <div>
                      <h3>{t.name}</h3>
                      <small>{t.subtitle}</small>
                    </div>
                    <span className={"pill " + (owned ? "ok" : "")}>
                      {owned ? (mk2Owned ? "Mk.II ✓" : "Instalada") : `R$ ${effCost}`}
                    </span>
                  </div>
                  <p>{t.description}</p>
                  <div className="inline-actions">
                    {!owned && (
                      <button
                        type="button"
                        className="btn-accent"
                        onClick={() => {
                          setNotice(game.buyTool(t.id).message);
                          update();
                        }}
                      >
                        Comprar · R$ {effCost}
                      </button>
                    )}
                    {owned && t.id === "proxychain" && (
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => {
                          setNotice(game.refillProxy().message);
                          update();
                        }}
                      >
                        Recarregar +3 saltos (R$ {game.getEffectivePrice(100)}) · Atual: {game.proxyCharges}
                      </button>
                    )}
                    {owned && mk2 && !mk2Owned && (
                      <button
                        type="button"
                        className="btn-accent"
                        onClick={() => {
                          setNotice(game.buyToolUpgrade(mk2.id).message);
                          update();
                        }}
                      >
                        Upgrade Mk.II · R$ {mk2Cost}
                      </button>
                    )}
                  </div>
                  {mk2 && (
                    <small className={mk2Owned ? "ok-text" : "muted-note"}>
                      {mk2.name}: {mk2.effectLabel}
                    </small>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === "office" && (
        <div className="shop-sections">
          <h3>Hardware & Melhorias da Sala 304 (Sem taxa de Calor)</h3>
          <div className="shop-grid">
            {officeUpgradesCatalog.map((u) => {
              const owned = game.officeUpgrades.has(u.id);
              return (
                <article key={u.id} className="record-card">
                  <div className="record-top">
                    <div>
                      <h3>{u.name}</h3>
                      <small>{u.subtitle}</small>
                    </div>
                    <span className={"pill " + (owned ? "ok" : "")}>
                      {owned ? "Instalado ✓" : `R$ ${u.cost}`}
                    </span>
                  </div>
                  <p>{u.description}</p>
                  <small className="ok-text">{u.effectLabel}</small>
                  {!owned && (
                    <button
                      type="button"
                      className="btn-accent"
                      onClick={() => {
                        setNotice(game.buyOfficeUpgrade(u.id).message);
                        update();
                      }}
                    >
                      Instalar na Sala 304 · R$ {u.cost}
                    </button>
                  )}
                </article>
              );
            })}
          </div>

          <h3>Assinaturas Diárias (Custo recorrente: R$ {dailyRetainerBurn}/dia)</h3>
          <div className="shop-grid">
            {retainersCatalog.map((r) => {
              const active = game.activeRetainers.has(r.id);
              return (
                <article key={r.id} className="record-card">
                  <div className="record-top">
                    <div>
                      <h3>{r.name}</h3>
                      <small>{r.subtitle}</small>
                    </div>
                    <span className={"pill " + (active ? "ok" : "")}>
                      {active ? "Ativa" : "Desligada"}
                    </span>
                  </div>
                  <p>{r.description}</p>
                  <small className="ok-text">{r.effectLabel}</small>
                  <button
                    type="button"
                    className={active ? "btn-ghost" : "btn-accent"}
                    onClick={() => {
                      setNotice(game.toggleRetainer(r.id).message);
                      update();
                    }}
                  >
                    {active ? "Cancelar Assinatura" : `Ativar · R$ ${r.dailyCost}/dia`}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === "intel" && (
        <div className="shop-sections">
          <p className="muted-note">
            Monetize ou proteja cópias de provas descobertas escolhendo para quem repassar: <strong>Camila</strong> (imprensa rival equilibrada), <strong>@ponte_zero</strong> (dinheiro alto, +Calor, -Moral) ou <strong>Nina</strong> (blindagem pública, +Moral, +XP).
          </p>
          {!availableIntel.length ? (
            <p className="locked-msg">
              Nenhum pacote de inteligência pronto para negociação ainda. Faça diffs no Comparador, extraia EXIF da Maré Viva ou invada servidores corporativos para destravar dossiês negociáveis.
            </p>
          ) : (
            <div className="shop-grid">
              {availableIntel.map((drop) => {
                const sold = game.brokeredIntel.has(drop.id);
                return (
                  <article key={drop.id} className="record-card">
                    <div className="record-top">
                      <div>
                        <h3>{drop.title}</h3>
                        <small>{drop.sourceLabel}</small>
                      </div>
                      <span className={"pill " + (sold ? "ok" : "warn")}>
                        {sold ? "Negociado ✓" : "Disponível"}
                      </span>
                    </div>
                    <p>{drop.description}</p>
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
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "gear" && (
        <div className="shop-grid">
          {gearCatalog.map((g) => {
            const owned = game.ownedGear.includes(g.id);
            const equipped = game.equippedGear[g.slot] === g.id;
            const effCost = game.getEffectivePrice(g.cost);
            return (
              <article key={g.id} className="record-card">
                <div className="record-top">
                  <div>
                    <h3>{g.name}</h3>
                    <small>Espaço: {g.slot}</small>
                  </div>
                  <span className={"pill " + (equipped ? "ok" : "")}>
                    {equipped ? "Equipado" : owned ? "Guardado" : `R$ ${effCost}`}
                  </span>
                </div>
                <p>{g.description}</p>
                <div className="mod-list">
                  {(Object.entries(g.modifiers) as [SkillId, number][]).map(([sk, val]) => (
                    <span key={sk} className="mod-chip">
                      {val > 0 ? `+${val}` : val} {skillMap[sk].name}
                    </span>
                  ))}
                </div>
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
                    Comprar · R$ {effCost}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}

      {tab === "consumables" && (
        <div className="shop-grid">
          {consumablesCatalog.map((c) => {
            const qty = game.consumables[c.id] ?? 0;
            return (
              <article key={c.id} className="record-card">
                <div className="record-top">
                  <h3>{c.name}</h3>
                  <span className="pill">Estoque: {qty}</span>
                </div>
                <p>{c.description}</p>
                <div className="inline-actions">
                  <button
                    type="button"
                    className="btn-accent"
                    onClick={() => {
                      setNotice(game.buyConsumable(c.id).message);
                      update();
                    }}
                  >
                    Comprar · R$ {c.cost}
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
      )}

      {tab === "bills" && (
        <div className="shop-sections">
          {(game.fiberCut || game.powerSaverMode) && (
            <div className="record-card outage-card">
              <h3>Cortes de Serviço por Atraso</h3>
              {game.fiberCut && (
                <div className="inline-actions">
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
                </div>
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
          )}

          <div className="record-card loan-card">
            <div className="record-top">
              <div>
                <h3>Empréstimo de Emergência · @ponte_zero (Agiota do Cais)</h3>
                <small>R$ 500 na mão agora · Quitação de R$ 700 (40% juros) na Noite do Dia 6</small>
              </div>
              <span className={"pill " + (game.loanDue > 0 ? "warn" : "ok")}>
                {game.loanDue > 0 ? `Deve R$ ${game.loanDue}` : "Sem Dívida"}
              </span>
            </div>
            <p className="muted-note">
              Se chegar à Noite do Dia 6 sem pagar, Rui trava a Loja do Cais Escuro e avisa Dário Braga (+25% Calor).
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

          <div className="shop-grid">
            {dayBeats
              .filter((b) => b.billDue)
              .map((b) => {
                const paid = !!game.billsPaid[b.day];
                const amount = game.billAmount(b.day);
                return (
                  <article key={b.day} className="record-card">
                    <div className="record-top">
                      <div>
                        <h3>{b.billDue!.label}</h3>
                        <small>Vence na Noite do Dia {b.day}</small>
                      </div>
                      <span className={"pill " + (paid || amount === 0 ? "ok" : "warn")}>
                        {paid ? "Pago" : amount === 0 ? "Isento" : `R$ ${amount}`}
                      </span>
                    </div>
                    {!paid && (
                      <button
                        type="button"
                        className="btn-accent"
                        onClick={() => {
                          setNotice(game.payBillNow(b.day).message);
                          update();
                        }}
                      >
                        {amount === 0 ? "Aplicar isenção" : `Pagar antecipadamente (R$ ${amount})`}
                      </button>
                    )}
                  </article>
                );
              })}
          </div>
        </div>
      )}

      {tab === "ledger" && (
        <div className="shop-sections">
          <div className="stat-strip">
            <div>
              <small>Saldo Atual</small>
              <strong>R$ {game.cash}</strong>
            </div>
            <div>
              <small>Boletos Pendentes</small>
              <strong>
                R${" "}
                {dayBeats.reduce(
                  (sum, b) => sum + (!game.billsPaid[b.day] ? game.billAmount(b.day) : 0),
                  0,
                )}
              </strong>
            </div>
            <div>
              <small>Assinaturas / Dia</small>
              <strong>R$ {dailyRetainerBurn}</strong>
            </div>
            <div>
              <small>Dívida Cais Escuro</small>
              <strong>R$ {game.loanDue}</strong>
            </div>
          </div>

          <div className="ledger-list">
            {game.ledger.map((row) => (
              <div key={row.id} className="ledger-row">
                <div>
                  <strong>{row.label}</strong>
                  <small>
                    Dia {row.day} · {row.phase} · Saldo após: R$ {row.balanceAfter}
                  </small>
                </div>
                <span className={row.amount >= 0 ? "ok-text" : "warn-text"}>
                  {row.amount >= 0 ? `+R$ ${row.amount}` : `-R$ ${Math.abs(row.amount)}`}
                </span>
              </div>
            ))}
            {!game.ledger.length && (
              <p className="muted-note">Nenhuma movimentação financeira registrada ainda.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
