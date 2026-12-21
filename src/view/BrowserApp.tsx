import React, { useState } from "react";
import type { Game } from "../kernel";
import { websiteMap, websitesCatalog } from "../case/websites";
import type { App } from "./icons";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const themeClassMap: Record<string, string> = {
  "janela.santabruma.sb": "site-theme-janela",
  "chuva.arq.sb": "site-theme-chuva",
  "jornaldavolta.sb": "site-theme-jornal",
  "ais.portobr.sb": "site-theme-ais",
  "mareviva-log.sb": "site-theme-mareviva",
  "cais-escuro.onion.sb": "site-theme-cais",
  "nautica-dantas.sb": "site-theme-nautica",
  "saude-baixada.sb": "site-theme-saude",
  "clima-farol.sb": "site-theme-clima",
  "webmail.sb": "site-theme-webmail",
};

function AisRadarWidget() {
  return (
    <div className="site-visual-card radar-card">
      <svg viewBox="0 0 460 150" className="radar-svg" aria-label="Mapa AIS da Baía de Santa Bruma">
        <rect width="460" height="150" fill="#07131a" rx="6" />
        <g stroke="#1b4d5c" strokeWidth="0.7" fill="none">
          <circle cx="230" cy="75" r="28" />
          <circle cx="230" cy="75" r="56" />
          <circle cx="230" cy="75" r="88" />
          <line x1="0" y1="75" x2="460" y2="75" />
          <line x1="230" y1="0" x2="230" y2="150" />
        </g>
        {/* Barca 22h40 normal track */}
        <circle cx="145" cy="64" r="4" fill="#6fb58a" />
        <text x="153" y="67" fill="#9be0b5" fontSize="10" fontFamily="monospace">
          BARCA-BRUMA-II (AIS OK · 22h40)
        </text>
        {/* Pier 4 */}
        <rect x="64" y="96" width="8" height="8" fill="#d9a84e" />
        <text x="76" y="104" fill="#f3d28f" fontSize="10" fontFamily="monospace">
          CAIS 4 · PONTO CEGO 23h32
        </text>
        {/* Draga Mare-IX dark ping near Farol Velho */}
        <circle cx="352" cy="48" r="10" fill="#cf524933" stroke="#cf5249" strokeDasharray="3 2" />
        <circle cx="352" cy="48" r="4" fill="#cf5249" />
        <text x="242" y="30" fill="#ffb8b2" fontSize="10" fontFamily="monospace">
          DRAGA MARÉ-IX (AIS OFF · FAROL)
        </text>
      </svg>
    </div>
  );
}

function TelemetryOscilloscope() {
  return (
    <div className="site-visual-card radar-card">
      <svg viewBox="0 0 460 110" className="radar-svg" aria-label="Osciloscópio de Telemetria do Farol Velho">
        <rect width="460" height="110" fill="#091015" rx="6" />
        <path
          d="M 10 55 L 60 55 L 75 42 L 90 66 L 105 55 L 180 55 L 190 22 L 198 88 L 206 18 L 214 90 L 222 25 L 232 82 L 242 20 L 252 86 L 262 30 L 274 75 L 285 55 L 450 55"
          fill="none"
          stroke="#d9a84e"
          strokeWidth="2"
        />
        <rect x="184" y="12" width="96" height="86" fill="#d9a84e14" stroke="#d9a84e88" strokeDasharray="4 3" />
        <text x="190" y="105" fill="#f3d28f" fontSize="9.5" fontFamily="monospace">
          +85 BYTES EXCEDENTES · OFFSET 0x40
        </text>
      </svg>
    </div>
  );
}

