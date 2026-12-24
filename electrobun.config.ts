import fs from "node:fs";
import { fileURLToPath } from "node:url";
import type { ElectrobunConfig } from "electrobun";

const assets = [
  "portrait_helena.jpg",
  "portrait_lia.jpg",
  "portrait_mauro.jpg",
  "portrait_joana.jpg",
  "portrait_nina.jpg",
  "portrait_viana.jpg",
  "portrait_dario.jpg",
  "portrait_otavio.jpg",
  "portrait_sergio.jpg",
  "portrait_tereza.jpg",
  "portrait_rui.jpg",
  "portrait_renato.jpg",
  "evidence_pier4.jpg",
  "foto-sede-mareviva.jpg",
  "lancha-netuno-2021.jpg",
  "evidence_flood_2021.jpg",
];

const audioDir = fileURLToPath(new URL("./src/view/assets/audio", import.meta.url));
const audioAssets = fs.existsSync(audioDir)
  ? fs
      .readdirSync(audioDir)
      .filter((name) => name.endsWith(".mp3"))
      .sort()
  : [];

export default {
  app: {
    name: "Desktop Dossiê",
    identifier: "br.santabruma.desktop-dossie",
    version: "0.3.0",
  },
  runtime: { rpcTransport: "native" },
  build: {
    mainProcess: "bun",
    bun: { entrypoint: "src/main/index.ts" },
    views: {
      desktop: { entrypoint: "src/view/index.ts" },
    },
    copy: {
      "node_modules/@fontsource-variable/lora/LICENSE":
        "views/desktop/LICENSE-Lora.txt",
      "node_modules/@fontsource-variable/noto-sans/LICENSE":
        "views/desktop/LICENSE-NotoSans.txt",
      "node_modules/react/LICENSE": "views/desktop/LICENSE-React.txt",
      "node_modules/react-dom/LICENSE": "views/desktop/LICENSE-ReactDOM.txt",
      "node_modules/scheduler/LICENSE": "views/desktop/LICENSE-Scheduler.txt",
      "node_modules/@fontsource-variable/noto-sans/files/noto-sans-latin-wght-normal.woff2":
        "views/desktop/noto-sans-latin-wght-normal.woff2",
      "node_modules/@fontsource-variable/lora/files/lora-latin-wght-normal.woff2":
        "views/desktop/lora-latin-wght-normal.woff2",
      "src/view/index.html": "views/desktop/index.html",
      "src/view/system.css": "views/desktop/system.css",
      "src/view/apps.css": "views/desktop/apps.css",
      "src/view/browser.css": "views/desktop/browser.css",
      "src/view/board.css": "views/desktop/board.css",
      "src/view/tools.css": "views/desktop/tools.css",
      "src/view/remote.css": "views/desktop/remote.css",
      ...Object.fromEntries(
        assets.map((name) => [
          `src/view/assets/${name}`,
          `views/desktop/assets/${name}`,
        ]),
      ),
      ...Object.fromEntries(
        audioAssets.map((name) => [
          `src/view/assets/audio/${name}`,
          `views/desktop/assets/audio/${name}`,
        ]),
      ),
    },
  },
} satisfies ElectrobunConfig;
