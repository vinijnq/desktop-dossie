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
  execFileSync("bun", ["build", config.build.views["ai-lab"].entrypoint, "--production", "--outfile", bundle]);
  assert.doesNotMatch(readFileSync(bundle, "utf8"), /openrouter\.ai\/api|OPENROUTER_API_KEY|@openrouter\/sdk/);
  const files = new Map(Object.entries(config.build.copy).map(([file, dest]) => ["/" + dest, file]));
  const localOrigin = "https://bruma.test";
  files.set("/views/ai-lab/index.js", bundle);
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const page = await browser.newPage({ viewport: { width: 1000, height: 720 }, reducedMotion: "reduce" });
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
  assert.deepEqual(external, []);
  assert.deepEqual(errors, []);
  if (process.env.AI_LAB_SCREENSHOT) {
    await page.locator("summary").click();
    await page.screenshot({ path: process.env.AI_LAB_SCREENSHOT });
  }
  console.log("Laboratório Chromium: geração, cronologia, rotas, fala limitada e isolamento verificados.");
} finally {
  await browser?.close();
  rmSync(directory, { recursive: true, force: true });
}
