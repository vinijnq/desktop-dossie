import { Case, hosts, clock, line, type Host } from "../kernel";

const apps = [
  "Contrato",
  "Mensagens",
  "Máquinas",
  "Terminal",
  "Arquivos",
  "Processos",
  "Logs",
  "Mural",
];
const icons = ["▤", "✉", "▣", ">_", "▱", "≋", "☷", "◇"];
const windows = new Map<string, HTMLElement>();
const el = (selector: string) => document.querySelector<HTMLElement>(selector)!;
let game = new Case(),
  host: Host = "Redação",
  z = 0;
let file = "",
  notice = "",
  verdict = "";
const history = { Redação: "", Chuva: "" };
const button = (label: string, action: string, style = "") =>
  `<button class="${style}" data-action="${action}">${label}</button>`;
const go = (app: string, label = app) =>
  button(label, "open:" + app, "primary");
const run = (cmd: string) => game.execute(host, cmd);
const row = (...items: string[]) => `<div class="row">${items.join("")}</div>`;

function content(app: string) {
  if (app === "Contrato")
    return (
      `<div class="paper"><small>JORNAL DA VOLTA &nbsp; / &nbsp; CASO 01</small>
    <h1>O arquivo que sumiu</h1>
    <p>O orçamento interno das obras do cais apareceu numa página pública. A Linha Clara diz que Lia publicou a planilha às <b>23h14</b>.</p>
    <p>“A edição fecha à meia-noite. Temos base pra repetir essa acusação? Preciso de uma cópia com horário.”</p></div>` +
      (game.accepted
        ? row(go("Mensagens"), go("Mural"))
        : button("Aceitar contrato →", "accept", "primary"))
    );
  if (app === "Mensagens")
    return game.accepted
      ? `<small>CAIXA DE ENTRADA &nbsp; / &nbsp; 02</small>
    <p><b>Lia · 23h19</b><br>Revisei a planilha antes da última barca. Não publiquei nada. Deixei o histórico na Redação. Pergunta pra Nina se a página ficou no arquivo.</p>
    <p><b>Nina · 23h22</b><br>Achei a nota 07 na estação Chuva. Em Arquivos, recupere a cópia e avance o relógio duas vezes. Veja se o anexo já estava lá.</p>` +
          row(button("Abrir Chuva →", "rain", "primary"), go("Máquinas"))
      : go("Contrato", "Consultar contrato");
  if (app === "Mural") {
    const proof = game.board[0];
    if (!proof)
      return (
        "<h1>Mural vazio</h1><p>Examine uma cópia em Arquivos e fixe a prova aqui.</p>" +
        go("Arquivos")
      );
    return (
      `<div class="paper"><small>CHUVA / ${proof.file!.proof} · PID ${proof.pid}</small><p>${proof.file!.body}</p>Extraída às ${clock(proof.time)}</div>` +
      (verdict
        ? `<p>${verdict}</p>` +
          row(button("Rever conclusão", "review"), button("Novo caso", "reset"))
        : "<p>Qual conclusão enviar ao editor?</p>" +
          row(
            button("Lia publicou às 23h14", "accuse"),
            button("O anexo já era público", "earlier", "primary"),
          ))
    );
  }
  const m = game.machines[host],
    s = m.state;
  const bar =
    row(
      ...hosts.map((h) => button(h, "host:" + h, h === host ? "selected" : "")),
    ) +
    `<small>${s.online ? "● LIGADA" : "○ DESLIGADA"} &nbsp; ${clock(s.time)}</small>`;
  const advance = button("+1 segundo", "cmd:avancar");
  const feedback = `<aside>${notice}</aside>`;
  if (app === "Máquinas")
    return (
      bar +
      row(
        button(
          s.online ? "Desligar" : "Ligar",
          s.online ? "cmd:desligar" : "cmd:ligar",
        ),
        button("Reiniciar", "cmd:reiniciar"),
        advance,
      ) +
      `<p>Snapshot · ${clock(m.snapshot.time)} · ${m.snapshot.online ? "ligada" : "desligada"} · ${m.snapshot.disk.length} arquivos</p>` +
      row(
        button("Salvar snapshot", "cmd:salvar"),
        button("Restaurar", "cmd:restaurar"),
      ) +
      "<p>Restaurar substitui apenas o estado desta máquina. O mural preserva as provas já coletadas.</p>" +
      go("Terminal", "Abrir console") +
      feedback
    );
  if (app === "Terminal")
    return (
      bar +
      `<pre id="output"></pre><form><input aria-label="Comando" placeholder="Digite ajuda e pressione Enter" autocomplete="off"></form>`
    );
  if (!s.online) return bar + row(button("Ligar", "cmd:ligar", "primary"));
  const job = s.processes.find((p) => p.due);
  const controls = row(
    advance,
    job ? `<small>Extração · ${job.due! - s.time}s</small>` : "",
  );
  if (app === "Logs" || app === "Processos")
    return bar + controls + `<pre>${run(app.toLowerCase())}</pre>` + feedback;
  const selected = s.disk.find((f) => f.name === file);
  return (
    bar +
    row(
      ...s.disk.map((f) =>
        button(f.name, "file:" + f.name, f === selected ? "selected" : ""),
      ),
    ) +
    (selected
      ? `<small>${selected.access.toUpperCase()}</small><pre>${run("ler " + file)}</pre>`
      : "") +
    (host === "Chuva" && !s.disk.some((f) => f.proof) && !job
      ? button("Recuperar cópia", "cmd:recuperar", "primary")
      : "") +
    (selected?.proof ? button("Fixar no mural", "cmd:fixar", "primary") : "") +
    controls +
    feedback
  );
}

