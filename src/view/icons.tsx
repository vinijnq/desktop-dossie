import React from "react";

export const baseApps = [
  "Contrato",
  "Mensagens",
  "Navegador",
  "Arquivos",
  "Terminal",
  "NetMap",
  "Bicos",
  "Loja",
  "Ficha RPG",
  "Mural",
  "Acesso Remoto",
] as const;

export const toolApps = [
  "Comparador",
  "Espectro",
  "Traço",
  "Clonador",
  "Correio",
] as const;

export const apps = [...baseApps, ...toolApps] as const;

export type App = (typeof apps)[number];

const paths = {
  mais: "M5 12h.1M12 12h.1M19 12h.1",
  seta: "M6 9l6 6 6-6",
  sobe: "M6 15l6-6 6 6",
  marca: "M5 12l4 4L19 6",
  fixar: "M9 3h6l-1 7 4 4v1H6v-1l4-4zM12 15v6",
  chuva: "M6 14a5 5 0 0 1 0-10 7 7 0 0 1 12 4 3 3 0 0 1 0 6H6M8 17l-1 3m6-3-1 3m6-3-1 3",
  painel: "M3 4h18v16H3zM15 4v16",
  enviar: "M3 4l18 8-18 8 3-8zM6 12h15",
  celular: "M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2zM11 18h2",
  relogio: "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18ZM12 7v5l3 2",
  nota: "M4 5h16v10l-5 5H4zM15 20v-5h5M8 10h8",
  passo: "M5 6l6 6-6 6m8-12 6 6-6 6",
  voltar: "M15 18l-6-6 6-6",
  avancar: "M9 18l6-6-6-6",
  recarregar: "M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4",
  codigo: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  fechar: "M6 6l12 12M18 6l-12 12",
  maisJanela: "M12 5v14M5 12h14",
  escudo: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z",
  arquivoWeb: "M4 19h16M5 16l2-7m4 7V6m4 10V9m4 7l1-5M3 5h18",
  Contrato: "M5 2.5H14L19 7.5V21.5H5ZM14 3V8H19M9 12H15M9 16H13",
  Mensagens: "M2.5 5H21.5V19H2.5ZM3 6L12 13L21 6M3 18L9 11M21 18L15 11",
  Navegador: "M12 2.5A9.5 9.5 0 1 0 12 21.5A9.5 9.5 0 1 0 12 2.5ZM2.5 12H21.5M12 2.5C15 6 15 18 12 21.5M12 2.5C9 6 9 18 12 21.5",
  Arquivos: "M2 6Q2 4 4 4H9L11.5 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18ZM2 10H22",
  Terminal: "M2 4H22V20H2ZM6 9L9.5 12L6 15M12 15H17",
  NetMap: "M12 5a2.5 2.5 0 1 0 0 .01ZM5 17a2.5 2.5 0 1 0 0 .01ZM19 17a2.5 2.5 0 1 0 0 .01ZM10.7 7.1L6.3 14.9M13.3 7.1L17.7 14.9M7.5 17h9",
  Comparador: "M3 4h8v16H3ZM13 4h8v16h-8ZM5.5 9h3M5.5 13h3M15.5 9h3M15.5 13h3",
  Espectro: "M3 12h3l2-6 3 12 3-10 2 7 2-3h3",
  "Traço": "M3 8h18M3 16h18M8 5v6M16 13v6M12 10v4",
  Clonador: "M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 8h6M9 12h6M12 16h.01",
  Bicos: "M4 6H20V20H4ZM8 6V4H16V6M8 12H16M8 16H13",
  Loja: "M3 7H21L19 19H5ZM7 7V5A5 5 0 0 1 17 5V7",
  "Ficha RPG": "M12 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM4 20c0-4 3.5-6.5 8-6.5s8 2.5 8 6.5",
  Mural: "M3 4H21V18H3ZM8 21L10 18M16 21L14 18M7 8H11V13H7ZM14.5 8H17M14.5 11H17",
  "Acesso Remoto": "M2 4H17V9M2 4V16H11M6 20H11M9 16V20M14 9H22V21H14ZM17 18H19",
  Correio: "M2.5 5H21.5V19H2.5ZM3 6L12 13L21 6M8 16H16",
  sino: "M6 17V11a6 6 0 0 1 12 0v6l2 2H4ZM10 22h4",
  coracao: "M12 20.5C4 15 2.5 11 2.5 8.3A4.8 4.8 0 0 1 12 6.6 4.8 4.8 0 0 1 21.5 8.3C21.5 11 20 15 12 20.5Z",
  mente: "M9 21v-3H6v-4l-2-1 2-4a7 7 0 1 1 11 6v6M11 8a2 2 0 1 1 2 3v2",
  calor: "M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0ZM12 10v7",
  dinheiro: "M2 6h20v12H2ZM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6ZM5 9v6M19 9v6",
  mudo: "M11 5L6 9H3v6h3l5 4V5zM16 9.5l5 5M21 9.5l-5 5",
  suspender: "M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10Z",
  salvar: "M4 4h13l3 3v13H4ZM8 4v6h8V4M8 20v-6h8v6",
  pasta: "M2 6Q2 4 4 4H9L11.5 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18Z",
  disco: "M4 4H20L22 14V20H2V14ZM2 14H22M17 17h2",
  busca: "M16.5 10A6.5 6.5 0 1 1 3.5 10A6.5 6.5 0 1 1 16.5 10M15 15L21 21",
  cadeado: "M5 10H19V21H5ZM8 10V7A4 4 0 1 1 16 7V10",
  fluxo: "M4 5H20M4 10H16M4 15H18M4 20H12",
  config:
    "M12 8.5A3.5 3.5 0 1 0 12 15.5A3.5 3.5 0 1 0 12 8.5ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c0 .7.6 1.3 1.5 1.5H21a2 2 0 1 1 0 4h-.1c-.9.2-1.5.8-1.5 1.5Z",
  chave: "M15 7a4 4 0 1 0-7.7 1.5L2 13.8V18h4v-2h2v-2h2l1.5-1.5A4 4 0 0 0 15 7ZM15 7h.01",
  olho: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6ZM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6Z",
  voz: "M11 5L6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13",
  tocar: "M7 5l12 7-12 7V5z",
  parar: "M6 6h12v12H6z",
  microfone: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
};

export function Icon({ app }: { app: keyof typeof paths }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={app === "mais" ? 3.6 : 1.7}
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
      width="20"
      height="18"
      viewBox="0 0 24 22"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path fill="currentColor" stroke="none" d="M7 6 12 1l5 5ZM9 8h6v3H9zm0 4h6l1 6-4-1-4 1Z" />
      <path strokeWidth="1.5" d="m1 7 6 2-6 2m22-4-6 2 6 2M1 19q3 3 7 1t8 0 7-1" />
    </svg>
  );
}
