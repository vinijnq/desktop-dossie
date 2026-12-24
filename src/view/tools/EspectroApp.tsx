import React, { useEffect, useMemo, useState } from "react";
import type { Game } from "../../kernel";
import { LIA_SOS_HEX } from "../../case/servers";
import { RichText } from "../RichText";
import { Icon } from "../icons";
import { AudioMessageCard, useVoiceSnapshot } from "../VoiceControls";
import { voiceEngine } from "../voice-engine";

// Deterministic 64-byte weather-telemetry header (0x00..0x3F) preceding LIA_SOS_HEX (0x40..0x94)
const WEATHER_HEADER_BYTES = [
  "1F", "8B", "08", "00", "57", "49", "4E", "44", "1C", "00", "53", "45", "32", "38", "4B", "54",
  "54", "49", "44", "45", "2B", "31", "2E", "34", "4D", "00", "50", "52", "45", "53", "03", "F0",
  "42", "52", "55", "4D", "41", "2D", "54", "58", "32", "00", "52", "41", "49", "4E", "12", "00",
  "56", "31", "2E", "34", "00", "00", "00", "00", "A9", "4C", "00", "00", "FF", "FF", "00", "40",
];

const PAYLOAD_BYTES = LIA_SOS_HEX.trim().split(/\s+/);
const ALL_BYTES = [...WEATHER_HEADER_BYTES, ...PAYLOAD_BYTES]; // 64 + 85 = 149 bytes

function safeAsciiByte(hex: string) {
  const code = parseInt(hex, 16);
  if (code >= 0x20 && code <= 0x7e) return String.fromCharCode(code);
  return ".";
}

