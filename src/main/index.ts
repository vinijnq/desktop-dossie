import { BrowserWindow } from "electrobun/main";

// The lab remains a separate trusted, sandboxed local page.
const lab = process.env.DOSSIE_AI_LAB === "1";

new BrowserWindow({
  title: lab ? "Laboratório de casos · Desktop Dossiê" : "Desktop Dossiê",
  sandbox: true,
  url: lab ? "views://ai-lab/index.html" : "views://desktop/index.html",
  frame: { x: 60, y: 50, width: 1200, height: 780 },
});
