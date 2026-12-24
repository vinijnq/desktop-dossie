import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "playwright";
import config from "../electrobun.config.ts";
import { createNpcHostListener, npcEventScript } from "../src/main/npc-bridge.ts";

const folder = mkdtempSync(join(tmpdir(), "bruma-rpg-"));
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
    viewport: { width: 1400, height: 860 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const routeLocal = (route) => {
    const url = new URL(route.request().url());
    const path = url.origin === "https://bruma.test" && files.get(url.pathname);
    if (path) return route.fulfill({ path });
    errors.push("blocked-request:" + url.href);
    return route.abort();
  };
  await page.route("**/*", routeLocal);

  const shots = process.env.BRUMA_SHOTS;
  if (shots) mkdirSync(shots, { recursive: true });
  const snap = async (name) => {
    if (shots) await page.screenshot({ path: join(shots, name + ".png") });
  };

  await page.goto("https://bruma.test/views/desktop/index.html");
  const front = page.locator(".win.active");
  const dock = (name) =>
    page.locator("nav.dock-bar").getByRole("button", { name, exact: false }).click();

  // 1. Character Creation / Archetype Selection & verify Pier 4 banner image loads
  await front.getByText("O Arquivo que Sumiu").waitFor();
  const introImgWidth = await front.locator("img").first().evaluate((img) => img.naturalWidth);
  assert.ok(introImgWidth > 200, "Pier 4 banner image should load with real dimensions");
  await snap("01-intro-archetypes");
  await front.getByRole("button", { name: /Investigador Forense/ }).click();
  await front.getByRole("button", { name: /Aceitar Contrato/ }).click();

  // Verify Fluxo Mental sidebar & Top HUD updated (+R$ 300 retainer -> R$ 750)
  await page.locator(".flux-sidebar").getByText("Dia 1 · Manhã em Santa Bruma").waitFor();
  await page.locator(".cash-chip").getByText("R$ 750").waitFor();

  await dock("Arquivos");
  await front.locator(".file-row").filter({ hasText: "revisao.txt" }).first().click();
  await front.getByRole("button", { name: "Conversar com Íris" }).click();
  const iris = page.getByRole("dialog", { name: "Íris" });
  const theory = iris.getByRole("textbox");
  await theory.fill("Lia só revisou a planilha às 22h36.");
  await theory.press("Enter");
  await iris.getByText(/Registrei no caso/).waitFor();
  await snap("01a-revisao");
  await iris.getByRole("button", { name: "Fechar" }).click();

  // 1b. Only the first two investigations are known on day one.
  await dock("Mural");
  await front.locator(".board-viewport").waitFor();
  assert.equal(await front.locator("select").count(), 0);
  assert.equal(await front.locator(".case-journal nav").getByRole("button", { name: /Bloqueado/ }).count(), 4);
  assert.doesNotMatch(await front.textContent(), /VALVULA_03_HOLD|BAIXADA14|Operação Tabela Zero|Farol Velho/);
  await snap("01b-mural-dia1-sem-spoilers");
  const scenePin = front.locator('[data-pin="card_scene"] .pin-wire-btn');
  const postPin = front.locator('[data-pin="card_farewell"] .pin-wire-btn');
  await scenePin.dragTo(postPin);
  await front.locator(".journal-progress").getByText("1 / 4").waitFor();
  assert.equal(await front.locator(".pin-wires:not(.traced) .yarn").count(), 3);
  await front.locator('[data-pin="card_farewell"]').click();
  await page.getByRole("button", { name: "Remover fio com Cais 4" }).click();
  await page.keyboard.press("Escape");
  await front.locator(".journal-progress").getByText("0 / 4").waitFor();
  await scenePin.press("Enter");
  await postPin.press("Enter");
  await front.locator(".journal-progress").getByText("1 / 4").waitFor();

  await front.locator('[data-pin="card_client"]').click();
  await page.getByRole("button", { name: "Desafixar do Mural" }).click();
  assert.equal(await front.locator('[data-pin="card_client"]').count(), 0);
  await front.getByRole("button", { name: /Acervo/ }).click();
  await page.getByRole("button", { name: /Helena Prado.*Fixar/ }).click();
  await front.locator('[data-pin="card_client"]').waitFor();
  await front.getByRole("button", { name: "Fechar painel" }).click();

  // 2. Mensagens and Acesso Remoto: portraits load, connect to Lia's phone, chat & trigger 2d6 dice roll!
  await dock("Mensagens");
  const portraitWidth = await front.locator("img.hero-portrait").evaluate((img) => img.naturalWidth);
  assert.ok(portraitWidth > 100, "Character portrait should load");
  // Moving focus with a keyboard or Dock activation must not leave an input
  // in the background consuming typing or window-management shortcuts.
  const messages = page.getByRole("region", { name: "Mensagens", exact: true });
  const draft = messages.getByRole("textbox");
  await draft.fill("Rascunho a preservar");
  await page.keyboard.press("Alt+5");
  assert.equal(await page.evaluate(() => document.activeElement.closest(".win")?.ariaLabel), "Terminal");
  await page.keyboard.type("status");
  assert.equal(await page.getByLabel("Comando do terminal").inputValue(), "status");
  assert.equal(await draft.inputValue(), "Rascunho a preservar");
  await page.keyboard.press("Alt+q");
  assert.equal(await page.locator("section.win[aria-label=Terminal]").count(), 0);
  assert.equal(await draft.inputValue(), "Rascunho a preservar");

  // Joana has never written to the investigator: that history is on Lia's phone.
  await front.getByRole("button", { name: /Joana Reis/ }).click();
  assert.equal(await front.locator("article.msg-bubble").count(), 0);
  await front.getByRole("button", { name: "Abrir Acesso Remoto" }).click();
  assert.equal(await front.getByRole("button", { name: /^Conectar a/ }).count(), 1);
  await front.getByRole("button", { name: "Conectar a Celular de Lia" }).click();
  await front.getByText("Banca do Seu Ivo").first().waitFor();
  const joanaThreadText = await front.locator(".thread-pane").textContent();
  assert.equal(joanaThreadText.includes("[Histórico do Celular de Lia]"), false);
  assert.equal(joanaThreadText.includes("[VERMELHO"), false);
  assert.equal(joanaThreadText.includes("[BRANCO"), false);
  await front.getByRole("textbox").fill("Lembra da Banca do Seu Ivo e da Linha 04?");
  await front.getByRole("button", { name: "Enviar", exact: true }).click();
  await front.getByText(/Seu Ivo/).nth(1).waitFor();
  await front.getByRole("button", { name: /Responder como se fosse Lia/ }).click();
  await page.locator(".dice-toast").waitFor();
  await snap("02-comms-portraits-and-dice");
  await page.locator(".dice-toast").getByLabel("Fechar rolagem").click();
  await front.getByRole("button", { name: /Mauro \(plantão\)/ }).click();
  await front.getByText("Só não manda por e-mail.").waitFor();
  assert.equal(await front.getByText("Lembra da Banca do Seu Ivo e da Linha 04?").count(), 0);
  await front.getByRole("button", { name: "Notas", exact: true }).click();
  await front.getByText("14-B não é galpão.").waitFor();
  await front.getByRole("button", { name: "Desconectar" }).click();
  await dock("Mensagens");
  assert.equal(await front.locator("article.msg-bubble").count(), 0);

  // 3. Navegador: verify distinct themed websites & forensic photography
  await dock("Navegador");
  await front.getByRole("button", { name: /chuva\.arq\.sb/ }).click();
  const floodImgWidth = await front.locator("img").first().evaluate((img) => img.naturalWidth);
  assert.ok(floodImgWidth > 200, "2021 Flood archival photo should load");
  await snap("03-navegador-chuva-2021");
  await front.getByRole("button", { name: "Censo", exact: true }).click();
  await front.getByText(/Cadastro Escolar/).first().waitFor();
  await front.getByRole("button", { name: "Todo o acervo" }).click();

  await front.getByRole("button", { name: /ais\.portobr\.sb/ }).click();
  await front.locator(".radar-svg").waitFor();
  await snap("03b-navegador-ais-radar");
  const lighthouse = front.locator(".radar-svg").getByRole("button", { name: "FAROL VELHO" });
  await lighthouse.press("Enter");
  assert.equal(await lighthouse.getAttribute("aria-pressed"), "true");
  await front.getByText("BATERIA EMERGÊNCIA").waitFor();

  await front.getByRole("button", { name: /janela\.santabruma\.sb/ }).click();
  await front.getByRole("searchbox").fill("Lote 14-B");
  await front.getByText("Maré Viva Serviços Ltda.").first().waitFor();
  await front.getByRole("button", { name: "Fixar no Mural" }).first().click();

  await front.getByRole("button", { name: "Conversar com Íris" }).first().click();
  await theory.fill("Quem é o dono?");
  await theory.press("Enter");
  await iris.getByText(/Não vou antecipar/).waitFor();
  await theory.fill("O lote 14-B pertence à Maré Viva.");
  await theory.press("Enter");
  await iris.getByText(/Registrei no caso/).nth(1).waitFor();
  await iris.getByRole("button", { name: "Fechar" }).click();

  // 4. Bicos: complete Day 1 2-stage Side-Gig (Fatura Fantasma) with Stage 2 choice -> triggers interactive Random Event modal!
  await dock("Bicos");
  await front.getByLabel(/Marina Sul de Renato Dantas/).check();
  await front.getByLabel(/Vender cópia dos metadados/).check();
  await snap("03c-bicos-duas-etapas");
  await front.getByRole("button", { name: /Entregar Bico/ }).click();

  // Handle interactive Random Event Modal triggered by phase advance
  const eventModal = page.locator(".event-modal");
  await eventModal.waitFor();
  await snap("03d-evento-aleatorio-modal");
  await eventModal.locator(".event-choice-btn").first().click();
  const diceClose = page.locator(".dice-toast").getByLabel("Fechar rolagem");
  if (await diceClose.isVisible()) await diceClose.click();
  const toastOk = page.locator(".event-toast").getByRole("button", { name: "OK" });
  if (await toastOk.isVisible()) await toastOk.click();

  await front.getByText("Relatório Entregue").waitFor();
  const cashTextAfterGig = await page.locator(".cash-chip").textContent();
  const cashValAfterGig = Number(cashTextAfterGig.replace(/[^0-9]/g, ""));
  assert.ok(cashValAfterGig >= 1100, `Expected >= 1100 after Submundo gig resolution, got ${cashValAfterGig}`);
  await page.locator(".day-chip").getByText("Tarde").waitFor();

  // 5. Loja: buy Chaveiro (R$ 350), Espectro (R$ 400), Comparador (R$ 250)
  await dock("Loja");
  await front.locator(".shop-row", { hasText: "Chaveiro" }).getByRole("button", { name: /Comprar/ }).click();
  await front.locator(".shop-row", { hasText: "Espectro" }).getByRole("button", { name: /Comprar/ }).click();
  await front.locator(".shop-row", { hasText: "Comparador" }).getByRole("button", { name: /Comprar/ }).click();
  const cashTextAfterShop = await page.locator(".cash-chip").textContent();
  assert.equal(Number(cashTextAfterShop.replace(/[^0-9]/g, "")), cashValAfterGig - 1000);

  // Ensure the old monolithic Ferramentas window is completely removed
  assert.equal(await page.locator("nav.dock-bar").getByRole("button", { name: "Ferramentas" }).count(), 0);

  // 6a. Chaveiro is Terminal-only CLI
  await dock("Terminal");
  await front.getByLabel("Comando do terminal").fill("chaveiro --list");
  await page.keyboard.press("Enter");
  await front.getByText(/hash_stage_svc/).first().waitFor();
  await front.getByLabel("Comando do terminal").fill("chaveiro hash_stage_svc janela2021");
  await page.keyboard.press("Enter");
  await front.getByText(/Acesso concedido: svc_janela@srv-jan-stage\.sb/).first().waitFor();
  await snap("04-terminal-cli-chaveiro");

  // 6b. Standalone NetMap app (SVG topology + scan)
  await dock("NetMap");
  await front.locator(".nm-map").waitFor();
  await front.getByRole("button", { name: "Varrer rede" }).click();
  await front.getByRole("button", { name: /^srv-jan-stage\.sb,/ }).click();
  if (await front.getByLabel("Senha, token ou código 2FA").isVisible()) {
    await front.getByLabel("Senha, token ou código 2FA").fill("janela2021");
    await front.getByRole("button", { name: "Conectar" }).click();
  }
  await front.getByRole("button", { name: "Varrer daqui" }).click();
  await front.getByRole("button", { name: /^srv-clara-ops\.sb,.*Trancada/ }).waitFor();
  await front.getByRole("button", { name: "Lista", exact: true }).click();
  await front.getByRole("cell", { name: "10.14.99.9" }).waitFor();
  await front.getByRole("button", { name: "Mapa", exact: true }).click();
  await snap("04a-netmap-topology");

  // 6c. Standalone Espectro app (notch filter at 140Hz)
  await dock("Espectro");
  await front.locator("#espectro-freq").fill("140");
  await front.getByRole("button", { name: /Aplicar Filtro Notch/ }).click();
  await front.getByText(/TABELA_ZERO/).first().waitFor();
  await snap("04-ferramentas-espectro-tactile");

  // 6d. Standalone Comparador app (light-mode paper diff, click Line 3 = index 2)
  await dock("Comparador");
  await front.locator(".diff-line-btn").nth(2).click();
  await front.getByText(/ADULTERAÇÃO CONFIRMADA/).first().waitFor();
  await snap("04b-ferramentas-comparador-diff");

  // 6e. Upgraded Loja: Corretora de Dados (broker intel), Escritório & Assinaturas, and Extrato Bancário!
  await dock("Loja");
  await front.getByRole("button", { name: /Corretora/ }).click();
  await front.getByText(/Dossiê Orçamentário/).waitFor();
  await snap("04c-loja-corretora-dados");
  await front.locator(".intel-btn.tone-camila").first().click();
  await front.getByText(/Negociado/).first().waitFor();

  await front.getByRole("button", { name: /Escritório & Assin/ }).click();
  await front.getByText("Cafeteira Elétrica de Mesa").waitFor();
  await snap("04d-loja-escritorio-assinaturas");

  await front.getByRole("button", { name: "Extrato", exact: true }).click();
  await front.getByText(/Adiantamento · Jornal da Volta/).waitFor();
  await snap("04e-loja-extrato-bancario");

  // 7. Ficha RPG: upgrade a skill with starting Skill Point, open Thought Cabinet & Minha História + Interactive Inner Monologue!
  await page.locator(".flux-sidebar").getByRole("button", { name: /Voz Insistindo/ }).click();
  const monoDialog = page.getByRole("dialog", { name: "Monólogo Interno" });
  await monoDialog.waitFor();
  await monoDialog.getByText("A Auditoria da Sua Própria Geladeira").waitFor();
  await snap("09-monologo-interno");
  await monoDialog.locator(".monologue-choice-btn").first().click();
  await monoDialog.waitFor({ state: "detached" });
  const monoToastOk = page.locator(".event-toast").getByRole("button", { name: "OK" });
  if (await monoToastOk.isVisible()) await monoToastOk.click();

  await dock("Ficha RPG");
  await front.getByRole("button", { name: "Melhorar Paranoia" }).click();
  await front.getByRole("button", { name: "Gabinete de Ideias" }).click();
  await snap("05-ficha-rpg-thought-cabinet");
  await front.getByRole("button", { name: "Minha História" }).click();
  await front.getByText(/O Auditor Messiânico do Excel/).waitFor();
  await front.getByText(/1 registradas/).waitFor();
  await snap("10-minha-historia-lore");

  // 8. Terminal: run scan & status
  await dock("Terminal");
  await front.getByLabel("Comando do terminal").fill("scan");
  await page.keyboard.press("Enter");
  await front.getByText(/NetMap|Nenhum novo nó/).first().waitFor();

  // 9. Recover an unpinned finding from the archive and inspect an unlocked line of inquiry.
  await dock("Mural");
  await front.getByRole("button", { name: /Capítulo IV — Operação Tabela Zero/ }).click();
  await front.getByRole("heading", { name: "Operação Tabela Zero" }).waitFor();
  await snap("06-mural-progressivo");
  await front.getByRole("button", { name: /Acervo/ }).click();
  const archive = front.getByRole("complementary", { name: "Acervo do caso" });
  await archive.getByRole("searchbox").fill("linha");
  await archive.getByRole("searchbox").fill("");
  await archive.getByRole("button", { name: /Fixar/ }).first().click();
  await front.locator(".pin-card:focus").waitFor();
  await front.getByRole("button", { name: "Afastar" }).click();
  await front.locator(".board-viewport").evaluate((el) => el.scrollTo(0, 0));
  await snap("07-mural-quadro-visual");

  // 10. Multi-slot Save/Resume + Font Scale Settings check
  await dock("Contrato");
  await front.locator(".case-bill").click();
  await front.getByRole("button", { name: "Boletos & Agiota" }).waitFor();
  await front.locator(".shop-main").getByText(/Aluguel/).first().waitFor();
  await dock("Contrato");
  await front.locator(".desk-pins button").first().click();
  await front.locator(".pin-card").first().waitFor();
  await dock("Contrato");
  await snap("07b-contrato");
  await front.getByRole("button", { name: /Fonte: Normal/ }).click();
  await front.getByRole("button", { name: /Fonte: Grande/ }).waitFor();
  await front.locator(".save-slot-row", { hasText: "Slot 2" }).getByRole("button", { name: "Salvar" }).click();
  await front.getByText(/Progresso salvo em Slot 2/).waitFor();
  await front.getByRole("button", { name: "Salvar Progresso" }).click();
  await page.reload();
  await page.locator(".active").getByRole("button", { name: /Retomar Progresso Salvo/ }).click();
  await page.locator(".active").getByText("Campanha retomada.").waitFor();
  await dock("Mural");
  await front.locator(".journal-progress").getByText("1 / 4").waitFor();
  await front.getByRole("button", { name: "Entregar dossiê" }).click();
  await front.getByRole("button", { name: "Publicar e Encerrar Operação" }).click();
  await front.getByRole("button", { name: "Jogar Nova Investigação" }).waitFor();

  // The actual bundled desktop sends only after opt-in, through a fake native
  // event transport executing the same main-side listener. No provider network.
  const bridgePage = await browser.newPage({ viewport: { width: 1400, height: 860 } });
  bridgePage.on("pageerror", (e) => errors.push(e.message));
  await bridgePage.route("**/*", routeLocal);
  const turns = [];
  const emit = (message) => { void bridgePage.evaluate(npcEventScript(message)); };
  const native = createNpcHostListener("test/padrao", async (request, model) => {
    turns.push({ request, model });
    if (request.playerMessage === "falha de teste") throw new Error("mock offline");
    return {
      source: "openrouter", reply: "Resposta nativa de teste.", moodCue: "",
      trustDelta: 0, suspicionDelta: 0, fearDelta: 0,
    };
  }, emit);
  await bridgePage.exposeFunction("npcHostForTest", (detail) => native({ data: { detail } }));
  await bridgePage.addInitScript(() => {
    window.__electrobunSendToHost = (payload) => { void window.npcHostForTest(payload); };
  });
  await bridgePage.goto("https://bruma.test/views/desktop/index.html");
  const bridgeFront = bridgePage.locator(".win.active");
  const bridgeDock = (name) =>
    bridgePage.locator("nav.dock-bar").getByRole("button", { name, exact: false }).click();
  const messageInput = () => bridgeFront.getByRole("textbox");
  const send = () => bridgeFront.getByRole("button", { name: "Enviar", exact: true }).click();
  await bridgeFront.getByRole("button", { name: /Aceitar Contrato/ }).click();
  await messageInput().fill("Pergunta offline");
  await send();
  assert.equal(turns.length, 0);
  await bridgeDock("Contrato");
  await bridgeFront.getByRole("button", { name: "Preferências" }).click();
  await bridgeFront.getByLabel("Modelo de IA").fill("test/escolhido");
  await bridgeFront.getByRole("button", { name: "Habilitar ponte de IA" }).click();
  await bridgeFront.getByText("OpenRouter Nativo Ativo").waitFor();

  await bridgeDock("Mensagens");
  await messageInput().fill("Pergunta pela ponte fictícia");
  await send();
  await bridgeFront.locator(".msg-bubble").getByText("Resposta nativa de teste.").waitFor();
  assert.equal(turns.length, 1);
  assert.equal(turns[0].model, "test/escolhido");
  assert.equal(turns[0].request.playerMessage, "Pergunta pela ponte fictícia");

  const messagesBeforeFailure = await bridgeFront.locator("article.msg-bubble").count();
  await messageInput().fill("falha de teste");
  await send();
  const fallback = bridgeFront.locator("article.msg-bubble").nth(messagesBeforeFailure + 1);
  await fallback.getByText(/O fechamento é no Dia 7/).waitFor();
  assert.equal(turns.length, 2);
  await messageInput().fill("Outra pergunta");
  assert.equal(await bridgeFront.getByRole("button", { name: "Enviar", exact: true }).isEnabled(), true);

  // 11. Dedicated AI Config Screen: API key setup, preset model selection, connection test & clear!
  const cfgPage = await browser.newPage({
    viewport: { width: 1400, height: 860 },
    reducedMotion: "reduce",
  });
  cfgPage.on("pageerror", (e) => errors.push(e.message));
  await cfgPage.route("**/*", routeLocal);
  let cfgKey = null;
  let cfgModel = "mistralai/mistral-5-flash";
  let cfgProvider = "openrouter";
  const cfgEmit = (message) => {
    void cfgPage.evaluate(npcEventScript(message));
  };
  const cfgNative = createNpcHostListener(
    cfgModel,
    async (request, model) => ({
      source: "openrouter",
      reply: `Resposta via ${model || cfgModel}.`,
      moodCue: "",
      trustDelta: 0,
      suspicionDelta: 0,
      fearDelta: 0,
    }),
    cfgEmit,
    {
      getStatus: () => ({ model: cfgModel, provider: cfgProvider, hasApiKey: Boolean(cfgKey), hasEnvKey: false }),
      setConfig: ({ apiKey, model, provider }) => {
        if (apiKey === null) cfgKey = null;
        else if (apiKey) cfgKey = apiKey;
        if (model) cfgModel = model;
        if (provider) cfgProvider = provider;
        return { model: cfgModel, provider: cfgProvider, hasApiKey: Boolean(cfgKey), hasEnvKey: false };
      },
      testConnection: async ({ apiKey, model }) => ({
        ok: Boolean(apiKey || cfgKey),
        model: model || cfgModel,
        message: `Conexão confirmada com ${model || cfgModel} (38 ms).`,
        latencyMs: 38,
      }),
    },
  );
  await cfgPage.exposeFunction("npcConfigHostForTest", (detail) => cfgNative({ data: { detail } }));
  await cfgPage.addInitScript(() => {
    window.__electrobunSendToHost = (payload) => {
      void window.npcConfigHostForTest(payload);
    };
  });
  await cfgPage.goto("https://bruma.test/views/desktop/index.html");
  await cfgPage.getByRole("button", { name: /Configurar IA/ }).click();
  const cfgDialog = cfgPage.getByRole("dialog", { name: "Configurações e IA" });
  await cfgDialog.waitFor();
  await cfgDialog.getByLabel("Chave de API OpenRouter").fill("sk-or-v1-demo-key-9876");
  await cfgDialog.getByRole("button", { name: "Salvar chave" }).click();
  await cfgDialog.getByText(/Salva: sk-or-••••9876/).waitFor();
  assert.equal(cfgKey, "sk-or-v1-demo-key-9876");
  await cfgDialog.getByRole("button", { name: "Modelos", exact: true }).click();
  await cfgDialog.getByRole("button", { name: /Claude 3\.5 Haiku/ }).click();
  assert.equal(
    await cfgDialog.getByLabel("Modelo OpenRouter personalizado").inputValue(),
    "anthropic/claude-3.5-haiku",
  );
  await cfgDialog.getByRole("button", { name: "Testar conexão" }).click();
  await cfgDialog.getByText(/Conexão confirmada com anthropic\/claude-3\.5-haiku/).waitFor();
  if (shots) {
    await cfgPage.screenshot({ path: join(shots, "08-config-openrouter.png") });
  }
  await cfgDialog.getByRole("button", { name: "Leitura e áudio" }).click();
  await cfgDialog.getByRole("button", { name: "Fonte: Normal" }).click();
  await cfgDialog.getByRole("button", { name: "Fonte: Grande" }).waitFor();
  await cfgDialog.getByRole("button", { name: "Conexão", exact: true }).click();
  await cfgDialog.getByRole("button", { name: "Limpar chave" }).click();
  assert.equal(cfgKey, null);
  await cfgDialog.getByRole("button", { name: "Concluir" }).click();
  await cfgDialog.waitFor({ state: "detached" });

  assert.deepEqual(errors, []);
  console.log("Desktop Dossiê (Operação Tabela Zero) E2E Chromium: TODOS OS FLUXOS VERIFICADOS.");
} finally {
  if (browser) await browser.close();
  rmSync(folder, { recursive: true, force: true });
}
