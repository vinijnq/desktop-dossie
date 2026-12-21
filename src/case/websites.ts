import type { WebsiteDef } from "./types.ts";
import { extraWebsiteRecords } from "./expansion.ts";
import { loreWebsiteRecords } from "./lore_and_files.ts";

const rawWebsitesCatalog: readonly WebsiteDef[] = [
  {
    domain: "janela.santabruma.sb",
    title: "Portal Janela · Prefeitura de Santa Bruma",
    category: "Portal",
    tagline: "Serviços unificados pela operadora Linha Clara — Cadastro sincronizado em tempo real.",
    searchable: true,
    searchPlaceholder: "Buscar por lote, nome, nota ou CNPJ (ex.: Lote 14-B, Mateus, Clara, Maré Viva)",
    discoveredByDefault: true,
    htmlComment: "<!-- deploy-rev: r5 · build_by: cviana@srv-jan-stage.sb · scrub_r5 aplicado 23:09 -->",
    clueOnInspect: "staging_hint",
    clueOnDiff: "diff_r4_r5",
    liveBody:
      "AVISO OFICIAL · PORTAL JANELA\n" +
      "A Linha Clara esclarece que o incidente na Nota Pública 07 às 23h14 resultou de acesso indevido de ex-colaboradora terceirizada. O arquivo atual (r5) é a única versão válida.",
    archivedSnapshot: {
      date: "Dia 0 · 22h53 (Arquivo da Chuva · CH-07)",
      title: "Nota Pública 07 · Versão Arquivada ANTES da alteração das 23h09",
      body:
        "NOTA PÚBLICA 07 · OBRAS DO CAIS\n" +
        "Anexo disponível: porto-07.ods (revisão r4)\n" +
        "Linha 14: Lote 14-B · Dragagem Emergencial · R$ 4.200.000 · Maré Viva Serviços Ltda.\n" +
        "Nota interna não removida: 'Lote 14-B cai sobre imóveis da Baixada do Canal. Conferir tabela_zero.'",
      diffHighlight:
        "REMOVIDO ENTRE 22h53 E 23h09: Linha 14 (R$ 4,2M → Maré Viva Serviços Ltda.) e menção explícita à `tabela_zero`.",
    },
    records: [
      {
        id: "nota-07",
        title: "Nota Pública 07 · Obras do Cais (versão r5 atual)",
        meta: "Atualizado em Dia 0 · 23h09 · Linha Clara",
        body: "Anexo vigente: porto-07.ods (r5). Linha 14 consta apenas como 'Reserva Técnica Portuária'. Nenhuma menção à Maré Viva ou à Baixada.",
        tags: ["nota 07", "porto", "r5", "orcamento", "lia", "planilha"],
      },
      {
        id: "lote-14b",
        title: "Cadastro Imobiliário · Lote 14-B (Beco da Maré)",
        meta: "Status: DESAPROPRIADO / CONCESSÃO PORTUÁRIA",
        body: "Titular atual: Maré Viva Serviços Ltda. (CNPJ 44.109.204/0001-88). Observação da sincronia: 'Antigos ocupantes reclassificados em lote como ENDEREÇO INVÁLIDO / EMIGRADO após enchente 11/2021.'",
        clueId: "lote_14b_mareviva",
        tags: ["lote 14-b", "14-b", "mare viva", "baixada", "beco", "tereza"],
      },
      {
        id: "mateus-nasc",
        title: "Registro Civil · Mateus Nascimento",
        meta: "Status: ENDEREÇO INVÁLIDO · EMIGRADO (19/11/2021)",
        body: "Consta como 'mudou-se de município sem declaração de destino' no dia seguinte à enchente de 2021. Sem certidão de óbito vinculada. Código interno: TZ-01.",
        clueId: "mateus_erased",
        tags: ["mateus", "nascimento", "tereza", "2021", "enchente", "tabela_zero", "tz-01"],
      },
      {
        id: "clara-costa",
        title: "Fila Cirúrgica · Clara Costa (Dependente: Mauro Costa)",
        meta: "Status: PRIORIDADE-1 (2 alterações manuais no Dia 0)",
        body: "Histórico de sincronia indica suspensão abrupta às 22h18 ('cadastro irregular') e restauração imediata às 23h35 por administrador `cviana`.",
        clueId: "mauro_blackmail",
        tags: ["clara", "mauro", "costa", "fila", "cirurgia", "posto"],
      },
      {
        id: "post-lia-2347",
        title: "Perfil Público · @lia.vidal (última publicação)",
        meta: "Dia 0 · 23h47 · Sessão verificada",
        body: "\"Eu estraguei o cadastro todo. Não aguento mais.\" — Publicado 33 minutos após a nota da Linha Clara. Comentários encerrados pela moderação do portal.",
        clueId: "post_2347",
        tags: ["lia", "23h47", "suicidio", "despedida", "perfil"],
      },
    ],
  },
  {
    domain: "chuva.arq.sb",
    title: "Arquivo da Chuva · Memória Digital de Santa Bruma",
    category: "Arquivo",
    tagline: "Rede de voluntários preservando atas, páginas e cadastros antes que sejam apagados.",
    searchable: true,
    searchPlaceholder: "Buscar capturas (ex.: 2021, enchente, comporta, nota 07, baixa, marebaixa)",
    discoveredByDefault: true,
    clueOnVisit: "chuva_visited",
    liveBody:
      "ARQUIVO DA CHUVA · MANIFESTO\n" +
      "Mantido por Nina Barros. Se o portal Janela reescrever uma página hoje, procure o espelho aqui. A enchente de 2021 nos ensinou a nunca confiar em uma única cópia.",
    records: [
      {
        id: "snap-ch07",
        title: "Captura CH-07 · Nota Pública 07 (Dia 0 · 22h53)",
        meta: "Hash verificado · Alerta recebido de @marebaixa às 22h49",
        body: "Confirma que `porto-07.ods (r4)` com a linha de R$ 4,2M para Maré Viva já estava público 21 minutos antes das 23h14.",
        clueId: "copia_ch07",
        tags: ["ch-07", "nota 07", "22h53", "marebaixa", "porto-07", "lia"],
      },
      {
        id: "snap-2021-censo",
        title: "Cadastro Escolar & Moradia · Beco da Maré (Out/2021)",
        meta: "Capturado 3 semanas antes da Grande Enchente",
        body: "Lista 14 moradores ativos no Lote 14-B: Mateus Nascimento, Jonas Reis (tio de Joana Reis), Antônio Ferreira, Cleide Souza e outros 10 residentes. Nenhum tinha pedido de mudança.",
        clueId: "censo_2021",
        tags: ["2021", "censo", "baixada", "mateus", "jonas", "joana", "14"],
      },
      {
        id: "snap-2021-comporta",
        title: "Boletim de Defesa Civil · Noite de 18/11/2021 (apagado do Janela)",
        meta: "Capturado em 19/11/2021 · 07h12",
        body: "Relato inicial de operador do canal: 'A Comporta 3 não abriu às 02h14 mesmo com gerador auxiliar intacto. Só destravou às 03h01 após a água passar do teto dos porões.' Nota foi removida do site oficial 6 horas depois.",
        clueId: "comporta_rumor_2021",
        tags: ["comporta", "2021", "enchente", "02h14", "47", "valvula"],
      },
    ],
  },
  {
    domain: "jornaldavolta.sb",
    title: "Jornal da Volta · Edição Digital",
    category: "Imprensa",
    tagline: "Jornalismo independente do porto de Santa Bruma — Direção editorial: Helena Prado.",
    searchable: true,
    searchPlaceholder: "Buscar matérias ou expediente (ex.: 2021, Helena, patrocínio, Lia, enchente)",
    discoveredByDefault: true,
    htmlComment: "<!-- mail_host: mail.jornaldavolta.sb · legado: apelido do jornal + ano da edição premiada -->",
    clueOnInspect: "helena_mail_hint",
    liveBody:
      "JORNAL DA VOLTA · EXPEDIENTE & ARQUIVO\n" +
      "A redação acompanha o desaparecimento no Cais 4 e as investigações sobre o portal Janela. Diretora: Helena Prado (helena.prado@jornaldavolta.sb).",
    records: [
      {
        id: "jv-2021",
        title: "Especial 'Edição 2021: A Noite em que o Canal Subiu' (Prêmio Estadual)",
        meta: "Por Helena Prado · Nov/2021",
        body: "Cobertura histórica da enchente de 2021. Curiosamente, o parágrafo que citava a Linha Clara foi substituído em 2023 por um selo de 'Apoio Cultural: Consórcio Porto Sul'.",
        clueId: "helena_ad_tie",
        tags: ["2021", "enchente", "helena", "porto sul", "patrocinio", "edicao2021"],
      },
      {
        id: "jv-expediente",
        title: "Expediente & Infraestrutura de Redação",
        meta: "Contato editorial",
        body: "Servidor de e-mail próprio em `mail.jornaldavolta.sb`. Editora-chefe: Helena Prado. Patrocinador master do Caderno Porto: Consórcio Porto Sul (presidido por Carlos Viana).",
        clueId: "helena_mail_hint",
        tags: ["expediente", "helena", "mail", "viana", "porto sul"],
      },
      {
        id: "jv-dia2-update",
        title: "[DIA 2] Conselho Portuário mantém votação do Lote 14-B para o Dia 7",
        meta: "Atualização de Redação · Caderno Porto",
        minDay: 2,
        body: "Apesar dos questionamentos sobre o desaparecimento no Cais 4, a diretoria do Consórcio Porto Sul reafirmou que a concessão do Lote 14-B segue dentro do cronograma oficial.",
        tags: ["dia 2", "lote 14-b", "concelho", "porto sul"],
      },
      {
        id: "jv-dia4-update",
        title: "[DIA 4] Posto Central da Baixada cancela coletiva sobre cadastros de 2021",
        meta: "Plantão Cidade · Redação",
        minDay: 4,
        body: "O diretor clínico Dr. Otávio Lemos desmarcou o encontro com a imprensa após moradores protocolarem recibos físicos antigos da enchente de novembro de 2021.",
        tags: ["dia 4", "otavio", "posto", "2021", "baixada"],
      },
      {
        id: "jv-dia6-update",
        title: "[DIA 6 · URGENTE] Capitania libera manobra noturna excepcional na barra",
        meta: "Última Hora · Porto de Santa Bruma",
        minDay: 6,
        body: "A embarcação Draga Maré-IX recebeu licença extraordinária para operar próxima ao Farol Velho após as 23h30 sob justificativa de 'sondagem de calado'.",
        clueId: "ais_farol_threat",
        tags: ["dia 6", "draga", "farol", "urgente", "mare-ix"],
      },
    ],
  },
  {
    domain: "ais.portobr.sb",
    title: "AIS PortoBR · Rastreamento Marítimo de Santa Bruma",
    category: "Porto",
    tagline: "Transponders AIS de barcas, rebocadores e dragas na Baía de Santa Bruma.",
    searchable: true,
    searchPlaceholder: "Buscar embarcação ou píer (ex.: Maré-IX, Barca, Cais 4, Farol)",
    discoveredByDefault: true,
    liveBody:
      "MONITORAMENTO AIS · BAÍA DE SANTA BRUMA\n" +
      "Barcas regulares operam entre Doca 2 e Bairro Alto. Embarcações de serviço como a Draga Maré-IX exigem transponder contínuo — apagões indicam navegação clandestina.",
    records: [
      {
        id: "ais-mare9-dia0",
        title: "Draga Maré-IX (MMSI 710004099) · Dia 0",
        meta: "Operador: Maré Viva Serviços · APAGÃO DE SINAL",
        body: "23h20: Transponder desligado a 0.6 milhas do Cais 4. 00h45: Sinal reaparece ancorado fora do quebra-mar. Padrão idêntico aos apagões de Jun/2023 e Fev/2025.",
        clueId: "ais_blackout",
        tags: ["mare-ix", "draga", "ais", "cais 4", "23h20", "mare viva"],
      },
      {
        id: "ais-barca-2240",
        title: "Barca 22h40 · Terminal das Marés → Bairro Alto",
        meta: "Horário oficial GPS/AIS · Dia 0",
        body: "Embarque iniciado às 22h36, partida exata às 22h40:00 (confirmando que qualquer registro de embarque às 22h52 está com o relógio da catraca adiantado).",
        clueId: "barca_official_time",
        tags: ["barca", "22h40", "22h38", "22h52", "mauro", "relogio"],
      },
      {
        id: "ais-farol-dia6",
        title: "Alerta de Proximidade · Farol Velho",
        meta: "Rota programada · Draga Maré-IX",
        body: "Embarcação de calado raso registrada junto ao cais do Farol Velho sob autorização noturna de Dário Braga. Ponto cego de radar após 23h30.",
        clueId: "ais_farol_threat",
        tags: ["farol", "dario", "mare-ix", "dia 6", "lia"],
      },
    ],
  },
  {
    domain: "mareviva-log.sb",
    title: "Maré Viva Serviços Ltda. · Dragagem & Obras Portuárias",
    category: "Empresa",
    tagline: "Soluções rápidas de engenharia costeira em Santa Bruma.",
    searchable: true,
    searchPlaceholder: "Buscar projetos, equipe ou endereço",
    discoveredByDefault: false,
    htmlComment: "<!-- staging: srv-jan-stage.sb · contato técnico: rdantas@mareviva-log.sb · foto hero tirada na Marina Dantas -->",
    exif: {
      Imagem: "foto-sede-mareviva.jpg",
      Camera: "Canon EOS R6 (Serial RD-409)",
      GPS: "Marina Particular Dantas (NÃO é na Baixada do Canal!)",
      Autor: "Renato Dantas (Blog: nautica-dantas.sb)",
    },
    clueOnInspect: "mareviva_exif",
    liveBody:
      "MARÉ VIVA SERVIÇOS LTDA.\n" +
      "Sede declarada: Rua do Canal, Lote 14-B — Baixada do Canal.\n" +
      "Contrato principal: Dragagem Emergencial do Porto (R$ 4,2 milhões). Diretor administrativo: Renato Dantas.",
    records: [
      {
        id: "mv-sede",
        title: "Sede Operacional — Lote 14-B",
        meta: "CNPJ 44.109.204/0001-88 · Aberta em Jan/2022",
        body: "Empresa criada apenas 60 dias após a enchente de novembro de 2021, sem funcionários registrados no porto além do operador terceirizado Dário Braga.",
        clueId: "lote_14b_mareviva",
        tags: ["sede", "lote 14-b", "renato", "dario", "2022"],
      },
    ],
  },
  {
    domain: "cais-escuro.onion.sb",
    title: "Cais Escuro · Fórum & Mercado do Porto",
    category: "Submundo",
    tagline: "Rede fechada de técnicos, estivadores e corretores de dados de Santa Bruma.",
    searchable: true,
    searchPlaceholder: "Buscar tópicos ou apelidos (ex.: ponte_zero, corvo_mar, draga, comporta)",
    discoveredByDefault: true,
    liveBody:
      "CAIS ESCURO · SALA ABERTA\n" +
      "Regra única: dinheiro na frente, nenhum nome real no quadro público. Ferramentas e proxies com `@ponte_zero` (Rui Peixoto) — abra a Loja ou chame no chat.",
    records: [
      {
        id: "ce-corvo",
        title: "[ENCRIPTADO] @corvo_mar · 'Carga quente no Cais 4 abortada'",
        meta: "Dia 1 · 01h12 · Canal Fechado",
        body: "\"A mulher escapou de moto. O cliente do topo (CV) mandou varrer a faixa do Farol Velho. Pago extra por qualquer leitura de rádio anômala na barra.\"",
        clueId: "corvo_forum_post",
        tags: ["corvo_mar", "dario", "cais 4", "farol", "lia", "cv"],
      },
      {
        id: "ce-ponte",
        title: "@ponte_zero · 'Tabela de ferramentas e proxies limpos'",
        meta: "Fixado · Loja ativa",
        body: "\"Se mexer nos servidores da Linha Clara de dia, o Calor explode e o script `expurgo` tranca seu CPF. Trabalhe na janela da Noite, use `Tormenta` e limpe os rastros com `GhostTrace`.\"",
        tags: ["ponte_zero", "rui", "proxy", "expurgo", "noite", "loja"],
      },
      {
        id: "ce-estivador",
        title: "@guincho_07 · 'Dois colegas sumiram na Draga Maré-IX'",
        meta: "Postado há 4 meses",
        body: "\"Em 2023 o técnico que baixou o log da Comporta 3 sumiu. Ano passado o vigia que fotografou o painel SCADA sumiu também. Nas duas noites a Maré-IX desligou o AIS.\"",
        clueId: "draga_rumor",
        tags: ["draga", "comporta", "scada", "ais", "sumiram", "2023"],
      },
      {
        id: "ce-dia3-alerta",
        title: "[DIA 3] @radinho_doca · 'Linha Clara aumentou varredura de IPs na cidade'",
        meta: "Postado Dia 3 · Cais Escuro",
        minDay: 3,
        body: "\"Quem estiver cutucando a sub-rede 10.14.x de dia vai acordar com CPF bloqueado no Janela. Só entra à noite e com proxy rodando.\"",
        tags: ["dia 3", "expurgo", "proxy", "noite", "10.14"],
      },
      {
        id: "ce-dia5-farol",
        title: "[DIA 5] @pesca_sul · 'Tem luz azul piscando no porão do Farol Velho às 02h'",
        meta: "Postado Dia 5 · Barra Sul",
        minDay: 5,
        body: "\"Achei que era defeito no transmissor de vento (`clima-farol.sb`), mas tá saindo um bloco inteiro de texto cifrado no fim do pacote toda madrugada.\"",
        clueId: "farol_discovered",
        tags: ["dia 5", "farol", "clima", "sinal", "02h"],
      },
    ],
  },
  {
    domain: "nautica-dantas.sb",
    title: "Náutica & Pesca · Diário de Renato Dantas",
    category: "Pessoal",
    tagline: "Finais de semana na baía a bordo da lancha Netuno (Casco SB-409).",
    searchable: true,
    searchPlaceholder: "Buscar postagens",
    discoveredByDefault: false,
    exif: {
      Foto: "lancha-netuno-2021.jpg",
      LegendaOculta: "Com meu cunhado Carlos Viana celebrando o novo projeto do porto!",
      Casco: "SB-409",
      Cao: "Netuno",
    },
    clueOnVisit: "renato_osint",
    clueOnInspect: "viana_dantas_kinship",
    liveBody:
      "DIÁRIO NÁUTICO · RENATO DANTAS\n" +
      "\"Nada supera sair da Marina Sul no fim de tarde com meu cão Netuno a bordo da SB-409. O pessoal de TI do porto vive implicando com a minha falta de paciência pra decorar códigos difíceis — se funciona no rádio e na doca, não tem por que complicar.\"",
    records: [
      {
        id: "nd-barco",
        title: "Batismo da Lancha SB-409 & Meu Cão Netuno",
        meta: "Dez/2021 · Marina Sul",
        body: "Comemorando o contrato novo com meu cunhado Carlos Viana! Casco registrado `SB-409`, companheiro fiel `Netuno`. Quem precisa de escritório na Baixada quando se tem vista para a baía?",
        clueId: "renato_osint",
        tags: ["netuno", "sb-409", "sb409", "viana", "cunhado", "2021", "senha"],
      },
    ],
  },
  {
    domain: "saude-baixada.sb",
    title: "Posto Central da Baixada · Boletim & Filas",
    category: "Saúde",
    tagline: "Atendimento comunitário integrado ao portal Janela — Direção: Dr. Otávio Lemos.",
    searchable: true,
    searchPlaceholder: "Buscar boletins ou filas",
    discoveredByDefault: false,
    liveBody:
      "POSTO CENTRAL DA BAIXADA\n" +
      "Atenção: desde 2022, altas, óbitos e prioridades cirúrgicas são sincronizados automaticamente pela ponte `srv-saude-sync.sb` da Linha Clara.",
    archivedSnapshot: {
      date: "Nov/2021 · Boletim de Emergência da Enchente (antes da sincronia)",
      title: "Boletim Original · 14 Óbitos por Afogamento no Beco da Maré",
      body: "RELATÓRIO MÉDICO 19/11/2021 (Dr. Otávio Lemos): 14 corpos resgatados nos porões alagados do Lote 14-B (incluindo Mateus Nascimento e Jonas Reis). Causa: alagamento súbito após comporta permanecer fechada.",
      diffHighlight: "NO BOLETIM ATUAL: número de óbitos foi reescrito para ZERO ('0 óbitos confirmados — 14 famílias deslocadas').",
    },
    clueOnDiff: "otavio_diff_2021",
    records: [
      {
        id: "sb-boletim",
        title: "Boletim Consolidado da Enchente 2021 (Sincronizado)",
        meta: "Revisado pelo módulo `sync-obito`",
        body: "Estatística oficial atual: 0 óbitos no Lote 14-B; 14 moradores reclassificados como mudança espontânea de domicílio.",
        tags: ["2021", "enchente", "obitos", "sync-obito", "otavio"],
      },
      {
        id: "sb-fila-clara",
        title: "Fila Pediátrica · Clara Costa",
        meta: "Protocolo #4412 · Alteração fora do expediente",
        body: "Suspensa às 22h18 do Dia 0 sem justificativa clínica e restaurada às 23h35 por operador administrativo `cviana`.",
        clueId: "mauro_blackmail",
        tags: ["clara", "mauro", "fila", "22h18", "23h35"],
      },
    ],
  },
  {
    domain: "clima-farol.sb",
    title: "Estação Meteorológica · Farol Velho",
    category: "Clima",
    tagline: "Telemetria horária de vento, maré e pressão atmosférica na barra de Santa Bruma.",
    searchable: false,
    discoveredByDefault: false,
    clueOnVisit: "farol_discovered",
    liveBody:
      "FAROL VELHO · FEED AUTOMÁTICO (`farol-tx.sb`)\n" +
      "Status: Operando em bateria de emergência.\n" +
      "AVISO DE INTEGRIDADE: Desde o Dia 3, cada pacote horário (`farol-telemetria.bin`) chega com 149 bytes em vez dos 64 bytes normais do sensor. O excedente a partir do offset `0x40` está em hexadecimal bruto.",
    records: [
      {
        id: "cf-anomalia",
        title: "Log de Anomalia de Pacote · 02:00",
        meta: "Host: farol-tx.sb · +85 bytes excedentes",
        body: "Os bytes finais não correspondem a sensores de vento nem maré. O intervalo coincide com a janela da madrugada.",
        clueId: "farol_raw",
        tags: ["farol", "hex", "espectro", "sos", "lia"],
      },
    ],
  },
  {
    domain: "webmail.sb",
    title: "Santa Bruma Webmail · Acesso Corporativo",
    category: "Webmail",
    tagline: "Caixa de entrada para contas municipais e empresariais.",
    searchable: true,
    searchPlaceholder: "Buscar mensagens",
    discoveredByDefault: false,
    liveBody:
      "WEBMAIL SANTA BRUMA\n" +
      "Mensagens indexadas na rede municipal e em contas acessadas durante a investigação.",
    records: [
      {
        id: "wm-ticket-sergio",
        title: "Ticket Municipal #PROC-14B-902 (Sérgio Moura)",
        meta: "Diretoria de Compras · Prefeitura",
        body: "Aprovação expressa da Maré Viva Serviços Ltda. no Lote 14-B. Nota interna de Sérgio: 'Guardei o código de contingência do cofre OPS no meu caderno — só libero mediante requisição formal do Compliance citando o protocolo.'",
        clueId: "sergio_ticket",
        tags: ["sergio", "ticket", "proc-14b-902", "mare viva", "2fa"],
      },
    ],
  },
] as const;

export const websitesCatalog: readonly WebsiteDef[] = rawWebsitesCatalog.map((w) => ({
  ...w,
  records: [
    ...w.records,
    ...(extraWebsiteRecords[w.domain] ?? []),
    ...(loreWebsiteRecords[w.domain] ?? []),
  ],
}));

export const websiteMap: Record<string, WebsiteDef> = Object.fromEntries(
  websitesCatalog.map((w) => [w.domain, w]),
);
