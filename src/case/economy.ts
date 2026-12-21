import type { ToolId } from "./types.ts";

export type OfficeUpgradeId =
  | "cafeteira_mesa"
  | "ssd_ram_extra"
  | "antena_yagi"
  | "trava_porta";

export type OfficeUpgradeDef = Readonly<{
  id: OfficeUpgradeId;
  name: string;
  cost: number;
  subtitle: string;
  description: string;
  effectLabel: string;
}>;

export const officeUpgradesCatalog: readonly OfficeUpgradeDef[] = [
  {
    id: "cafeteira_mesa",
    name: "Cafeteira Elétrica de Mesa",
    cost: 320,
    subtitle: "Conforto & Sobrevivência · Sala 304",
    description:
      "Café fresco coado às 06h30 sem descer na chuva. Paga a si mesma ao longo da semana.",
    effectLabel: "+1 Fôlego automático toda Manhã",
  },
  {
    id: "ssd_ram_extra",
    name: "SSD NVMe + Memória RAM 32GB",
    cost: 420,
    subtitle: "Estação de Trabalho · Multitarefa Mental",
    description:
      "Reduz o atrito cognitivo de cruzar planilhas, logs e dossiês ao mesmo tempo.",
    effectLabel: "Abre 4º espaço simultâneo no Gabinete de Ideias (3 → 4)",
  },
  {
    id: "antena_yagi",
    name: "Antena Yagi Direcional de Janela",
    cost: 380,
    subtitle: "Escuta Costeira · VHF & AIS",
    description:
      "Apontada para a Barra Sul, capta fragmentos noturnos de rádio portuário e varreduras da draga.",
    effectLabel: "Intercepta boletins RF secretos toda Noite (+XP e pistas)",
  },
  {
    id: "trava_porta",
    name: "Trava de Aço & Olho Mágico",
    cost: 260,
    subtitle: "Segurança Física · Corredor do 3º Andar",
    description:
      "Barra visitas noturnas indesejadas na Sala 304 e alivia a paranoia nas madrugadas.",
    effectLabel: "Bloqueia danos de Moral em ameaças físicas e reduz Calor noturno (-4%)",
  },
] as const;

export const officeUpgradeMap: Record<OfficeUpgradeId, OfficeUpgradeDef> =
  Object.fromEntries(officeUpgradesCatalog.map((u) => [u.id, u])) as Record<
    OfficeUpgradeId,
    OfficeUpgradeDef
  >;

export type ToolUpgradeId =
  | "chaveiro_v2"
  | "tormenta_v2"
  | "espectro_v2"
  | "ghosttrace_v2";

export type ToolUpgradeDef = Readonly<{
  id: ToolUpgradeId;
  baseTool: ToolId;
  name: string;
  cost: number;
  description: string;
  effectLabel: string;
}>;

export const toolUpgradesCatalog: readonly ToolUpgradeDef[] = [
  {
    id: "chaveiro_v2",
    baseTool: "chaveiro",
    name: "Chaveiro Mk.II · Tabelas Rainbow",
    cost: 300,
    description:
      "Regras fonéticas e testes locais sem disparar tentativas ruidosas contra o servidor alvo.",
    effectLabel: "Tentativas falhas no Chaveiro geram 0% de Calor",
  },
  {
    id: "tormenta_v2",
    baseTool: "proxychain",
    name: "Tormenta Mk.II · Rotação Automática",
    cost: 280,
    description:
      "Nós residenciais descartáveis renovados automaticamente toda madrugada.",
    effectLabel: "+1 carga de ProxyChain grátis toda Noite",
  },
  {
    id: "espectro_v2",
    baseTool: "espectro",
    name: "Espectro Mk.II · Filtro Adaptativo",
    cost: 320,
    description:
      "Calibração assistida de espectro que amplia a janela de captura acústica.",
    effectLabel: "Janela do filtro Notch ampliada (±15 Hz) + bônus de XP",
  },
  {
    id: "ghosttrace_v2",
    baseTool: "ghosttrace",
    name: "GhostTrace Mk.II · Sobrescrita Profunda",
    cost: 350,
    description:
      "Reescreve timestamps do syslog da Linha Clara antes que o daemon de auditoria sincronize.",
    effectLabel: "Limpa -55% Calor (em vez de -35%) por execução",
  },
] as const;

export const toolUpgradeMap: Record<ToolUpgradeId, ToolUpgradeDef> =
  Object.fromEntries(toolUpgradesCatalog.map((u) => [u.id, u])) as Record<
    ToolUpgradeId,
    ToolUpgradeDef
  >;