export function EspectroApp({
  game,
  update,
  showPin,
}: {
  game: Game;
  update: () => void;
  showPin: (id: string) => void;
}) {
  const [sample, setSample] = useState<"audio" | "hex">("audio");
  const [audioFreq, setAudioFreq] = useState(90);
  const [hexOffset, setHexOffset] = useState(0x10);
  const [consoleOut, setConsoleOut] = useState("");
  const voiceSnap = useVoiceSnapshot();

  useEffect(() => {
    void voiceEngine.prepareClip("tape_lia_2122_raw");
    void voiceEngine.prepareClip("tape_lia_2122_clean");
    void voiceEngine.prepareClip("tape_farol_sos");
    return () => {
      voiceEngine.stopEspectro();
    };
  }, []);

  const hasMk2 = game.toolUpgrades.has("espectro_v2");
  const tol = hasMk2 ? 15 : 5;
  const audioSolved = game.decodedFiles.has("estacao-local/transcricao-audio-lia.txt");
  const hexSolved = game.decodedFiles.has("farol-tx.sb/farol-telemetria.bin");
  const farolDiscovered = game.discoveredServers.has("farol-tx.sb");

  const dist = Math.abs(audioFreq - 140);
  const clarity = Math.max(0, Math.min(100, Math.round(100 - dist * 1.4)));
  const lockedOn = dist <= tol;

  function setFreqAndAudio(next: number) {
    const clamped = Math.max(60, Math.min(240, next));
    setAudioFreq(clamped);
    voiceEngine.updateEspectroFreq(clamped);
  }

  const spectrumBars = useMemo(() => {
    const count = 48;
    const minHz = 60;
    const maxHz = 240;
    return Array.from({ length: count }, (_, i) => {
      const hz = minHz + ((maxHz - minHz) * i) / (count - 1);
      // Resonant ferry horn peak around 140 Hz + harmonic texture
      const hornPeak = Math.exp(-Math.pow((hz - 140) / 14, 2)) * 88;
      const baseNoise = 14 + ((i * 37) % 13) + Math.exp(-Math.pow((hz - 195) / 22, 2)) * 18;
      const notchFactor = 1 - 0.86 * Math.exp(-Math.pow((hz - audioFreq) / (hasMk2 ? 15 : 10), 2));
      const rawAmp = Math.min(96, baseNoise + hornPeak);
      const filteredAmp = Math.max(4, rawAmp * notchFactor);
      const isHornZone = Math.abs(hz - 140) <= 16;
      return { hz, rawAmp, filteredAmp, isHornZone };
    });
  }, [audioFreq, hasMk2]);

  const notchCurvePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const hz = 60 + (180 * i) / 60;
      const x = (i / 60) * 600;
      const att = 0.85 * Math.exp(-Math.pow((hz - audioFreq) / (hasMk2 ? 15 : 10), 2));
      const y = 26 + att * 116;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [audioFreq, hasMk2]);

  const hexRows = useMemo(() => {
    const rows: { addr: number; bytes: string[] }[] = [];
    for (let addr = 0; addr < ALL_BYTES.length; addr += 16) {
      rows.push({ addr, bytes: ALL_BYTES.slice(addr, addr + 16) });
    }
    return rows;
  }, []);

  const decodedAudioText =
    "Buzina da Barca 21h20 + Sussurro limpo: 'TABELA_ZERO — COMPORTA 3 — 14 NOMES'.";
  const decodedHexText =
    "SOS::LIA_VIVA::FAROL_VELHO::NAO_CONFIE_NA_HELENA::SALT=BAIXADA14::PROCURA_TABELA_ZERO";

  function applyNotch() {
    const res = game.tuneEspectroAudio(audioFreq);
    setConsoleOut(res.message);
    if (res.ok) {
      voiceEngine.stopEspectro();
      if (game.settings.autoPlayVoice) {
        void voiceEngine.playClip("tape_lia_2122_clean", "Sussurro Limpo · Lia Vidal", {
          auto: true,
        });
      }
    }
    update();
  }

  function extractHex() {
    if (farolDiscovered) game.unlockedServers.add("farol-tx.sb");
    const res = game.sliceEspectroHex(hexOffset);
    setConsoleOut(res.message);
    if (res.ok && game.settings.autoPlayVoice) {
      void voiceEngine.playClip("tape_farol_sos", "SOS Decodificado · Farol Velho", {
        auto: true,
      });
    }
    update();
  }

  function pinFinding(id: string, title: string, source: string, excerpt: string) {
    game.pinCard({ id, title, source, excerpt, category: "log" });
    update();
    showPin(id);
  }

  return (
    <div className="noir-app espectro-app dark-surface">
      <div className="esp-chassis-bar">
        <div className="tool-topbar-group">
          <span className="esp-stencil">ESPECTRO-4B</span>
          <span className="esp-led-badge">{hasMk2 ? "MK.II · 15 Hz" : "STD · 5 Hz"}</span>
        </div>
        <div className="seg-toggle esp-seg" role="tablist" aria-label="Amostra carregada">
          <button
            type="button"
            role="tab"
            aria-selected={sample === "audio"}
            className={sample === "audio" ? "active" : ""}
            onClick={() => setSample("audio")}
          >
            transcricao-audio-lia.txt {audioSolved ? "✓" : ""}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sample === "hex"}
            className={sample === "hex" ? "active" : ""}
            onClick={() => setSample("hex")}
          >
            farol-telemetria.bin {hexSolved ? "✓" : ""}
          </button>
        </div>
      </div>

      {sample === "audio" ? (
        <div className="esp-body">
          <div className="esp-meter-deck">
            <div className="esp-led-screen">
              <span>Filtro</span>
              <strong>{audioFreq} <em>Hz</em></strong>
            </div>
            <div className="esp-led-screen">
              <span>Clareza</span>
              <strong className={lockedOn || audioSolved ? "crt-ok" : "crt-warn"}>
                {audioSolved ? "100" : clarity} <em>%</em>
              </strong>
            </div>
            <div className="esp-led-screen">
              <span>Tolerância</span>
              <strong>±{tol} <em>Hz</em></strong>
            </div>
            <div className="esp-led-screen">
              <span>Sinal</span>
              <strong className={audioSolved ? "crt-ok" : lockedOn ? "crt-hi" : "t-muted"}>
                {audioSolved ? "LIMPO" : lockedOn ? "LOCK" : "RUÍDO"}
              </strong>
            </div>
          </div>

          <div className="esp-scope-box">
            <div className="esp-legend">
              <span>Espectro de áudio</span>
              <span className="crt-ok">Filtro em {audioFreq} Hz</span>
            </div>
            <svg viewBox="0 0 600 170" className="esp-svg" aria-label="Espectrograma FFT de áudio">
              <rect width="600" height="170" fill="#080b07" />
              {[
                [26, "0dB"],
                [66, "-18"],
                [106, "-36"],
                [144, "-48"],
              ].map(([y, lbl]) => (
                <g key={String(y)}>
                  <line x1="34" y1={Number(y)} x2="594" y2={Number(y)} stroke="#283524" strokeWidth="1" />
                  <text x="6" y={Number(y) + 3} fill="#97ac90" fontSize="8.5" fontFamily="ui-monospace, monospace">
                    {lbl}
                  </text>
                </g>
              ))}
              <line x1={36 + (audioFreq - 60) * 556 / 180} x2={36 + (audioFreq - 60) * 556 / 180}
                y1="8" y2="144" stroke="#c2ffcc" strokeDasharray="2 2" />
              {spectrumBars.map((bar, i) => {
                const bw = 556 / spectrumBars.length;
                const x = 36 + i * bw + 1.5;
                const rawH = (bar.rawAmp / 100) * 118;
                const fltH = (bar.filteredAmp / 100) * 118;
                return (
                  <g key={i}>
                    <rect
                      x={x}
                      y={144 - rawH}
                      width={bw - 3}
                      height={rawH}
                      fill="#ffffff12"
                    />
                    <rect
                      x={x}
                      y={144 - fltH}
                      width={bw - 3}
                      height={fltH}
                      fill={
                        bar.isHornZone
                          ? bar.filteredAmp < 34
                            ? "#63e28b"
                            : "#e8634f"
                          : "#f5a623"
                      }
                      opacity="0.88"
                    />
                  </g>
                );
              })}
              <path
                d={notchCurvePath}
                transform="translate(34, 0) scale(0.933, 1)"
                fill="none"
                stroke="#63e28b"
                strokeWidth="1.8"
                strokeDasharray="4 3"
              />
              {[60, 100, 140, 180, 220, 240].map((hz) => {
                const x = 36 + ((hz - 60) / 180) * 556;
                return (
                  <text
                    key={hz}
                    x={Math.min(568, Math.max(36, x - 12))}
                    y={161}
                    fill={hz === 140 ? "#f5a623" : "#97ac90"}
                    fontSize="9.5"
                    fontFamily="ui-monospace, monospace"
                  >
                    {hz}Hz
                  </text>
                );
              })}
            </svg>
          </div>

          <div className="esp-audio-deck">
            <button
              type="button"
              className={"esp-step-btn esp-listen-btn" + (voiceSnap.espectroPlaying ? " active" : "")}
              onClick={() => {
                if (voiceSnap.espectroPlaying) {
                  voiceEngine.stopEspectro();
                } else {
                  void voiceEngine.playEspectroSample(audioFreq, false);
                }
              }}
            >
              <Icon app={voiceSnap.espectroPlaying ? "parar" : "tocar"} />
              {voiceSnap.espectroPlaying
                ? `Parar escuta (${audioFreq} Hz)`
                : "Ouvir fita com filtro ao vivo"}
            </button>
            <small className="muted-note">
              Arraste o controle até 140 Hz enquanto ouve para cancelar a buzina da barca.
            </small>
          </div>

          <div className="esp-controls">
            <label htmlFor="espectro-freq">Sintonia do filtro rejeita-faixa (60–240 Hz)</label>
            <div className="esp-slider-bar">
              <button
                type="button"
                className="esp-step-btn"
                onClick={() => setFreqAndAudio(audioFreq - 5)}
              >
                -5 Hz
              </button>
              <input
                id="espectro-freq"
                type="range"
                min={60}
                max={240}
                step={5}
                value={audioFreq}
                onChange={(e) => setFreqAndAudio(Number(e.target.value))}
              />
              <button
                type="button"
                className="esp-step-btn"
                onClick={() => setFreqAndAudio(audioFreq + 5)}
              >
                +5 Hz
              </button>
              <button type="button" className="esp-apply-btn" onClick={applyNotch}>
                Aplicar Filtro Notch ({audioFreq} Hz)
              </button>
            </div>
          </div>

          {audioSolved && (
            <div className="esp-result-box esp-result-stack">
              <AudioMessageCard
                clipId="tape_lia_2122_clean"
                title="Sussurro Isolado · Lia Vidal (21h22)"
                speakerColor="#6cb4d8"
                transcript="Tabela zero. Comporta três. Quatorze nomes. Não confia na Helena."
              />
              <div className="esp-result-row">
                <div>
                  <span className="crt-ok mono-cell">FAIXA LIMPA · 21h22</span>
                  <p>{decodedAudioText}</p>
                </div>
                <button
                  type="button"
                  className="esp-step-btn"
                  onClick={() =>
                    pinFinding(
                      "espectro_audio_lia",
                      "Áudio de Lia (Filtro 140Hz)",
                      "estacao-local / Espectro",
                      decodedAudioText,
                    )
                  }
                >
                  Fixar no Mural
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="esp-body">
          {!farolDiscovered ? (
            <div className="esp-empty">
              <h3>Pacote binário não carregado</h3>
              <p>
                Descubra <code>clima-farol.sb</code> no Navegador ou mapeie <code>farol-tx.sb</code> no
                NetMap para carregar o dump <code>farol-telemetria.bin</code> (149 bytes).
              </p>
            </div>
          ) : (
            <>
              <div className="esp-meter-deck">
                <div className="esp-led-screen">
                  <span>Arquivo</span>
                  <strong className="esp-small-strong">farol-telemetria.bin</strong>
                </div>
                <div className="esp-led-screen">
                  <span>Tamanho</span>
                  <strong>149 <em>B</em></strong>
                </div>
                <div className="esp-led-screen">
                  <span>Posição</span>
                  <strong className="crt-warn">
                    0x{hexOffset.toString(16).padStart(2, "0").toUpperCase()}
                  </strong>
                </div>
                <div className="esp-led-screen">
                  <span>Estado</span>
                  <strong className={hexSolved ? "crt-ok" : "t-muted"}>
                    {hexSolved ? "EXTRAÍDO" : "BRUTO"}
                  </strong>
                </div>
              </div>

              <div className="hex-table-wrap" aria-label="Visualizador hexadecimal">
                <table className="hex-table">
                  <thead>
                    <tr>
                      <th>Offset</th>
                      <th className="hex-col-hdr">
                        {Array.from({ length: 16 }, (_, i) => (
                          <span key={i} className={i === 8 ? "hex-gap" : ""}>
                            {i.toString(16).toUpperCase().padStart(2, "0")}
                          </span>
                        ))}
                      </th>
                      <th>ASCII</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hexRows.map((row) => {
                      const inSelected = row.addr >= hexOffset && row.addr < hexOffset + 96;
                      const isPayload = row.addr >= 0x40;
                      const ascii = hexSolved
                        ? row.bytes.map(safeAsciiByte).join("")
                        : isPayload
                          ? row.bytes.map(() => "·").join("")
                          : row.bytes
                              .map((b) => {
                                const code = parseInt(b, 16);
                                return code >= 0x41 && code <= 0x5a ? String.fromCharCode(code) : ".";
                              })
                              .join("");
                      return (
                        <tr
                          key={row.addr}
                          className={
                            (row.addr === hexOffset ? "cursor-row " : "") +
                            (inSelected ? "slice-row " : "") +
                            (isPayload ? "payload-row" : "header-row")
                          }
                          onClick={() => setHexOffset(Math.min(96, row.addr))}
                        >
                          <td className="hex-addr">
                            0x{row.addr.toString(16).padStart(4, "0").toUpperCase()}
                          </td>
                          <td className="hex-bytes">
                            {row.bytes.map((b, bi) => {
                              const abs = row.addr + bi;
                              const isHit = abs >= hexOffset && abs < hexOffset + 85;
                              return (
                                <span
                                  key={bi}
                                  className={
                                    (bi === 8 ? "hex-gap " : "") +
                                    (isHit ? "hex-hi " : "") +
                                    (abs === 0x40 ? "hex-boundary" : "")
                                  }
                                >
                                  {b}
                                </span>
                              );
                            })}
                          </td>
                          <td className="hex-ascii">{ascii}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="esp-controls">
                <label htmlFor="espectro-offset">
                  Deslocamento inicial: 0x{hexOffset.toString(16).padStart(2, "0").toUpperCase()} ({hexOffset} bytes) —{" "}
                  {hexOffset < 0x40
                    ? "[CABEÇALHO METEOROLÓGICO BINÁRIO]"
                    : hexOffset === 0x40
                      ? "[QUADRO ASCII ALINHADO · 85 BYTES]"
                      : "[QUADRO TRUNCADO]"}
                </label>
                <div className="esp-slider-bar">
                  <input
                    id="espectro-offset"
                    type="range"
                    min={0}
                    max={96}
                    step={8}
                    value={hexOffset}
                    onChange={(e) => setHexOffset(Number(e.target.value))}
                  />
                  <button type="button" className="btn-accent" onClick={extractHex}>
                    Extrair ASCII a partir de 0x{hexOffset.toString(16).padStart(2, "0").toUpperCase()}
                  </button>
                </div>
              </div>

              {hexSolved && (
                <div className="esp-result-box esp-result-stack">
                  <AudioMessageCard
                    clipId="tape_farol_sos"
                    title="SOS Decodificado · Lia Vidal (Farol Velho)"
                    speakerColor="#6cb4d8"
                    transcript="Aqui é Lia Vidal no Farol Velho. Joana me tirou do Cais quatro. A draga Maré nove está varrendo o canal atrás do meu sinal. A chave do cofre é BAIXADA quatorze."
                  />
                  <div className="esp-result-row">
                    <div>
                      <span className="t-ok mono-cell">QUADRO EXTRAÍDO · OFFSET 0x40 (85 BYTES)</span>
                      <code className="esp-decoded">{decodedHexText}</code>
                    </div>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() =>
                        pinFinding(
                          "card_lia_sos",
                          "SOS DECODIFICADO · LIA VIVA!",
                          "farol-tx.sb / Espectro",
                          decodedHexText,
                        )
                      }
                    >
                      Ver no Mural
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {consoleOut && (
        <div className="tool-console-pane" role="status" aria-live="polite">
          <div className={audioSolved || hexSolved ? "t-ok" : "t-warn"}>
            <RichText text={consoleOut} />
          </div>
        </div>
      )}
    </div>
  );
}
