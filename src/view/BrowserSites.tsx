import React, { useState } from "react";
import type { Game } from "../kernel";
import type { WebsiteDef, WebsiteRecord } from "../case/types";
import { websitesCatalog } from "../case/websites";
import type { App } from "./icons";
import { RichText } from "./RichText";

export type SiteProps = {
  site: WebsiteDef;
  game: Game;
  records: WebsiteRecord[];
  query: string;
  setQuery: (q: string) => void;
  onPin: (rec: WebsiteRecord) => void;
  onUnlockClue: (clueId: string) => void;
  onNavigate: (domain: string) => void;
  openApp: (app: App) => void;
  onToggleArchive: () => void;
  onOpenDevTools: (tab?: "html" | "exif" | "headers") => void;
};

export const SITE_META: Record<
  string,
  { short: string; color: string; glyph: string; protocol: "https" | "onion" | "http" }
> = {
  "janela.santabruma.sb": { short: "Janela", color: "#0c326f", glyph: "SB", protocol: "https" },
  "chuva.arq.sb": { short: "Arquivo da Chuva", color: "#4a4338", glyph: "AC", protocol: "https" },
  "jornaldavolta.sb": { short: "Jornal da Volta", color: "#1c1917", glyph: "JV", protocol: "https" },
  "ais.portobr.sb": { short: "AIS PortoBR", color: "#0e7490", glyph: "AI", protocol: "https" },
  "mareviva-log.sb": { short: "Maré Viva", color: "#0d4a6b", glyph: "MV", protocol: "https" },
  "cais-escuro.onion.sb": { short: "Cais Escuro", color: "#6d28d9", glyph: "🧅", protocol: "onion" },
  "nautica-dantas.sb": { short: "Náutica Dantas", color: "#1b3a57", glyph: "ND", protocol: "http" },
  "saude-baixada.sb": { short: "Saúde Baixada", color: "#0d6e5d", glyph: "+", protocol: "https" },
  "clima-farol.sb": { short: "Clima Farol", color: "#d97706", glyph: "FV", protocol: "http" },
  "webmail.sb": { short: "Webmail", color: "#334155", glyph: "@", protocol: "https" },
};

function ClipButton({
  site,
  rec,
  game,
  onPin,
}: {
  site: WebsiteDef;
  rec: WebsiteRecord;
  game: Game;
  onPin: (r: WebsiteRecord) => void;
}) {
  const pinned = game.pinCards.some((c) => c.id === `site_${site.domain}_${rec.id}`);
  return (
    <button
      type="button"
      className={"wb-clip-btn" + (pinned ? " pinned" : "")}
      onClick={() => onPin(rec)}
    >
      {pinned ? "Fixado ✓" : "Fixar no Mural"}
    </button>
  );
}

function ClueButton({
  rec,
  game,
  onUnlockClue,
}: {
  rec: WebsiteRecord;
  game: Game;
  onUnlockClue: (id: string) => void;
}) {
  if (!rec.clueId || game.discoveredClues.has(rec.clueId)) return null;
  return (
    <button type="button" className="wb-clue-btn" onClick={() => onUnlockClue(rec.clueId!)}>
      Registrar pista relevante
    </button>
  );
}

/* -----------------------------------------------------------
   1. janela.santabruma.sb — Brazilian gov.br Municipal Portal
   ----------------------------------------------------------- */
