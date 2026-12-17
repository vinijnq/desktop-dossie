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
    views: {
      desktop: { entrypoint: "src/view/index.ts" },
      "ai-lab": { entrypoint: "src/view/ai-lab.ts" },
    },
    copy: {
      "src/view/ai-lab.html": "views/ai-lab/index.html",
      "src/view/ai-lab.css": "views/ai-lab/lab.css",
      // Both sandboxed entry points use the same scoped styles.
      "./src/view/ai-lab.css": "views/desktop/lab.css",
      "node_modules/@fontsource-variable/lora/LICENSE":
        "views/desktop/LICENSE-Lora.txt",
      "node_modules/@fontsource-variable/manrope/LICENSE":
        "views/desktop/LICENSE-Manrope.txt",
      "node_modules/react/LICENSE": "views/desktop/LICENSE-React.txt",
      "node_modules/react-dom/LICENSE": "views/desktop/LICENSE-ReactDOM.txt",
      "node_modules/scheduler/LICENSE": "views/desktop/LICENSE-Scheduler.txt",
      "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2":
        "views/desktop/manrope-latin-wght-normal.woff2",
      "node_modules/@fontsource-variable/lora/files/lora-latin-wght-normal.woff2":
        "views/desktop/lora-latin-wght-normal.woff2",
      "src/view/index.html": "views/desktop/index.html",
      "src/view/style.css": "views/desktop/style.css",
      "src/view/tools.css": "views/desktop/tools.css",
    },
  },
} satisfies ElectrobunConfig;
