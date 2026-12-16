export const hosts = ["Redação", "Chuva"] as const;
export type Host = (typeof hosts)[number];
export const folders = ["Fontes", "Trabalho", "Arquivo"] as const;
export type Folder = (typeof folders)[number];
export type WorkFile = {
  id: number;
  name: string;
  body: string;
  folder: Exclude<Folder, "Fontes">;
};
export type Change = {
  op: "criar" | "editar" | "renomear" | "mover" | "copiar";
  name: string;
  target?: string;
  body?: string;
};
export type Outcome = { error: string; file?: WorkFile };
export const commands = [
  ["pasta", "Ir para Fontes, Trabalho ou Arquivo"],
  ["voltar", "Pasta anterior"],
  ["listar", "Listar a pasta"],
  ["ler", "Ler por nome"],
  ["buscar", "Buscar texto nesta pasta"],
  ["criar", "NOME TEXTO"],
  ["editar", "NOME TEXTO"],
  ["renomear", "NOME NOVO"],
  ["copiar", "NOME NOVO"],
  ["mover", "NOME PASTA"],
  ["catalogar", "Inventário em Trabalho"],
  ["processos", "Consultar estados"],
  ["pausar", "Suspender por PID"],
  ["retomar", "Continuar por PID"],
  ["cancelar", "Cancelar por PID"],
  ["logs", "Consultar eventos"],
  ["recuperar", "Extrair em Chuva"],
  ["avancar", "Avançar um segundo"],
  ["fixar", "Enviar ao mural"],
  ["salvar", "Salvar snapshot"],
  ["restaurar", "Repor snapshot"],
  ["desligar", "Desligar estação"],
  ["ligar", "Ligar estação"],
  ["reiniciar", "Reiniciar estação"],
  ["ajuda", "Listar comandos"],
] as const;
const fold = (s: string) => s.normalize("NFC").toLowerCase();
const validName = (name: string) => /^[\p{L}\d][\p{L}\d._-]{0,47}$/u.test(name);
const folderByName = (name: string) =>
  folders.find((f) => fold(f) === fold(name));
export const isJob = (p: Process) => p.status !== "encerrado" && !!p.duration;

type FileEntry = {
  name: string;
  body: string;
  access: "livre" | "contrato" | "sistema";
  proof?: string;
};
type Process = {
  pid: number;
  name: string;
  duration?: number;
  left?: number;
  status: "pausado" | "ativo" | "aguardando" | "encerrado";
  due?: number;
};
type Event = {
  time: number;
  pid: number;
  text: string;
  workId?: number;
  file?: FileEntry;
};
type State = {
  folder: Folder;
  back: Folder[];
  forward: Folder[];
  work: WorkFile[];
  nextFile: number;
  online: boolean;
  time: number;
  next: number;
  processes: Process[];
  disk: FileEntry[];
  log: Event[];
};

