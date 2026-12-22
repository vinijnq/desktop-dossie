import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

// Use the same production entry point, routing and error checks as desktop-file-search.
export async function checkWorkspace(page) {
  const front = page.locator(".win.active");
  const button = (name) => front.getByRole("button", { name });
  const dock = (name) => page.locator("nav.dock-bar").getByRole("button", { name, exact: true }).click();
  const key = (name) => page.keyboard.press(name);
  const focused = (target) => target.evaluate((el) => el === document.activeElement);
  const shots = process.env.BRUMA_WORKSPACE_SHOTS;
  async function snap(name) {
    if (!shots) return;
    mkdirSync(shots, { recursive: true });
    await page.mouse.move(1, 120);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(shots, name + ".png") });
  }
  async function fits() {
    await page.waitForFunction(() => {
      const rect = document.querySelector(".win.active")?.getBoundingClientRect();
      return rect && rect.right <= innerWidth && rect.bottom <= innerHeight;
    });
    const overflow = await front
      .locator(".noir-app, .thread-pane, .file-inspector-pane, .board-workspace")
      .evaluateAll((nodes) =>
        nodes.filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.className),
      );
    assert.deepEqual(overflow, [], "No horizontal clipping in the reading panes");
    const frame = await front.boundingBox();
    const dockBox = await page.locator(".dock-bar").boundingBox();
    assert.ok(frame.x >= 0 && frame.x + frame.width <= page.viewportSize().width);
    assert.ok(frame.y >= 36 && frame.y + frame.height <= dockBox.y);
  }

  await page.setViewportSize({ width: 1380, height: 840 });
  await page.reload();
  await front.getByText("O Arquivo que Sumiu").waitFor();
  const accept = button(/Aceitar Contrato/);
  const box = await accept.boundingBox();
  const contract = await front.boundingBox();
  assert.ok(box.y + box.height < contract.y + contract.height);
  await snap("contrato");
  await button(/Investigador Forense/).focus();
  await key("ArrowDown");
  await key("Enter");
  assert.equal(await button(/Fantasma da Rede/).getAttribute("aria-pressed"), "true");
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await fits();
    assert.ok(await page.locator("nav.dock-bar").evaluate((el) => el.scrollWidth <= el.clientWidth));
  }
  await page.setViewportSize({ width: 1380, height: 840 });
  await button(/Investigador Forense/).click();
  await accept.click();
  await front.locator(".thread-pane").waitFor();
  await snap("mensagens");
  await button(/Fixar fala/)
    .first()
    .click();
  await dock("Arquivos");
  const rows = front.locator(".file-row");
  await snap("arquivos");
  await key("Control+f");
  const search = front.getByRole("searchbox");
  assert.ok(await focused(search));
  await search.fill("nao-ha-resultado-aqui");
  assert.equal(await front.locator(".doc-pre").count(), 0);
  await search.fill("revisao.txt");
  await front.locator(".inspector-head h3").getByText("revisao.txt").waitFor();
  await key("Escape");
  await key("ArrowDown");
  assert.ok(await focused(rows.first()));
  await key("ArrowDown");
  assert.ok(await focused(rows.nth(1)));
  await key("Shift+F10");
  const menu = page.getByRole("menu");
  await menu.getByRole("menuitem", { name: /Fixar no Mural/ }).waitFor();
  assert.equal(await rows.nth(1).getAttribute("aria-pressed"), "true");
  await key("Escape");
  assert.ok(await focused(rows.nth(1)));
  await key("Home");
  await key("Enter");
  await rows.first().click({ button: "right", position: { x: 185, y: 28 } });
  await key("ArrowDown");
  const fix = menu.getByRole("menuitem", { name: "Fixar no Mural" });
  assert.ok(await focused(fix));
  await snap("menu");
  await fix.click();
  await front
    .getByRole("status")
    .getByText(/fixado no Mural/)
    .waitFor();
  await button(/Ver no Mural/).click();
  const focusedCard = front.locator(".pin-card:focus");
  await focusedCard.getByText("contrato-helena.txt", { exact: true }).waitFor();
  assert.equal(await front.locator(".pin-card").count(), 6);
  const start = await focusedCard.boundingBox();
  await key("ArrowRight");
  assert.equal((await focusedCard.boundingBox()).x, start.x + 10);
  await key("ArrowLeft");
  await snap("mural");
  await button(/Capítulo III/).click();
  await front.getByText("Investigação bloqueada").waitFor();
  assert.equal(await front.locator("select").count(), 0);
  await button(/Capítulo I —/).click();
  await button(/Nova nota/).click();
  const note = page.getByRole("dialog", { name: "Nova nota" });
  await note.getByLabel("Título").fill("Horário da travessia");
  await note.getByLabel("Anotação").fill("Confirmar com a Capitania");
  await note.getByRole("button", { name: "Fixar nota" }).click();
  await focusedCard.getByText("Horário da travessia").waitFor();
  await snap("quadro");
  await dock("Mensagens");
  await button(/Ver no Mural/)
    .first()
    .click();
  await focusedCard.getByText("Fala: Helena Prado").waitFor();

  // Switching between overlapping windows preserves the selection.
  await key("Alt+4");
  await front.locator(".window-menu").click();
  await menu.getByRole("menuitem", { name: /Lado direito/ }).click();
  const right = await front.boundingBox();
  await key("Alt+2");
  await key("Alt+[");
  const left = await front.boundingBox();
  assert.ok(left.x + left.width < right.x);
  const selected = page.locator('.win[aria-label="Arquivos"] .file-row[aria-pressed="true"]');
  assert.match(await selected.textContent(), /contrato-helena/);
  await fits();
  await snap("lado-a-lado");
  await selected.click();
  assert.equal(await front.getAttribute("aria-label"), "Arquivos");
  await key("Alt+Enter");
  assert.ok((await front.boundingBox()).width > right.width);
  await key("Alt+Enter");
  assert.deepEqual(await front.boundingBox(), right);
  await key("Alt+j");
  assert.notEqual(await front.getAttribute("aria-label"), "Arquivos");
  await key("Alt+2");
  await key("Alt+4");
  await key("Alt+m");
  assert.equal(await front.getAttribute("aria-label"), "Mensagens");
  await key("Alt+4");
  await key("Alt+q");
  await key("Alt+q");
  await dock("Mensagens");
  const startRect = await front.boundingBox();
  await page.mouse.move(startRect.x + 250, startRect.y + 16);
  await page.mouse.down();
  await page.mouse.move(startRect.x + 275, startRect.y + 16, { steps: 4 });
  await page.mouse.up();
  assert.equal((await front.boundingBox()).x, startRect.x + 25);
  await front.locator(".title").dblclick({ position: { x: 220, y: 16 } });
  assert.ok((await front.boundingBox()).width > startRect.width);
  await key("Alt+Enter");
  await page.setViewportSize({ width: 940, height: 590 });
  await page.locator(".flux-sidebar").waitFor({ state: "detached" });
  await fits();
  await snap("compacto");
  await key("Alt+f");
  await page.locator(".flux-sidebar").waitFor();
  await key("Escape");
  await page.locator(".flux-sidebar").waitFor({ state: "detached" });
  await page.setViewportSize({ width: 430, height: 760 });
  await fits();
  await snap("pequeno");

  const draft = front.getByRole("textbox");
  await draft.fill("Rascunho de Helena");
  await button(/Joana Reis/).click();
  assert.equal(await draft.inputValue(), "");
  await button(/Helena Prado/).click();
  assert.equal(await draft.inputValue(), "Rascunho de Helena");
  await button(/Celular de Lia/).click();
  assert.equal(await draft.inputValue(), "");
  await button(/Sua Estação/).click();
  assert.equal(await draft.inputValue(), "Rascunho de Helena");
  await draft.fill("");

  await button(/Celular de Lia/).click();
  await button(/Joana Reis/).click();
  const checks = button(/Manobras de habilidade/);
  assert.equal(await checks.getAttribute("aria-expanded"), "false");
  await checks.click();
  await button(/Responder como se fosse Lia/).waitFor();
  await checks.click();
  await button(/Sua Estação/).click();
  await button(/Helena Prado/).click();
  await key("Alt+b");
  await key("End");
  assert.ok(await focused(menu.getByRole("menuitemcheckbox", { name: "Layout compacto" })));
  await key("Enter");
  await page.locator(".desktop.compact").waitFor();
  await dock("Contrato");
  await button(/Fonte: Normal/).click();
  for (const app of ["Mensagens", "Arquivos", "Mural"]) {
    await dock(app);
    await fits();
    await snap("fonte-grande-" + app);
  }
  await page.reload();
  await page.locator(".desktop.compact").waitFor();
  console.log("Janelas, teclado, menus, fixação no Mural e layout compacto: OK.");
}
