import React, { useState } from "react";
import type { Game } from "../kernel";
import type { WebsiteRecord } from "../case/types";
import { websiteMap, websitesCatalog } from "../case/websites";
import { Icon, type App } from "./icons";
import { WindowTitle } from "./WindowChrome";
import { buildFakeHtmlSource, NewTabPage, renderWebsite, SITE_META } from "./BrowserSites";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

type BrowserTab = {
  id: number;
  domain: string; // "" means New Tab speed dial
  history: string[];
  historyIdx: number;
};

let nextTabId = 2;

export function BrowserApp({
  game,
  update,
  openApp,
}: {
  game: Game;
  update: () => void;
  openApp: (app: App) => void;
}) {
  const [tabs, setTabs] = useState<BrowserTab[]>([
    { id: 1, domain: "janela.santabruma.sb", history: ["janela.santabruma.sb"], historyIdx: 0 },
  ]);
  const [activeTabId, setActiveTabId] = useState(1);
  const [urlInput, setUrlInput] = useState("janela.santabruma.sb");
  const [query, setQuery] = useState("");
  const [showArchive, setShowArchive] = useState(false);
  const [devOpen, setDevOpen] = useState(false);
  const [devTab, setDevTab] = useState<"html" | "exif" | "headers">("html");
  const [inspectOut, setInspectOut] = useState<{
    ok: boolean;
    comment?: string;
    exif?: Record<string, string>;
    message: string;
  } | null>(null);
  const [notice, setNotice] = useState("");

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const site = activeTab.domain ? websiteMap[activeTab.domain] : null;
  const siteMeta = site ? SITE_META[site.domain] : null;

  function selectTab(tab: BrowserTab) {
    setActiveTabId(tab.id);
    setUrlInput(tab.domain);
    setQuery("");
    setShowArchive(false);
    setInspectOut(null);
    setNotice("");
  }

  function newTab() {
    const t: BrowserTab = { id: nextTabId++, domain: "", history: [""], historyIdx: 0 };
    setTabs((prev) => [...prev, t]);
    selectTab(t);
  }

  function closeTab(id: number, e: React.MouseEvent) {
    e.stopPropagation();
    if (tabs.length === 1) {
      newTab();
      setTabs((prev) => prev.filter((t) => t.id !== id));
      return;
    }
    const idx = tabs.findIndex((t) => t.id === id);
    const next = tabs.filter((t) => t.id !== id);
    setTabs(next);
    if (activeTabId === id) {
      const target = next[Math.max(0, idx - 1)];
      selectTab(target);
    }
  }

  function go(rawDomain: string) {
    const clean = rawDomain
      .trim()
      .replace(/^(https?|onion):\/\//i, "")
      .replace(/\/.*$/, "");
    if (!clean) return;
    if (!websiteMap[clean]) {
      setNotice(`DNS_PROBE_FINISHED_NXDOMAIN: '${clean}' não existe na rede de Santa Bruma.`);
      return;
    }
    game.visitWebsite(clean);
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== activeTab.id) return t;
        const base = t.history.slice(0, t.historyIdx + 1);
        const history = base[base.length - 1] === clean ? base : [...base, clean];
        return { ...t, domain: clean, history, historyIdx: history.length - 1 };
      }),
    );
    setUrlInput(clean);
    setQuery("");
    setShowArchive(false);
    setInspectOut(null);
    setNotice("");
    if (devOpen) {
      const res = game.inspectWebsite(clean);
      setInspectOut(res);
    }
    update();
  }

  function stepHistory(delta: number) {
    const nextIdx = activeTab.historyIdx + delta;
    if (nextIdx < 0 || nextIdx >= activeTab.history.length) return;
    const targetDomain = activeTab.history[nextIdx];
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, domain: targetDomain, historyIdx: nextIdx } : t)),
    );
    setUrlInput(targetDomain);
    setQuery("");
    setShowArchive(false);
    setInspectOut(null);
    setNotice("");
  }

  function openDevTools(targetTab: "html" | "exif" | "headers" = "html") {
    if (!site) return;
    const shouldOpen = !devOpen || targetTab !== devTab;
    setDevTab(targetTab);
    setDevOpen(shouldOpen);
    if (shouldOpen) {
      const res = game.inspectWebsite(site.domain);
      setInspectOut(res);
      update();
    }
  }

  function toggleArchive() {
    if (!site?.archivedSnapshot) return;
    const res = game.diffWebsite(site.domain);
    if (res.ok) setShowArchive((v) => !v);
    setNotice(res.message);
    update();
  }

  function handlePin(rec: WebsiteRecord) {
    if (!site) return;
    if (rec.clueId) game.unlockClue(rec.clueId);
    game.pinCard({
      id: `site_${site.domain}_${rec.id}`,
      title: rec.title,
      source: site.domain,
      excerpt: rec.body.slice(0, 180),
      category: "site",
    });
    setNotice(`'${rec.title}' fixado no Mural.`);
    update();
  }

  function handleUnlockClue(clueId: string) {
    game.unlockClue(clueId);
    setNotice("Pista registrada na investigação (+15 XP).");
    update();
  }

  const terms = norm(query).trim().split(/\s+/).filter(Boolean);
  const filteredRecords = site
    ? site.records.filter((r) => {
        if (r.minDay && game.day < r.minDay) return false;
        if (!terms.length) return true;
        const hay = norm(`${r.title} ${r.meta} ${r.body} ${r.tags.join(" ")}`);
        return terms.every((t) => hay.includes(t));
      })
    : [];

  const canBack = activeTab.historyIdx > 0;
  const canFwd = activeTab.historyIdx < activeTab.history.length - 1;
  const protocol = siteMeta?.protocol ?? "https";
  const hasExifScope = game.ownedTools.has("exifscope");
  const hasComparador = game.ownedTools.has("comparador");

  return (
    <div className="noir-app browser-app">
      <WindowTitle>{siteMeta?.short ?? "Nova aba"}</WindowTitle>
      {/* Multi-Tab Strip */}
      <div className="wb-tabstrip" role="tablist" aria-label="Abas do navegador">
        {tabs.map((tab) => {
          const meta = tab.domain ? SITE_META[tab.domain] : null;
          const active = tab.id === activeTab.id;
          return (
            <div
              key={tab.id}
              role="tab"
              aria-selected={active}
              tabIndex={0}
              className={"wb-tab" + (active ? " active" : "")}
              onClick={() => selectTab(tab)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  selectTab(tab);
                }
              }}
            >
              <span
                className="wb-tab-fav"
                style={{ background: meta?.color ?? "#3a4450" }}
                aria-hidden="true"
              >
                {meta?.glyph ?? "+"}
              </span>
              <span className="wb-tab-title">
                {meta?.short ?? "Nova aba"}
              </span>
              <button
                type="button"
                className="wb-tab-close"
                aria-label={`Fechar aba ${meta?.short ?? "Nova aba"}`}
                onClick={(e) => closeTab(tab.id, e)}
              >
                <Icon app="fechar" />
              </button>
            </div>
          );
        })}
        <button type="button" className="wb-newtab-btn" aria-label="Nova aba" onClick={newTab}>
          <Icon app="maisJanela" />
        </button>
      </div>

      {/* Navigation + Omnibox Toolbar */}
      <div className="wb-toolbar">
        <div className="wb-nav-btns">
          <button
            type="button"
            aria-label="Voltar"
            disabled={!canBack}
            onClick={() => stepHistory(-1)}
          >
            <Icon app="voltar" />
          </button>
          <button
            type="button"
            aria-label="Avançar"
            disabled={!canFwd}
            onClick={() => stepHistory(1)}
          >
            <Icon app="avancar" />
          </button>
          <button
            type="button"
            aria-label="Recarregar"
            disabled={!site}
            onClick={() => site && go(site.domain)}
          >
            <Icon app="recarregar" />
          </button>
        </div>

        <form
          className="wb-omnibox"
          onSubmit={(e) => {
            e.preventDefault();
            go(urlInput);
          }}
        >
          <span className={"wb-proto " + protocol} title={protocol === "onion" ? "Rota Onion" : protocol === "https" ? "Conexão verificada" : "HTTP sem TLS"}>
            {protocol === "onion" ? "onion://" : protocol === "https" ? "https://" : "http://"}
          </span>
          <input
            type="text"
            aria-label="Endereço do site"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Digite um domínio .sb"
            spellCheck={false}
          />
          <button type="submit" className="wb-go-btn" aria-label="Navegar" title="Ir (Enter)">
            <Icon app="avancar" />
          </button>
        </form>

        <div className="wb-ext-btns">
          {site?.archivedSnapshot && (
            <button
              type="button"
              className={"wb-ext-btn" + (showArchive ? " active" : "")}
              aria-label="Arquivo da Chuva / Wayback"
              title="Comparar com captura arquivada (Arquivo da Chuva)"
              onClick={toggleArchive}
            >
              <Icon app="arquivoWeb" />
              <span>Arquivo</span>
            </button>
          )}
          <button
            type="button"
            className={"wb-ext-btn" + (devOpen ? " active" : "")}
            aria-label="ExifScope / DevTools"
            title="Inspecionar código HTML, EXIF e cabeçalhos HTTP"
            disabled={!site}
            onClick={() => {
              if (devOpen) setDevOpen(false);
              else openDevTools("html");
            }}
          >
            <Icon app="codigo" />
            <span>DevTools</span>
          </button>
        </div>
      </div>

      {/* Bookmarks Bar */}
      <div className="wb-bookmarks" role="navigation" aria-label="Sites descobertos">
        {websitesCatalog
          .filter((w) => game.discoveredWebsites.has(w.domain))
          .map((w) => {
            const meta = SITE_META[w.domain] ?? { short: w.domain, color: "#334155", glyph: "SB", protocol: "http" };
            const active = site?.domain === w.domain;
            return (
              <button
                key={w.domain}
                type="button"
                aria-label={`${meta.short} (${w.domain})`}
                title={w.domain}
                className={"wb-bm" + (active ? " active" : "")}
                onClick={() => go(w.domain)}
              >
                <span className="wb-tab-fav" style={{ background: meta.color }} aria-hidden="true">
                  {meta.glyph}
                </span>
                <span>{meta.short}</span>
              </button>
            );
          })}
      </div>

      {notice && (
        <div className="wb-notice" role="status">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="Fechar aviso">
            <Icon app="fechar" />
          </button>
        </div>
      )}

      {/* Main Viewport */}
      <div className="wb-viewport">
        {game.fiberCut && !game.pierWifiActive ? (
          <div className="wb-outage">
            <div className="wb-outage-code">ERR_CONNECTION_SUSPENDED</div>
            <h3>Fibra óptica da Sala 304 suspensa</h3>
            <p>
              A operadora cortou o link comercial após atraso do boleto do Dia 3. Religue a fibra
              (R$ 140) ou use o Wi-Fi público do Cais (+6% Calor em invasões).
            </p>
            <div className="inline-actions">
              <button
                type="button"
                className="btn-accent"
                onClick={() => {
                  setNotice(game.payReconnectFiber().message);
                  update();
                }}
              >
                Religar Fibra (R$ 140)
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setNotice(game.togglePierWifi().message);
                  update();
                }}
              >
                Usar Wi-Fi do Cais
              </button>
              <button type="button" className="btn-ghost" onClick={() => openApp("Loja")}>
                Abrir Loja
              </button>
            </div>
          </div>
        ) : !site ? (
          <NewTabPage game={game} onNavigate={go} />
        ) : (
          <>
            {showArchive && site.archivedSnapshot && (
              <div className="wb-wayback">
                <div className="wb-wayback-head">
                  <div>
                    <strong>ARQUIVO DA CHUVA · {site.archivedSnapshot.date}</strong>
                    <p>{site.archivedSnapshot.diffHighlight}</p>
                  </div>
                  <div className="inline-actions">
                    {hasComparador && (
                      <button
                        type="button"
                        className="wb-wayback-btn"
                        onClick={() => openApp("Comparador")}
                      >
                        Abrir no Comparador
                      </button>
                    )}
                    <button
                      type="button"
                      className="wb-wayback-close"
                      onClick={() => setShowArchive(false)}
                    >
                      Voltar ao vivo
                    </button>
                  </div>
                </div>
                <pre>{site.archivedSnapshot.body}</pre>
              </div>
            )}

            {renderWebsite({
              site,
              game,
              records: filteredRecords,
              query,
              setQuery,
              onPin: handlePin,
              onUnlockClue: handleUnlockClue,
              onNavigate: go,
              openApp,
              onToggleArchive: toggleArchive,
              onOpenDevTools: openDevTools,
            })}
          </>
        )}
      </div>

      {/* Real Bottom DevTools Drawer */}
      {devOpen && site && (
        <section className="wb-devtools dark-surface" aria-label="DevTools do Navegador">
          <div className="wb-dt-bar">
            <div className="wb-dt-tabs" role="tablist">
              {(
                [
                  ["html", "HTML / Fonte"],
                  ["exif", "Mídia & EXIF"],
                  ["headers", "Cabeçalhos HTTP"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={devTab === id}
                  className={devTab === id ? "active" : ""}
                  onClick={() => setDevTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="wb-dt-close"
              aria-label="Fechar DevTools"
              onClick={() => setDevOpen(false)}
            >
              <Icon app="fechar" />
            </button>
          </div>

          <div className="wb-dt-body">
            {devTab === "html" && (
              <>
                {!hasExifScope && (
                  <p className="wb-dt-lock">
                    Instale <strong>ExifScope</strong> na Loja (ou use <code>exif {site.domain}</code> no Terminal) para destravar comentários ocultos e metadados EXIF.
                  </p>
                )}
                <pre className="wb-dt-code">
                  {buildFakeHtmlSource(site, hasExifScope)}
                </pre>
              </>
            )}

            {devTab === "exif" && (
              !hasExifScope ? (
                <p className="wb-dt-lock">
                  Módulo ExifScope necessário. Compre na Loja do Cais Escuro (R$ 250) para ler GPS, autor e câmera de imagens e documentos.
                </p>
              ) : inspectOut?.exif || site.exif ? (
                <dl className="wb-dt-kv">
                  {Object.entries(inspectOut?.exif ?? site.exif ?? {}).map(([k, v]) => (
                    <React.Fragment key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </React.Fragment>
                  ))}
                </dl>
              ) : (
                <p className="wb-dt-muted">Nenhum metadado EXIF encontrado nas mídias desta página.</p>
              )
            )}

            {devTab === "headers" && (
              <dl className="wb-dt-kv">
                <dt>Status</dt>
                <dd>200 OK</dd>
                <dt>Host</dt>
                <dd>{site.domain}</dd>
                <dt>Server</dt>
                <dd>{site.domain.includes("onion") ? "nginx/obscura" : "bruma-edge/2.4"}</dd>
                <dt>X-Category</dt>
                <dd>{site.category}</dd>
                <dt>Content-Type</dt>
                <dd>text/html; charset=utf-8</dd>
                <dt>Cache-Control</dt>
                <dd>{site.archivedSnapshot ? "no-store (revisão r5)" : "public, max-age=120"}</dd>
              </dl>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
