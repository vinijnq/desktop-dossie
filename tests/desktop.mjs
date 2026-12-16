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
    front
      .getByText(text, { exact: false })
      .filter({ visible: true })
      .first()
      .waitFor();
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
  await drag(r.x + r.width / 2, r.y + 16, -65, -35);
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

  await page.setViewportSize({ width: 1024, height: 720 });
  await page.reload();
  const find = front.getByRole("searchbox");
  const prompt = front.getByRole("textbox");
  const filter = front.getByRole("combobox");
  await open("Arquivos");
  await check("Aceite o contrato primeiro");
  await click("Abrir contrato");
  await click("Aceitar contrato");
  await click("Ver revisão");
  await check("22h36");
  await open("Mensagens");
  await click("Abrir Chuva");
  await find.fill("ausente");
  await check("Nenhum resultado");
  await click("Limpar filtros");
  await key("ArrowDown");
  await key("ArrowDown");
  await check("Leitura reservada");
  assert.ok(!(await front.innerText()).includes("22h53"));
  await key("Control+f");
  assert.ok(await find.evaluate((el) => el === document.activeElement));
  await find.fill("índice");
  await check("Acervo da noite");
  await click("Recuperar cópia");
  await click("Acompanhar extração");
  await find.fill("nucleo");
  await check("1 processo");
  await filter.selectOption("aguardando");
  await check("Nenhum resultado");
  await click("Limpar filtros");
  await filter.selectOption("aguardando");
  await check("PID 3 · extrator");
  await click("Ver registros");
  assert.equal(await filter.inputValue(), "3");
  await check("Extração agendada");
  await open("Terminal");
  await click("Ajuda");
  await front.getByRole("button", { name: /avancar/ }).click();
  assert.equal(await prompt.inputValue(), "avancar");
  await check("23:24:00");
  await key("Enter");
  await check("Extração em curso · 1 s");
  await prompt.fill("rascunho");
  await key("ArrowUp");
  assert.equal(await prompt.inputValue(), "avancar");
  await key("ArrowDown");
  assert.equal(await prompt.inputValue(), "rascunho");
  await key("Enter");
  await check("Comando desconhecido");
  await click("Redação");
  await check("Console de Redação");
  assert.ok(!(await front.innerText()).includes("rascunho"));
  await click("Chuva");
  await check("Comando desconhecido");
  await click("Limpar histórico");
  await check("Console de Chuva");
  await click("+1 segundo");
  await open("Processos");
  await filter.selectOption("encerrado");
  await click("Ver registros");
  await check("2 eventos");
  await find.fill("porto-07");
  await check("1 evento");
  await check("22h53");
  await key("Escape");
  await click("↓ Recentes");
  await check("Evento sem arquivo");
  await filter.selectOption("2");
  await check("Nenhum resultado");
  await click("Limpar filtros");
  await key("ArrowDown");
  await key("End");
  await click("Abrir copia.txt");
  await check("Extração às 23:24:02 · PID 3");
  await click("Fixar no mural");
  await check("CH-07");
  await open("Máquinas");
  await click("Desligar");
  await open("Logs");
  await check("Chuva está desligada");
  await click("Ligar");
  await check("Inicialização");
  await open("Arquivos");
  await click("Ver no mural");
  await check("CH-07");
  console.log(
    "Chromium OK · permissões, buscas, histórico, PID, logs e documento",
  );

  await page.setViewportSize({ width: 390, height: 790 });
  for (const app of ["Terminal", "Processos", "Logs", "Arquivos"]) {
    await open(app);
    if (app === "Terminal") await click("Ajuda");
    const dimensions = await front.locator("article").evaluate((el) => ({
      width: el.scrollWidth - el.clientWidth,
      height: el.scrollHeight - el.clientHeight,
    }));
    assert.deepEqual(
      dimensions,
      { width: 0, height: 0 },
      app + " deve rolar o conteúdo sem cobrir o rodapé",
    );
  }
  await click("Ver no mural");
  await check("CH-07");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.reload();
  await click("Aceitar contrato");
  await click("Abrir Chuva");
  const divider = front.getByRole("separator");
  const cell = front.getByRole("row").nth(1);
  await click("Nome");
  assert.match(await cell.innerText(), /lote.sb/);
  await click("Nome");
  assert.match(await cell.innerText(), /indice.txt/);
  await click("Inspetor");
  assert.equal(await divider.count(), 0);
  await key("F9");
  await divider.focus();
  await key("ArrowLeft");
  assert.equal(await divider.getAttribute("aria-valuenow"), "47");
  const handle = await divider.boundingBox();
  await drag(handle.x, handle.y + 60, 48, 0);
  assert.ok(Number(await divider.getAttribute("aria-valuenow")) < 47);
  await click("Recuperar cópia");
  await click("Acompanhar extração");
  await click("PID");
  assert.match(await cell.innerText(), /extrator/);
  await key("Alt+]");
  const right = await front.boundingBox();
  await click("Ver registros");
  await key("Alt+[");
  const left = await front.boundingBox();
  assert.ok(left.x + left.width < right.x);
  assert.equal(await filter.inputValue(), "3");
  await click("+1 segundo");
  await click("+1 segundo");
  await check("22h53");
  await key("Alt+b");
  await key("End");
  assert.equal(
    await page
      .locator(".dropdown button:focus")
      .innerText()
      .then((s) => s.startsWith("Logs")),
    true,
  );
  await key("Escape");
  await click("Abrir copia.txt");
  await click("Fixar no mural");
  await check("CH-07");
  console.log(
    "Chromium OK · menus, ordenação, divisória e janelas lado a lado",
  );
  assert.deepEqual(errors, []);
  console.log("Chromium OK · investigação, snapshot, mural e janelas");
} finally {
  await browser?.close();
  rmSync(folder, { recursive: true, force: true });
}
