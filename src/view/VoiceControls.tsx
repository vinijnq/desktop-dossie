import React, { useMemo, useSyncExternalStore } from "react";
import { Icon } from "./icons";
import { formatDuration, voiceEngine } from "./voice-engine";

export function useVoiceSnapshot() {
  return useSyncExternalStore(voiceEngine.subscribe, voiceEngine.getSnapshot);
}

/** Compact inline speaker/play/stop button for bubbles, monologue lines, flux entries, and cards. */
export function VoicePlayButton({
  clipId,
  label,
  compact = false,
  className = "",
  title,
}: {
  clipId: string;
  label?: string;
  compact?: boolean;
  className?: string;
  title?: string;
}) {
  const snap = useVoiceSnapshot();
  React.useEffect(() => {
    void voiceEngine.prepareClip(clipId);
  }, [clipId]);
  if (!voiceEngine.hasClip(clipId)) return null;

  const isActive = snap.activeId === clipId;
  const isPlaying = isActive && snap.playing;
  const dur = voiceEngine.getDuration(clipId);

  return (
    <button
      type="button"
      className={
        `voice-btn${compact ? " compact" : ""}${isPlaying ? " playing" : ""}` +
        (className ? ` ${className}` : "")
      }
      aria-label={isPlaying ? `Pausar áudio: ${label ?? clipId}` : `Ouvir áudio: ${label ?? clipId}`}
      aria-pressed={isPlaying}
      title={title ?? (isPlaying ? "Pausar voz" : `Ouvir${dur > 0 ? ` (${formatDuration(dur)})` : ""}`)}
      onClick={(e) => {
        e.stopPropagation();
        void voiceEngine.toggleClip(clipId, label ?? clipId);
      }}
    >
      {isPlaying ? (
        <span className="voice-eq" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : (
        <Icon app="tocar" />
      )}
      {!compact && (
        <span className="voice-btn-label">
          {isPlaying ? "Tocando" : dur > 0 ? formatDuration(dur) : "Ouvir"}
        </span>
      )}
    </button>
  );
}

/** Deterministic pseudo-waveform bar heights derived from clipId so every tape looks unique. */
function makeWaveform(seed: string, count = 28): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    const raw = Math.abs(h % 100);
    bars.push(22 + Math.round((raw / 100) * 76));
  }
  return bars;
}

/** Cassette / voice-note card with waveform scrub bar, speaker badge, and transcript toggle. */
export function AudioMessageCard({
  clipId,
  title,
  durationLabel,
  speakerColor,
  transcript,
  defaultExpanded = false,
}: {
  clipId: string;
  title: string;
  durationLabel?: string;
  speakerColor?: string;
  transcript?: string;
  defaultExpanded?: boolean;
}) {
  const snap = useVoiceSnapshot();
  const [showText, setShowText] = React.useState(defaultExpanded);
  const bars = useMemo(() => makeWaveform(clipId, 30), [clipId]);
  React.useEffect(() => {
    void voiceEngine.prepareClip(clipId);
  }, [clipId]);

  if (!voiceEngine.hasClip(clipId)) return null;

  const isActive = snap.activeId === clipId;
  const isPlaying = isActive && snap.playing;
  const totalSec = (isActive && snap.duration > 0 ? snap.duration : voiceEngine.getDuration(clipId)) || 0;
  const progress = isActive && totalSec > 0 ? Math.min(1, snap.currentTime / totalSec) : 0;
  const displayDur = totalSec > 0 ? formatDuration(totalSec) : durationLabel || "0:15";

  return (
    <div
      className={"audio-msg-card" + (isPlaying ? " playing" : "")}
      style={speakerColor ? ({ ["--audio-ink" as string]: speakerColor } as React.CSSProperties) : undefined}
    >
      <div className="audio-card-top">
        <span className="audio-card-kicker">
          <Icon app="microfone" />
          <strong>{title}</strong>
        </span>
        <span className="audio-card-time">
          {isActive ? `${formatDuration(snap.currentTime)} / ${displayDur}` : displayDur}
        </span>
      </div>

      <div className="audio-card-row">
        <button
          type="button"
          className={"audio-play-circle" + (isPlaying ? " active" : "")}
          aria-label={isPlaying ? `Pausar ${title}` : `Reproduzir ${title}`}
          onClick={() => void voiceEngine.toggleClip(clipId, title)}
        >
          <Icon app={isPlaying ? "parar" : "tocar"} />
        </button>

        <div
          className="audio-waveform"
          role="slider"
          tabIndex={0}
          aria-label={`Progresso de áudio: ${title}`}
          aria-valuemin={0}
          aria-valuemax={Math.round(totalSec || 100)}
          aria-valuenow={Math.round(isActive ? snap.currentTime : 0)}
          onClick={(e) => {
            if (!isActive) {
              void voiceEngine.playClip(clipId, title);
              return;
            }
            const rect = e.currentTarget.getBoundingClientRect();
            const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            voiceEngine.seek(frac * (totalSec || 1));
          }}
          onKeyDown={(e) => {
            if (!isActive) return;
            if (e.key === "ArrowRight") voiceEngine.seek(snap.currentTime + 2);
            if (e.key === "ArrowLeft") voiceEngine.seek(snap.currentTime - 2);
          }}
        >
          {bars.map((heightPct, idx) => {
            const barPos = (idx + 1) / bars.length;
            const filled = barPos <= progress;
            return (
              <span
                key={idx}
                className={"wf-bar" + (filled ? " filled" : "")}
                style={{ height: `${heightPct}%` }}
              />
            );
          })}
        </div>
      </div>

      {transcript && (
        <div className="audio-transcript-wrap">
          <button
            type="button"
            className="audio-transcript-toggle"
            aria-expanded={showText}
            onClick={() => setShowText((v) => !v)}
          >
            {showText ? "Ocultar transcrição" : "Ver transcrição"}
          </button>
          {showText && <p className="audio-transcript-text">{transcript}</p>}
        </div>
      )}
    </div>
  );
}

/** Persistent HUD chip displayed whenever a voice clip or monologue queue is active. */
export function NowPlayingChip() {
  const snap = useVoiceSnapshot();
  if (!snap.activeId || (!snap.playing && !snap.espectroPlaying)) {
    return null;
  }

  return (
    <div className="hud-now-playing" role="status" aria-live="polite">
      <span className="voice-eq active" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="hud-np-label" title={snap.label}>
        {snap.label || "Voz"}
        {snap.queueLength > 1 ? ` · ${snap.queueIndex + 1}/${snap.queueLength}` : ""}
      </span>
      <button
        type="button"
        className="hud-np-stop"
        aria-label="Parar reprodução de voz"
        onClick={() => voiceEngine.stop()}
      >
        <Icon app="parar" />
      </button>
    </div>
  );
}