function JanelaSite({ site, game, records, query, setQuery, onPin, onUnlockClue, onToggleArchive }: SiteProps) {
  return (
    <div className="site-light s-janela">
      <div className="jan-govbar">
        <span>PREFEITURA MUNICIPAL DE SANTA BRUMA</span>
        <span>Transparência · Acesso à Informação · Portal Sincronizado</span>
      </div>
      <header className="jan-header">
        <div className="jan-brand">
          <div className="jan-crest" aria-hidden="true">SB</div>
          <div>
            <strong>janela.santabruma.sb</strong>
            <small>{site.tagline}</small>
          </div>
        </div>
        <nav className="jan-nav" aria-label="Seções do portal">
          <span>Serviços</span>
          <span>Cadastro</span>
          <span>Diário Oficial</span>
          {site.archivedSnapshot && (
            <button type="button" className="jan-arch-btn" onClick={onToggleArchive}>
              Ver versão arquivada (CH-07)
            </button>
          )}
        </nav>
      </header>

      <div className="jan-hero">
        <h2>{site.title}</h2>
        <div className="jan-search-wrap">
          <input
            type="search"
            aria-label="Buscar neste site"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={site.searchPlaceholder ?? "Buscar no portal..."}
          />
        </div>
      </div>

      <div className="jan-alert" role="note">
        <strong>AVISO OFICIAL</strong> —{" "}
        <span>
          <RichText text={site.liveBody.replace(/^AVISO OFICIAL · PORTAL JANELA\n?/, "")} />
        </span>
      </div>

      <div className="jan-grid">
        <div className="jan-main">
          {records.map((rec) => (
            <article key={rec.id} className="jan-card">
              <div className="jan-card-head">
                <div>
                  <h3>{rec.title}</h3>
                  <small><RichText text={rec.meta} /></small>
                </div>
                <ClipButton site={site} rec={rec} game={game} onPin={onPin} />
              </div>
              <p>
                <RichText text={rec.body} />
              </p>
              <ClueButton rec={rec} game={game} onUnlockClue={onUnlockClue} />
            </article>
          ))}
          {!records.length && <p className="wb-empty">Nenhum registro corresponde a "{query}".</p>}
        </div>

        <aside className="jan-sidebar">
          <div className="jan-side-box">
            <h4>Operadora Responsável</h4>
            <p>Linha Clara Sistemas Municipais S.A.</p>
            <small>Revisão ativa: r5 · Sincronia automática</small>
          </div>
          <div className="jan-side-box">
            <h4>Consulta Rápida</h4>
            <ul>
              <li><button type="button" onClick={() => setQuery("Lote 14-B")}>Lote 14-B (Baixada)</button></li>
              <li><button type="button" onClick={() => setQuery("Mateus")}>Mateus Nascimento</button></li>
              <li><button type="button" onClick={() => setQuery("Clara")}>Fila Cirúrgica</button></li>
              <li><button type="button" onClick={() => setQuery("lia")}>@lia.vidal</button></li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* -----------------------------------------------------------
   2. jornaldavolta.sb — Warm Newsprint Broadsheet
   ----------------------------------------------------------- */
function JornalSite({ site, game, records, query, setQuery, onPin, onUnlockClue }: SiteProps) {
  const lead = records[0];
  const rest = records.slice(1);
  return (
    <div className="site-light s-jornal">
      <header className="jrv-masthead">
        <div className="jrv-dateline">
          <span>SANTA BRUMA · ANO XLII · DIA {game.day}</span>
          <span>DIRETORA EDITORIAL: HELENA PRADO</span>
        </div>
        <h1>Jornal da Volta</h1>
        <p className="jrv-sub">{site.tagline}</p>
        <div className="jrv-sections">
          <span>Capa</span>
          <span>Cidade</span>
          <span>Porto &amp; Marés</span>
          <span>Economia</span>
          <span>Acervo 2021</span>
          <input
            type="search"
            aria-label="Buscar neste site"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar edições..."
          />
        </div>
      </header>

      <div className="jrv-layout">
        <div className="jrv-main">
          {lead && (
            <article className="jrv-lead">
              <figure className="jrv-photo">
                <img src="./assets/evidence_pier4.jpg" alt="Mochila dobrada no Cais 4 sob chuva" />
                <figcaption>
                  Foto: 2ª DP Portuária (Cais 4) — Mochila de Lia Vidal encontrada seca por dentro sob o poste 07.
                </figcaption>
              </figure>
              <div className="jrv-lead-head">
                <div>
                  <span className="jrv-kicker"><RichText text={lead.meta} /></span>
                  <h2>{lead.title}</h2>
                </div>
                <ClipButton site={site} rec={lead} game={game} onPin={onPin} />
              </div>
              <p className="jrv-copy">
                <RichText text={lead.body} />
              </p>
              <ClueButton rec={lead} game={game} onUnlockClue={onUnlockClue} />
            </article>
          )}

          <div className="jrv-cols">
            {rest.map((rec) => (
              <article key={rec.id} className="jrv-story">
                <div className="jrv-story-top">
                  <small><RichText text={rec.meta} /></small>
                  <ClipButton site={site} rec={rec} game={game} onPin={onPin} />
                </div>
                <h3>{rec.title}</h3>
                <p>
                  <RichText text={rec.body} />
                </p>
                <ClueButton rec={rec} game={game} onUnlockClue={onUnlockClue} />
              </article>
            ))}
          </div>
          {!records.length && <p className="wb-empty">Nenhuma matéria encontrada para "{query}".</p>}
        </div>

        <aside className="jrv-side">
          <div className="jrv-box">
            <h4>Expediente</h4>
            <p>
              <RichText text={site.liveBody} />
            </p>
          </div>
          <div className="jrv-ad">
            <span>Apoio Cultural · Caderno Porto</span>
            <strong>Consórcio Porto Sul</strong>
            <small>Modernização do Lote 14-B &amp; Infraestrutura Portuária</small>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* -----------------------------------------------------------
   3. chuva.arq.sb — Wayback / Civic Preservation Archive
   ----------------------------------------------------------- */
function ChuvaSite({ site, game, records, query, setQuery, onPin, onUnlockClue }: SiteProps) {
  const years = [
    { y: "2020", h: 28 },
    { y: "2021", h: 94 },
    { y: "2022", h: 52 },
    { y: "2023", h: 66 },
    { y: "2024", h: 42 },
    { y: "2025", h: 58 },
    { y: "2026", h: 86 },
  ];
  return (
    <div className="site-light s-chuva">
      <header className="chv-header">
        <div>
          <strong>Arquivo da Chuva</strong>
          <small>Espelhos públicos verificados por SHA-256 · Santa Bruma</small>
        </div>
        <div className="chv-search-box">
          <input
            type="search"
            aria-label="Buscar neste site"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={site.searchPlaceholder ?? "Buscar capturas..."}
          />
        </div>
      </header>

      <div className="chv-timeline" aria-label="Linha do tempo de capturas arquivadas">
        <span className="chv-tl-label">Capturas preservadas (2020–2026)</span>
        <div className="chv-bars">
          {years.map((item) => (
            <div key={item.y} className="chv-bar-col">
              <i style={{ height: `${item.h}%` }} className={item.y === "2021" || item.y === "2026" ? "hi" : ""} />
              <small>{item.y}</small>
            </div>
          ))}
        </div>
      </div>

      <div className="chv-body">
        <div className="chv-manifesto">
          <RichText text={site.liveBody} />
        </div>

        <figure className="chv-plate">
          <img src="./assets/evidence_flood_2021.jpg" alt="Enchente histórica no Beco da Maré em 2021" />
          <figcaption>
            <strong>PRANCHA CH-2021-01 · 19/11/2021 · 02h55:</strong> Água acima da cintura no Beco da Maré (Lote 14-B) seis minutos antes da abertura tardia da Comporta 3.
          </figcaption>
        </figure>

        <div className="chv-list">
          {records.map((rec) => (
            <article key={rec.id} className="chv-item">
              <div className="chv-item-head">
                <div>
                  <h3>{rec.title}</h3>
                  <small><RichText text={rec.meta} /></small>
                </div>
                <ClipButton site={site} rec={rec} game={game} onPin={onPin} />
              </div>
              <p>
                <RichText text={rec.body} />
              </p>
              <ClueButton rec={rec} game={game} onUnlockClue={onUnlockClue} />
            </article>
          ))}
          {!records.length && <p className="wb-empty">Nenhuma captura encontrada para "{query}".</p>}
        </div>
      </div>
    </div>
  );
}

/* -----------------------------------------------------------
   4. ais.portobr.sb — Marine ECDIS / MarineTraffic Console
   ----------------------------------------------------------- */
function AisSite({ site, game, records, query, setQuery, onPin, onUnlockClue }: SiteProps) {
  const [selectedVessel, setSelectedVessel] = useState("mare9");
  const diverted = game.flags.has("lia_saved") || game.discoveredClues.has("lia_rescued");
  const vessels: Record<string, { name: string; mmsi: string; status: string; pos: string; note: string }> = {
    barca: {
      name: "BARCA-BRUMA-II",
      mmsi: "710002240",
      status: "AIS ATIVO · 22h40",
      pos: "24°01.4'S 046°19.2'W",
      note: "Rota regular Terminal das Marés → Bairro Alto. Partida exata 22h40:00 UTC-3.",
    },
    cais4: {
      name: "CAIS 4 · PÍER DE CARGA",
      mmsi: "ESTAÇÃO FIXA",
      status: "PONTO CEGO CFTV 23h32–23h44",
      pos: "24°01.9'S 046°19.8'W",
      note: "Local onde a mochila foi recolhida. Apagão remoto CAM-CAIS-04.",
    },
    mare9: {
      name: "DRAGA MARÉ-IX",
      mmsi: "710004099",
      status: diverted ? "DESVIADA → DOCA NORTE" : "APAGÃO AIS · RUMO FAROL",
      pos: diverted ? "24°00.6'S 046°18.1'W" : "24°02.3'S 046°17.5'W",
      note: diverted
        ? "Injeção NMEA/AIS confirmada: embarcação desviada para zona patrulhada pela Capitania."
        : "Transponder desligado a 0.6 milhas do Cais 4 às 23h20. Rota noturna programada ao Farol Velho.",
    },
    farol: {
      name: "FAROL VELHO",
      mmsi: "REPETIDOR RF",
      status: "BATERIA EMERGÊNCIA",
      pos: "24°02.5'S 046°17.1'W",
      note: "Estação meteorológica desativada para navegação desde 2018. Pacotes anômalos às 02h00.",
    },
  };
  const activeV = vessels[selectedVessel] ?? vessels.mare9;

  return (
    <div className="site-dark s-ais">
      <header className="ais-bar">
        <div className="ais-title">
          <strong>AIS PortoBR</strong>
          <span>ECDIS · Baía de Santa Bruma</span>
        </div>
        <div className="ais-search">
          <input
            type="search"
            aria-label="Buscar neste site"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={site.searchPlaceholder ?? "Filtrar embarcação..."}
          />
        </div>
      </header>

      <div className="ais-grid">
        <div className="ais-chart-wrap">
          <svg viewBox="0 0 600 240" className="radar-svg" aria-label="Mapa AIS da Baía de Santa Bruma">
            <defs>
              <pattern id="ais-grid" width="50" height="40" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 40" fill="none" stroke="#1b4d5c66" strokeWidth="0.7" />
              </pattern>
            </defs>
            <rect width="600" height="240" fill="#06131c" />
            <rect width="600" height="240" fill="url(#ais-grid)" />
            {/* Coastlines & bathymetry */}
            <path d="M 0 180 L 90 168 L 145 190 L 210 186 L 260 220 L 360 212 L 470 230 L 600 210 L 600 240 L 0 240 Z" fill="#10252f" stroke="#2c6978" strokeWidth="1.2" />
            <path d="M 0 0 L 210 0 L 185 38 L 120 44 L 78 88 L 0 98 Z" fill="#10252f" stroke="#2c6978" strokeWidth="1.2" />
            <path d="M 435 0 L 600 0 L 600 72 L 542 84 L 495 50 L 448 30 Z" fill="#10252f" stroke="#2c6978" strokeWidth="1.2" />
            {/* Radar range rings */}
            <g stroke="#1b5868" strokeWidth="0.7" fill="none" strokeDasharray="3 4">
              <circle cx="290" cy="124" r="46" />
              <circle cx="290" cy="124" r="94" />
              <circle cx="290" cy="124" r="142" />
            </g>
            {/* Compass rose */}
            <g transform="translate(550 182)" stroke="#3b8ea0" fill="#7dd3fc" opacity="0.8">
              <circle r="18" fill="none" strokeWidth="0.9" />
              <path d="M 0 -22 L 3 0 L 0 22 L -3 0 Z" fill="none" strokeWidth="0.8" />
              <text x="-4" y="-25" fontSize="9" fontFamily="ui-monospace, monospace">N</text>
            </g>
            {/* Barca regular track */}
            <path d="M 96 156 Q 178 122 268 104" fill="none" stroke="#34d399" strokeWidth="1.6" />
            {/* Draga dark track or diverted track */}
            {diverted ? (
              <path d="M 218 164 Q 305 110 388 46" fill="none" stroke="#60a5fa" strokeWidth="1.8" strokeDasharray="6 4" />
            ) : (
              <path d="M 162 172 Q 300 132 452 96" fill="none" stroke="#ef4444" strokeWidth="1.8" strokeDasharray="5 4" />
            )}
            {/* Markers */}
            <g className="ais-pt" onClick={() => setSelectedVessel("barca")}>
              <circle cx="226" cy="112" r="5" fill="#34d399" />
              <text x="158" y="99" fill="#99f6e4" fontSize="10" fontFamily="ui-monospace, monospace">BARCA-BRUMA-II</text>
            </g>
            <g className="ais-pt" onClick={() => setSelectedVessel("cais4")}>
              <rect x="108" y="160" width="9" height="9" fill="#f59e0b" />
              <text x="58" y="186" fill="#fcd34d" fontSize="10" fontFamily="ui-monospace, monospace">CAIS 4 · 23h32</text>
            </g>
            <g className="ais-pt" onClick={() => setSelectedVessel("farol")}>
              <polygon points="486,88 492,102 480,102" fill="#f59e0b" />
              <text x="454" y="118" fill="#fde68a" fontSize="10" fontFamily="ui-monospace, monospace">FAROL VELHO</text>
            </g>
            <g className="ais-pt" onClick={() => setSelectedVessel("mare9")}>
              <circle cx={diverted ? 388 : 422} cy={diverted ? 46 : 102} r="11" fill={diverted ? "#60a5fa33" : "#ef444433"} stroke={diverted ? "#60a5fa" : "#ef4444"} strokeDasharray="3 2" />
              <circle cx={diverted ? 388 : 422} cy={diverted ? 46 : 102} r="4.5" fill={diverted ? "#60a5fa" : "#ef4444"} />
              <text x={diverted ? 250 : 284} y={diverted ? 34 : 84} fill={diverted ? "#bfdbfe" : "#fecaca"} fontSize="10" fontWeight="700" fontFamily="ui-monospace, monospace">
                {diverted ? "DRAGA MARÉ-IX (DOCA NORTE)" : "DRAGA MARÉ-IX (AIS OFF)"}
              </text>
            </g>
            <text x="12" y="228" fill="#648f9c" fontSize="9.5" fontFamily="ui-monospace, monospace">
              24°02'S · 046°19'W · Maré +1.4m · Vento 28kt SE
            </text>
          </svg>
        </div>

        <aside className="ais-insp">
          <div className="ais-insp-lbl">Alvo selecionado</div>
          <h3>{activeV.name}</h3>
          <div className="ais-kv">
            <span>MMSI</span><code>{activeV.mmsi}</code>
            <span>Posição</span><code>{activeV.pos}</code>
            <span>Status</span><strong className={diverted && selectedVessel === "mare9" ? "t-ok" : "t-warn"}>{activeV.status}</strong>
          </div>
          <p>{activeV.note}</p>
        </aside>
      </div>

      <div className="ais-table-wrap">
        <table className="ais-table">
          <thead>
            <tr>
              <th>Embarcação / Registro</th>
              <th>Telemetria</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            {records.map((rec) => (
              <tr key={rec.id}>
                <td>
                  <strong>{rec.title}</strong>
                  <small><RichText text={rec.meta} /></small>
                </td>
                <td>
                  <p><RichText text={rec.body} /></p>
                  <ClueButton rec={rec} game={game} onUnlockClue={onUnlockClue} />
                </td>
                <td className="ais-act">
                  <ClipButton site={site} rec={rec} game={game} onPin={onPin} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -----------------------------------------------------------
   5. mareviva-log.sb — Corporate Marine Engineering Website
   ----------------------------------------------------------- */
function MareVivaSite({ site, game, records, query, setQuery, onPin, onUnlockClue, onOpenDevTools }: SiteProps) {
  return (
    <div className="site-light s-mareviva">
      <header className="mv-header">
        <div className="mv-logo">
          <i aria-hidden="true">≈</i>
          <strong>Maré Viva</strong>
          <span>Engenharia Costeira</span>
        </div>
        <nav className="mv-nav" aria-label="Menu corporativo">
          <span>Dragagem</span>
          <span>Obras</span>
          <span>Licenças</span>
          <span>Contato</span>
        </nav>
      </header>

      <section className="mv-hero">
        <h2>Soluções rápidas de engenharia portuária em Santa Bruma</h2>
        <p>{site.liveBody}</p>
        <div className="mv-stats">
          <div><strong>R$ 4,2M</strong><span>Contrato Lote 14-B</span></div>
          <div><strong>Jan/2022</strong><span>Constituição CNPJ</span></div>
          <div><strong>44.109.204</strong><span>Registro Comercial</span></div>
        </div>
      </section>

      <div className="mv-content">
        <div className="mv-photo-card">
          <div className="mv-photo-mock">
            <span>foto-sede-mareviva.jpg</span>
            <small>Imagem institucional · 1920×1080 · EXIF preservado no HTML</small>
            <button type="button" className="mv-inspect-btn" onClick={() => onOpenDevTools("exif")}>
              Inspecionar metadados (DevTools)
            </button>
          </div>
        </div>

        <div className="mv-search">
          <input
            type="search"
            aria-label="Buscar neste site"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={site.searchPlaceholder ?? "Pesquisar projetos..."}
          />
        </div>

        <div className="mv-records">
          {records.map((rec) => (
            <article key={rec.id} className="mv-card">
              <div className="jan-card-head">
                <div>
                  <h3>{rec.title}</h3>
                  <small><RichText text={rec.meta} /></small>
                </div>
                <ClipButton site={site} rec={rec} game={game} onPin={onPin} />
              </div>
              <p><RichText text={rec.body} /></p>
              <ClueButton rec={rec} game={game} onUnlockClue={onUnlockClue} />
            </article>
          ))}
        </div>
      </div>

      <footer className="mv-footer">
        <span>Maré Viva Serviços Ltda. · Sede declarada: Rua do Canal, Lote 14-B</span>
        <span>Diretoria: Renato Dantas</span>
      </footer>
    </div>
  );
}

/* -----------------------------------------------------------
   6. cais-escuro.onion.sb — Authentic Darknet .onion BBS Forum
   ----------------------------------------------------------- */
function CaisEscuroSite({ site, game, records, query, setQuery, onPin, onUnlockClue, openApp }: SiteProps) {
  return (
    <div className="site-dark s-cais">
      <header className="bbs-head">
        <pre className="bbs-ascii" aria-hidden="true">
{`╔══ CAIS ESCURO :: /sb/forum.onion ══════════════════════════════╗
║ Rede fechada de técnicos, estivadores e corretores do porto    ║
╚════════════════════════════════════════════════════════════════╝`}
        </pre>
        <div className="bbs-nav">
          <span>[/geral]</span>
          <span>[/mercado]</span>
          <span>[/porto]</span>
          <span>[/rf-barra]</span>
          <input
            type="search"
            aria-label="Buscar neste site"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={site.searchPlaceholder ?? "grep tópicos..."}
          />
        </div>
      </header>

      <div className="bbs-sticky">
        <div>
          <strong>FIXADO :: @ponte_zero</strong>
          <p><RichText text={site.liveBody} /></p>
        </div>
        <div className="bbs-actions">
          <button type="button" className="bbs-btn-pri" onClick={() => openApp("Loja")}>
            Abrir Loja de @ponte_zero
          </button>
          <button type="button" className="bbs-btn-sec" onClick={() => openApp("Mensagens")}>
            Falar no Cais Escuro
          </button>
        </div>
      </div>

      <div className="bbs-threads">
        {records.map((rec, idx) => (
          <article key={rec.id} className="bbs-post">
            <div className="bbs-post-head">
              <span className="bbs-id">#{4012 + idx * 17}</span>
              <strong>{rec.title}</strong>
              <small><RichText text={rec.meta} /></small>
              <ClipButton site={site} rec={rec} game={game} onPin={onPin} />
            </div>
            <p className="bbs-body"><RichText text={rec.body} /></p>
            <ClueButton rec={rec} game={game} onUnlockClue={onUnlockClue} />
          </article>
        ))}
        {!records.length && <p className="wb-empty">0 tópicos para "{query}".</p>}
      </div>
    </div>
  );
}

/* -----------------------------------------------------------
   7. nautica-dantas.sb — Warm Coastal Yachting Blog
   ----------------------------------------------------------- */
function NauticaSite({ site, game, records, query, setQuery, onPin, onUnlockClue }: SiteProps) {
  return (
    <div className="site-light s-nautica">
      <header className="nau-head">
        <h1>Náutica &amp; Pesca</h1>
        <p>{site.tagline}</p>
        <input
          type="search"
          aria-label="Buscar neste site"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar postagens..."
        />
      </header>
      <div className="nau-grid">
        <main className="nau-posts">
          {records.map((rec, idx) => (
            <article key={rec.id} className="nau-post">
              <div className="jan-card-head">
                <div>
                  <small><RichText text={rec.meta} /></small>
                  <h2>{rec.title}</h2>
                </div>
                <ClipButton site={site} rec={rec} game={game} onPin={onPin} />
              </div>
              {idx === 0 && (
                <figure className="nau-fig">
                  <img src="./assets/portrait_renato.jpg" alt="Renato Dantas na Marina Sul" />
                  <figcaption>
                    <strong>lancha-netuno-2021.jpg</strong>
                    <span>Marina Sul · Casco SB-409</span>
                  </figcaption>
                </figure>
              )}
              <p><RichText text={rec.body} /></p>
              <div className="nau-tags">
                {rec.tags.slice(0, 4).map((t) => (
                  <span key={t}>#{t}</span>
                ))}
              </div>
              <ClueButton rec={rec} game={game} onUnlockClue={onUnlockClue} />
            </article>
          ))}
        </main>
        <aside className="nau-side">
          <div className="nau-widget">
            <img src="./assets/portrait_renato.jpg" alt="" />
            <h4>Sobre Renato Dantas</h4>
            <p><RichText text={site.liveBody} /></p>
          </div>
          <div className="nau-widget">
            <h4>Minha Embarcação</h4>
            <p>Lancha <strong>Netuno</strong> · Casco <code>SB-409</code><br />Vaga 12 · Marina Sul</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* -----------------------------------------------------------
   8. saude-baixada.sb — Brazilian SUS Municipal Health Portal
   ----------------------------------------------------------- */
function SaudeSite({ site, game, records, query, setQuery, onPin, onUnlockClue, onToggleArchive }: SiteProps) {
  return (
    <div className="site-light s-saude">
      <div className="sau-topbar">
        <span>SISTEMA ÚNICO · POSTO CENTRAL DA BAIXADA</span>
        <span>Direção Clínica: Dr. Otávio Lemos</span>
      </div>
      <header className="sau-head">
        <div>
          <h2>{site.title}</h2>
          <p>{site.tagline}</p>
        </div>
        {site.archivedSnapshot && (
          <button type="button" className="sau-arch-btn" onClick={onToggleArchive}>
            Comparar boletim Nov/2021
          </button>
        )}
      </header>

      <div className="sau-kpis">
        <div><strong>0</strong><span>Óbitos oficiais (18-19/11/2021)</span></div>
        <div><strong>14</strong><span>Famílias "emigradas / endereço inválido"</span></div>
        <div><strong>ONLINE</strong><span>Ponte srv-saude-sync.sb</span></div>
      </div>

      <div className="sau-body">
        <figure className="chv-plate compact">
          <img src="./assets/evidence_flood_2021.jpg" alt="Registro da enchente no Beco da Maré" />
          <figcaption>Arquivo comunitário da enchente de 2021 · Lote 14-B (Beco da Maré).</figcaption>
        </figure>
        <input
          type="search"
          className="sau-search"
          aria-label="Buscar neste site"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar boletins ou filas..."
        />
        <div className="sau-list">
          {records.map((rec) => (
            <article key={rec.id} className="sau-row">
              <div className="jan-card-head">
                <div>
                  <h3>{rec.title}</h3>
                  <small><RichText text={rec.meta} /></small>
                </div>
                <ClipButton site={site} rec={rec} game={game} onPin={onPin} />
              </div>
              <p><RichText text={rec.body} /></p>
              <ClueButton rec={rec} game={game} onUnlockClue={onUnlockClue} />
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -----------------------------------------------------------
   9. clima-farol.sb — Coastal Buoy Telemetry Dashboard
   ----------------------------------------------------------- */
function ClimaFarolSite({ site, game, records, onPin, onUnlockClue, openApp }: SiteProps) {
  const hasEspectro = game.ownedTools.has("espectro");
  return (
    <div className="site-dark s-clima">
      <header className="clm-head">
        <div>
          <strong>ESTAÇÃO METEOROLÓGICA · FAROL VELHO</strong>
          <small>Feed serial farol-tx.sb · Bateria de emergência</small>
        </div>
        <button
          type="button"
          className="clm-cta"
          onClick={() => openApp(hasEspectro ? "Espectro" : "Loja")}
        >
          {hasEspectro ? "Abrir no Espectro" : "Comprar Espectro na Loja"}
        </button>
      </header>

      <div className="clm-metrics">
        <div><span>VENTO</span><strong>28 kt SE</strong></div>
        <div><span>MARÉ</span><strong>+1.4 m</strong></div>
        <div><span>CHUVA</span><strong>18 mm/h</strong></div>
        <div className="alert"><span>PACOTE BRUTO</span><strong>149 B (+85 B)</strong></div>
      </div>

      <div className="clm-scope">
        <svg viewBox="0 0 600 130" className="radar-svg" aria-label="Osciloscópio de telemetria do Farol Velho">
          <rect width="600" height="130" fill="#070d14" />
          {[32, 65, 98].map((y) => (
            <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="#1f3447" strokeWidth="0.7" />
          ))}
          <rect x="16" y="14" width="234" height="96" fill="#38bdf80b" stroke="#38bdf844" strokeDasharray="3 3" />
          <text x="24" y="28" fill="#7dd3fc" fontSize="9.5" fontFamily="ui-monospace, monospace">0x00..0x3F · CABEÇALHO SENSOR (64 B)</text>
          <rect x="256" y="14" width="328" height="96" fill="#f59e0b14" stroke="#f59e0b88" strokeDasharray="4 3" />
          <text x="266" y="28" fill="#fcd34d" fontSize="9.5" fontFamily="ui-monospace, monospace">0x40..0x94 · EXCESSO BRUTO (+85 BYTES HEX)</text>
          <path
            d="M 16 65 L 60 65 L 74 52 L 88 78 L 104 65 L 180 65 L 194 58 L 208 72 L 222 65 L 256 65 L 266 36 L 274 96 L 284 32 L 294 98 L 304 38 L 316 92 L 328 34 L 340 94 L 352 40 L 364 88 L 376 38 L 388 94 L 402 42 L 414 90 L 428 34 L 442 96 L 456 42 L 470 86 L 484 38 L 498 92 L 512 40 L 526 88 L 542 36 L 558 92 L 574 65 L 584 65"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="1.9"
          />
          <text x="16" y="123" fill="#64748b" fontSize="9" fontFamily="ui-monospace, monospace">
            Anomalia ativa desde o Dia 3 · janela 02:00 UTC-3
          </text>
        </svg>
      </div>

      <p className="clm-note"><RichText text={site.liveBody} /></p>

      <div className="clm-logs">
        {records.map((rec) => (
          <article key={rec.id} className="clm-row">
            <div>
              <h3>{rec.title}</h3>
              <small><RichText text={rec.meta} /></small>
              <p><RichText text={rec.body} /></p>
              <ClueButton rec={rec} game={game} onUnlockClue={onUnlockClue} />
            </div>
            <ClipButton site={site} rec={rec} game={game} onPin={onPin} />
          </article>
        ))}
      </div>
    </div>
  );
}

/* -----------------------------------------------------------
   10. webmail.sb — 3-Pane Roundcube-Style Corporate Webmail
   ----------------------------------------------------------- */
function WebmailSite({ site, game, records, query, setQuery, onPin, onUnlockClue }: SiteProps) {
  const [selectedId, setSelectedId] = useState(records[0]?.id ?? "");
  const active = records.find((r) => r.id === selectedId) ?? records[0];

  return (
    <div className="site-light s-webmail">
      <header className="wm-bar">
        <strong>Santa Bruma Webmail</strong>
        <input
          type="search"
          aria-label="Buscar neste site"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar mensagens..."
        />
      </header>
      <div className="wm-grid">
        <aside className="wm-folders">
          <div className="wm-folder active">Caixa de Entrada ({records.length})</div>
          <div className="wm-folder">Enviados</div>
          <div className="wm-folder">Rascunhos</div>
          <div className="wm-folder">Arquivo Municipal</div>
        </aside>

        <div className="wm-list" aria-label="Mensagens indexadas">
          {records.map((rec) => (
            <button
              key={rec.id}
              type="button"
              className={"wm-msg-row" + (active?.id === rec.id ? " active" : "")}
              onClick={() => setSelectedId(rec.id)}
            >
              <strong>{rec.title}</strong>
              <small><RichText text={rec.meta} /></small>
            </button>
          ))}
          {!records.length && <p className="wb-empty">Nenhuma mensagem encontrada.</p>}
        </div>

        <main className="wm-reader">
          {active ? (
            <>
              <div className="wm-reader-head">
                <div>
                  <h3>{active.title}</h3>
                  <small><RichText text={active.meta} /></small>
                </div>
                <ClipButton site={site} rec={active} game={game} onPin={onPin} />
              </div>
              <div className="wm-reader-body">
                <p><RichText text={active.body} /></p>
                <ClueButton rec={active} game={game} onUnlockClue={onUnlockClue} />
              </div>
            </>
          ) : (
            <p className="wb-empty">Selecione uma mensagem para ler.</p>
          )}
        </main>
      </div>
    </div>
  );
}

export function NewTabPage({
  game,
  onNavigate,
}: {
  game: Game;
  onNavigate: (domain: string) => void;
}) {
  const discovered = websitesCatalog.filter((w) => game.discoveredWebsites.has(w.domain));
  return (
    <div className="wb-newtab">
      <h2>Rede Interna · Santa Bruma (.sb)</h2>
      <p>Sites mapeados na sua estação. Clique para abrir ou digite qualquer domínio na barra de endereço.</p>
      <div className="wb-dial-grid">
        {discovered.map((w) => {
          const meta = SITE_META[w.domain] ?? { short: w.domain, color: "#334155", glyph: "SB", protocol: "http" };
          return (
            <button key={w.domain} type="button" className="wb-dial" onClick={() => onNavigate(w.domain)}>
              <span className="wb-dial-icon" style={{ background: meta.color }}>
                {meta.glyph}
              </span>
              <strong>{meta.short}</strong>
              <small>{w.domain}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function renderWebsite(props: SiteProps) {
  switch (props.site.domain) {
    case "janela.santabruma.sb":
      return <JanelaSite {...props} />;
    case "jornaldavolta.sb":
      return <JornalSite {...props} />;
    case "chuva.arq.sb":
      return <ChuvaSite {...props} />;
    case "ais.portobr.sb":
      return <AisSite {...props} />;
    case "mareviva-log.sb":
      return <MareVivaSite {...props} />;
    case "cais-escuro.onion.sb":
      return <CaisEscuroSite {...props} />;
    case "nautica-dantas.sb":
      return <NauticaSite {...props} />;
    case "saude-baixada.sb":
      return <SaudeSite {...props} />;
    case "clima-farol.sb":
      return <ClimaFarolSite {...props} />;
    case "webmail.sb":
      return <WebmailSite {...props} />;
    default:
      return <JanelaSite {...props} />;
  }
}

export function buildFakeHtmlSource(site: WebsiteDef, revealComment: boolean): string {
  const commentLine = site.htmlComment
    ? revealComment
      ? `  ${site.htmlComment}`
      : "  <!-- [ExifScope necessário para inspecionar comentários ocultos] -->"
    : "  <!-- sem comentários ocultos nesta revisão -->";
  return [
    `<!doctype html>`,
    `<html lang="pt-BR">`,
    `<head>`,
    `  <meta charset="utf-8" />`,
    `  <title>${site.title}</title>`,
    `  <link rel="canonical" href="https://${site.domain}/" />`,
    commentLine,
    `</head>`,
    `<body data-category="${site.category.toLowerCase()}" data-rev="${site.archivedSnapshot ? "r5" : "live"}">`,
    `  <main id="app">`,
    `    <h1>${site.title}</h1>`,
    `    <!-- ${site.records.length} registro(s) indexado(s) -->`,
    `  </main>`,
    `</body>`,
    `</html>`,
  ].join("\n");
}
