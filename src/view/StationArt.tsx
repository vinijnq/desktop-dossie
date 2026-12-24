import React from "react";
import type { ArchetypeId } from "../kernel";
import type { App } from "./icons";

// Objects from the four investigators' working lives, drawn at the scale of
// the profile list. Keep their silhouettes clear against either selection.
const objects: Record<ArchetypeId, React.ReactNode> = {
  forense: (
    <>
      <g transform="rotate(-13 23 25)">
        <path fill="#bd9661" d="M7 9h11l3 4h16v29H7z" />
        <path fill="#f3e7c9" d="M10 6h24v30H10z" />
        <path stroke="#697580" d="M14 11h12m-12 4h16m-16 4h16m-16 4h16" />
        <path fill="#ddb46d" d="M5 21h34l-2 21H7z" />
        <path stroke="#ffe2a1" d="M6 23h31" />
      </g>
      <path strokeWidth="5" d="m30 30 12 13" />
      <path stroke="#cd8d55" strokeWidth="3" d="m33 33 9 10" />
      <circle cx="25" cy="24" r="11" fill="#ecce8c" />
      <circle cx="25" cy="24" r="8" fill="#568391" />
      <path stroke="#d7f8ff" strokeWidth="2" d="M20 24q0-5 5-5" />
    </>
  ),
  fantasma: (
    <>
      <path fill="#7b92a8" d="M5 7h33l5 5v19l-6 5H5z" />
      <rect x="5" y="7" width="33" height="29" rx="3" fill="#bccbd3" />
      <rect x="9" y="11" width="25" height="18" rx="3" fill="#102b3c" />
      <path stroke="#81e2c1" strokeWidth="2" d="m14 16 4 4-4 4m7 0h6" />
      <path d="M10 32h6m2 0h2" /><path stroke="#128475" d="M30 32h2" />
      <path fill="#889db2" d="M9 36h27l5 7H3z" />
      <path stroke="#d8e7ec" d="M10 38h24m-27 3h29" strokeDasharray="2 2" />
    </>
  ),
  camaleao: (
    <>
      <g transform="rotate(-19 18 22)">
        <path fill="#ca8375" d="M5 5q13 5 25 0v14q0 10-12 16Q5 29 5 19Z" />
        <path fill="#542d3d" d="M8 13q6 0 8 5-6 0-8-5m11 5q2-5 8-5-2 5-8 5M11 27q6-10 13 0-6-4-13 0" />
      </g>
      <g transform="rotate(17 31 28)">
        <path fill="#f4d6a0" d="M18 13q12 5 25 0v14q0 10-13 17-12-7-12-17Z" />
        <path fill="#c79369" stroke="none" d="M30 17q7 1 12-3v13q0 10-12 16l2-12-4-1z" />
        <path fill="#183143" d="M21 24q3-6 7 0-4 2-7 0m12 0q4-6 7 0-4 2-7 0M24 31q6 4 13 0-6 13-13 0" />
      </g>
    </>
  ),
  quebrado: (
    <g transform="rotate(12 24 24)">
      <path fill="#778598" d="M12 3h28v41H12z" />
      <path fill="#c3cbd0" d="M9 3h28v41H9z" />
      <path d="M13 7h14m-14 3h14m-14 3h14" />
      <circle cx="32" cy="10" r="2" fill="#e75f53" />
      <path fill="#27394a" d="M12 17h22v17H12z" />
      <path fill="#ebc68a" d="M14 19h18v10H14z" />
      <circle cx="18" cy="24" r="2" fill="#647485" />
      <circle cx="28" cy="24" r="2" fill="#647485" />
      <path strokeWidth="3" d="M14 39h2m4 0h2m4 0h2m4 0h1" />
    </g>
  ),
};

export function ProfileArt({ id }: { id: ArchetypeId }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" width="44" height="44"
      fill="none" stroke="#071527" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
      {objects[id]}
    </svg>
  );
}

