import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "playwright";
import config from "../electrobun.config.ts";
import { checkWorkspace } from "./workspace.mjs";

const folder = mkdtempSync(join(tmpdir(), "bruma-files-"));
let browser;
try {
  const js = join(folder, "index.js");
  execFileSync("bun", [
    "build",
    config.build.views.desktop.entrypoint,
    "--production",
    "--outfile",
    js,
  ]);
  const files = new Map(
    Object.entries(config.build.copy).map(([file, dest]) => ["/" + dest, file]),
  );
  files.set("/views/desktop/index.js", js);

  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const path = url.origin === "https://bruma.test" && files.get(url.pathname);
    if (path) return route.fulfill({ path });
    errors.push("blocked:" + url.href);
    return route.abort();
  });

  await page.goto("https://bruma.test/views/desktop/index.html");
  await page.locator(".active").getByRole("button", { name: /Aceitar Contrato/ }).click();
  await page.locator("nav.dock-bar").getByRole("button", { name: "Arquivos", exact: false }).click();

  const front = page.locator(".active");
  // Create a work file in Trabalho
  await front.getByRole("button", { name: "Trabalho", exact: true }).click();
  await front.getByRole("button", { name: "+ Nova nota" }).click();
  await front.getByLabel("Nome do arquivo").fill("suspeitos.txt");
  await front.getByLabel("Conteúdo da nota").fill("Maré Viva e Portão B +14m");
  await front.getByRole("button", { name: "Salvar", exact: true }).click();
  await front.getByText("Salvo: Trabalho/suspeitos.txt").waitFor();

  // Accent-insensitive search across the whole virtual disk from Fontes
  await front.getByRole("button", { name: "Fontes", exact: true }).click();
  await front.getByLabel("Buscar arquivos").fill("mare portao");
  await front.getByRole("button", { name: /Disco de estacao-local/ }).click();
  await front.getByRole("button", { name: /suspeitos\.txt/ }).click();
  await front.getByText("Maré Viva e Portão B +14m").waitFor();

  // A discovered but locked host is selectable in Terminal, not readable in Arquivos.
  await page.locator("nav.dock-bar").getByRole("button", { name: "Terminal" }).click();
  await page.locator(".win.active").getByLabel("Comando do terminal").fill("scan");
  await page.keyboard.press("Enter");
  await page.getByLabel("Host do terminal").selectOption("srv-jan-stage.sb");
  await page.locator("nav.dock-bar").getByRole("button", { name: "Arquivos" }).click();
  const activeFiles = page.locator(".win.active");
  await activeFiles.getByRole("status").getByText(/Conecte-se primeiro/).waitFor();
  assert.equal(await activeFiles.getByRole("searchbox").count(), 0);
  assert.equal(await activeFiles.locator(".file-row, .doc-pre").count(), 0);
  await activeFiles.getByRole("button", { name: "estacao-local", exact: true }).click();
  await activeFiles.getByLabel("Buscar arquivos").waitFor();

  await checkWorkspace(page);
  assert.deepEqual(errors, []);
  console.log("Arquivos multi-servidor & busca sem acentos no Chromium: OK.");
} finally {
  if (browser) await browser.close();
  rmSync(folder, { recursive: true, force: true });
}
