import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "playwright";
import config from "../electrobun.config.ts";

// Use the real view and the copy manifest, with requests fulfilled in memory.
const folder = mkdtempSync(join(tmpdir(), "bruma-view-"));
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
    viewport: { width: 1340, height: 860 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const path = url.origin === "https://bruma.test" && files.get(url.pathname);
    if (path) return route.fulfill({ path });
    errors.push(url.href);
    return route.abort();
  });
  await page.goto("https://bruma.test/views/desktop/index.html");
  const front = page.locator(".active");
  const click = (name, root = front) =>
    root.getByRole("button", { name, exact: true }).click();
  const open = (name) => click(name, page.locator("nav"));
  const key = (name) => page.keyboard.press(name);
  const check = (text) =>
    front.getByText(text, { exact: false }).first().waitFor();
  const drag = async (x, y, dx, dy) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 8 });
    await page.mouse.up();
  };
  await click("Aceitar contrato");
  await check("Nina");
  await click("Abrir Chuva");
  await click("Recuperar cópia");
  await open("Processos");
  await check("aguardando");
  await open("Terminal");
  await page.getByRole("textbox").fill("avancar");
  await key("Enter");
  await open("Processos");
  await check("Extração em curso · 1 s");
  await click("+1 segundo");
  await check("encerrado");
  await open("Logs");
  await check("22h53");
  await open("Arquivos");
  await check("22h53");
  await click("Fixar no mural");
  await check("CH-07");
  await click("O anexo já era público");
  await check("Dossiê parcial");
  await open("Máquinas");
  await click("Restaurar");
  await open("Arquivos");
  await check("Recuperar cópia");
  await open("Mural");
  await check("CH-07");

  const r = await front.boundingBox();
  await click("Maximizar");
  await front.and(page.locator(".max")).waitFor();
  assert.equal((await front.boundingBox()).width, 1340);
  await key("Alt+Enter");
  await page.locator(".active:not(.max)").waitFor();
  await drag(r.x + 30, r.y + 20, -65, -35);
  const moved = await front.boundingBox();
  assert.ok(Math.abs(moved.x - r.x + 65) < 1);
  await drag(moved.x + moved.width - 6, moved.y + moved.height - 6, 42, 32);
  assert.ok(Math.abs((await front.boundingBox()).width - r.width - 42) < 1);
  await key("Alt+m");
  await page
    .locator('section[aria-label="Mural"][hidden]')
    .waitFor({ state: "attached" });
  await key("Alt+3");
  await check("CH-07");
  await key("Alt+q");
  await page
    .locator('section[aria-label="Mural"]')
    .waitFor({ state: "detached" });
  await open("Mural");
  await check("CH-07");
  assert.deepEqual(errors, []);
  console.log("Chromium OK · investigação, snapshot, mural e janelas");
} finally {
  await browser?.close();
  rmSync(folder, { recursive: true, force: true });
}