export function clock(seconds: number) {
  return [
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

export function line(e: Event) {
  return `${clock(e.time)}  #${e.pid}  ${e.text}${e.file ? " · " + e.file.name + " · " + e.file.body : ""}`;
}

function initial(host: Host): State {
  const disk: FileEntry[] =
    host === "Redação"
      ? [
          {
            name: "revisao.txt",
            access: "contrato",
            body: "22h36 · Lia revisou porto-07.ods na pasta interna. Ação registrada: edição.",
          },
          {
            name: "plantao.txt",
            access: "contrato",
            body: "23h14 · Novo link para porto-07.ods. Conta de plantão. Operação: renovar.",
          },
        ]
      : [
          {
            name: "indice.txt",
            access: "livre",
            body: "Acervo da noite · nota 07, obras do cais. Use Recuperar cópia para extrair a página.",
          },
          {
            name: "lote.sb",
            access: "sistema",
            body: "22h53 · Página pública da Linha Clara · Obras do cais · Anexo disponível: porto-07.ods",
          },
        ];
  return {
    folder: "Fontes",
    back: [],
    forward: [],
    work: [],
    nextFile: 1,
    online: false,
    time: 23 * 3600 + 24 * 60,
    next: 1,
    disk,
    processes: [],
    log: [],
  };
}

class Machine {
  state: State;
  snapshot: State;
  // Each virtual desktop has its own clipboard. Never touch the host clipboard.
  clipboard?: WorkFile;
  commandLine = "";
  copy(id: number) {
    const f = this.working.find((x) => x.id === id);
    if (!this.state.online || !f) return false;
    this.clipboard = { ...f };
    return true;
  }
  paste(name = this.clipboard?.name): Outcome {
    const clip = this.clipboard;
    if (!clip || !name) return { error: "Nada para colar" };
    const result = this.change({ op: "criar", name, body: clip.body });
    if (result.file) {
      const event = this.state.log.at(-1)!;
      event.text =
        "Colagem · " +
        clip.folder +
        "/" +
        clip.name +
        " → " +
        result.file.folder +
        "/" +
        result.file.name;
    }
    return result;
  }
  constructor(host: Host) {
    this.state = initial(host);
    this.power("ligar");
    this.snapshot = structuredClone(this.state);
  }
  spawn(name: string, due?: number) {
    const p: Process = {
      pid: this.state.next++,
      name,
      status: due ? "aguardando" : "ativo",
      duration: due ? due - this.state.time : undefined,
      due,
    };
    this.state.processes.push(p);
    return p.pid;
  }
  record(pid: number, text: string, file?: FileEntry) {
    this.state.log.push({ time: this.state.time, pid, text, file });
  }
  power(op: string) {
    const s = this.state;
    if (op === "salvar") {
      this.snapshot = structuredClone(s);
      return "Snapshot salvo";
    }
    if (op === "restaurar") {
      this.clipboard = undefined;
      this.state = structuredClone(this.snapshot);
      return "Snapshot restaurado";
    }
    if (s.online && op !== "ligar") {
      this.record(this.kernel(), "Desligamento");
      for (const p of s.processes) {
        p.status = "encerrado";
        delete p.due;
        delete p.left;
      }
      s.online = false;
    }
    if (!s.online && op !== "desligar") {
      s.online = true;
      this.record(this.spawn("núcleo"), "Inicialização");
      this.spawn("console");
    }
    return s.online ? "Ligada" : "Desligada";
  }
  kernel() {
    return this.state.processes.find(
      (p) => p.name === "núcleo" && p.status === "ativo",
    )!.pid;
  }

  navigate(folder: Folder) {
    const s = this.state;
    if (!s.online || s.folder === folder) return;
    s.back = [...s.back.slice(-31), s.folder];
    s.forward = [];
    s.folder = folder;
  }
  history(forward: boolean) {
    const s = this.state;
    if (!s.online) return;
    const next = (forward ? s.forward : s.back).pop();
    if (next) {
      (forward ? s.back : s.forward).push(s.folder);
      s.folder = next;
    }
  }
  get working() {
    return this.state.work.filter((f) => f.folder === this.state.folder);
  }
  // Virtual names are labels. They are never resolved as operating system paths.
  change({ op, name, target = "", body = "" }: Change): Outcome {
    const s = this.state;
    if (!s.online) return { error: "Máquina desligada" };
    if (s.folder === "Fontes") return { error: "Fontes somente para leitura" };
    const source = this.working.find((f) => fold(f.name) === fold(name));
    if (op !== "criar" && !source) return { error: "Arquivo ausente" };
    const folder = op === "mover" ? folderByName(target) : s.folder;
    if (!folder || folder === "Fontes")
      return { error: "Escolha Trabalho ou Arquivo" };
    if (op === "mover" && folder === s.folder)
      return { error: "O arquivo já está nessa pasta" };
    const dest = (
      op === "copiar" || op === "renomear" ? target : (source?.name ?? name)
    ).normalize("NFC");
    if (!validName(dest))
      return {
        error:
          "Use até 48 letras ou números, ponto, hífen ou sublinhado. Comece com letra ou número.",
      };
    if (
      op !== "editar" &&
      s.work.some((f) => f.folder === folder && fold(f.name) === fold(dest))
    )
      return { error: "Já existe um arquivo com esse nome" };
    if (body.length > 4000) return { error: "O texto excede 4.000 caracteres" };
    const create = op === "criar" || op === "copiar";
    if (create && s.work.length >= 120)
      return { error: "A estação atingiu o limite de 120 arquivos" };
    const file: WorkFile = create
      ? {
          id: s.nextFile++,
          name: dest,
          folder,
          body: op === "copiar" ? source!.body : body,
        }
      : source!;
    const previous = source?.name;
    if (create) s.work.push(file);
    else {
      file.folder = folder;
      file.name = dest;
      if (op === "editar") file.body = body;
    }
    const label = {
      criar: "Criação",
      editar: "Edição",
      renomear: "Renomeação",
      copiar: "Cópia",
      mover: "Transferência",
    }[op];
    const from = previous && previous !== dest ? previous + " → " : "";
    const pid = s.processes.find(
      (p) => p.name === "console" && p.status === "ativo",
    )!.pid;
    s.log.push({
      time: s.time,
      pid,
      text: label + " · " + from + folder + "/" + dest,
      workId: file.id,
    });
    return { error: "", file };
  }
  report(prefix: string, body: string, pid: number) {
    const s = this.state;
    if (s.work.length >= 120) return undefined;
    let index = s.nextFile;
    let name = prefix + "-" + index + ".txt";
    while (
      s.work.some((f) => f.folder === "Trabalho" && fold(f.name) === fold(name))
    )
      name = prefix + "-" + ++index + ".txt";
    const file: WorkFile = {
      id: s.nextFile++,
      folder: "Trabalho",
      name,
      body: body.slice(0, 4000),
    };
    s.work.push(file);
    s.log.push({
      time: s.time,
      pid,
      text: "Relatório · Trabalho/" + name,
      workId: file.id,
    });
    return file;
  }
  exportLog(indices: number[]) {
    const s = this.state;
    if (!s.online || !indices.length) return undefined;
    const body = indices
      .map((i) => s.log[i])
      .filter(Boolean)
      .map(line)
      .join("\n");
    if (!body || body.length > 4000) return undefined;
    return this.report(
      "eventos",
      body,
      s.processes.find((p) => p.name === "console" && p.status === "ativo")!
        .pid,
    );
  }
  control(cmd: string, pid: number) {
    if (!this.state.online) return "Máquina desligada";
    const s = this.state;
    const p = s.processes.find((p) => p.pid === pid);
    if (!p || !isJob(p)) return "Tarefa ausente, encerrada ou protegida";
    if (cmd === "pausar" && p.due) {
      p.left = p.due - s.time;
      delete p.due;
      p.status = "pausado";
    } else if (cmd === "retomar" && p.left) {
      p.due = s.time + p.left;
      delete p.left;
      p.status = "aguardando";
    } else if (cmd === "cancelar") {
      p.status = "encerrado";
      delete p.due;
      delete p.left;
    } else return "Ação indisponível neste estado";
    const message =
      cmd === "pausar"
        ? "Tarefa pausada"
        : cmd === "retomar"
          ? "Tarefa retomada"
          : "Tarefa cancelada";
    this.record(pid, message);
    return message;
  }
  advance() {
    const s = this.state;
    s.time++;
    for (const p of s.processes) {
      if (p.due !== s.time) continue;
      if (p.name === "catálogo") {
        p.status = "encerrado";
        delete p.due;
        const inventory = s.work
          .map(
            (f) =>
              f.folder + "/" + f.name + " · " + f.body.length + " caracteres",
          )
          .join("\n");
        if (
          inventory.length > 4000 ||
          !this.report("catalogo", inventory, p.pid)
        )
          this.record(p.pid, "Catálogo excede o limite de espaço");
        continue;
      }
      const source = s.disk.find((f) => f.name === "lote.sb")!;
      const file: FileEntry = {
        name: "copia.txt",
        body: source.body,
        access: "contrato",
        proof: "CH-07",
      };
      s.disk.push(file);
      this.record(p.pid, "Extração CH-07", file);
      p.status = "encerrado";
      delete p.due;
    }
  }
}

// Saved stations contain game data only. Rebuild protected sources and the
// shared event/file identity instead of trusting the serialized disk.
function restoreState(h: Host, s: State): State {
  function check(ok: unknown) {
    if (!ok) throw Error("Estação inválida");
  }
  const clean = initial(h);
  check(
    typeof s.online === "boolean" &&
      Number.isSafeInteger(s.time) &&
      s.time >= clean.time,
  );
  check(folders.includes(s.folder));
  for (const list of [s.back, s.forward])
    check(
      Array.isArray(list) &&
        list.length <= 32 &&
        list.every((f) => folders.includes(f)),
    );
  check(
    Array.isArray(s.work) &&
      s.work.length <= 120 &&
      s.nextFile === s.work.length + 1,
  );
  const names = new Set<string>();
  for (const [i, f] of s.work.entries()) {
    check(
      f.id === i + 1 &&
        (f.folder === "Trabalho" || f.folder === "Arquivo") &&
        typeof f.name === "string" &&
        validName(f.name) &&
        typeof f.body === "string" &&
        f.body.length <= 4000,
    );
    const key = f.folder + "/" + fold(f.name);
    check(!names.has(key));
    names.add(key);
  }
  check(Array.isArray(s.processes) && s.next === s.processes.length + 1);
  for (const [i, p] of s.processes.entries()) {
    const service = p.name === "núcleo" || p.name === "console";
    check(
      p.pid === i + 1 &&
        (service ||
          p.name === "catálogo" ||
          (p.name === "extrator" && h === "Chuva")),
    );
    check(p.duration === (service ? undefined : p.name === "catálogo" ? 3 : 2));
    if (p.status === "encerrado" || p.status === "ativo") {
      check(!p.due && !p.left && (p.status !== "ativo" || service));
    } else {
      check(s.online && !service);
      const remaining = p.status === "pausado" ? p.left : p.due! - s.time;
      check(
        Number.isSafeInteger(remaining) &&
          remaining! > 0 &&
          remaining! <= p.duration!,
      );
      check(
        p.status === "pausado"
          ? p.due === undefined
          : p.status === "aguardando" &&
              p.left === undefined &&
              Number.isSafeInteger(p.due),
      );
    }
  }
  for (const name of ["núcleo", "console"])
    check(
      s.processes.filter((p) => p.name === name && p.status === "ativo")
        .length === Number(s.online),
    );
  check(Array.isArray(s.log));
  for (const e of s.log) {
    check(
      Number.isInteger(e.pid) &&
        s.processes[e.pid - 1] &&
        Number.isSafeInteger(e.time) &&
        e.time >= clean.time &&
        e.time <= s.time &&
        typeof e.text === "string",
    );
    if (e.workId !== undefined)
      check(Number.isInteger(e.workId) && s.work[e.workId - 1]);
    if (e.file) {
      check(
        h === "Chuva" &&
          clean.disk.length === 2 &&
          e.text === "Extração CH-07" &&
          s.processes[e.pid - 1].name === "extrator" &&
          s.processes[e.pid - 1].status === "encerrado",
      );
      e.file = {
        name: "copia.txt",
        body: clean.disk.find((f) => f.name === "lote.sb")!.body,
        access: "contrato",
        proof: "CH-07",
      };
      clean.disk.push(e.file);
    }
  }
  s.disk = clean.disk;
  return s;
}
export type Reader = "Lia" | "Nina";
export type Finding = "revisao.txt" | "plantao.txt";
export const decisions = {
  fraca:
    "Conclusão fraca. A revisão não comprova publicação. Confira o horário da cópia.",
  parcial:
    "Dossiê parcial entregue. A cópia antecede as 23h14 em 21 minutos. O jornal suspendeu a acusação. A autoria segue em aberto.",
};
export type Decision = keyof typeof decisions | "";
export const saveKey = "desktop-dossie.piloto";

export class Case {
  machines = { Redação: new Machine("Redação"), Chuva: new Machine("Chuva") };
  accepted = false;
  board: Event[] = [];

  read: Record<Reader, boolean> = { Lia: false, Nina: false };
  findings: Finding[] = [];
  decision: Decision = "";
  drafts: Record<Reader, string> = { Lia: "", Nina: "" };
  notes: { host: Host; name: string; body: string }[] = [];
  pinNote(host: Host, file: WorkFile) {
    if (!this.accepted) return;
    if (
      !this.notes.some(
        (n) => n.host === host && n.name === file.name && n.body === file.body,
      )
    )
      this.notes.push({ host, name: file.name, body: file.body });
  }
  includeStations = false;
  // Standard saves never include typed text. Extended saves require explicit opt-in.
  checkpoint(include = this.includeStations) {
    const proof = this.board[0];
    return JSON.stringify({
      version: include ? 2 : 1,
      ...(include
        ? {
            drafts: this.drafts,
            notes: this.notes,
            stations: Object.fromEntries(
              hosts.map((h) => {
                const m = this.machines[h];
                const pack = (state: State) => ({
                  ...state,
                  disk: undefined,
                  log: state.log.map((e) => ({
                    ...e,
                    file: e.file ? true : undefined,
                  })),
                });
                return [
                  h,
                  { state: pack(m.state), snapshot: pack(m.snapshot) },
                ];
              }),
            ),
          }
        : {}),
      accepted: this.accepted,
      read: this.read,
      findings: this.findings,
      decision: this.decision,
      proof: proof ? { pid: proof.pid, time: proof.time } : null,
    });
  }
  static resume(raw: string) {
    try {
      const data = JSON.parse(raw);
      if (
        ![1, 2].includes(data.version) ||
        data.accepted !== true ||
        typeof data.read.Lia !== "boolean" ||
        typeof data.read.Nina !== "boolean" ||
        !Array.isArray(data.findings) ||
        data.findings.length > 2 ||
        !data.findings.every(
          (f: unknown) => f === "revisao.txt" || f === "plantao.txt",
        ) ||
        !["", "fraca", "parcial"].includes(data.decision)
      )
        return null;
      const game = new Case();
      game.accepted = true;
      game.read = { Lia: data.read.Lia, Nina: data.read.Nina };
      game.findings = Array.from(new Set<Finding>(data.findings));
      if (data.proof) {
        const { pid, time } = data.proof;
        const s = game.machines.Chuva.state;
        if (
          !Number.isSafeInteger(pid) ||
          pid < 3 ||
          !Number.isSafeInteger(time) ||
          time < s.time + 2
        )
          return null;
        // The board holds an independent historical copy, as after snapshot restore.
        const source = s.disk.find((f) => f.name === "lote.sb")!;
        game.board.push({
          pid,
          time,
          text: "Extração CH-07",
          file: {
            name: "copia.txt",
            access: "contrato",
            proof: "CH-07",
            body: source.body,
          },
        });
        game.decision = data.decision;
      } else if (data.decision) return null;
      if (data.version === 2) {
        for (const h of hosts) {
          const m = game.machines[h];
          m.state = restoreState(h, data.stations[h].state);
          m.snapshot = restoreState(h, data.stations[h].snapshot);
        }
        for (const reader of ["Lia", "Nina"] as const) {
          if (
            typeof data.drafts[reader] !== "string" ||
            data.drafts[reader].length > 2000
          )
            return null;
          game.drafts[reader] = data.drafts[reader];
        }
        if (
          !Array.isArray(data.notes) ||
          !data.notes.every(
            (n: Case["notes"][number]) =>
              hosts.includes(n.host) &&
              typeof n.name === "string" &&
              validName(n.name) &&
              typeof n.body === "string" &&
              n.body.length <= 4000,
          )
        )
          return null;
        game.notes = data.notes;
        game.includeStations = true;
      }
      return game;
    } catch {
      return null;
    }
  }

  execute(host: Host, input: string): string {
    const m = this.machines[host],
      s = m.state;
    const [cmd, arg = "", ...rest] = input.trim().split(/\s+/);
    if (cmd === "ajuda")
      return commands.map(([name, hint]) => name.padEnd(12) + hint).join("\n");
    if (["ligar", "desligar", "reiniciar", "salvar", "restaurar"].includes(cmd))
      return m.power(cmd);
    if (!s.online) return "Máquina desligada";
    switch (cmd) {
      case "pasta": {
        if (!arg) return s.folder;
        const dest = folderByName(arg);
        if (!dest) return "Pastas disponíveis · " + folders.join(", ");
        m.navigate(dest);
        return s.folder;
      }
      case "voltar":
        m.history(false);
        return s.folder;
      case "listar":
        return s.folder === "Fontes"
          ? s.disk.map((f) => f.name + " · " + f.access).join("\n")
          : m.working.map((f) => f.name).join("\n") || "Pasta vazia";
      case "buscar": {
        const q = fold([arg, ...rest].join(" ").trim());
        if (!q) return "Informe um termo";
        const files =
          s.folder === "Fontes"
            ? s.disk.filter(
                (f) =>
                  f.access === "livre" ||
                  (f.access === "contrato" && this.accepted),
              )
            : m.working;
        return (
          files
            .filter((f) => fold(f.name + " " + f.body).includes(q))
            .map((f) => f.name)
            .join("\n") || "Nenhum resultado"
        );
      }
      case "criar":
      case "editar":
      case "copiar":
      case "mover":
      case "renomear": {
        if (!arg) return "Informe o nome do arquivo";
        const result = m.change({
          op: cmd,
          name: arg,
          target: rest.join(" "),
          body: rest.join(" "),
        });
        return (
          result.error ||
          "Salvo · " + result.file!.folder + "/" + result.file!.name
        );
      }
      case "catalogar": {
        if (!s.work.length) return "Crie um arquivo em Trabalho ou Arquivo";
        if (s.processes.some((p) => p.name === "catálogo" && isJob(p)))
          return "Catálogo em andamento";
        const pid = m.spawn("catálogo", s.time + 3);
        m.record(pid, "Inventário agendado");
        return "Catálogo · PID " + pid + " · avance 3 segundos";
      }
      case "pausar":
      case "retomar":
      case "cancelar":
        return m.control(cmd, Number(arg));
      case "processos":
        return s.processes
          .map(
            (p) =>
              `#${p.pid}  ${p.name}  ${p.status}${p.due ? " até " + clock(p.due) : ""}`,
          )
          .join("\n");
      case "logs":
        return s.log.map(line).reverse().join("\n");
      case "avancar":
        m.advance();
        return clock(s.time);
      case "ler":
      case "fixar": {
        if (cmd === "ler" && s.folder !== "Fontes")
          return (
            m.working.find((f) => fold(f.name) === fold(arg))?.body ??
            "Arquivo ausente"
          );
        const file = s.disk.find(
          (f) => f.name === (cmd === "fixar" ? "copia.txt" : fold(arg)),
        );
        if (!file) return "Arquivo ausente";
        if (file.access === "sistema") return "Leitura reservada ao sistema";
        if (file.access === "contrato" && !this.accepted)
          return "Aceite o contrato primeiro";
        if (cmd === "ler") return file.body;
        const event = s.log.find((e) => e.file === file);
        if (!event || !file.proof) return "Sem procedência";
        if (!this.board.some((e) => e.file?.proof === file.proof))
          this.board.push(structuredClone(event));
        return "Prova fixada";
      }
      case "recuperar": {
        if (!this.accepted) return "Aceite o contrato primeiro";
        if (!s.disk.some((f) => f.name === "lote.sb"))
          return "Lote disponível apenas em Chuva";
        if (s.disk.some((f) => f.proof)) return "Cópia já disponível";
        if (s.processes.some((p) => p.name === "extrator" && isJob(p)))
          return "Extração em andamento";
        const pid = m.spawn("extrator", s.time + 2);
        m.record(pid, "Extração agendada");
        return "Extração em andamento · avance 2 segundos";
      }
      default:
        return "Comando desconhecido · digite ajuda";
    }
  }
}
