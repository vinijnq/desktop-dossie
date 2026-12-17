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
  "Laboratório",
] as const;
export type App = (typeof apps)[number];
const paths = {
  Contrato: "M5 2.5H14L19 7.5V21.5H5ZM14 3V8H19M9 12H15M9 16H13",
  Mensagens: "M2.5 5H21.5V19H2.5ZM3 6L12 13L21 6M3 18L9 11M21 18L15 11",
  Mural:
    "M3 4H21V18H3ZM8 21L10 18M16 21L14 18M7 8H11V13H7ZM14.5 8H17M14.5 11H17",
  Máquinas: "M2 4H22V17H2ZM8 21H16M12 17V21",
  Arquivos:
    "M2 6Q2 4 4 4H9L11.5 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18ZM2 10H22",
  Terminal: "M2 4H22V20H2ZM6 9L9.5 12L6 15M12 15H17",
  Processos: "M3 20V13H7V20ZM10 20V4H14V20ZM17 20V9H21V20Z",
  Logs: "M4 4H20V20H4ZM8 8H8.3M11 8H16M8 12H8.3M11 12H16M8 16H8.3M11 16H16",
  Laboratório: "M9 3H15M10 3V9L4.5 18.5Q3.7 21 6.5 21H17.5Q20.3 21 19.5 18.5L14 9V3M7.5 15H16.5M10 18H10.5",
  painel: "M3 4H21V20H3ZM14 4V20",
  busca: "M16.5 10A6.5 6.5 0 1 1 3.5 10A6.5 6.5 0 1 1 16.5 10M15 15L21 21",
  cadeado: "M5 10H19V21H5ZM8 10V7A4 4 0 1 1 16 7V10",
  anexo:
    "M8 12L15 5A4 4 0 0 1 21 11L12 20A6 6 0 0 1 3.5 11.5L12 3M17 9L9 17A2 2 0 0 1 6 14L13 7",
};
export function Icon({ app }: { app: keyof typeof paths }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[app]} />
    </svg>
  );
}
export function Waves() {
  return (
    <svg
      width="22"
      height="20"
      viewBox="0 0 24 22"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M1 9L12 3L23 9M1 13L12 7L23 13M1 17L12 11L23 17M1 21L12 15L23 21" />
    </svg>
  );
}