function tasks() {
  el("#tasks").innerHTML = Array.from(windows, ([app, w]) =>
    button(app, "task:" + app, w.classList.contains("front") ? "selected" : ""),
  ).join("");
}
function refresh() {
  const draft = document.querySelector("input")?.value || "";
  const typing = document.activeElement instanceof HTMLInputElement;
  for (const [app, w] of windows)
    w.querySelector("article")!.innerHTML = content(app);
  const output = document.querySelector("#output");
  if (output) {
    output.textContent =
      history[host] || "Console local · " + host + "\n" + run("ajuda");
    const input = el("input") as HTMLInputElement;
    input.value = draft;
    if (typing) input.focus();
  }
  el("#status").textContent =
    host + "  /  " + clock(game.machines[host].state.time);
  tasks();
}
function focusWindow(w?: HTMLElement) {
  for (const win of windows.values()) win.classList.toggle("front", win === w);
  if (w) {
    w.hidden = false;
    w.style.zIndex = String(++z);
  }
  tasks();
}
function position(w: HTMLElement, x: number, y: number) {
  w.style.left =
    Math.max(0, Math.min(x, innerWidth - w.offsetWidth - 4)) + "px";
  w.style.top =
    Math.max(40, Math.min(y, innerHeight - w.offsetHeight - 50)) + "px";
}
function show(app: string) {
  let w = windows.get(app);
  if (!w) {
    const panel = document.createElement("section");
    panel.id = app;
    panel.innerHTML = `<div class="title"><b>${app}</b><button aria-label="Minimizar" data-action="min">−</button><button aria-label="Fechar" data-action="close">×</button></div><article></article>`;
    windows.set(app, panel);
    el("main").append(panel);
    panel.onpointerdown = (e) => {
      focusWindow(panel);
      const target = e.target as Element;
      if (!target.closest(".title") || target.closest("button")) return;
      const dx = e.clientX - panel.offsetLeft,
        dy = e.clientY - panel.offsetTop;
      panel.setPointerCapture(e.pointerId);
      panel.onpointermove = (ev) =>
        position(panel, ev.clientX - dx, ev.clientY - dy);
      panel.onlostpointercapture = () => (panel.onpointermove = null);
    };
    w = panel;
    refresh();
    const n = (windows.size - 1) % 5;
    position(
      w,
      Math.max(116, innerWidth * 0.18) + n * 72,
      innerHeight * 0.17 + n * 39,
    );
  }
  focusWindow(w);
  position(w, w.offsetLeft, w.offsetTop);
  if (app === "Terminal") el("input").focus();
}
window.onresize = () => {
  for (const w of windows.values())
    if (!w.hidden) position(w, w.offsetLeft, w.offsetTop);
};
function command(cmd: string) {
  const result = run(cmd);
  notice = result;
  if (cmd === "restaurar") file = "";
  if (cmd === "avancar" && game.machines[host].state.disk.some((f) => f.proof))
    file = "copia.txt";
  if (cmd === "fixar" && result === "Prova fixada") show("Mural");
  return result;
}
document.onsubmit = (e) => {
  e.preventDefault();
  const input = el("input") as HTMLInputElement;
  const cmd = input.value.trim();
  input.value = "";
  const result = command(cmd);
  history[host] = (history[host] + "> " + cmd + "\n" + result + "\n").slice(
    -1800,
  );
  notice = "";
  refresh();
  const area = el("#Terminal article");
  area.scrollTop = area.scrollHeight;
};
document.onclick = (e) => {
  const target = (e.target as Element).closest("button");
  if (!target) return;
  const [action, arg] = target.dataset.action!.split(":");
  notice = "";
  switch (action) {
    case "open":
      show(arg);
      return;
    case "task":
      if (!windows.get(arg)!.classList.contains("front")) {
        show(arg);
        return;
      }
    case "min":
    case "close": {
      const w = target.closest("section") || windows.get(arg)!;
      w.hidden = true;
      if (action === "close") {
        windows.delete(w.id);
        w.remove();
      }
      focusWindow(
        [...windows.values()]
          .filter((a) => !a.hidden)
          .sort((a, b) => Number(b.style.zIndex) - Number(a.style.zIndex))[0],
      );
      return;
    }
    case "host":
      host = arg as Host;
      file = "";
      break;
    case "file":
      file = arg;
      break;
    case "cmd":
      command(arg);
      break;
    case "rain":
      host = "Chuva";
      file = "indice.txt";
      show("Arquivos");
      break;
    case "accept":
      game.accepted = true;
      show("Mensagens");
      break;
    case "accuse":
      verdict =
        "Conclusão fraca. A revisão não comprova publicação. Confira o horário da cópia.";
      break;
    case "earlier":
      verdict =
        "Dossiê parcial entregue. A cópia antecede as 23h14 em 21 minutos. O jornal suspendeu a acusação. A autoria segue em aberto.";
      break;
    case "review":
      verdict = "";
      break;
    case "reset":
      location.reload();
      return;
  }
  refresh();
  window.dispatchEvent(new Event("resize"));
};
el("nav").innerHTML = apps
  .map((app, i) =>
    button(`<i aria-hidden="true">${icons[i]}</i>${app}`, "open:" + app),
  )
  .join("");
show("Contrato");