export function BrowserApp({
  game,
  update,
  openApp,
}: {
  game: Game;
  update: () => void;
  openApp: (app: App) => void;
}) {
  const [domain, setDomain] = useState("janela.santabruma.sb");
  const [urlInput, setUrlInput] = useState("janela.santabruma.sb");
  const [query, setQuery] = useState("");
  const [showDiff, setShowDiff] = useState(false);
  const [inspectOut, setInspectOut] = useState<{
    comment?: string;
    exif?: Record<string, string>;
    message: string;
  } | null>(null);
  const [notice, setNotice] = useState("");

  const site = websiteMap[domain] ?? websitesCatalog[0];
  const themeClass = themeClassMap[site.domain] ?? "site-theme-janela";

  function go(nextDomain: string) {
    const clean = nextDomain.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
    if (!websiteMap[clean]) {
      setNotice(`Domínio '${clean}' não encontrado na rede interna de Santa Bruma.`);
      return;
    }
    game.visitWebsite(clean);
    setDomain(clean);
    setUrlInput(clean);
    setQuery("");
    setShowDiff(false);
    setInspectOut(null);
    setNotice("");
    update();
  }

  const terms = norm(query).trim().split(/\s+/).filter(Boolean);
  const filteredRecords = site.records.filter((r) => {
    if (r.minDay && game.day < r.minDay) return false;
    if (!terms.length) return true;
    const hay = norm(`${r.title} ${r.meta} ${r.body} ${r.tags.join(" ")}`);
    return terms.every((t) => hay.includes(t));
  });

  return (
    <div className="noir-app browser-app">
      <form
        className="browser-bar"
        onSubmit={(e) => {
          e.preventDefault();
          go(urlInput);
        }}
      >
        <input
          type="text"
          aria-label="Endereço do site"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Digite um domínio .sb (ex.: mareviva-log.sb)"
        />
        <button type="submit" className="btn-accent">
          Ir
        </button>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            const res = game.inspectWebsite(site.domain);
            setInspectOut(res);
            setNotice(res.message);
            update();
          }}
        >
          ExifScope / HTML
        </button>
        {site.archivedSnapshot && (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              const res = game.diffWebsite(site.domain);
              if (res.ok) setShowDiff((v) => !v);
              setNotice(res.message);
              update();
            }}
          >
            {showDiff ? "Ver Ao Vivo" : "Comparar Arquivo"}
          </button>
        )}
      </form>

      <div className="bookmark-strip" role="navigation" aria-label="Sites descobertos">
        {websitesCatalog
          .filter((w) => game.discoveredWebsites.has(w.domain))
          .map((w) => (
            <button
              key={w.domain}
              type="button"
              className={"chip" + (w.domain === site.domain ? " active" : "")}
              onClick={() => go(w.domain)}
            >
              <span className="chip-cat">{w.category}</span> {w.domain}
            </button>
          ))}
      </div>

      {notice && (
        <div className="inline-banner" role="status">
          {notice}
        </div>
      )}

      {game.fiberCut && !game.pierWifiActive ? (
        <div className="record-card outage-card">
          <h3>Sem Conexão · Fibra Óptica Cortada (Boleto Dia 3 em Atraso)</h3>
          <p className="muted-note">
            A operadora suspendeu o link da Sala 304. Religue a fibra por R$ 140 ou conecte-se ao Wi-Fi público do Cais (+6% Calor em invasões).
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
              Usar Wi-Fi Público do Cais
            </button>
            <button type="button" className="btn-ghost" onClick={() => openApp("Loja")}>
              Abrir Loja / Agiota
            </button>
          </div>
        </div>
      ) : (
      <div className={"browser-page " + themeClass}>
        <div className="site-head">
          <div className="site-domain">
            {site.domain} · {site.category}
          </div>
          <h2>{site.title}</h2>
          <p className="site-tagline">{site.tagline}</p>
        </div>

        {/* Distinct embedded forensic visuals per website */}
        {site.domain === "jornaldavolta.sb" && (
          <figure className="evidence-figure">
            <img src="./assets/evidence_pier4.jpg" alt="Mochila dobrada no Cais 4 sob chuva" />
            <figcaption>
              <strong>Foto da 2ª DP Portuária (Cais 4):</strong> Mochila de Lia Vidal encontrada seca por dentro sob o poste 07.
            </figcaption>
          </figure>
        )}
        {(site.domain === "chuva.arq.sb" || site.domain === "saude-baixada.sb") && (
          <figure className="evidence-figure">
            <img src="./assets/evidence_flood_2021.jpg" alt="Enchente histórica no Beco da Maré em 2021" />
            <figcaption>
              <strong>Arquivo da Chuva · 19/11/2021 · 02h55:</strong> Água acima da cintura no Beco da Maré (Lote 14-B) seis minutos antes da abertura tardia da Comporta 3.
            </figcaption>
          </figure>
        )}
        {site.domain === "nautica-dantas.sb" && (
          <figure className="evidence-figure yacht-figure">
            <img src="./assets/portrait_renato.jpg" alt="Renato Dantas na Marina Sul" className="portrait-banner" />
            <figcaption>
              <strong>Renato Dantas · Marina Sul:</strong> Casco registrado <code>SB-409</code> · Lancha <code>Netuno</code>.
            </figcaption>
          </figure>
        )}
        {site.domain === "ais.portobr.sb" && <AisRadarWidget />}
        {site.domain === "clima-farol.sb" && <TelemetryOscilloscope />}

        <pre className="site-live-body">{site.liveBody}</pre>

        {site.domain === "cais-escuro.onion.sb" && (
          <div className="inline-actions">
            <button type="button" className="btn-accent" onClick={() => openApp("Loja")}>
              Abrir Loja de @ponte_zero
            </button>
            <button type="button" className="btn-ghost" onClick={() => openApp("Mensagens")}>
              Falar no Cais Escuro
            </button>
          </div>
        )}

        {site.domain === "clima-farol.sb" && (
          <div className="inline-actions">
            <button type="button" className="btn-accent" onClick={() => openApp("Ferramentas")}>
              Abrir Bancada Forense
            </button>
          </div>
        )}

        {inspectOut && (inspectOut.comment || inspectOut.exif) && (
          <div className="forensic-box">
            <strong>ExifScope · Metadados & Fonte HTML</strong>
            {inspectOut.comment && <pre className="mono">{inspectOut.comment}</pre>}
            {inspectOut.exif && (
              <dl className="kv-list">
                {Object.entries(inspectOut.exif).map(([k, v]) => (
                  <React.Fragment key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </React.Fragment>
                ))}
              </dl>
            )}
          </div>
        )}

        {showDiff && site.archivedSnapshot && (
          <div className="forensic-box diff-box">
            <strong>Comparador · {site.archivedSnapshot.date}</strong>
            <p className="diff-highlight">{site.archivedSnapshot.diffHighlight}</p>
            <pre className="mono">{site.archivedSnapshot.body}</pre>
          </div>
        )}

        {site.searchable && (
          <div className="site-search">
            <input
              type="search"
              aria-label="Buscar neste site"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={site.searchPlaceholder ?? "Pesquisar registros..."}
            />
          </div>
        )}

        <div className="record-cards">
          {filteredRecords.map((rec) => (
            <article key={rec.id} className="record-card">
              <div className="record-top">
                <div>
                  <h3>{rec.title}</h3>
                  <small>{rec.meta}</small>
                </div>
                <button
                  type="button"
                  className="btn-mini"
                  onClick={() => {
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
                  }}
                >
                  Fixar no Mural
                </button>
              </div>
              <p>{rec.body}</p>
              {rec.clueId && !game.discoveredClues.has(rec.clueId) && (
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => {
                    game.unlockClue(rec.clueId!);
                    setNotice("Pista registrada na investigação (+15 XP).");
                    update();
                  }}
                >
                  Registrar pista relevante
                </button>
              )}
            </article>
          ))}
          {!filteredRecords.length && (
            <p className="muted-note">Nenhum registro corresponde a "{query}".</p>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