const apps: Record<App, React.ReactNode> = {
  Contrato: <>
    <path fill="#eee4cd" d="M5 2h10l4 4v16H5z" />
    <path fill="#ad9976" d="M14 2v5h5" />
    <path stroke="#7d796e" d="M8 10h8m-8 3h6m-6 3h3" />
    <circle fill="#e66b4d" cx="17" cy="17" r="4" />
  </>,
  Mensagens: <>
    <rect fill="#e0edf4" x="1" y="4" width="22" height="16" rx="2" />
    <path fill="#8bbadf" d="m2 19 10-9 10 9" />
    <path fill="#f7f9fa" d="m2 5 10 9 10-9" />
  </>,
  Navegador: <>
    <circle cx="12" cy="12" r="10" fill="#579fdf" stroke="#cfeaff" />
    <path stroke="#a6d7f8" d="M4 12h16m-8-8v16" />
    <path fill="#f7f2e5" d="m5 19 5-9 4 4z" />
    <path fill="#f27968" d="m19 5-5 9-4-4z" />
  </>,
  Arquivos: <>
    <path fill="#c69446" d="M1 4h8l3 3h10v13H1z" />
    <path fill="#ffeac1" d="M3 8h17v10H3z" />
    <path fill="#f4c16a" d="M3 10h20l-2 10H1z" />
  </>,
  Terminal: <>
    <rect fill="#101b26" stroke="#90a5b3" x="1.5" y="3.5" width="21" height="17" rx="2" />
    <path stroke="#90a5b3" d="M2 7h20" />
    <path stroke="#92e6bd" strokeWidth="1.8" d="m6 10 3 3-3 3m6 0h5" />
  </>,
  NetMap: <>
    <path stroke="#a8c6d9" strokeWidth="2" d="M5 18 12 5l7 13z" />
    <g fill="#6dd2ce"><circle cx="5" cy="18" r="4" /><circle cx="12" cy="5" r="4" /><circle cx="19" cy="18" r="4" /></g>
  </>,
  Bicos: <>
    <path stroke="#edc4a0" strokeWidth="2" d="M8 6V3h8v3" />
    <rect fill="#b56c4c" x="1" y="6" width="22" height="15" rx="2" />
    <path fill="#d79165" d="M1 6h22v7H1z" />
    <path fill="#fbd581" d="M10 11h4v5h-4z" />
  </>,
  Loja: <>
    <path fill="#83c4ae" d="M4 8h16l2 14H2z" />
    <path stroke="#bce9d9" strokeWidth="2" d="M8 10V6a4 4 0 0 1 8 0v4" />
    <path stroke="#305c54" d="M9 16h6m-3-3v6" />
  </>,
  "Ficha RPG": <>
    <path fill="#ac99d9" d="m12 1 10 6v11l-10 5-10-5V7z" />
    <path fill="#d9cef6" d="m12 5 7 11H5z" />
    <path d="m2 7 10-2 10 2m-10 9v7" />
  </>,
  Mural: <>
    <path fill="#ca9661" d="M1 3h22v18H1z" />
    <path fill="#ffedb7" d="m4 6 7 1-1 9-7-1zm10 4 7-1v9h-7z" />
    <path stroke="#c25240" strokeWidth="2" d="m7 8 10 4" />
  </>,
  Comparador: <path fill="#c0cbe0" d="M2 3h9v18H2zm11 0h9v18h-9zM4 8h5m-5 5h5m6-5h5m-5 8h5" />,
  Espectro: <path stroke="#a1d792" strokeWidth="2" d="M1 12h4l3-9 4 18 4-14 3 5h4" />,
  Traço: <>
    <path stroke="#aec7d6" strokeWidth="2" d="M2 6h20M2 12h20M2 18h20" />
    <path fill="#72aee4" d="M6 3h4v6H6zm8 6h4v6h-4zm-6 6h4v6H8z" />
  </>,
  Clonador: <>
    <rect x="5" y="1" width="14" height="22" rx="3" fill="#e3bd75" />
    <path fill="#304761" d="M7 4h10v13H7zM11 20h2" />
  </>,
  "Acesso Remoto": <>
    <rect fill="#b9c9d8" x="1" y="3" width="17" height="13" rx="2" />
    <path fill="#24555c" d="M3 5h13v9H3z" />
    <path fill="#b9c9d8" d="M7 16h5l1 4H6z" />
    <rect fill="#8a4c7d" x="13" y="8" width="10" height="15" rx="2" />
    <path fill="#f7eff5" d="M15 10h6v9h-6z" />
  </>,
  Correio: <>
    <rect fill="#dfe6ea" x="1" y="5" width="22" height="15" rx="1" />
    <path fill="#aebdc6" d="m1 5 11 9 11-9z" />
    <circle fill="#cf5249" cx="17" cy="16" r="4.5" />
    <path stroke="#ffe1dc" d="M15.5 16h3" />
  </>,
};

export function AppIcon({ app }: { app: App }) {
  return (
    <svg className="app-icon" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"
      fill="none" stroke="#122237" strokeLinejoin="round">
      {apps[app]}
    </svg>
  );
}

// A text note on the desktop.
export function NoteArt() {
  return (
    <svg className="app-icon" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"
      fill="none" stroke="#122237" strokeLinejoin="round">
      <path fill="#f7de88" d="M4 2h16v14l-6 6H4z" />
      <path fill="#d9b44f" d="M14 22v-6h6" />
      <path stroke="#8d7633" d="M7 7h10M7 10.5h10M7 14h5" />
    </svg>
  );
}

// The waves converge on the eye as the investigator internalizes an idea.
export function ThoughtArt({ progress }: { progress: number }) {
  return (
    <svg className="thought-art" viewBox="0 0 460 120" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(230 60) scale(${side} 1)`}>
            {Array.from({ length: 11 }, (_, i) => (
              <path
                key={i}
                d={`M${83 + i * 1.5} ${(i - 5) * 5}
                    C139 ${-44 + i * 5} 145 ${6 + i * 4} 190 ${-6 + i}
                    Q204 ${-10 + i} ${218 - i} ${-9 + i}`}
                strokeWidth=".85"
                opacity={0.4 + i * 0.055}
              />
            ))}
          </g>
        ))}
        <circle cx="230" cy="60" r="56" strokeDasharray="1 4" />
        <circle cx="230" cy="60" r="49" opacity=".45" />
        <path d="M157 60Q230 -12 303 60Q230 132 157 60Z" strokeWidth="2" fill="#141f30" />
        <path d="M163 54Q230 -16 297 54M163 66Q230 136 297 66" />
        <circle cx="230" cy="60" r="32" />
        <circle cx="230" cy="60" r="25" strokeDasharray="1 2" strokeWidth="11" />
        <circle cx="230" cy="60" r="17" fill="#080e17" />
        <circle cx="224" cy="54" r="5" fill="currentColor" />
        <circle
          cx="230" cy="60" r="49" stroke="var(--accent)" strokeWidth="3"
          pathLength={1} strokeDasharray={`${progress} 1`} transform="rotate(-90 230 60)"
        />
      </g>
    </svg>
  );
}
