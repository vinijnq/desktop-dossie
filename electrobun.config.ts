import type { ElectrobunConfig } from "electrobun";

export default {
  app: {
    name: "Desktop Dossiê",
    identifier: "br.santabruma.desktop-dossie",
    version: "0.1.0",
  },
  build: {
    mainProcess: "bun",
    bun: { entrypoint: "src/main/index.ts" },
    views: { desktop: { entrypoint: "src/view/index.ts" } },
    copy: {
      "src/view/index.html": "views/desktop/index.html",
      "src/view/style.css": "views/desktop/style.css",
    },
  },
} satisfies ElectrobunConfig;
