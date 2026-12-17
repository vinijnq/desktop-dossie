import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "playwright";
import config from "../electrobun.config.ts";

const folder = mkdtempSync(join(tmpdir(), "bruma-busca-"));
const output = process.env.BRUMA_SEARCH_SCREENSHOTS;
let browser;
try {
  const js = join(folder, "index.js");
  execFileSync("bun", [
    "build", config.build.views.desktop.entrypoint, "--production", "--outfile", js,
  ]);
  const assets = new Map(Object.entries(config.build.copy).map(
    ([file, dest]) => ["/" + dest, file],
  ));
  assets.set("/views/desktop/index.js", js);
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const path = url.origin === "https://bruma.test" && assets.get(url.pathname);
    if (path) return route.fulfill({ path });
    errors.push(url.href);
    return route.abort();
  });

  const front = page.locator(".active");
  const exact = (name) => front.getByRole("button", { name, exact: true });
  const open = (name) => page.locator("nav").getByRole("button", { name, exact: true }).click();
  const check = (text) => front.getByText(text, { exact: false }).first().waitFor();
  const key = (name) => page.keyboard.press(name);
  const query = front.getByRole("searchbox", { name: "Buscar arquivos" });
  const scope = front.getByRole("group", { name: "Escopo da busca" });
  const all = (host) => scope.getByRole("button", { name: "Disco de " + host, exact: true });
  const results = (host) => front.getByRole("table", { name: "Resultados em " + host });
  const note = front.locator(".inspector");
  const send = async (cmd) => {
    await front.getByLabel("Comando", { exact: true }).fill(cmd);
    await key("Enter");
  };
  const capture = async (name, width) => {
    if (!output) return;
    mkdirSync(output, { recursive: true });
    await page.screenshot({ path: join(output, name + "-" + width + ".png") });
  };

  for (const width of [1280, 430]) {
    await page.setViewportSize({ width, height: 790 });
    await page.goto("https://bruma.test/views/desktop/index.html");
    await open("Terminal");
    await send("pasta Trabalho");
    await send("criar mare.txt Revisar o boletim da maré no cais");
    await send("pasta Arquivo");
    await send("criar mare.txt Horário da última barca e lacre no arquivo");
    await send("pasta Trabalho");
    await open("Arquivos");
    await key("Control+f");
    await query.fill("maré");
    assert.equal(await scope.getByRole("button", { name: "Trabalho" }).getAttribute("aria-pressed"), "true");
    assert.equal(await front.locator("tbody tr").count(), 1);
    await check("Revisar o boletim");
    await all("Redação").click();
    await check("2 resultados");
    const archived = results("Redação").getByRole("row").filter({ hasText: "Arquivo" });
    const current = results("Redação").getByRole("row").filter({ hasText: "Trabalho" });
    assert.equal(await archived.count(), 1);
    assert.equal(await current.count(), 1);
    await archived.click();
    assert.match(await note.innerText(), /Horário da última barca/);
    await capture("busca-no-disco", width);
    await archived.click({ button: "right" });
    const menu = front.getByRole("menu", { name: "mare.txt em Arquivo" });
    await menu.getByRole("menuitem", { name: "Mostrar na pasta" }).waitFor();
    const [menuBox, areaBox] = await Promise.all([
      menu.boundingBox(),
      front.locator(".station").boundingBox(),
    ]);
    assert.ok(menuBox.x >= areaBox.x && menuBox.x + menuBox.width <= areaBox.x + areaBox.width);
    assert.ok(menuBox.y >= areaBox.y && menuBox.y + menuBox.height <= areaBox.y + areaBox.height);
    await capture("menu-contextual", width);
    await key("Escape");
    assert.equal(await archived.evaluate((el) => el === document.activeElement), true);
    await key("Enter");
    await front.getByRole("table", { name: "Arquivos de Arquivo" }).waitFor();
    assert.equal(await query.inputValue(), "");
    await front.locator("tr[aria-selected=true]:focus").waitFor();
    assert.match(await note.innerText(), /Horário da última barca/);
    await exact("Voltar").click();
    await front.getByRole("table", { name: "Arquivos de Trabalho" }).waitFor();
    assert.match(await note.innerText(), /boletim da maré/);
    await query.fill("horario lacre");
    await all("Redação").click();
    await check("1 resultado");
    await results("Redação").getByRole("row").filter({ hasText: "Arquivo" }).dblclick();
    await front.getByRole("table", { name: "Arquivos de Arquivo" }).waitFor();
    assert.equal(await query.inputValue(), "");
    await exact("Voltar").click();

    // Locked names can be found, but their body cannot be used as a search term.
    await query.fill("porto-07 Lia");
    await all("Redação").click();
    await check("Nenhum resultado");
    await query.fill("revisao");
    await check("1 resultado");
    assert.match(await note.innerText(), /Aceite o contrato para ler/);
    assert.doesNotMatch(await front.innerText(), /22h36/);

    // Keyboard starts at the input and opens the same row menu as right-click.
    await query.focus();
    await key("ArrowDown");
    await key("Shift+F10");
    await front.getByRole("menuitem", { name: "Mostrar na pasta" }).click();
    await front.getByRole("table", { name: "Disco local" }).waitFor();
    await check("Aceite o contrato primeiro");
    await exact("Abrir contrato").click();
    await exact("Aceitar contrato").click();
    await open("Arquivos");
    await query.fill("porto-07 Lia");
    await all("Redação").click();
    await check("1 resultado");
    assert.match(await note.innerText(), /22h36/);
    assert.match(await note.innerText(), /Conteúdo/);

    // Host switch never searches Redação's notes from Chuva.
    await exact("Chuva").click();
    if (await exact("Ligar").isVisible()) await exact("Ligar").click();
    assert.equal(await query.inputValue(), "");
    await query.fill("boletim");
    await all("Chuva").click();
    await check("Nenhum resultado");
    await exact("Limpar filtros").click();
    assert.equal(await query.inputValue(), "");
    const overflow = await front.locator("article").evaluate(
      (el) => [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight],
    );
    assert.deepEqual(overflow, [0, 0]);
    console.log("Chromium OK · busca por disco, teclado, permissões e estações · " + width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  rmSync(folder, { recursive: true, force: true });
}
