export const hosts = ["Redação", "Chuva"] as const;
export type Host = (typeof hosts)[number];
type FileEntry = {
  name: string;
  body: string;
  access: "livre" | "contrato" | "sistema";
  proof?: string;
};
type Process = {
  pid: number;
  name: string;
  status: "ativo" | "aguardando" | "encerrado";
  due?: number;
};
type Event = { time: number; pid: number; text: string; file?: FileEntry };
type State = {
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
      this.state = structuredClone(this.snapshot);
      return "Snapshot restaurado";
    }
    if (s.online && op !== "ligar") {
      this.record(this.kernel(), "Desligamento");
      for (const p of s.processes) {
        p.status = "encerrado";
        delete p.due;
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
  advance() {
    const s = this.state;
    s.time++;
    for (const p of s.processes) {
      if (p.due !== s.time) continue;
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

export class Case {
  machines = { Redação: new Machine("Redação"), Chuva: new Machine("Chuva") };
  accepted = false;
  board: Event[] = [];

  execute(host: Host, input: string): string {
    const m = this.machines[host],
      s = m.state;
    const [cmd, arg] = input.trim().split(/\s+/);
    if (cmd === "ajuda")
      return "ligar desligar reiniciar salvar restaurar listar ler NOME processos logs recuperar avancar fixar";
    if (["ligar", "desligar", "reiniciar", "salvar", "restaurar"].includes(cmd))
      return m.power(cmd);
    if (!s.online) return "Máquina desligada";
    switch (cmd) {
      case "listar":
        return s.disk.map((f) => f.name + " · " + f.access).join("\n");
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
        const file = s.disk.find(
          (f) => f.name === (cmd === "fixar" ? "copia.txt" : arg),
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
        if (s.processes.some((p) => p.due)) return "Extração em andamento";
        const pid = m.spawn("extrator", s.time + 2);
        m.record(pid, "Extração agendada");
        return "Extração em andamento · avance 2 segundos";
      }
      default:
        return "Comando desconhecido · digite ajuda";
    }
  }
}