export type RetainerId = "vpn_dedicada" | "olheiros_cais";

export type RetainerDef = Readonly<{
  id: RetainerId;
  name: string;
  dailyCost: number;
  subtitle: string;
  description: string;
  effectLabel: string;
}>;

export const retainersCatalog: readonly RetainerDef[] = [
  {
    id: "vpn_dedicada",
    name: "VPN Dedicada de Santa Bruma",
    dailyCost: 90,
    subtitle: "Assinatura Diária · R$ 90/dia",
    description:
      "Roteamento limpo fora do provedor municipal. Cobrado toda manhã; cancele quando quiser.",
    effectLabel: "Reduz em 40% todo Calor gerado durante Manhã e Tarde",
  },
  {
    id: "olheiros_cais",
    name: "Rede de Olheiros do Cais",
    dailyCost: 75,
    subtitle: "Assinatura Diária · R$ 75/dia",
    description:
      "Estivadores e pescadores vigiam a movimentação da Maré Viva e avisam se o cerco apertar.",
    effectLabel: "-6% Calor toda manhã + alerta antecipado no Fluxo Mental",
  },
] as const;

export const retainerMap: Record<RetainerId, RetainerDef> = Object.fromEntries(
  retainersCatalog.map((r) => [r.id, r]),
) as Record<RetainerId, RetainerDef>;

export type IntelBuyerId = "camila" | "rui" | "nina";

export type IntelDropDef = Readonly<{
  id: string;
  title: string;
  requiredClue: string;
  sourceLabel: string;
  description: string;
  offers: Record<
    IntelBuyerId,
    Readonly<{
      label: string;
      cash: number;
      heatDelta: number;
      moraleDelta: number;
      xp: number;
      note: string;
    }>
  >;
}>;

