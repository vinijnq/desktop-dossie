import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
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
  const menuItem = (name) =>
    front.getByRole("menuitem", { name, exact: true }).click();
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
  await front.getByRole("checkbox", { name: "Citar CH-07" }).check();
  await click("Enviar dossiê");
  await check("Dossiê parcial");
  await open("Máquinas");
  await click("Restaurar");
  await click("Confirmar restauração");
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
      .then((s) => s.startsWith("Laboratório")),
    true,
  );
  await key("Escape");
  await click("Abrir copia.txt");
  await click("Fixar no mural");
  await check("CH-07");
  console.log(
    "Chromium OK · menus, ordenação, divisória e janelas lado a lado",
  );
  // No pointer or programmatic focus in this sequence.
  const type = (s) => page.keyboard.insertText(s);
  const tabButton = async (name) => {
    for (let i = 0; i < 55; i++) {
      if (
        await front
          .getByRole("button", { name, exact: true })
          .and(page.locator(":focus"))
          .count()
      ) {
        await key("Enter");
        return;
      }
      await key("Tab");
    }
    throw Error("Foco inacessível · " + name);
  };
  const command = async (s) => {
    await type(s);
    await key("Enter");
  };
  const workRow = front.locator(".work tr[aria-selected=true]");
  for (const width of [1280, 430]) {
    await page.setViewportSize({ width, height: 790 });
    await page.reload();
    await tabButton("Aceitar contrato");
    await tabButton("Abrir Chuva");
    await tabButton("Trabalho");
    await key("Control+n");
    await type("cais.txt");
    await key("Tab");
    await type("Última barca");
    await key("Control+Enter");
    await front.locator(".work tr:focus").waitFor();
    await key("Shift+F10");
    await front.locator(".popup button:focus").waitFor();
    await key("ArrowDown");
    await key("Enter");
    await command("nota.txt");
    await front.locator(".work tr:focus").waitFor();
    assert.match(await workRow.innerText(), /nota.txt/);
    await key("F2");
    await command("NOTA.txt");
    await check("Já existe");
    await key("Escape");
    await front.locator(".work tr:focus").waitFor();
    await key("Enter");
    assert.equal(
      await front.getByLabel("Conteúdo").inputValue(),
      "Última barca",
    );
    await key("Escape");
    await key("Alt+6");
    await type("ler no");
    await key("Tab");
    assert.equal(await prompt.inputValue(), "ler nota.txt");
    await key("Enter");
    await check("Última barca");
    await key("ArrowUp");
    assert.equal(await prompt.inputValue(), "ler nota.txt");
    await key("Escape");
    await command("catalogar");
    await key("Alt+7");
    await tabButton("Pausar");
    await check("Pausada");
    await tabButton("Retomar");
    await key("Alt+6");
    for (let i = 0; i < 3; i++) await command("avancar");
    await key("Alt+8");
    await type("Relatório");
    await check("catalogo-2.txt");
    await tabButton("Abrir catalogo-2.txt");
    await check("Trabalho/nota.txt");
    await key("Alt+6");
    await command("recuperar");
    await command("avancar");
    await command("avancar");
    await key("Alt+5");
    assert.match(await workRow.innerText(), /catalogo-2/);
    await tabButton("Fontes");
    await tabButton("Fixar no mural");
    await tabButton("O anexo já era público");
    await key("Tab");
    await key("Tab");
    await key("Space");
    await tabButton("Enviar dossiê");
    await tabButton("Salvar progresso");
    await check("Progresso salvo");
    await page.reload();
    await tabButton("Retomar progresso");
    await check("Dossiê parcial");
    await check("CH-07");
    console.log(
      "Chromium OK · teclado, catálogo, evidência e retomada · " + width,
    );
  }
  // Pointer path, including a real context menu, across two isolated stations.
  for (const width of [1280, 430]) {
    await page.setViewportSize({ width, height: 790 });
    await page.reload();
    await click("Aceitar contrato");
    await click("Ver revisão");
    await click("Fixar referência");
    await open("Mensagens");
    await click("Abrir Chuva");
    await click("Trabalho");
    await click("＋ Novo arquivo");
    await front.getByLabel("Nome", { exact: true }).fill("nota.txt");
    await front.getByLabel("Conteúdo").fill("Barca");
    await click("Salvar");
    await workRow.dblclick();
    await front.getByLabel("Conteúdo").fill("Barca da noite");
    await click("Salvar");
    await workRow.click({ button: "right" });
    await menuItem("Duplicar");
    await click("Salvar");
    await workRow.click({ button: "right" });
    await menuItem("Mover");
    await click("Mover");
    await check("copia-nota.txt");
    await click("Voltar");
    await check("nota.txt");
    await click("Avançar pasta");
    await click("Redação");
    await click("Trabalho");
    await check("Pasta vazia");
    await click("Chuva");
    await check("Barca da noite");
    await click("Catalogar");
    await click("Ver tarefa");
    await front.locator("tr[aria-selected=true]").click({ button: "right" });
    await menuItem("Cancelar tarefa");
    await check("Tarefa cancelada");
    await click("Ver registros");
    await find.fill("cancelada");
    await click("Exportar eventos (1)");
    await check("Salvo em Trabalho");
    await open("Arquivos");
    await click("Trabalho");
    await front.getByRole("row").filter({ hasText: "eventos-" }).click();
    await check("Tarefa cancelada");
    console.log(
      "Chromium OK · ponteiro, cópia, estações e exportação · " + width,
    );
  }
  await page.reload();
  await click("Aceitar contrato");
  await click("Abrir Chuva");
  await click("Trabalho");
  await open("Terminal");
  await command("criar carta.txt Cais");
  await command("catalogar");
  await command("recuperar");
  await open("Arquivos");
  await click("Ver tarefa");
  await check("PID 3 · catálogo");
  await open("Arquivos");
  await click("Fontes");
  await click("Acompanhar extração");
  await check("PID 4 · extrator");
  await open("Arquivos");
  await click("Trabalho");
  await workRow.dblclick();
  await front.getByLabel("Conteúdo").fill("rascunho");
  await open("Terminal");
  await command("editar carta.txt nova versão");
  await open("Arquivos");
  await click("Salvar");
  await check("Arquivo alterado no Terminal");
  await click("Cancelar");
  await check("nova versão");
  await workRow.click({ button: "right" });
  await menuItem("Ver registros");
  await check("Edição · Trabalho/carta.txt");
  await click("Abrir carta.txt");
  await check("nova versão");
  console.log(
    "Chromium OK · dois PIDs simultâneos, conflito de edição e registro",
  );
  // Free exploration starts in Arquivo on Redação, before accepting the case.
  const rowBy = (name) =>
    front.getByRole("row").filter({ hasText: name }).first();
  const rightClick = async (name) => rowBy(name).click({ button: "right" });
  const send = async (text) => {
    await front.getByLabel("Comando", { exact: true }).fill(text);
    await key("Enter");
  };
  for (const width of [1280, 430]) {
    await page.setViewportSize({ width, height: 790 });
    await page.reload();
    await open("Mensagens");
    await check("Aceite o contrato");
    await open("Mural");
    await check("Nenhuma prova");
    await open("Terminal");
    await send("pasta Arquivo");
    await send("criar nevoa.txt Baixa na serra");
    await send("criar ponte.txt Maré de maio");
    await prompt.fill("ler ponte.txt");
    await key("Alt+q");
    await open("Terminal");
    assert.equal(await prompt.inputValue(), "ler ponte.txt");
    await key("Enter");
    await check("Maré de maio");
    await key("Control+r");
    await find.fill("sem comando");
    await check("Nenhum comando");
    await find.fill("ler pon");
    await key("Enter");
    assert.equal(await prompt.inputValue(), "ler ponte.txt");
    await key("Escape");
    await open("Arquivos");
    await rowBy("nevoa.txt").click();
    await rightClick("ponte.txt");
    assert.match(await workRow.innerText(), /ponte.txt/);
    assert.equal(await front.locator(".inspector button").count(), 0);
    await key("End");
    await key("Home");
    assert.equal(
      await front.locator(".popup :focus").getAttribute("aria-label"),
      "Editar",
    );
    await key("Escape");
    await front.locator("tr[aria-selected=true]:focus").waitFor();
    await key("ContextMenu");
    await menuItem("Renomear");
    await command("vazante.txt");
    await front.locator("tr[aria-selected=true]:focus").waitFor();
    await key("Control+c");
    await click("Trabalho");
    await key("Control+v");
    await check("Maré de maio");
    await click("Colar");
    await check("Já existe");
    await key("Escape");
    await front.locator("tr[aria-selected=true]:focus").waitFor();
    assert.equal(await front.locator("tbody tr").count(), 1);
    await click("Colar");
    await command("lua.txt");
    await click("Ações de lua.txt");
    await menuItem("Editar");
    await front.getByLabel("Conteúdo").fill("Maré de junho");
    await click("Salvar");
    await click("Fontes");
    await rightClick("revisao.txt");
    assert.equal(await front.getByRole("menuitem").count(), 1);
    await key("Escape");
    await check("Somente leitura");
    await open("Terminal");
    await send("editar revisao.txt texto");
    await check("somente para leitura");
    await send("pasta Trabalho");
    await send("ler lua.txt");
    await check("Maré de junho");
    await send("catalogar");
    await open("Processos");
    await rightClick("núcleo");
    assert.equal(
      await front.getByRole("menuitem", { name: "Cancelar tarefa" }).count(),
      0,
    );
    await key("Escape");
    await check("Processo protegido");
    await rightClick("catálogo");
    await menuItem("Pausar");
    await check("Pausada");
    await open("Logs");
    await find.fill("Colagem");
    await rightClick("lua.txt");
    await menuItem("Ver PID 2");
    await check("PID 2 · console");
    await open("Logs");
    await rowBy("lua.txt").click();
    await key("Enter");
    await check("Maré de junho");
    await open("Contrato");
    await click("Aceitar contrato");
    await front
      .getByRole("button", { name: "Rascunho", exact: true })
      .first()
      .click();
    await front.getByLabel("Rascunho de Lia").fill("Verificar barca");
    await click("Ver revisão");
    await open("Mensagens");
    await key("Alt+q");
    await open("Mensagens");
    await click("Rascunhos");
    await click("Continuar rascunho");
    assert.equal(
      await front.getByLabel("Rascunho de Lia").inputValue(),
      "Verificar barca",
    );
    await key("Escape");
    await click("Não lidas");
    await click("Marcar como lida");
    await check("Nenhuma mensagem");
    await click("Mostrar todas");
    await open("Arquivos");
    await click("Trabalho");
    for (const n of ["lua.txt", "vazante.txt", "lua.txt"]) {
      await rightClick(n);
      await menuItem("Fixar nota no mural");
      await check("Nenhuma prova");
      await open("Arquivos");
    }
    await open("Mural");
    await click("Organizar");
    assert.equal(await front.locator(".finding").count(), 2);
    await click("Subir vazante.txt");
    assert.match(
      await front.locator(".finding").first().innerText(),
      /vazante/,
    );
    await front.locator(".finding").first().getByText("Desafixar").click();
    await open("Máquinas");
    await click("Restaurar");
    await key("Escape");
    await click("Salvar snapshot");
    await open("Contrato");
    await check("Em apuração");
    await check("2 de 2 lidas");
    await front.getByRole("checkbox").check();
    await click("Salvar progresso");
    await check("Progresso salvo");
    await page.reload();
    await click("Retomar progresso");
    await click("Rascunhos");
    await check("Continuar rascunho");
    await open("Arquivos");
    await check("Maré de junho");
    await click("Voltar");
    await check("Somente leitura");
    await click("Avançar pasta");
    await check("Maré de junho");
    await open("Processos");
    await check("Pausada");
    await click("Retomar");
    for (let i = 0; i < 3; i++) await click("+1 segundo");
    await check("Relatório");
    await open("Mensagens");
    await click("Todas");
    await click("Abrir Chuva");
    await click("Recuperar cópia");
    await click("+1 segundo");
    await click("+1 segundo");
    await click("Fixar no mural");
    await click("O anexo já era público");
    await front.getByRole("checkbox", { name: "Citar CH-07" }).check();
    await click("Enviar dossiê");
    await open("Contrato");
    await check("Entregue");
    console.log(
      "Chromium OK · oito apps, percurso livre, menu, colagem, rascunho, recarga e entrega · " +
        width,
    );
  }
  // Both supported routes use the same sealed timeline and editorial grader.
  const shots = process.env.DOSSIE_PILOT_SHOTS;
  if (shots) mkdirSync(shots, { recursive: true });
  const shot = async (name) => {
    if (shots) await front.screenshot({ path: join(shots, name + ".jpg"), quality: 87 });
  };
  const beginPilot = async (width) => {
    await page.setViewportSize({ width, height: 860 });
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await click("Aceitar contrato");
    await click("Abrir Chuva");
    await click("Recuperar cópia");
    await click("+1 segundo");
    await click("+1 segundo");
    await click("Fixar no mural");
    await open("Contrato");
    await front.getByRole("button", { name: /^Registro da publicação/ }).click();
    await click("Fixar referência");
  };
  const cite = (id) => front.getByRole("checkbox", { name: "Citar " + id }).check();
  await beginPilot(1340);
  await open("Mensagens");
  await click("Conversar com Mauro");
  await click("Pedir a versão do plantão");
  await check("O link que eu vi é das 23h14");
  await click("Confrontar com CH-07 e LC-48");
  await check("Depoimento anexado ao mural");
  await shot("01-confronto");
  await open("Mural");
  await click("Mauro publicou o anexo");
  for (const proof of ["CH-07", "LC-48", "MA-01"]) await cite(proof);
  await click("Salvar progresso");
  await page.reload();
  await click("Retomar progresso");
  await click("Enviar dossiê");
  await check("Dossiê sólido");
  await front.getByRole("heading", {name: "Dossiê sólido"}).scrollIntoViewIfNeeded();
  await shot("02-dossie-solido");
  await click("Exportar no disco virtual");
  await click("Abrir dossie-1.txt");
  await check("Jornal da Volta / Caso 01");

  await beginPilot(430);
  await open("Mural");
  await click("Mauro publicou o anexo");
  await cite("CH-07");
  await cite("LC-48");
  await click("Enviar dossiê");
  await check("Autoria não demonstrada");
  await click("Rever conclusão");
  await open("Contrato");
  await front.getByRole("button", { name: /^Recibo da mesa/ }).click();
  await click("Fixar referência");
  await open("Mural");
  await cite("RT-50");
  await front.getByRole("checkbox", { name: "Ocultar identidade da testemunha na entrega" }).check();
  await click("Enviar dossiê");
  await check("Dossiê sólido");
  await check("Testemunha com identidade preservada");
  await front.getByRole("heading", {name: "Dossiê sólido"}).scrollIntoViewIfNeeded();
  await shot("03-testemunha-protegida");
  assert.equal(await front.getByRole("region", { name: "Dossiê entregue" }).getByText(/admissão de Mauro/i).count(), 0);
  console.log("Chromium OK · rota por depoimento em 1340, rota documental em 430, entrega, retomada e exportação");
  assert.deepEqual(errors, []);
  console.log("Chromium OK · investigação, snapshot, mural e janelas");
} finally {
  await browser?.close();
  rmSync(folder, { recursive: true, force: true });
}
