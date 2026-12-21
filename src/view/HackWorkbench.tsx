import React, { useState } from "react";
import type { Game, ServerId } from "../kernel";
import { hashTargets, serversCatalog } from "../case/servers";

type WorkbenchTab = "netmap" | "chaveiro" | "espectro" | "traco" | "comparador" | "clonador";

const PORTO_DIFF_LINES = [
  {
    r4: "LINHA 12 · Manutenção Comportas Baixada · R$ 1.850.000 · Prefeitura",
    r5: "LINHA 12 · Manutenção Comportas Baixada · R$ 1.850.000 · Prefeitura",
    changed: false,
  },
  {
    r4: "LINHA 13 · Reparo Píer 2 · R$ 940.000 · Consórcio Porto Sul",
    r5: "LINHA 13 · Reparo Píer 2 · R$ 940.000 · Consórcio Porto Sul",
    changed: false,
  },
  {
    r4: "LINHA 14 · Lote 14-B Dragagem · R$ 4.200.000 · Maré Viva [CONGELADO]",
    r5: "LINHA 14 · [REMOVIDA 23h09 · SUBSTITUÍDA POR 'RESERVA TÉCNICA']",
    changed: true,
  },
  {
    r4: "NOTA r4 (Lia, 22h36): 'Endereço da Maré Viva cai sobre casas. Conferir tabela_zero.'",
    r5: "NOTA r4: [APAGADA EM scrub_r5.sh]",
    changed: true,
  },
] as const;

const SAUDE_DIFF_LINES = [
  {
    r4: "POSTO CENTRAL DA BAIXADA · BOLETIM HIDROLÓGICO NOV/2021",
    r5: "POSTO CENTRAL DA BAIXADA · BOLETIM SINCRONIZADO (ATUAL)",
    changed: false,
  },
  {
    r4: "ÓBITOS CONFIRMADOS NA ENCHENTE (18-19/11/2021): 14 MORADORES (BECO DA MARÉ)",
    r5: "ÓBITOS CONFIRMADOS NA ENCHENTE (18-19/11/2021): 0 (ZERO) · 14 EMIGRADOS",
    changed: true,
  },
  {
    r4: "OBSERVAÇÃO CLÍNICA (Dr. Otávio): 'Afogamento em porões — Comporta 3 travada.'",
    r5: "OBSERVAÇÃO CLÍNICA: [REESCRITA VIA sync-obito.sh · ENDEREÇO INVÁLIDO]",
    changed: true,
  },
] as const;

function shiftClock(baseH: number, baseM: number, baseS: string, deltaMin: number) {
  const total = baseH * 60 + baseM + deltaMin;
  const normMin = ((total % 1440) + 1440) % 1440;
  const hh = String(Math.floor(normMin / 60)).padStart(2, "0");
  const mm = String(normMin % 60).padStart(2, "0");
  return `${hh}:${mm}:${baseS}`;
}

