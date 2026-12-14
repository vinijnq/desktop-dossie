import { BrowserWindow } from "electrobun/main";

new BrowserWindow({
  title: "Desktop Dossiê",
  sandbox: true,
  url: "views://desktop/index.html",
  frame: { x: 60, y: 50, width: 1200, height: 780 },
});
