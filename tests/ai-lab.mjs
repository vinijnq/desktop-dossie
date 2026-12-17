import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "playwright";
import config from "../electrobun.config.ts";

const directory = mkdtempSync(join(tmpdir(), "dossie-ai-lab-"));
let browser;
try {
  const bundle = join(directory, "index.js");
  const desktopBundle = join(directory, "desktop.js");
  execFileSync("bun", ["build", config.build.views["ai-lab"].entrypoint, "--production", "--outfile", bundle]);
  execFileSync("bun", ["build", config.build.views.desktop.entrypoint, "--production", "--outfile", desktopBundle]);
  for (const appBundle of [bundle, desktopBundle])
    assert.doesNotMatch(readFileSync(appBundle, "utf8"), /openrouter\.ai\/api|OPENROUTER_API_KEY|@openrouter\/sdk/);
  const files = new Map(Object.entries(config.build.copy).map(([file, dest]) => ["/" + dest, file]));
  const localOrigin = "https://bruma.test";
  files.set("/views/ai-lab/index.js", bundle);
  files.set("/views/desktop/index.js", desktopBundle);
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const page = await browser.newPage({ viewport: { width: 1000, height: 720 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(7000);
  const errors = [];
  const external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const file = url.origin === localOrigin && files.get(url.pathname);
    if (file) return route.fulfill({ path: file });
    external.push(url.href);
    return route.abort();
  });
  await page.goto(localOrigin + "/views/ai-lab/index.html");
  await page.getByText("Mock local · sem rede").waitFor();
  await page.getByRole("button", { name: "Gerar caso offline" }).click();
  const title = page.locator("#case-title");
  await title.waitFor();
  const id = await page.locator("#recipe").textContent();
  await page.getByRole("button", { name: "Gerar caso offline" }).click();
  assert.equal(await page.locator("#recipe").textContent(), id);
  await page.locator("summary").click();
  assert.equal(await page.locator("#timeline > li").count(), 4);
  assert.equal(await page.locator("#routes > li").count(), 2);
  await page.getByLabel("Intenção").selectOption("evidence");
  await page.getByLabel("Personagem").selectOption("relato");
  await page.getByLabel("Livro de conferência").check();
  await page.getByRole("button", { name: "Enviar fala simulada" }).click();
  assert.doesNotMatch(await page.locator("#reply").textContent(), /Referência:/);
  await page.getByLabel("Aviso de ausência").check();
  await page.getByRole("button", { name: "Enviar fala simulada" }).click();
  assert.match(await page.locator("#reply").textContent(), /Referência: Aviso de ausência/);
  await page.getByLabel("Tema").selectOption("colecao");
  await page.getByRole("button", { name: "Gerar caso offline" }).click();
  assert.notEqual(await page.locator("#recipe").textContent(), id);
  assert.equal(await page.locator("#reply").textContent(), "");
  if (process.env.AI_LAB_SCREENSHOT) {
    await page.locator("summary").click();
    await page.screenshot({ path: process.env.AI_LAB_SCREENSHOT });
  }
  await page.setViewportSize({ width: 1360, height: 860 });
  await page.goto(localOrigin + "/views/desktop/index.html");
  const front = page.locator(".active");
  const dock = page.getByRole("navigation", { name: "Aplicativos" });
  await front.getByRole("button", { name: "Aceitar contrato" }).click();
  await dock.getByRole("button", { name: "Contrato", exact: true }).click();
  await front.getByRole("button", { name: "Salvar progresso" }).click();
  const pilotSave = await page.evaluate(() => localStorage.getItem("desktop-dossie.piloto"));
  assert.ok(pilotSave);
  await front.getByRole("button", { name: "Laboratório de casos", exact: true }).click();
  await front.getByText("Mock local · sem rede").waitFor();
  await front.getByRole("button", { name: "Gerar caso offline" }).click();
  await front.locator("#case-title").waitFor();
  assert.equal(await front.locator("#recipe").textContent(), id);
  await front.getByLabel("Tema").selectOption("colecao");
  await front.getByRole("button", { name: "Gerar caso offline" }).click();
  const alternateRecipe = await front.locator("#recipe").textContent();
  assert.notEqual(alternateRecipe, id);
  await front.getByText("Ver cronologia e rotas", { exact: false }).click();
  assert.equal(await front.locator("#timeline > li").count(), 4);
  await front.getByLabel("Intenção").selectOption("timeline");
  await front.getByRole("button", { name: "Enviar fala simulada" }).click();
  assert.ok(await front.locator("#reply").textContent());
  if (process.env.DOSSIE_EMBEDDED_LAB_SHOT) {
    await page.screenshot({ path: process.env.DOSSIE_EMBEDDED_LAB_SHOT, quality: 82 });
  }
  await front.getByRole("button", { name: "Minimizar", exact: true }).click();
  await page.keyboard.press("Alt+9");
  await front.locator("#recipe").waitFor();
  assert.equal(await front.locator("#recipe").textContent(), alternateRecipe);
  assert.ok(await front.locator("#reply").textContent());
  await front.getByRole("button", { name: "Fechar", exact: true }).click();
  await front.getByRole("heading", { name: "O arquivo que sumiu" }).waitFor();
  await front.getByText("Em apuração", { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem("desktop-dossie.piloto")), pilotSave);
  assert.deepEqual(external, []);
  assert.deepEqual(errors, []);
  console.log("Laboratório Chromium: entradas alternativa e integrada, isolamento, foco/retomada e save do piloto verificados.");
} finally {
  await browser?.close();
  rmSync(directory, { recursive: true, force: true });
}