export function HackWorkbench({
  game,
  activeHost,
  setHost,
  update,
}: {
  game: Game;
  activeHost: ServerId;
  setHost: (h: ServerId) => void;
  update: () => void;
}) {
  const [tab, setTab] = useState<WorkbenchTab>("netmap");
  const [passMap, setPassMap] = useState<Record<string, string>>({});
  const [hashInput, setHashInput] = useState<Record<string, string>>({});
  const [corrA, setCorrA] = useState<ServerId>("term-mares.sb");
  const [corrB, setCorrB] = useState<ServerId>("estacao-local");
  const [audioFreq, setAudioFreq] = useState(90);
  const [hexOffset, setHexOffset] = useState(0x10);
  const [clockDelta, setClockDelta] = useState(0);
  const [diffDataset, setDiffDataset] = useState<"porto_07" | "saude_2021">("porto_07");
  const [output, setOutput] = useState("");

  const visibleHashes = hashTargets.filter(
    (t) => game.discoveredServers.has(t.server) || game.crackedHashes.has(t.id),
  );

  const audioClarity = Math.max(0, Math.min(100, Math.round(100 - Math.abs(audioFreq - 140) * 1.4)));
  const diffRows = diffDataset === "porto_07" ? PORTO_DIFF_LINES : SAUDE_DIFF_LINES;

  return (
    <div className="noir-app workbench-app">
      <div className="subtabs" role="tablist">
        {(
          [
            ["netmap", "NetMap (9 Nós)"],
            ["chaveiro", "Chaveiro (OSINT)"],
            ["espectro", "Espectro (Sinal/Hex)"],
            ["traco", "Traço (Relógio/Logs)"],
            ["comparador", "Comparador & EXIF"],
            ["clonador", "Clonador & Calor"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={"subtab" + (tab === id ? " active" : "")}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {output && (
        <pre className="tool-console" role="status">
          {output}
        </pre>
      )}

      {tab === "netmap" && (
        <div className="tool-panel">
          <div className="panel-bar">
            <span>
              Host ativo: <strong>{activeHost}</strong> · ProxyChain:{" "}
              <strong>{game.proxyEnabled ? `ATIVO (${game.proxyCharges})` : "DESLIGADO"}</strong>
            </span>
            <div className="inline-actions">
              <button
                type="button"
                className="btn-accent"
                onClick={() => {
                  const found = game.scanNetwork(activeHost);
                  setOutput(
                    found.length
                      ? `NetMap descobriu:\n${found.join("\n")}`
                      : `Varredura em ${activeHost} concluída (nenhum nó novo direto).`,
                  );
                  update();
                }}
              >
                Varrer rede de {activeHost}
              </button>
              {game.ownedTools.has("proxychain") && (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    game.proxyEnabled = !game.proxyEnabled && game.proxyCharges > 0;
                    setOutput(
                      game.proxyEnabled
                        ? `Tormenta ProxyChain ATIVADO (${game.proxyCharges} cargas).`
                        : "Tormenta ProxyChain desligado.",
                    );
                    update();
                  }}
                >
                  {game.proxyEnabled ? "Desligar Proxy" : "Ligar Proxy"}
                </button>
              )}
            </div>
          </div>

          <div className="server-grid">
            {serversCatalog
              .filter((s) => game.discoveredServers.has(s.id))
              .map((s) => {
                const unlocked = game.unlockedServers.has(s.id);
                return (
                  <article
                    key={s.id}
                    className={"server-node" + (unlocked ? " unlocked" : " locked") + (activeHost === s.id ? " current" : "")}
                  >
                    <div className="server-top">
                      <div>
                        <strong>{s.id}</strong>
                        <small>
                          {s.ip} · {s.zone} · Calor base {s.heatCost}
                        </small>
                      </div>
                      <span className={"pill " + (unlocked ? "ok" : "warn")}>
                        {unlocked ? "Conectado" : "Trancado"}
                      </span>
                    </div>
                    <p>{s.description}</p>
                    <small className="muted-note">Portas: {s.ports.join(", ")}</small>
                    {unlocked ? (
                      <div className="inline-actions">
                        <button
                          type="button"
                          className="btn-mini"
                          onClick={() => {
                            setHost(s.id);
                            setOutput(`Host selecionado: ${s.id}. Abra Arquivos ou Terminal.`);
                            update();
                          }}
                        >
                          Selecionar host
                        </button>
                        <button
                          type="button"
                          className="btn-mini"
                          onClick={() => {
                            const found = game.scanNetwork(s.id);
                            setOutput(
                              found.length
                                ? `Pivot em ${s.id} encontrou:\n${found.join("\n")}`
                                : `Nenhum novo salto direto de ${s.id}.`,
                            );
                            update();
                          }}
                        >
                          Varrer VLAN
                        </button>
                      </div>
                    ) : (
                      <div className="connect-row">
                        <input
                          type="text"
                          placeholder="Senha / token / 2FA..."
                          value={passMap[s.id] ?? ""}
                          onChange={(e) => setPassMap({ ...passMap, [s.id]: e.target.value })}
                        />
                        <button
                          type="button"
                          className="btn-accent"
                          onClick={() => {
                            const res = game.connectServer(s.id, passMap[s.id] ?? "");
                            if (res.ok) setHost(s.id);
                            setOutput(res.message);
                            update();
                          }}
                        >
                          Conectar
                        </button>
                      </div>
                    )}
                    {!unlocked && <small className="hint-line">{s.accessHint}</small>}
                  </article>
                );
              })}
          </div>
        </div>
      )}

      {tab === "chaveiro" && (
        <div className="tool-panel">
          {!game.ownedTools.has("chaveiro") ? (
            <p className="locked-msg">
              Compre <strong>Chaveiro · Quebrador OSINT</strong> (R$ 350) na Loja do Cais Escuro para quebrar hashes com pistas descobertas.
            </p>
          ) : !visibleHashes.length ? (
            <p className="locked-msg">
              Nenhum hash corporativo capturado ainda. Faça varreduras no NetMap, explore sites ou arquivos locais para mapear servidores cifrados.
            </p>
          ) : (
            <div className="hash-list">
              {visibleHashes.map((t) => {
                const cracked = game.crackedHashes.has(t.id);
                return (
                  <article key={t.id} className="record-card">
                    <div className="record-top">
                      <div>
                        <h3>{t.label}</h3>
                        <small className="mono">{t.hashPreview}</small>
                      </div>
                      <span className={"pill " + (cracked ? "ok" : "warn")}>
                        {cracked ? "Aberto" : "Cifrado"}
                      </span>
                    </div>
                    <p className="muted-note">{t.hint}</p>
                    {cracked ? (
                      <p className="ok-text">{t.decryptedPreview}</p>
                    ) : (
                      <div className="connect-row">
                        <input
                          type="text"
                          aria-label={`Palavra-chave para ${t.id}`}
                          placeholder="Digite pista OSINT descoberta na investigação..."
                          value={hashInput[t.id] ?? ""}
                          onChange={(e) => setHashInput({ ...hashInput, [t.id]: e.target.value })}
                        />
                        <button
                          type="button"
                          className="btn-accent"
                          onClick={() => {
                            const res = game.crackHash(t.id, hashInput[t.id] ?? "");
                            setOutput(res.message);
                            update();
                          }}
                        >
                          Quebrar Hash
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "espectro" && (
        <div className="tool-panel">
          {!game.ownedTools.has("espectro") ? (
            <p className="locked-msg">
              Compre <strong>Espectro · Sinal & Hex Carver</strong> (R$ 400) na Loja para filtrar áudios abafados e fatiar dumps hexadecimais.
            </p>
          ) : (
            <>
              <article className="record-card tactile-card">
                <div className="record-top">
                  <div>
                    <h3>1. Filtro Notch de Áudio · `transcricao-audio-lia.txt`</h3>
                    <small>Ajuste o filtro para anular a buzina grave da barca e limpar o sussurro de Lia.</small>
                  </div>
                  <span className={"pill " + (game.decodedFiles.has("estacao-local/transcricao-audio-lia.txt") ? "ok" : "")}>
                    {game.decodedFiles.has("estacao-local/transcricao-audio-lia.txt") ? "Limpo ✓" : `${audioFreq} Hz`}
                  </span>
                </div>

                <div className="tactile-meter">
                  <div className="meter-bars" aria-hidden="true">
                    {[70, 95, 120, 140, 165, 195, 225].map((band) => {
                      const isHorn = band === 140;
                      const damped = Math.abs(audioFreq - band) <= 12;
                      const h = isHorn ? (damped ? 14 : 92) : damped ? 18 : 42;
                      return (
                        <div key={band} className="meter-col">
                          <span
                            className={"meter-fill" + (isHorn && !damped ? " danger" : isHorn && damped ? " ok" : "")}
                            style={{ height: `${h}%` }}
                          />
                          <small>{band}</small>
                        </div>
                      );
                    })}
                  </div>
                  <div className="slider-row">
                    <label htmlFor="espectro-freq">
                      Frequência Notch: <strong>{audioFreq} Hz</strong> · Clareza vocal: <strong>{audioClarity}%</strong>
                    </label>
                    <input
                      id="espectro-freq"
                      type="range"
                      min={60}
                      max={240}
                      step={5}
                      value={audioFreq}
                      onChange={(e) => setAudioFreq(Number(e.target.value))}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-accent"
                  onClick={() => {
                    const res = game.tuneEspectroAudio(audioFreq);
                    setOutput(res.message);
                    update();
                  }}
                >
                  Aplicar Filtro Notch ({audioFreq} Hz)
                </button>
              </article>

              <article className="record-card tactile-card">
                <div className="record-top">
                  <div>
                    <h3>2. Fatiador Hexadecimal · `farol-telemetria.bin`</h3>
                    <small>
                      Isole o deslocamento (offset) exato onde terminam os 64 bytes do cabeçalho meteorológico.
                    </small>
                  </div>
                  <span className={"pill " + (game.decodedFiles.has("farol-tx.sb/farol-telemetria.bin") ? "ok" : "warn")}>
                    {game.decodedFiles.has("farol-tx.sb/farol-telemetria.bin")
                      ? "Decodificado ✓"
                      : `Offset 0x${hexOffset.toString(16).padStart(2, "0").toUpperCase()}`}
                  </span>
                </div>

                {!game.discoveredServers.has("farol-tx.sb") ? (
                  <p className="muted-note">
                    Nenhum pacote bruto do Farol carregado ainda. Descubra `clima-farol.sb` ou `farol-tx.sb` para inspecionar o dump binário.
                  </p>
                ) : (
                  <>
                    <div className="slider-row">
                      <label htmlFor="espectro-offset">
                        Deslocamento Inicial:{" "}
                        <strong>
                          0x{hexOffset.toString(16).padStart(2, "0").toUpperCase()} ({hexOffset} bytes)
                        </strong>
                      </label>
                      <input
                        id="espectro-offset"
                        type="range"
                        min={0}
                        max={96}
                        step={8}
                        value={hexOffset}
                        onChange={(e) => setHexOffset(Number(e.target.value))}
                      />
                    </div>
                    <pre className="mono hex-preview">
                      {hexOffset < 0x40
                        ? `0x${hexOffset.toString(16).padStart(2, "0")}: 1F 8B 08 00 57 49 4E 44 1C 00 ... [DADOS DE VENTO/PRESSÃO]`
                        : hexOffset === 0x40
                          ? `0x40: 53 4F 53 3A 3A 4C 49 41 5F 56 49 56 41 ... [QUADRO ASCII ALINHADO · 85 BYTES]`
                          : `0x${hexOffset.toString(16).padStart(2, "0")}: 5F 56 45 4C 48 4F 3A 3A ... [INÍCIO CORTADO]`}
                    </pre>
                    <button
                      type="button"
                      className="btn-accent"
                      onClick={() => {
                        game.unlockedServers.add("farol-tx.sb");
                        const res = game.sliceEspectroHex(hexOffset);
                        setOutput(res.message);
                        update();
                      }}
                    >
                      Extrair ASCII a partir de 0x{hexOffset.toString(16).padStart(2, "0").toUpperCase()}
                    </button>
                  </>
                )}

                {game.decodedFiles.has("farol-tx.sb/farol-telemetria.bin") && (
                  <div className="forensic-box diff-box">
                    <strong>Sinal Extraído com Sucesso</strong>
                    <pre className="mono">
                      SOS::LIA_VIVA::FAROL_VELHO::NAO_CONFIE_NA_HELENA::SALT=BAIXADA14::PROCURA_TABELA_ZERO
                    </pre>
                  </div>
                )}
              </article>
            </>
          )}
        </div>
      )}

      {tab === "traco" && (
        <div className="tool-panel">
          {!game.ownedTools.has("traco") ? (
            <p className="locked-msg">
              Compre <strong>Traço · Correlator de Logs</strong> (R$ 350) na Loja para calibrar desvios de relógio e cruzar IPs.
            </p>
          ) : (
            <>
              <article className="record-card tactile-card">
                <div className="record-top">
                  <div>
                    <h3>1. Calibração de Relógio · Portão B vs. Rádio Oficial NTP</h3>
                    <small>Desloque o relógio local do Portão B até alinhar os eventos da Barca 22h40 com o rádio oficial.</small>
                  </div>
                  <span className={"pill " + (game.discoveredClues.has("clock_skew") ? "ok" : "warn")}>
                    {game.discoveredClues.has("clock_skew")
                      ? "Alinhado (-14m) ✓"
                      : `${clockDelta >= 0 ? "+" : ""}${clockDelta} min`}
                  </span>
                </div>

                <div className="clock-compare-grid mono">
                  <div className="clock-col">
                    <strong>Portão B (Ajustado {clockDelta >= 0 ? "+" : ""}{clockDelta}m)</strong>
                    <div>{shiftClock(22, 50, "12", clockDelta)} · TC-7720 Embarque</div>
                    <div className={clockDelta === -14 ? "ok-text" : ""}>
                      {shiftClock(22, 52, "09", clockDelta)} · TC-8841 (Mauro)
                    </div>
                    <div className={clockDelta === -14 ? "ok-text" : ""}>
                      {shiftClock(22, 54, "00", clockDelta)} · Barca 22h40 zarpou
                    </div>
                  </div>
                  <div className="clock-col">
                    <strong>Rádio Oficial Capitania (UTC-3)</strong>
                    <div>22:36:12 · Embarque iniciado</div>
                    <div>22:38:09 · Confirmação TC-8841</div>
                    <div>22:40:00 · Barca 22h40 zarpou</div>
                  </div>
                </div>

                <div className="slider-row">
                  <label htmlFor="traco-skew">
                    Correção de Deriva: <strong>{clockDelta >= 0 ? "+" : ""}{clockDelta} minutos</strong>
                  </label>
                  <input
                    id="traco-skew"
                    type="range"
                    min={-30}
                    max={30}
                    step={1}
                    value={clockDelta}
                    onChange={(e) => setClockDelta(Number(e.target.value))}
                  />
                </div>
                <button
                  type="button"
                  className="btn-accent"
                  onClick={() => {
                    const res = game.alignTracoOffset(clockDelta);
                    setOutput(res.message);
                    update();
                  }}
                >
                  Confirmar Calibração ({clockDelta >= 0 ? "+" : ""}{clockDelta} min)
                </button>
              </article>

              <div className="record-card">
                <h3>2. Correlacionar Sessões e IPs entre Servidores</h3>
                <div className="connect-row">
                  <select value={corrA} onChange={(e) => setCorrA(e.target.value as ServerId)}>
                    {serversCatalog
                      .filter((s) => game.discoveredServers.has(s.id))
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.id}
                        </option>
                      ))}
                  </select>
                  <span>×</span>
                  <select value={corrB} onChange={(e) => setCorrB(e.target.value as ServerId)}>
                    {serversCatalog
                      .filter((s) => game.discoveredServers.has(s.id))
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.id}
                        </option>
                      ))}
                  </select>
                  <button
                    type="button"
                    className="btn-accent"
                    onClick={() => {
                      const res = game.correlateServers(corrA, corrB);
                      setOutput(res.report);
                      update();
                    }}
                  >
                    Correlacionar
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {tab === "comparador" && (
        <div className="tool-panel">
          <div className="record-card tactile-card">
            <div className="record-top">
              <div>
                <h3>Comparador Interativo · Clique na linha adulterada</h3>
                <small>Selecione o par de documentos e marque manualmente a linha removida ou reescrita.</small>
              </div>
              <div className="inline-actions">
                <button
                  type="button"
                  className={"btn-mini" + (diffDataset === "porto_07" ? " active-pill" : "")}
                  onClick={() => setDiffDataset("porto_07")}
                >
                  porto-07 (r4 × r5)
                </button>
                <button
                  type="button"
                  className={"btn-mini" + (diffDataset === "saude_2021" ? " active-pill" : "")}
                  onClick={() => setDiffDataset("saude_2021")}
                >
                  Boletim Saúde 2021
                </button>
              </div>
            </div>

            {!game.ownedTools.has("comparador") ? (
              <p className="locked-msg">
                Compre <strong>Comparador · Diff Visual</strong> (R$ 250) na Loja para auditar diferenças linha a linha.
              </p>
            ) : (
              <div className="diff-clickable-list">
                {diffRows.map((row, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={
                      "diff-line-btn" +
                      (row.changed && game.comparadorSolved.has(diffDataset) ? " confirmed" : "")
                    }
                    onClick={() => {
                      const res = game.flagComparadorLine(diffDataset, idx);
                      setOutput(res.message);
                      update();
                    }}
                  >
                    <span className="diff-tag">L{idx + 1}</span>
                    <div className="diff-pair mono">
                      <div className="diff-old">ARQ: {row.r4}</div>
                      <div className="diff-new">ATUAL: {row.r5}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="record-card">
            <h3>ExifScope · Cabeçalhos do Post das 23h47</h3>
            <p>Exige `ExifScope` (R$ 250) para inspecionar a rede de origem do arquivo `post-despedida-2347.eml`.</p>
            <button
              type="button"
              className="btn-accent"
              onClick={() => {
                const res = game.inspectFileExif("estacao-local", "post-despedida-2347.eml");
                setOutput(
                  res.ok
                    ? Object.entries(res.exif!)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join("\n")
                    : res.message,
                );
                update();
              }}
            >
              Extrair EXIF de `post-despedida-2347.eml`
            </button>
          </div>
        </div>
      )}

      {tab === "clonador" && (
        <div className="tool-panel">
          <div className="record-card">
            <h3>Clonador · Importar Sessões & Burners</h3>
            <p>Exige `Clonador` (R$ 500) + acesso prévio aos servidores onde os tokens foram capturados.</p>
            <div className="inline-actions">
              <button
                type="button"
                className="btn-accent"
                onClick={() => {
                  setOutput(game.cloneDevice("mauro_session").message);
                  update();
                }}
              >
                Clonar Plantão-2 (Mauro)
              </button>
              <button
                type="button"
                className="btn-accent"
                onClick={() => {
                  setOutput(game.cloneDevice("corvo_burner").message);
                  update();
                }}
              >
                Clonar Burner @corvo_mar (Dário)
              </button>
            </div>
          </div>

          <div className="record-card">
            <h3>GhostTrace & Controle de Calor ({game.heat}%)</h3>
            <p>
              {game.expurgoActive
                ? "EXPURGO ATIVO: seu cadastro civil foi bloqueado por Viana! Execute GhostTrace agora."
                : "Limpe seus rastros antes que o Calor chegue a 70% e dispare o script expurgo."}
            </p>
            <div className="inline-actions">
              <button
                type="button"
                className="btn-accent"
                onClick={() => {
                  setOutput(game.runGhostTrace(activeHost).message);
                  update();
                }}
              >
                Executar GhostTrace (-35% Calor / Anti-Expurgo)
              </button>
              {game.unlockedServers.has("srv-draga-09.sb") && (
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => {
                    setOutput(game.spoofAisDivert().message);
                    update();
                  }}
                >
                  Injetar Desvio AIS na Draga Maré-IX (Salvar Lia)
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
