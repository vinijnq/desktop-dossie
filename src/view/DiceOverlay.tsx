import React, { useEffect, useState } from "react";
import { attributeMap, skillMap, type RollResult } from "../rpg/skills";
import { sound } from "./sound";

const pipCoords: Record<number, [number, number][]> = {
  1: [[18, 18]],
  2: [
    [10, 10],
    [26, 26],
  ],
  3: [
    [10, 10],
    [18, 18],
    [26, 26],
  ],
  4: [
    [10, 10],
    [26, 10],
    [10, 26],
    [26, 26],
  ],
  5: [
    [10, 10],
    [26, 10],
    [18, 18],
    [10, 26],
    [26, 26],
  ],
  6: [
    [10, 9],
    [26, 9],
    [10, 18],
    [26, 18],
    [10, 27],
    [26, 27],
  ],
};

function DieFace({ value, rolling }: { value: number; rolling: boolean }) {
  const pips = pipCoords[value] ?? pipCoords[1];
  return (
    <svg
      className={"die-svg" + (rolling ? " rolling" : "")}
      width="44"
      height="44"
      viewBox="0 0 36 36"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="2"
        fill="#ebe5d8"
        stroke="#2a241b"
        strokeWidth="1.5"
      />
      <rect
        x="4"
        y="4"
        width="28"
        height="28"
        rx="1"
        fill="none"
        stroke="#c99b5244"
        strokeWidth="1"
      />
      {pips.map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="2.7" fill="#181613" />
      ))}
    </svg>
  );
}

export function DiceOverlay({
  roll,
  onClose,
}: {
  roll: RollResult | null;
  onClose: () => void;
}) {
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState<[number, number]>([1, 1]);

  useEffect(() => {
    if (!roll) return;
    sound.playDiceRoll(roll.success);
    const reduced =
      typeof matchMedia !== "undefined" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setShown([roll.d1, roll.d2]);
      setStep(8);
      return;
    }
    setStep(0);
    let tick = 0;
    const id = window.setInterval(() => {
      tick += 1;
      if (tick >= 7) {
        clearInterval(id);
        setShown([roll.d1, roll.d2]);
        setStep(8);
      } else {
        setShown([((tick * 3) % 6) + 1, ((tick * 5) % 6) + 1]);
        setStep(tick);
      }
    }, 65);
    return () => clearInterval(id);
  }, [roll]);

  if (!roll) return null;
  const sdef = skillMap[roll.skill];
  const color = attributeMap[sdef.attribute].color;
  const done = step >= 8;
  const modSum = roll.modifiers.reduce((s, m) => s + m.value, 0);

  return (
    <div
      className="dice-toast dark-surface"
      role="status"
      aria-live="polite"
      style={{ ["--roll-ink" as string]: color }}
    >
      <div className="title">
        <span className="title-text" style={{ color }}>{sdef.name}: teste 2d6</span>
        <div className="controls">
          <button type="button" className="close" onClick={onClose} aria-label="Fechar rolagem">
            <svg width="10" height="10" viewBox="0 0 10 10">
              <path d="M.5 .5l9 9M9.5 .5l-9 9" stroke="currentColor" />
            </svg>
          </button>
        </div>
      </div>
      <div className="dice-body">
        <div className="dice-row">
          <DieFace value={shown[0]} rolling={!done} />
          <span className="dice-op">+</span>
          <DieFace value={shown[1]} rolling={!done} />
          <span className="dice-math">
            + {roll.skillValue}
            {modSum !== 0 ? (modSum > 0 ? ` + ${modSum}` : ` − ${Math.abs(modSum)}`) : ""}
          </span>
          <span className="dice-eq">=</span>
          <strong className={"dice-total " + (done ? (roll.success ? "ok" : "fail") : "")}>
            {done ? roll.total : "?"}
          </strong>
          <small className="dice-target">/ {roll.target}</small>
        </div>
        {done && (
          <div className={"dice-verdict " + (roll.success ? "ok" : "fail")}>
            {roll.outcome === "critico"
              ? "ACERTO CRÍTICO (6 + 6)"
              : roll.outcome === "desastre"
                ? "OLHOS DE COBRA (1 + 1) — DESASTRE"
                : roll.success
                  ? "TESTE VENCIDO"
                  : "FALHA NO TESTE"}
          </div>
        )}
      </div>
    </div>
  );
}
