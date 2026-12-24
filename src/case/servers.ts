import type { HashTargetDef, ServerDef, ServerId, ToolDef, ToolId } from "./types.ts";
import { extraServerFiles } from "./expansion.ts";
import { loreServerFiles } from "./lore_and_files.ts";

export const toolsCatalog: readonly ToolDef[] = [
  {
    id: "netmap",
    name: "NetMap · Varredor de Rede",
    subtitle: "Mapeia portas, sub-redes e saltos de VLAN",
    cost: 0,
    starter: true,
    interfaceMode: "app",
    appName: "NetMap",
    cliCommand: "scan",
    description:
      "Descobre servidores ocultos a partir de hosts já invadidos e indica portas e janelas de manutenção.",
    usageHint: "Abra o app NetMap no Dock ou use `scan` / `nmap` no Terminal.",
  },
  {
    id: "comparador",
    name: "Comparador · Diff Visual",
    subtitle: "Compara versões arquivadas contra páginas e planilhas ao vivo",
    cost: 250,
    interfaceMode: "app",
    appName: "Comparador",
    cliCommand: "diff",
    description:
      "Destaca linhas removidas e valores alterados entre cópias do Arquivo da Chuva e o portal Janela atual.",
    usageHint: "Abra o app Comparador no Dock ou use o botão Arquivo da Chuva no Navegador.",
  },
  {
    id: "exifscope",
    name: "ExifScope · Metadados & HTML",
    subtitle: "Extrai GPS, autores de PDF, comentários ocultos e cabeçalhos",
    cost: 250,
    interfaceMode: "cli",
    cliCommand: "exif",
    description:
      "Ferramenta de linha de comando e módulo DevTools. Expõe comentários HTML em sites, GPS de fotos e revisões ocultas de documentos.",
    usageHint: "Use `exif <arquivo|dominio>` no Terminal ou abra DevTools (</>) no Navegador.",
  },
  {
    id: "chaveiro",
    name: "Chaveiro · Quebrador OSINT",
    subtitle: "Gera listas com pistas reais para abrir hashes e cofres .sbz",
    cost: 350,
    interfaceMode: "cli",
    cliCommand: "chaveiro",
    description:
      "Utilitário exclusivo de Terminal. Você alimenta palavras-chave descobertas (barcos, datas, lotes, senhas) para quebrar acessos.",
    usageHint: "Use `chaveiro --list` e `chaveiro <alvo> <palavra>` no Terminal.",
  },
  {
    id: "proxychain",
    name: "Tormenta · ProxyChain 3 Saltos",
    subtitle: "Mascara seu IP e corta pela metade o Calor de invasões",
    cost: 300,
    interfaceMode: "cli",
    cliCommand: "proxy",
    description:
      "Daemon de rede exclusivo de Terminal. Redireciona invasões corporativas por três nós descartáveis, impedindo que Viana rastreie sua linha.",
    usageHint: "Use `proxy status`, `proxy on` ou `proxy off` no Terminal.",
  },
  {
    id: "traco",
    name: "Traço · Correlator de Logs",
    subtitle: "Alinha carimbos de tempo entre hosts e detecta relógios adulterados",
    cost: 350,
    interfaceMode: "app",
    appName: "Traço",
    cliCommand: "correlate",
    description:
      "Cruza logs do Terminal das Marés, rádio do porto e servidores da Linha Clara para provar desvios de relógio e IPs.",
    usageHint: "Abra o app Traço no Dock ou use `correlate <hostA> <hostB>` no Terminal.",
  },
  {
    id: "espectro",
    name: "Espectro · Sinal & Hex Carver",
    subtitle: "Extrai ASCII oculto de dumps binários e frequências de áudio",
    cost: 400,
    interfaceMode: "app",
    appName: "Espectro",
    cliCommand: "hexdump",
    description:
      "Analisa pacotes meteorológicos brutos do Farol Velho e gravações portuárias atrás de sinais escondidos.",
    usageHint: "Abra o app Espectro no Dock ou use `hexdump <arquivo>` no Terminal.",
  },
  {
    id: "correio",
    name: "Correio Mascarado · SMTP Spoof",
    subtitle: "Cliente de e-mail com remetente forjado e caixa de respostas própria",
    cost: 400,
    interfaceMode: "app",
    appName: "Correio",
    description:
      "Escreve como `compliance@linhaclara.sb`, `cviana@linhaclara.sb` e outros endereços. Cada remetente tem sua própria conversa com o destinatário.",
    usageHint: "Abra o app Correio no Dock, escolha quem você finge ser e para quem escreve.",
  },
  {
    id: "clonador",
    name: "Clonador · Sessões & Burners",
    subtitle: "Grava sessões capturadas para abrir no Acesso Remoto",
    cost: 500,
    interfaceMode: "app",
    appName: "Clonador",
    cliCommand: "clone",
    description:
      "Converte tokens roubados de servidores em máquinas que você pode controlar (a estação Plantão-2 de Mauro e o rádio de @corvo_mar).",
    usageHint: "Abra o app Clonador no Dock após capturar o token, ou use `clone mauro|corvo` no Terminal.",
  },
  {
    id: "ghosttrace",
    name: "GhostTrace · Limpa-Rastros & Anti-Expurgo",
    subtitle: "Apaga suas pegadas nos logs e derruba bloqueios do Expurgo",
    cost: 450,
    interfaceMode: "cli",
    cliCommand: "ghosttrace",
    description:
      "Utilitário exclusivo de Terminal. Reduz drasticamente o Calor acumulado e neutraliza o script `expurgo` caso Viana congele sua conta.",
    usageHint: "Use `ghosttrace` (ou `wipe-log`) no Terminal.",
  },
] as const;

