import React from "react";
export const apps = [
  "Contrato",
  "Mensagens",
  "Mural",
  "Máquinas",
  "Arquivos",
  "Terminal",
  "Processos",
  "Logs",
] as const;
export type App = (typeof apps)[number];
const shapes = {
  Contrato: (
    <>
      <path fill="#ffe096" d="M6 4h21l7 8v24H6z" />
      <path fill="#fbad60" d="M26 4v10h8" />
      <path d="M12 13h8m-8 6h15m-15 5h9" />
      <circle fill="#ff7871" cx="28" cy="30" r="7" />
    </>
  ),
  Mensagens: (
    <>
      <path
        fill="#81dafa"
        d="M13 5h14a10 10 0 0 1 10 10v7a10 10 0 0 1-10 10h-9L8 38v-8q-5-2-5-8v-7A10 10 0 0 1 13 5z"
      />
      <path strokeWidth="4" d="M12 19h.2m7.8 0h.2m7.8 0h.2" />
    </>
  ),
  Mural: (
    <>
      <rect x="4" y="6" width="32" height="29" rx="4" fill="#fe927d" />
      <path fill="#fff5dd" d="M9 13l10-2 2 14-10 2zm16 5 8 2-3 11-8-2z" />
      <path d="M15 10v4m14 3v4" />
    </>
  ),
  Máquinas: (
    <>
      <rect x="2" y="4" width="36" height="26" rx="4" fill="#b6a1ff" />
      <path d="M9 11h22v12H9z" fill="#484c85" />
      <path stroke="#b6a1ff" strokeWidth="3" d="M20 31v5m-8 0h16" />
      <path stroke="white" d="M13 15h6" />
    </>
  ),
  Arquivos: (
    <>
      <path d="M3 10a4 4 0 0 1 4-4h10l5 6h12v21H3z" fill="#e18b35" />
      <path fill="#fff6db" d="M7 13h25v15H7z" />
      <path fill="#ffcd66" d="M3 16h35l-4 18H3z" />
    </>
  ),
  Terminal: (
    <>
      <rect
        x="2"
        y="4"
        width="36"
        height="32"
        rx="6"
        fill="#253449"
        stroke="#94b1c6"
      />
      <path stroke="#92f7d6" strokeWidth="3" d="M10 14l6 6-6 6m10 0h9" />
    </>
  ),
  Processos: (
    <>
      <rect x="3" y="4" width="34" height="32" rx="7" fill="#76dfbe" />
      <path strokeWidth="2.7" d="M7 21h6l4-10 6 18 4-10h6" />
    </>
  ),
  Logs: (
    <>
      <rect x="5" y="4" width="30" height="33" rx="4" fill="#b1c9ff" />
      <path d="M11 13h1m5 0h12m-18 7h1m5 0h12m-18 7h1m5 0h8" />
    </>
  ),
};
// Offsets in artwork units only. The screen and bubble carry most of
// their weight above the thin foot and the tail. The folder is bottom-heavy.
const opticalShift: Partial<Record<App, string>> = {
  Máquinas: "translate(0 1)",
  Mensagens: "translate(0 1)",
  Arquivos: "translate(0 -1)",
};
export function Icon({ app }: { app: App }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      width="24"
      height="24"
      fill="none"
      stroke="#1c233c"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g transform={opticalShift[app]}>{shapes[app]}</g>
    </svg>
  );
}
export function Waves() {
  return (
    <svg
      width="30"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      aria-hidden="true"
    >
      {[5, 11, 17].map((y) => (
        <path key={y} d={`M1 ${y}q7-6 14 0t14 0`} />
      ))}
    </svg>
  );
}
