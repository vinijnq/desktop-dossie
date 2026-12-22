import React from "react";
import type { Game } from "../kernel";

type Props = { game: Game; update: () => void };

export function FontSizeButton({ game, update }: Props) {
  return (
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
  );
}

export function AudioSettings({ game, update }: Props) {
  return (
    <div className="settings-grid">
      {(
        [
          ["sfxVol", "Efeitos sonoros"],
          ["rainVol", "Chuva e porto"],
          ["voiceVol", "Vozes e narração"],
        ] as const
      ).map(([setting, label]) => (
        <label className="slider-row" key={setting}>
          <span>{label} ({Math.round(game.settings[setting] * 100)}%)</span>
          <input
            type="range"
            min={0}
            max={1}
            step={setting === "voiceVol" ? 0.05 : 0.1}
            value={game.settings[setting]}
            onChange={(e) => {
              game.settings[setting] = Number(e.target.value);
              update();
            }}
          />
        </label>
      ))}
      <div className="slider-row voice-auto-row">
        <span>Reprodução automática</span>
        <button
          type="button"
          className={game.settings.autoPlayVoice ? "btn-mini active" : "btn-mini"}
          aria-pressed={game.settings.autoPlayVoice}
          onClick={() => {
            game.settings.autoPlayVoice = !game.settings.autoPlayVoice;
            update();
          }}
        >
          {game.settings.autoPlayVoice ? "Ligada" : "Desligada"}
        </button>
      </div>
      <p className="muted-note voice-badge-note">
        Vozes pré-gravadas em português (100% offline · sem chamadas de rede).
      </p>
    </div>
  );
}