export const intelDropsCatalog: readonly IntelDropDef[] = [
  {
    id: "intel_ch07_diff",
    title: "Dossiê Orçamentário · Diff r4 × r5 (R$ 4,2M)",
    requiredClue: "diff_r4_r5",
    sourceLabel: "porto-07_r4.ods / Comparador",
    description:
      "Cópia auditada da verba removida das comportas e redirecionada à Maré Viva Serviços.",
    offers: {
      camila: {
        label: "Folha do Litoral (Camila)",
        cash: 180,
        heatDelta: 4,
        moraleDelta: 0,
        xp: 20,
        note: "Camila publica nota de bastidor sem citar sua fonte — enfraquece o monopólio de Helena.",
      },
      rui: {
        label: "Cais Escuro (@ponte_zero)",
        cash: 310,
        heatDelta: 12,
        moraleDelta: -1,
        xp: 15,
        note: "Corretores concorrentes do porto compram a planilha quente em dinheiro vivo.",
      },
      nina: {
        label: "Arquivo da Chuva (Nina)",
        cash: 0,
        heatDelta: -4,
        moraleDelta: 1,
        xp: 35,
        note: "Nina replica o espelho em três servidores voluntários — prova blindada contra apagamento.",
      },
    },
  },
  {
    id: "intel_mareviva_cnpj",
    title: "Pacote EXIF & Quadro Societário Maré Viva",
    requiredClue: "mareviva_exif",
    sourceLabel: "mareviva-log.sb / fatura-fantasma-ivo.pdf",
    description:
      "GPS da Marina Sul e metadados ligando Renato Dantas ao endereço fantasma do Lote 14-B.",
    offers: {
      camila: {
        label: "Folha do Litoral (Camila)",
        cash: 160,
        heatDelta: 3,
        moraleDelta: 0,
        xp: 20,
        note: "Camila abre investigação paralela sobre empresas de fachada no estuário.",
      },
      rui: {
        label: "Cais Escuro (@ponte_zero)",
        cash: 280,
        heatDelta: 10,
        moraleDelta: -1,
        xp: 15,
        note: "Vendido para despachantes rivais da Marina Sul — dinheiro rápido, rastro quente.",
      },
      nina: {
        label: "Arquivo da Chuva (Nina)",
        cash: 0,
        heatDelta: -3,
        moraleDelta: 1,
        xp: 30,
        note: "Anexado ao acervo comunitário da Baixada do Canal (+1 Moral).",
      },
    },
  },
  {
    id: "intel_portao_b",
    title: "Laudo Técnico de Deriva NTP (+14 min · Portão B)",
    requiredClue: "clock_skew",
    sourceLabel: "term-mares.sb / Traço",
    description:
      "Prova forense de que o relógio das catracas do terminal rodava adiantado durante o turno.",
    offers: {
      camila: {
        label: "Folha do Litoral (Camila)",
        cash: 190,
        heatDelta: 4,
        moraleDelta: 0,
        xp: 25,
        note: "Matéria técnica obriga a administração portuária a revisar dezenas de multas de estivadores.",
      },
      rui: {
        label: "Cais Escuro (@ponte_zero)",
        cash: 320,
        heatDelta: 11,
        moraleDelta: -1,
        xp: 15,
        note: "Contrabandistas do cais pagam caro pelo mapa de dessincronia dos portões.",
      },
      nina: {
        label: "Arquivo da Chuva (Nina)",
        cash: 0,
        heatDelta: -4,
        moraleDelta: 1,
        xp: 35,
        note: "Publicado em código aberto para defesa jurídica dos trabalhadores da Doca 2.",
      },
    },
  },
  {
    id: "intel_helena_sponsor",
    title: "Contrato Secreto de Aporte · Porto Sul / Jornal da Volta",
    requiredClue: "helena_subsidy",
    sourceLabel: "mail.jornaldavolta.sb",
    description:
      "Cláusula 4.2 comprovando aviso prévio de 24h vendido por Helena Prado por R$ 480 mil/ano.",
    offers: {
      camila: {
        label: "Folha do Litoral (Camila)",
        cash: 260,
        heatDelta: 6,
        moraleDelta: 0,
        xp: 30,
        note: "Camila quase cai da cadeira — paga adiantado pelo furo editorial mais explosivo da década.",
      },
      rui: {
        label: "Cais Escuro (@ponte_zero)",
        cash: 380,
        heatDelta: 14,
        moraleDelta: -1,
        xp: 20,
        note: "Vendido como moeda de chantagem política nos bastidores da Câmara.",
      },
      nina: {
        label: "Arquivo da Chuva (Nina)",
        cash: 0,
        heatDelta: -5,
        moraleDelta: 1,
        xp: 40,
        note: "Arquivado com assinatura criptográfica para impedir censura judicial na véspera do Dia 7.",
      },
    },
  },
  {
    id: "intel_scada_2021",
    title: "Dump SCADA · Comporta 3 (`VALVULA_03_HOLD`)",
    requiredClue: "valvula_2021",
    sourceLabel: "srv-draga-09.sb",
    description:
      "Registro bruto dos 47 minutos de trava manual da comporta durante a enchente de 2021.",
    offers: {
      camila: {
        label: "Folha do Litoral (Camila)",
        cash: 290,
        heatDelta: 8,
        moraleDelta: 0,
        xp: 35,
        note: "A redação rival prepara edição especial de contingência caso o Jornal da Volta censure você.",
      },
      rui: {
        label: "Cais Escuro (@ponte_zero)",
        cash: 450,
        heatDelta: 18,
        moraleDelta: -1,
        xp: 20,
        note: "Rui assovia baixo: 'Isso vale um processo bilionário.' O dinheiro entra rápido — e o alarme também.",
      },
      nina: {
        label: "Arquivo da Chuva (Nina)",
        cash: 0,
        heatDelta: -6,
        moraleDelta: 2,
        xp: 50,
        note: "Nina distribui cópias criptografadas para 14 famílias da Baixada. Impossível enterrar agora.",
      },
    },
  },
  {
    id: "intel_offshore_mv14",
    title: "Rastreio Bancário · Offshore Cay-774 (Retorno 82%)",
    requiredClue: "contrato_mv14",
    sourceLabel: "srv-clara-ops.sb",
    description:
      "Anexo financeiro comprovando o retorno de R$ 3,4M da Maré Viva direto para a holding de Carlos Viana.",
    offers: {
      camila: {
        label: "Folha do Litoral (Camila)",
        cash: 320,
        heatDelta: 7,
        moraleDelta: 0,
        xp: 35,
        note: "Enviado diretamente à mesa de jornalismo investigativo estadual.",
      },
      rui: {
        label: "Cais Escuro (@ponte_zero)",
        cash: 520,
        heatDelta: 20,
        moraleDelta: -1,
        xp: 20,
        note: "Pagamento máximo do submundo — mas Viana vai saber que o cofre vazou.",
      },
      nina: {
        label: "Arquivo da Chuva (Nina)",
        cash: 0,
        heatDelta: -6,
        moraleDelta: 2,
        xp: 50,
        note: "Anexado ao pacote público do Ministério Público (+2 Moral, -6% Calor).",
      },
    },
  },
] as const;

export const intelDropMap: Record<string, IntelDropDef> = Object.fromEntries(
  intelDropsCatalog.map((d) => [d.id, d]),
);