export const toolMap: Record<ToolId, ToolDef> = Object.fromEntries(
  toolsCatalog.map((t) => [t.id, t]),
) as Record<ToolId, ToolDef>;

// Raw ASCII-encoded SOS embedded inside farol-tx.sb weather telemetry:
// "SOS::LIA_VIVA::FAROL_VELHO::NAO_CONFIE_NA_HELENA::SALT=BAIXADA14::PROCURA_TABELA_ZERO"
export const LIA_SOS_HEX =
  "53 4F 53 3A 3A 4C 49 41 5F 56 49 56 41 3A 3A 46 41 52 4F 4C 5F 56 45 4C 48 4F 3A 3A 4E 41 4F 5F 43 4F 4E 46 49 45 5F 4E 41 5F 48 45 4C 45 4E 41 3A 3A 53 41 4C 54 3D 42 41 49 58 41 44 41 31 34 3A 3A 50 52 4F 43 55 52 41 5F 54 41 42 45 4C 41 5F 5A 45 52 4F";

export const hashTargets: readonly HashTargetDef[] = [
  {
    id: "hash_stage_svc",
    label: "Conta de serviço `svc_janela` (srv-jan-stage.sb)",
    server: "srv-jan-stage.sb",
    hashPreview: "sha256:9f41...c8e2 · Serviço de homologação",
    hint: "Analise o arquivo espelho da Linha Clara ou o processo de 2023 para entender o padrão das contas de homologação.",
    acceptedKeywords: ["janela2021", "janela_2021", "janela-2021", "comporta2021", "bruma2021"],
    unlocksClue: "staging_creds",
    unlocksServer: "srv-jan-stage.sb",
    decryptedPreview: "Acesso concedido: svc_janela@srv-jan-stage.sb (VPN Staging ativa).",
  },
  {
    id: "hash_renato_draga",
    label: "Chave SSH · `rdantas` (srv-draga-09.sb)",
    server: "srv-draga-09.sb",
    hashPreview: "bcrypt:$2b$10$mV14...9b0a · Acesso embarcado",
    hint: "Cruze hábitos pessoais de Renato Dantas com o memorando interno de TI sobre senhas de terceirizados.",
    acceptedKeywords: ["netuno409", "netunosb409", "sb409", "netuno2021", "mareviva409"],
    unlocksClue: "draga_creds",
    unlocksServer: "srv-draga-09.sb",
    decryptedPreview: "Chave descriptografada: rdantas@srv-draga-09.sb — acesso ao log SCADA e manifesto da Draga Maré-IX.",
  },
  {
    id: "hash_helena_mail",
    label: "Caixa IMAP · `helena.prado` (mail.jornaldavolta.sb)",
    server: "mail.jornaldavolta.sb",
    hashPreview: "md5-salted:4c08...71f9 · Correio da redação",
    hint: "Investigue o expediente e o acervo premiado de `jornaldavolta.sb`.",
    acceptedKeywords: ["volta2021", "edicao2021", "prado2021", "helena2021", "jornal2021"],
    unlocksClue: "helena_mail_creds",
    unlocksServer: "mail.jornaldavolta.sb",
    decryptedPreview: "Sessão IMAP aberta em `mail.jornaldavolta.sb` — caixa de saída e rascunhos de Helena Prado expostos.",
  },
  {
    id: "hash_clara_ops",
    label: "Cofre `tabela_zero.db.sbz` (srv-clara-ops.sb)",
    server: "srv-clara-ops.sb",
    hashPreview: "aes-256-gcm:tz00...f411 · Diretoria OPS",
    hint: "Exige o salt criptográfico oculto ou o código de recuperação 2FA mantido fora da rede corporativa.",
    acceptedKeywords: ["baixada14", "tabela_zero", "lote14b", "mv14-8820", "8820"],
    unlocksClue: "tabela_zero_decrypted",
    unlocksServer: "srv-clara-ops.sb",
    decryptedPreview: "COFRE ABERTO: `tabela_zero.db` descriptografado — lista completa dos 14 moradores apagados da Baixada do Canal e assinatura dupla Viana/Dantas.",
  },
] as const;

const rawServersCatalog: readonly ServerDef[] = [
  {
    id: "estacao-local",
    name: "Estação Local · Escritório",
    ip: "127.0.0.1",
    zone: "Local",
    description: "Sua máquina de investigação em Santa Bruma. Armazena provas baixadas, rascunhos e ferramentas.",
    ports: ["22/local", "8080/proxy"],
    discoveredByDefault: true,
    unlockedByDefault: true,
    heatCost: 0,
    accessHint: "Acesso local irrestrito.",
    files: [
      {
        name: "contrato-helena.txt",
        folder: "Fontes",
        access: "livre",
        clueId: "briefing_helena",
        body:
          "JORNAL DA VOLTA · CONTRATO URGENTE\n" +
          "Cliente: Helena Prado (Editora-chefe)\n" +
          "Assunto: Desaparecimento de Lia Vidal e vazamento de `porto-07.ods`.\n\n" +
          "Ontem às 21h40, Lia deixou um telefone reserva na redação dizendo ter achado uma 'tabela fantasma' no portal Janela.\n" +
          "Às 23h14, a Linha Clara acusou Lia de vazar a planilha do porto. Às 23h47, apareceu uma despedida na conta dela ('Eu estraguei o cadastro todo. Não aguento mais.').\n" +
          "A mochila foi achada dobrada no Cais 4. A polícia trata como suicídio.\n" +
          "Preciso saber o que aconteceu de fato antes do fechamento do Dia 7.",
      },
      {
        name: "revisao.txt",
        folder: "Fontes",
        access: "livre",
        clueId: "revisao_lia",
        exif: {
          Autor: "lia.vidal@terceiros.sb",
          Estacao: "WS-ANALISE-09",
          Carimbo: "Dia 0 · 22:36:11 -03:00",
          ComentarioOculto: "Mauro: por que Lote 14-B (R$ 4,2M) vai pra Maré Viva se o endereço consta como terreno residencial na Baixada?",
        },
        body:
          "22h36 · Lia Vidal salvou revisão r4 de `porto-07.ods` na pasta interna de auditoria.\n" +
          "Operação registrada: REVISÃO INTERNA (não publicação).\n" +
          "Nota anexada na célula F14: verificar cadastro da fornecedora Maré Viva Serviços Ltda.",
      },
      {
        name: "publicacao.txt",
        folder: "Fontes",
        access: "livre",
        clueId: "pub_plantao2",
        exif: {
          Operacao: "PUBLICAR_NOTA_07",
          Conta: "Plantao-2 (Turno Mauro Costa)",
          OrigemLAN: "10.14.2.19 (TERM-04)",
          Carimbo: "Dia 0 · 22:48:04 -03:00",
        },
        body:
          "22h48 · Nota Pública 07 · Operação: PUBLICAR · Conta: Plantão-2 · Anexo: porto-07.ods (r4).\n" +
          "Origem: terminal local TERM-04 (IP interno 10.14.2.19).\n" +
          "Observação: a conta identifica o turno escalado (Mauro Costa), não quem digitou no teclado.",
      },
      {
        name: "plantao.txt",
        folder: "Fontes",
        access: "livre",
        clueId: "link_renovado",
        exif: {
          Operacao: "RENOVAR_LINK",
          Conta: "Plantao-2",
          OrigemIP: "187.44.91.12 (ISP Residencial · Bairro Alto)",
          Carimbo: "Dia 0 · 23:14:29 -03:00",
        },
        body:
          "23h14 · Novo link público gerado para porto-07.ods (versão atual r5).\n" +
          "Conta: Plantão-2 · Conexão externa via VPN residencial (187.44.91.12).\n" +
          "A Linha Clara citou este horário como se fosse a primeira publicação.",
      },
      {
        name: "post-despedida-2347.eml",
        folder: "Fontes",
        access: "livre",
        clueId: "post_2347",
        exif: {
          UserAgent: "Desktop-Linux/Janela-Client 4.2",
          XForwardedFor: "10.14.8.44 (Anexo do Cais · Cabo Ethernet)",
          SessionToken: "CLONED-SIM-AUTH-881",
          Carimbo: "Dia 0 · 23:47:02 -03:00",
        },
        body:
          "CAPTURA DA PUBLICAÇÃO NA CONTA @lia.vidal (23h47)\n" +
          "Texto: \"Eu estraguei o cadastro todo. Não aguento mais.\"\n" +
          "Nota forense: publicado com pontuação formal seca. Inspecione os cabeçalhos/EXIF para verificar a rede de origem.",
      },
    ],
    logs: [
      { time: "08:00:00", pid: 1, text: "Núcleo Santa Bruma inicializado · Estação offline segura" },
      { time: "08:00:02", pid: 2, text: "Telefone emprestado de Lia Vidal pareado em modo leitura/espelho" },
    ],
  },
  {
    id: "chuva-node.sb",
    name: "Arquivo da Chuva · Nó Público",
    ip: "198.51.100.14",
    zone: "Público",
    description: "Servidor voluntário mantido por Nina Barros. Guarda capturas antigas de Santa Bruma antes que sejam reescritas.",
    ports: ["80/http", "22/archive-ro"],
    discoveredByDefault: true,
    unlockedByDefault: true,
    heatCost: 0,
    accessHint: "Acesso voluntário aberto (somente leitura).",
    files: [
      {
        name: "indice-chuva.txt",
        folder: "Fontes",
        access: "livre",
        body:
          "ARQUIVO DA CHUVA · ÍNDICE RECENTE\n" +
          "- CH-07: captura de `janela.santabruma.sb/nota-07` feita às 22h53 (Dia 0) após alerta anônimo de `@marebaixa`.\n" +
          "- CENSO-2021: recorte pré-enchente dos quarteirões baixos da Baixada do Canal.\n" +
          "- CONFIG-OLD: espelho de homologação da Linha Clara esquecido no índice público.",
      },
      {
        name: "porto-07_r4.ods",
        folder: "Fontes",
        access: "livre",
        clueId: "copia_ch07",
        diffAgainst: {
          label: "porto-07.ods · Arquivado 22h53 (r4) vs. Portal Janela ao vivo (r5)",
          original:
            "LINHA 12 · Manutenção Comportas Baixada · R$ 1.850.000 · Prefeitura\n" +
            "LINHA 13 · Reparo Píer 2 · R$ 940.000 · Consórcio Porto Sul\n" +
            "LINHA 14 · Lote 14-B Dragagem Emergencial · R$ 4.200.000 · Maré Viva Serviços Ltda. [CONGELADO: verba redirecionada das comportas]\n" +
            "COMENTÁRIO r4 (Lia, 22h36): 'Endereço da Maré Viva cai sobre casas demolidas na Baixada. Conferir tabela_zero.'",
          altered:
            "LINHA 12 · Manutenção Comportas Baixada · R$ 1.850.000 · Prefeitura\n" +
            "LINHA 13 · Reparo Píer 2 · R$ 940.000 · Consórcio Porto Sul\n" +
            "LINHA 14 · [REMOVIDA EM scrub_r5 · 23h09 · SUBSTITUÍDA POR 'RESERVA TÉCNICA']\n" +
            "COMENTÁRIO r4: [APAGADO]",
        },
        body:
          "CÓPIA ARQUIVADA CH-07 · 22h53 (Dia 0)\n" +
          "Planilha orçamentária `porto-07.ods` (revisão r4):\n" +
          "- Linha 12: Comportas Baixada · R$ 1.850.000\n" +
          "- Linha 14: Lote 14-B / Dragagem Emergencial · R$ 4.200.000 · Fornecedor: Maré Viva Serviços Ltda.\n" +
          "- Nota interna de Lia: 'Lote 14-B bate com endereço residencial na Baixada. Existe referência a tabela_zero no código de sincronia.'",
      },
      {
        name: "censo-baixada-2021.csv",
        folder: "Fontes",
        access: "livre",
        clueId: "censo_2021",
        body:
          "CENSO COMUNITÁRIO PRÉ-ENCHENTE (OUT/2021) · RUA DO CANAL, LOTE 14-B\n" +
          "14 moradores registrados nos porões do Beco da Maré, entre eles:\n" +
          "- Mateus Nascimento (22 anos, filho de Tereza Nascimento)\n" +
          "- Antônio Ferreira, Cleide Souza, Jonas Reis (tio de Joana Reis) + 10 moradores.\n" +
          "No portal Janela hoje, todos constam como 'ENDEREÇO INVÁLIDO / EMIGRADO'.",
      },
      {
        name: "staging-espelho.cfg",
        folder: "Fontes",
        access: "livre",
        clueId: "staging_hint",
        body:
          "# Espelho antigo coletado pelo Arquivo da Chuva (2022)\n" +
          "STAGING_HOST=srv-jan-stage.sb\n" +
          "STAGING_IP=10.14.0.12\n" +
          "SERVICE_USER=svc_janela\n" +
          "# Nota de manutenção: senha padrão usa nome do portal + ano da enchente (trocar depois!)",
      },
    ],
    logs: [
      { time: "22:49:10", pid: 14, text: "Alerta anônimo recebido de @marebaixa: 'arquiva a nota 07 agora antes que apaguem'" },
      { time: "22:53:04", pid: 15, text: "Snapshot CH-07 gravado com hash íntegro (porto-07_r4.ods)", clueId: "copia_ch07" },
    ],
  },
  {
    id: "term-mares.sb",
    name: "Terminal das Marés · Catracas & CFTV",
    ip: "172.16.40.8",
    zone: "Municipal",
    description: "Controladora de embarque de barcas, câmeras do Cais 4 e rádio de sincronia do porto.",
    ports: ["22/ssh", "554/cctv", "123/ntp-drift"],
    discoveredByDefault: true,
    unlockedByDefault: false,
    heatCost: 10,
    accessHint: "Acesso técnico vinculado à operação das barcas e ao sindicato dos estivadores da Doca 2.",
    passwordClues: ["barca2240", "tc8841", "mares04"],
    requiredClue: "mares_access",
    files: [
      {
        name: "catraca-portao-b.log",
        folder: "Fontes",
        access: "livre",
        clueId: "catraca_mauro",
        body:
          "TERMINAL DAS MARÉS · PORTÃO B (RELÓGIO LOCAL SEM SINCRONIA NTP)\n" +
          "22:50:12 · TC-7720 · Embarque Barca 22h40 (Doca 2)\n" +
          "22:52:09 · TC-8841 (Mauro Costa) · Embarque Barca 22h40 (Doca 2)\n" +
          "22:54:00 · Cancelas fechadas · Barca 22h40 zarpou.\n" +
          "NOTA DE OPERAÇÃO: unidade sem atualização de relógio desde manutenção cancelada na semana anterior.",
      },
      {
        name: "radio-porto-ntp.log",
        folder: "Fontes",
        access: "livre",
        clueId: "clock_skew",
        body:
          "RÁDIO DE NAVEGAÇÃO (HORA OFICIAL UTC-3 · SINCRO CAPITANIA)\n" +
          "22:36:12 · Barca 22h40 iniciando embarque no Portão B.\n" +
          "22:38:09 · Confirmação de embarque TC-8841 na prancha da Doca 2.\n" +
          "22:40:00 · Barca 22h40 soltou amarras pontualmente.\n" +
          "23:20:00 · ALERTA AIS: Draga Maré-IX desligou transponder fora do quebra-mar.",
      },
      {
        name: "cftv-cais-04.log",
        folder: "Fontes",
        access: "livre",
        clueId: "cam_reboot",
        exif: {
          Camera: "CAM-CAIS-04 (Pier 4)",
          Comando: "REMOTE_REBOOT_FIRMWARE",
          ContaAutorizadora: "Plantao-2 (VPN 187.44.91.12 — Mauro Costa)",
          JanelaCega: "23:32:00 até 23:44:18",
        },
        body:
          "REGISTRO CFTV · CAIS 4\n" +
          "23:31:50 · Movimento detectado no banco do píer (1 pessoa, mochila escura).\n" +
          "23:32:00 · REBOOT FORÇADO iniciado remotamente por `Plantao-2` (IP 187.44.91.12).\n" +
          "23:44:18 · Câmera retomada. Banco vazio; mochila dobrada deixada no local. Marca de pneu de moto junto à saída norte.",
      },
    ],
    logs: [
      { time: "22:52:09", pid: 40, text: "Portão B · Cartão TC-8841 (Mauro Costa) · registro local sem NTP", clueId: "clock_skew", skewMinutes: 14 },
      { time: "23:32:00", pid: 41, text: "CAM-CAIS-04 · Reboot remoto via Plantao-2 (187.44.91.12) — 12min de ponto cego", clueId: "cam_reboot" },
    ],
  },
  {
    id: "farol-tx.sb",
    name: "Farol Velho · Estação Meteorológica",
    ip: "198.51.100.77",
    zone: "Público",
    description: "Transmissor automático de vento e maré no Farol Velho. Desde o Dia 3 envia bytes anômalos no fim de cada hora.",
    ports: ["80/feed", "9001/telemetry-raw"],
    discoveredByDefault: false,
    unlockedByDefault: true,
    heatCost: 5,
    accessHint: "Estação costeira ligada ao boletim meteorológico da barra (`clima-farol.sb`).",
    files: [
      {
        name: "farol-telemetria.bin",
        folder: "Fontes",
        access: "livre",
        clueId: "farol_raw",
        hexPayload: LIA_SOS_HEX,
        decodedText:
          "SOS::LIA_VIVA::FAROL_VELHO::NAO_CONFIE_NA_HELENA::SALT=BAIXADA14::PROCURA_TABELA_ZERO",
        body:
          "PACOTE DE TELEMETRIA BRUTO · FAROL VELHO (02:00 UTC-3)\n" +
          "VENTO: 28kt SE · MARÉ: +1.4m · CHUVA: 18mm/h · CABEÇALHO: 64 bytes (0x00..0x3F)\n" +
          "[TAIL BYTES ANÔMALOS — OFFSET 0x40 · 85 BYTES EXCEDENTES]\n" +
          LIA_SOS_HEX,
      },
      {
        name: "canal-lia.enc",
        folder: "Fontes",
        access: "livre",
        clueId: "lia_beacon_channel",
        body:
          "REPETIDOR DE CURTO ALCANCE · FAROL VELHO\n" +
          "Frequência de retorno vinculada ao canal emergencial do Farol Velho.\n" +
          "Aviso de interferência: varredura RF detectada na barra durante a madrugada.",
      },
    ],
    logs: [
      { time: "02:00:01", pid: 8, text: "Pacote meteorológico enviado com +85 bytes excedentes no rodapé (offset 0x40)" },
      { time: "03:00:01", pid: 9, text: "Varredura RF externa detectada a 1.2 milhas náuticas (assinatura Draga Maré-IX)" },
    ],
  },
  {
    id: "mail.jornaldavolta.sb",
    name: "Jornal da Volta · Servidor IMAP",
    ip: "203.0.113.22",
    zone: "Corporativo",
    description: "Servidor de e-mails da redação do Jornal da Volta. Invasão arriscada mas reveladora.",
    ports: ["993/imaps", "587/smtp"],
    discoveredByDefault: false,
    unlockedByDefault: false,
    heatCost: 22,
    accessHint: "Correio corporativo da redação. Credencial legada ligada ao acervo editorial de `jornaldavolta.sb`.",
    passwordClues: ["volta2021", "edicao2021", "prado2021"],
    requiredClue: "helena_mail_creds",
    files: [
      {
        name: "enviado-2158-viana.eml",
        folder: "Fontes",
        access: "livre",
        clueId: "helena_betrayal",
        exif: {
          De: "helena.prado@jornaldavolta.sb",
          Para: "cviana@linhaclara.sb",
          Carimbo: "Dia 0 · 21:58:14 -03:00",
          Assunto: "Re: Patrocínio Caderno Porto / Aviso urgente",
        },
        body:
          "Carlos,\n" +
          "Uma terceirizada sua (Lia Vidal) acabou de passar aqui apavorada, deixou um celular reserva e falou em 'tabela_zero'.\n" +
          "Ela disse que vai pegar a barca no Cais 4 ainda hoje. Segurei a publicação por enquanto.\n" +
          "Vou contratar um investigador barato e quebrado pra mapear exatamente o que ela copiou e onde está a chave — assim decidimos se enterramos tudo ou se renegociamos o aporte no jornal.\n" +
          "— H.",
      },
      {
        name: "rascunho-capa-controlada.txt",
        folder: "Fontes",
        access: "livre",
        clueId: "helena_subsidy",
        body:
          "RASCUNHO PRIVADO · HELENA PRADO\n" +
          "Acordo Consórcio Porto Sul: R$ 480.000/ano em 'publicidade institucional'.\n" +
          "Plano B: se o investigador juntar provas demais, publicar versão enxuta culpando apenas Mauro Costa e Renato Dantas, preservando Viana e a licença do Lote 14-B.",
      },
    ],
    logs: [
      { time: "21:58:14", pid: 70, text: "SMTP OUT · helena.prado -> cviana@linhaclara.sb (Assunto: Aviso urgente)", clueId: "helena_betrayal" },
      { time: "09:15:02", pid: 71, text: "FWD AUTO · Relatórios do investigador espelhados para pasta /viana-leverage" },
    ],
  },
  {
    id: "srv-jan-stage.sb",
    name: "Linha Clara · Homologação & Jump Host",
    ip: "10.14.0.12",
    zone: "Corporativo",
    description: "Servidor de staging do portal Janela. Primeiro ponto de entrada na VLAN interna da Linha Clara.",
    ports: ["22/ssh", "443/stage", "5432/pg-replica"],
    discoveredByDefault: false,
    unlockedByDefault: false,
    heatCost: 20,
    accessHint: "Host de homologação citado nos arquivos espelho da rede municipal. Política de senha de serviço legada de 2021.",
    passwordClues: ["janela2021", "janela_2021"],
    requiredClue: "staging_creds",
    files: [
      {
        name: "audit-rotacao.log",
        folder: "Fontes",
        access: "livre",
        clueId: "scrub_r5_log",
        body:
          "AUDITORIA JANELA · DIA 0\n" +
          "22:48:04 · PUBLICAR nota-07 · conta=Plantao-2 · origem=10.14.2.19 (TERM-04 LAN)\n" +
          "23:09:17 · EXEC scrub_r5.sh · conta=cviana · origem=srv-clara-ops.sb · substituiu porto-07.ods (removido Lote 14-B)\n" +
          "23:14:29 · RENOVAR_LINK nota-07 · conta=Plantao-2 · origem=187.44.91.12 (VPN Residencial)\n" +
          "23:47:02 · POST_SOCIAL @lia.vidal · origem=10.14.8.44 (Anexo do Cais · sessão clonada)",
      },
      {
        name: "vlan-rotas.conf",
        folder: "Fontes",
        access: "livre",
        clueId: "vlan_map",
        body:
          "# Mapa Interno VLAN Linha Clara (acesso via pivot de srv-jan-stage.sb)\n" +
          "10.14.20.5  srv-saude-sync.sb  # Ponte Posto da Baixada / sync-obito\n" +
          "10.14.99.9  srv-clara-ops.sb   # Cofre Diretoria (exige 2FA ou salt externo; janela reduzida à Noite)\n" +
          "MAINTENANCE_WINDOW=Noite (alertas reduzidos em 50%)",
      },
      {
        name: "sessao-plantao2.tok",
        folder: "Fontes",
        access: "livre",
        clueId: "mauro_token_raw",
        body:
          "TOKEN ATIVO RECUPERADO · CONTA: Plantao-2 (Mauro Costa)\n" +
          "TOKEN=SB-PLT2-9941-MAURO\n" +
          "STATUS: Sessão corporativa válida para mensageria e protocolos internos da Linha Clara.",
      },
    ],
    logs: [
      { time: "22:48:04", pid: 101, text: "AUTH LAN 10.14.2.19 (TERM-04) · Plantao-2 publicou porto-07_r4.ods", clueId: "scrub_r5_log" },
      { time: "23:09:17", pid: 102, text: "ADMIN cviana executou scrub_r5.sh a partir de srv-clara-ops.sb", clueId: "scrub_r5_log" },
      { time: "23:47:02", pid: 103, text: "PROXY ANEXO 10.14.8.44 · POST @lia.vidal via SIM clonado", clueId: "spoofed_suicide" },
    ],
  },
  {
    id: "srv-saude-sync.sb",
    name: "Saúde Baixada · Ponte `sync-obito`",
    ip: "10.14.20.5",
    zone: "Corporativo",
    pivotFrom: "srv-jan-stage.sb",
    description: "Ponte de sincronia entre o Posto Central da Baixada e o portal Janela. Onde os mortos viram 'endereço inválido'.",
    ports: ["22/ssh-vlan", "3306/sync-db"],
    discoveredByDefault: false,
    unlockedByDefault: false,
    heatCost: 26,
    accessHint: "Alcançável apenas via pivot interno a partir da VLAN de homologação.",
    requiredClue: "vlan_map",
    files: [
      {
        name: "sync-obito.sh",
        folder: "Fontes",
        access: "livre",
        clueId: "sync_obito_script",
        body:
          "#!/bin/sim — DAEMON TABELA_ZERO (AUTORIZADO POR cviana)\n" +
          "# Reclassifica registros de óbito/desaparecimento da enchente 11/2021 na Baixada (Lote 14-B)\n" +
          "UPDATE cidadaos SET status='ENDERECO_INVALIDO_EMIGRADO', lote='EXPURGADO'\n" +
          "WHERE bloco='BECO_DA_MARE' AND obito_data='2021-11-18';\n" +
          "# Total de registros apagados: 14 (assinatura forçada: crm_otavio_lemos).",
      },
      {
        name: "fila-cirurgia-alerta.txt",
        folder: "Fontes",
        access: "livre",
        clueId: "mauro_blackmail",
        body:
          "REGISTRO DE COERÇÃO · POSTO CENTRAL DA BAIXADA\n" +
          "Paciente: Clara Costa (8 anos, filha de Mauro Costa)\n" +
          "Dia 0 · 22:18 · Status alterado manualmente por `cviana` de PRIORIDADE-1 para SUSPENSO_CADASTRO_IRREGULAR.\n" +
          "Dia 0 · 23:35 (3 min após o reboot de CAM-CAIS-04) · Status restaurado para PRIORIDADE-1.",
      },
      {
        name: "oficio-otavio-2021.txt",
        folder: "Fontes",
        access: "livre",
        clueId: "otavio_coerced",
        body:
          "ANOTAÇÃO OCULTA · DR. OTÁVIO LEMOS (DEZ/2021)\n" +
          "\"Eles disseram que fecham o posto inteiro se eu não assinar a sincronia. Mateus Nascimento chegou aqui afogado às 03h10 da madrugada da enchente. Não se mudou de cidade. A comporta ficou travada.\"",
      },
    ],
    logs: [
      { time: "22:18:04", pid: 210, text: "cviana alterou fila cirúrgica de Clara Costa (filha de Mauro) -> SUSPENSO", clueId: "mauro_blackmail" },
      { time: "23:35:19", pid: 211, text: "cviana restaurou Clara Costa -> PRIORIDADE-1 logo após queda da CAM-CAIS-04", clueId: "mauro_blackmail" },
    ],
  },
  {
    id: "srv-draga-09.sb",
    name: "Draga Maré-IX · SCADA & Manifesto",
    ip: "192.0.2.90",
    zone: "Restrito",
    description: "Servidor embarcado da draga operada por Renato Dantas e Dário Braga. Guarda o backup da Comporta 3 de 2021.",
    ports: ["22/ssh", "502/modbus-scada", "10110/ais"],
    discoveredByDefault: false,
    unlockedByDefault: false,
    heatCost: 28,
    accessHint: "Acesso embarcado vinculado à conta `rdantas`. Padrão de senha pessoal pesquisável via OSINT.",
    passwordClues: ["netuno409", "sb409", "netunosb409"],
    requiredClue: "draga_creds",
    files: [
      {
        name: "scada-comporta-2021.log",
        folder: "Fontes",
        access: "livre",
        clueId: "valvula_2021",
        body:
          "BACKUP SCADA · COMPORTA 3 DO CANAL · 18/11/2021\n" +
          "02:14:00 · Nível crítico na Baixada do Canal (+3.8m). Abertura automática solicitada.\n" +
          "02:14:11 · OVERRIDE MANUAL: `VALVULA_03_HOLD` (47 minutos) · Operador autenticado: `cviana` (Chave Hardware #01).\n" +
          "03:01:12 · Válvula liberada após inundação total do Beco da Maré (Lote 14-B).\n" +
          "NOTA: A versão pública da prefeitura culpou uma 'queda de energia' que nunca ocorreu.",
      },
      {
        name: "manifesto-noturno-ais.txt",
        folder: "Fontes",
        access: "livre",
        clueId: "draga_disappearances",
        body:
          "MANIFESTO PARALELO · DRAGA MARÉ-IX (OPERADOR: DÁRIO BRAGA / @corvo_mar)\n" +
          "- 14/06/2023: Saída AIS desligada 23h40 · 1 passageiro não declarado (ex-técnico da comporta — nunca retornou).\n" +
          "- 09/02/2025: Saída AIS desligada 00:10 · 1 vigia portuário que fotografou o log SCADA.\n" +
          "- Dia 0 · 23:20: Saída AIS desligada rumo ao Cais 4 (embarque abortado após colisão de moto no píer).\n" +
          "- Dia 6 (Agendado): Varredura RF do Farol Velho às 23h30.",
      },
      {
        name: "burner-corvo.key",
        folder: "Fontes",
        access: "livre",
        clueId: "corvo_key_raw",
        body:
          "CHAVE RELAY BURNER · @corvo_mar (Dário Braga)\n" +
          "RELAY_KEY=CORVO-MAR-7731\n" +
          "STATUS: Canal clandestino ativo para recebimento de rotas e despachos náuticos.",
      },
    ],
    logs: [
      { time: "02:14:11", pid: 301, text: "2021-11-18 · SCADA OVERRIDE VALVULA_03_HOLD (47 min) por cviana", clueId: "valvula_2021" },
      { time: "23:20:00", pid: 302, text: "AIS TRANSPONDER OFF · Rumo Cais 4 · Operador @corvo_mar", clueId: "draga_disappearances" },
    ],
  },
  {
    id: "srv-clara-ops.sb",
    name: "Linha Clara · Cofre Diretoria (`OPS`)",
    ip: "10.14.99.9",
    zone: "Restrito",
    pivotFrom: "srv-jan-stage.sb",
    description: "Cofre central de Carlos Viana. Contém `tabela_zero.db`, os contratos da Maré Viva e o gatilho do `expurgo`.",
    ports: ["22/ssh-2fa", "8443/vault"],
    discoveredByDefault: false,
    unlockedByDefault: false,
    heatCost: 34,
    accessHint: "Requer pivot pela VLAN corporativa + recuperação 2FA municipal ou salt criptográfico externo.",
    passwordClues: ["baixada14", "mv14-8820", "8820", "tabela_zero"],
    requiredClue: "clara_ops_access",
    files: [
      {
        name: "tabela_zero.db",
        folder: "Fontes",
        access: "livre",
        clueId: "tabela_zero_master",
        lockedByHash: "hash_clara_ops",
        body:
          "BANCO MESTRE · TABELA_ZERO (14 REGISTROS EXPURGADOS + ALVOS ATIVOS)\n" +
          "Origem: Condenação Lote 14-B (Enchente 18/11/2021 · 47 min hold).\n" +
          "14 vítimas fatais convertidas em 'ENDEREÇO INVÁLIDO / EMIGRADO': Mateus Nascimento, Jonas Reis, Antônio Ferreira, Cleide Souza (+10).\n" +
          "ALVOS EM FILA DE EXPURGO:\n" +
          "- LIA VIDAL (Em andamento · interceptação Dário Braga)\n" +
          "- INVESTIGADOR LOCAL (Agendado se Calor >= 70)",
      },
      {
        name: "contrato-mv14.pdf",
        folder: "Fontes",
        access: "livre",
        clueId: "contrato_mv14",
        exif: {
          Signatario1: "Carlos Viana (Diretor · Porto Sul / Linha Clara)",
          Signatario2: "Renato Dantas (Sócio-laranja · Maré Viva Serviços Ltda.)",
          ContaBancaria: "Offshore Cay-774 · Beneficiário final: Carlos Viana",
          Valor: "R$ 4.200.000,00 (Lote 14-B)",
        },
        body:
          "CONTRATO SOCIAL & ADITIVO · LOTE 14-B (R$ 4.200.000,00)\n" +
          "Beneficiária: Maré Viva Serviços Ltda. (sede registrada sobre o lote demolido do Beco da Maré).\n" +
          "Assinaturas digitais: Renato Dantas (cunhado de Viana) e Carlos Viana (autorização direta de pagamento).\n" +
          "Anexo bancário comprova retorno de 82% dos recursos à holding pessoal de Viana.",
      },
      {
        name: "alert-771-expurgo.log",
        folder: "Fontes",
        access: "livre",
        clueId: "alert_771",
        body:
          "ALERT-771 · DIA 0 · 23:08:52\n" +
          "Gatilho: termo 'tabela_zero' detectado na Nota Pública 07.\n" +
          "23:09:17 · cviana executou scrub_r5.sh.\n" +
          "23:10:04 · cviana despachou @corvo_mar para Cais 4 com dados de localização enviados por Helena Prado às 21:58.\n" +
          "DAEMON DE BLOQUEIO CIVIL: rotina `expurgo-kill` disponível no console local para desarme.",
      },
    ],
    logs: [
      { time: "23:08:52", pid: 401, text: "ALERT-771 disparado · Vazamento detectado na Nota 07", clueId: "alert_771" },
      { time: "23:10:04", pid: 402, text: "DESPACHO @corvo_mar -> Cais 4 (origem tip-off: helena.prado)", clueId: "alert_771" },
    ],
  },
] as const;

export const serversCatalog: readonly ServerDef[] = rawServersCatalog.map((srv) => ({
  ...srv,
  files: [
    ...srv.files,
    ...(extraServerFiles[srv.id] ?? []),
    ...(loreServerFiles[srv.id] ?? []),
  ],
}));

export const serverMap: Record<ServerId, ServerDef> = Object.fromEntries(
  serversCatalog.map((s) => [s.id, s]),
) as Record<ServerId, ServerDef>;
