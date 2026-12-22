import type { ServerFileDef, ServerId, WebsiteRecord } from "./types.ts";

/**
 * Commercial-grade world-building pack: deep Santa Bruma lore, red herrings
 * (Fábio Nogueira, Almir Tavares, Camila Duarte), bureaucratic archives,
 * personal letters, junk mail, and multi-layered clues with zero hand-holding.
 */
export const loreServerFiles: Partial<Record<ServerId, readonly ServerFileDef[]>> = {
  "estacao-local": [
    {
      name: "guia-santa-bruma.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "ALMANAQUE PORTUÁRIO · SANTA BRUMA (EDIÇÃO DE BOLSO)\n" +
        "• Bairro Alto: morro com fibra estável, marinas particulares e sedes de consórcios.\n" +
        "• Baixada do Canal: casas de alvenaria antiga abaixo da cota da Comporta 3. Depois da Grande Enchente de 18/11/2021, dezenas de famílias perderam documentos físicos e passaram a depender do portal provisório Janela.\n" +
        "• Terminal das Marés: barcas a cada 40 minutos entre a Baixada, o Cais e o Bairro Alto. Última travessia comercial: 22h40.\n" +
        "• Farol Velho: desativado para navegação desde 2018; mantém apenas repetidor meteorológico em bateria.",
    },
    {
      name: "caderno-antigo-2021.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "ANOTAÇÕES PESSOAIS DO INVESTIGADOR (NOVEMBRO DE 2021)\n" +
        "Choveu sem parar por 38 horas. Eu estava cobrindo uma fraude pequena de seguro no cais quando a sirene do canal tocou duas vezes e calou.\n" +
        "No dia seguinte disseram no rádio que faltou luz na casa de máquinas da Comporta 3. Só lembro que os postes da avenida portuária ficaram acesos a noite inteira.",
    },
    {
      name: "dossie-fabio-nogueira.txt",
      folder: "Fontes",
      access: "livre",
      clueId: "fabio_lead",
      body:
        "RECORTE · FOLHA DO LITORAL (PISTA CONCORRENTE / RED HERRING)\n" +
        "Camila Duarte, repórter da rival Folha do Litoral, publicou nota insinuando que o ex-programador Fábio Nogueira — demitido da Linha Clara em 2023 após um vazamento — teria guardado chaves antigas do portal Janela.\n" +
        "Nota à margem: Fábio hoje conserta rádios no Bairro Alto. Será vingança de ex-funcionário ou mais um bode expiatório?",
    },
    {
      name: "memorando-almir-tavares.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "OFÍCIO PORTUÁRIO #118 · INSPETOR ALMIR TAVARES (PISTA PARALELA)\n" +
        "Relatório rotineiro de calado na Doca 2. Almir autorizou extensão de 15 dias para manutenção de boias e reclamou de atraso no repasse da prefeitura.\n" +
        "Observação: nenhum vínculo direto com a Comporta 3 ou a Maré Viva — burocracia comum do porto.",
    },
    {
      name: "extrato-bancario-mesa.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "EXTRATO CONTA CORRENTE · BANCO DO LITORAL\n" +
        "Saldo inicial: R$ 450,00 · Limite de cheque especial: BLOQUEADO.\n" +
        "Débitos programados: Imobiliária Mirante (Dia 3: R$ 600), Provedor & Proxies (Dia 5: R$ 650), Taxas & Cobertura (Dia 6: R$ 500 se rastreado).\n" +
        "Aviso do gerente: 'Sua conta está integrada ao cadastro único do portal Janela.'",
    },
    {
      name: "manual-operacional-os.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "NOTAS DO ESCRITÓRIO · FERRAMENTAS DE REDE\n" +
        "• `scan` no terminal mapeia hosts visíveis a partir da máquina atual.\n" +
        "• Servidores corporativos auditam invasões diurnas em tempo real; a janela da Noite reduz bastante o ruído.\n" +
        "• O mercado fechado em `cais-escuro.onion.sb` costuma ter utilitários forenses de segunda mão com `@ponte_zero`.",
    },
  ],
  "chuva-node.sb": [
    {
      name: "manifesto-voluntarios.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "ARQUIVO DA CHUVA · CARTA DE PRINCÍPIOS (2022)\n" +
        "\"Em novembro de 2021 a água levou certidões, fotos de casamento e contratos de gaveta. Em janeiro de 2022 o portal Janela levou o resto. Nossa regra é simples: copiar tudo antes que a palavra 'sincronizado' apague mais um quarteirão.\"",
    },
    {
      name: "relatorio-fabio-2023.txt",
      folder: "Fontes",
      access: "livre",
      clueId: "fabio_cleared",
      body:
        "ARQUIVO ESPELHADO · PROCESSO TRABALHISTA FÁBIO NOGUEIRA (2023)\n" +
        "Fábio foi acusado pela Linha Clara de acessar o staging fora do expediente em 14/06/2023 — mesma noite em que o técnico Everaldo sumiu.\n" +
        "A perícia independente provou que o acesso de Fábio já estava revogado 3 dias antes; quem usou a conta de serviço naquela noite foi `cviana`. Fábio deixou anotado que a Linha Clara nunca troca o padrão `nome_do_portal + ano_enchente` nas contas de homologação.",
    },
    {
      name: "recorte-clube-nautico.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "COLUNA SOCIAL · SANTA BRUMA (DEZ/2021)\n" +
        "\"Enquanto a Baixada ainda limpa a lama, a Marina Sul celebrou o batismo da lancha `Netuno` (casco SB-409), presente do executivo Carlos Viana ao cunhado Renato Dantas.\"",
    },
    {
      name: "mapa-ruas-baixada-2020.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "CADASTRO ANTIGO DE LOGRADOUROS · PREFEITURA (2020)\n" +
        "Beco da Maré, Lote 14-B: 9 casas geminadas de alvenaria, 14 residentes permanentes, 1 mercearia de esquina. Cota altimétrica: +1.1m (depende integralmente da abertura automática da Comporta 3).",
    },
    {
      name: "spam-relatorio-clima-2024.csv",
      folder: "Fontes",
      access: "livre",
      body:
        "SÉRIE PLUVIOMÉTRICA ANUAL (2020–2025) · SANTA BRUMA\n" +
        "2020: 1.840mm · 2021: 2.090mm (pico 18/11: 48mm/h — forte, porém abaixo do recorde de 2016 que NÃO alagou o Beco da Maré!) · 2022: 1.720mm · 2023: 1.910mm.",
    },
  ],
  "term-mares.sb": [
    {
      name: "chamado-ntp-rejeitado.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "OS #4401 · MANUTENÇÃO TERMINAL DAS MARÉS (DIA -6)\n" +
        "Técnico: \"O controlador do Portão B perdeu sincronia NTP após queda de fase na terça e está correndo bem adiantado em relação ao rádio da Capitania. Solicito troca do cristal.\"\n" +
        "Despacho administrativo: \"Adiado para próxima quinzena — sem impacto na bilhetagem.\"",
    },
    {
      name: "registro-crachas-doca.log",
      folder: "Fontes",
      access: "livre",
      clueId: "joana_scooter_exit",
      body:
        "PORTARIA GARAGEM NORTE · DIA 0\n" +
        "22:26:14 · SAÍDA A PÉ · Mauro Costa (sem justificativa no ponto)\n" +
        "23:27:08 · SAÍDA MOTO PLACA BMA-204 · Joana Reis (saiu apressada após olhar tela de alertas do andar 2)\n" +
        "23:31:50 · CFTV CAIS 4 registra chegada de Lia Vidal sozinha ao banco.",
    },
    {
      name: "boletim-mare-dia0.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "TÁBUA DE MARÉS · DIA 0 (CAPITANIA DOS PORTOS)\n" +
        "23h45: Maré vazante fraca (0.4 nós) em direção à praia interna — qualquer objeto ou corpo no Cais 4 seria empurrado para a margem sul em 40 minutos, jamais arrastado para alto-mar.",
    },
  ],
  "farol-tx.sb": [
    {
      name: "manual-repetidor-rf.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "MANUAL DO REPETIDOR SERIAL · FAROL VELHO (MODELO BRUMA-TX2)\n" +
        "Pacotes meteorológicos regulares possuem exatamente 64 bytes (`offset 0x00` a `0x3F`).\n" +
        "Qualquer dado além do byte 64 (`offset 0x40` em diante) indica injeção direta na porta serial RS-232 do porão do farol.",
    },
    {
      name: "log-vento-semana.csv",
      folder: "Fontes",
      access: "livre",
      body:
        "HISTÓRICO METEOROLÓGICO · FAROL VELHO\n" +
        "Dia 1 · 02h00 · 64 bytes (normal)\n" +
        "Dia 2 · 02h00 · 64 bytes (normal)\n" +
        "Dia 3 · 02h00 · 149 bytes (+85 bytes excedentes a partir de 0x40!)\n" +
        "Dia 4 · 02h00 · 149 bytes (+85 bytes excedentes)\n" +
        "Dia 5 · 02h00 · 149 bytes (+85 bytes excedentes)",
    },
  ],
  "mail.jornaldavolta.sb": [
    {
      name: "email-camila-folha.eml",
      folder: "Fontes",
      access: "livre",
      body:
        "DE: camila.duarte@folhadolitoral.sb · PARA: helena.prado@jornaldavolta.sb (DIA 1 · 10h04)\n" +
        "\"Helena, que estranho você não ter publicado nada sobre o Lote 14-B hoje de manhã. Ouvi dizer que a analista da Linha Clara esteve na sua sala ontem à noite. Se você sentar em cima dessa história, eu publico na Folha.\"",
    },
    {
      name: "nota-contabilidade-divida.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "CONTABILIDADE · JORNAL DA VOLTA\n" +
        "Empréstimo rotativa gráfica: 3 parcelas vencidas. Sem o depósito mensal de R$ 40.000 do Consórcio Porto Sul no dia 05, a gráfica entra em leilão judicial.\n" +
        "Anotação à mão de Helena: 'Se eu perder o jornal, Santa Bruma fica só com os boletins da prefeitura. É um preço temporário.'",
    },
    {
      name: "rascunho-pedido-desculpa-lia.eml",
      folder: "Fontes",
      access: "livre",
      body:
        "RASCUNHO NÃO ENVIADO · HELENA PRADO (DIA 1 · 03h18)\n" +
        "\"Lia, eu juro que achei que Carlos só ia oferecer um acordo de demissão e comprar seu silêncio. Quando vi a nota da mochila no Cais 4 eu vomitei no banheiro da redação. Se você ainda estiver viva em algum lugar, não volta aqui.\"",
    },
  ],
  "srv-jan-stage.sb": [
    {
      name: "politica-senhas-legado.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "MEMO TI INTERNO · LINHA CLARA (2022)\n" +
        "\"Lembrete para homologação: contas de serviço antigas ainda não passaram por rotação obrigatória. Renato Dantas (terceirizado Maré Viva) também foi advertido por combinar nome de animal de estimação + código de embarcação na chave SSH da draga.\"",
    },
    {
      name: "log-acessos-fabio-2023.log",
      folder: "Fontes",
      access: "livre",
      clueId: "fabio_cleared",
      body:
        "AUDITORIA HISTÓRICA · 14/06/2023\n" +
        "23:11 · LOGIN `fnogueira` BLOQUEADO (conta revogada em 11/06)\n" +
        "23:19 · LOGIN `cviana` BEM-SUCEDIDO · executou `scrub_escala_everaldo.sh`.",
    },
    {
      name: "sessoes-ativas-anexo.log",
      folder: "Fontes",
      access: "livre",
      body:
        "ROTEADOR ANEXO DO CAIS (10.14.8.0/24) · DIA 0\n" +
        "23:44:12 · MAC D4:9A:20:44:88 (Laptop Dário Braga) conectado à porta Ethernet 04.\n" +
        "23:46:40 · Módulo `sim-clone-debug` acionado contra IMEI da linha principal de Lia Vidal.\n" +
        "23:47:02 · POST enviado a `janela.santabruma.sb/@lia.vidal`.",
    },
  ],
  "srv-saude-sync.sb": [
    {
      name: "log-outros-chantageados.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "AUDITORIA DE EXCEÇÕES · FILA DO POSTO CENTRAL (2023–2025)\n" +
        "- 12/06/2023: Mãe do técnico Everaldo removida da fila de insulina 48h antes do sumiço dele.\n" +
        "- 04/02/2025: Esposa do vigia Marcelo marcada como 'cadastro irregular' na semana em que ele fotografou o SCADA.\n" +
        "- Dia 0 · 22h18: Filha de Mauro Costa (Clara, 8 anos) suspensa da fila cirúrgica por `cviana`.",
    },
    {
      name: "certidoes-rascunho-otavio.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "PASTA OCULTA `/home/otavio/.rascunhos` · NOV/2021\n" +
        "14 declarações de óbito preenchidas à mão na madrugada de 19/11/2021 — causa da morte em todas: 'Asfixia mecânica por submersão (enchente Beco da Maré, 02h30–03h00)'. Nunca enviadas ao cartório após a visita de Carlos Viana.",
    },
  ],
  "srv-draga-09.sb": [
    {
      name: "diario-maquinas-2021.log",
      folder: "Fontes",
      access: "livre",
      body:
        "CASA DE MÁQUINAS · COMPORTA 3 (ESPELHO DE BACKUP)\n" +
        "18/11/2021 · 02:13:55 · Tensão rede elétrica: 220V NORMAL · Gerador auxiliar: PRONTO.\n" +
        "18/11/2021 · 02:14:11 · Chave Física #01 inserida (`cviana`) · Comando `VALVULA_03_HOLD` mantido até 03:01:12.\n" +
        "18/11/2021 · 03:02:00 · Nota de operador de plantão (Everaldo): 'Por que o diretor segurou a comporta com a vila inteira embaixo d'água?!'",
    },
    {
      name: "radio-corvo-mensagens.log",
      folder: "Fontes",
      access: "livre",
      audioId: "tape_radio_corvo",
      audioLabel: "Escuta VHF · Draga Maré-IX (Corvo -> CV)",
      audioDuration: "0:18",
      body:
        "BUFFER DE RÁDIO CRIPTOGRAFADO · DRAGA MARÉ-IX\n" +
        "Dia 0 · 23:10 · CV -> CORVO: 'Analista no Cais 4. Câmera cai às 23:32 por 12 minutos. Deixa a mochila no banco e limpa o resto no anexo.'\n" +
        "Dia 1 · 00:05 · CORVO -> CV: 'Uma moto bateu na van e levou a garota. Peguei o celular principal dela e subi a nota de despedida.'\n" +
        "Dia 5 · 02:14 · CORVO -> CV: 'Detectei rajada serial vindo do Farol Velho. Bato lá na Noite do Dia 6.'",
    },
  ],
  "srv-clara-ops.sb": [
    {
      name: "ata-conselho-lote14b.pdf",
      folder: "Fontes",
      access: "livre",
      body:
        "MINUTA CONFIDENCIAL · CONSELHO PORTUÁRIO DE SANTA BRUMA\n" +
        "Pauta única da sessão extraordinária (Dia 7 · 23h59): Ratificação definitiva da concessão de 30 anos do Lote 14-B ao Consórcio Porto Sul / Maré Viva.\n" +
        "Cláusula de irretratabilidade: uma vez assinada a ata sem impugnação do Ministério Público, a desapropriação do Beco da Maré torna-se definitiva.",
    },
    {
      name: "tabela-contas-offshore.csv",
      folder: "Fontes",
      access: "livre",
      body:
        "FLUXO FINANCEIRO · LOTE 14-B (R$ 4.200.000,00)\n" +
        "• 18% (R$ 756.000): Renato Dantas / operação da Maré Viva e pagamentos a Dário Braga.\n" +
        "• 82% (R$ 3.444.000): Holding Bruma Capital (Cay-774) — beneficiário único: Carlos Viana.\n" +
        "• Verba institucional separada: R$ 40.000/mês → Jornal da Volta (Helena Prado).",
    },
  ],
};

/** Additional deep lore & red-herring website records across the 10 simulated sites. */
export const loreWebsiteRecords: Record<string, readonly WebsiteRecord[]> = {
  "janela.santabruma.sb": [
    {
      id: "fabio-profile",
      title: "Nota Histórica (2023) · Desligamento de Fábio Nogueira",
      meta: "Boletim Interno Linha Clara · Jun/2023",
      body: "Ex-desenvolvedor desligado por suposto acesso não autorizado em homologação. Processo judicial segue em segredo de justiça.",
      clueId: "fabio_lead",
      tags: ["fabio", "nogueira", "2023", "desenvolvedor", "staging"],
    },
    {
      id: "comporta-nota-oficial",
      title: "Nota Técnica Oficial · Enchente de Novembro de 2021",
      meta: "Prefeitura / Linha Clara · Dez/2021",
      body: "Relatório oficial atribui o atraso de 47 minutos na abertura da Comporta 3 a uma 'oscilação elétrica imprevisível durante a tempestade'. Sem indícios de responsabilidade humana.",
      tags: ["comporta", "2021", "energia", "queda", "oficial"],
    },
  ],
  "jornaldavolta.sb": [
    {
      id: "jv-folha-rival",
      title: "Coluna do Porto · Rival Folha do Litoral questiona silêncio sobre o Lote 14-B",
      meta: "Resumo da imprensa · Dia 2",
      body: "A jornalista Camila Duarte (Folha do Litoral) afirmou em rádio local que o desaparecimento de Lia Vidal guarda semelhanças com os sumiços de 2023 e 2025.",
      tags: ["camila", "folha", "lote 14-b", "2023", "2025"],
    },
    {
      id: "jv-almir-rotina",
      title: "Capitania aprova calendário de manutenção de boias na Doca 2",
      meta: "Notas Portuárias · Inspetor Almir Tavares",
      body: "Manutenção de rotina sem impacto nas barcas regulares nem na dragagem do canal principal.",
      tags: ["almir", "boias", "doca 2", "rotina"],
    },
  ],
  "cais-escuro.onion.sb": [
    {
      id: "ce-fabio-desabafo",
      title: "@f_nogueira · 'Me usaram de laranja em 2023 igual estão fazendo com a garota'",
      meta: "Postado há 8 horas",
      body: "\"Quando o Everaldo sumiu em 2023, a Linha Clara jogou a culpa em mim porque eu já tinha saído do time. Dá uma olhada no Arquivo da Chuva — meu processo tá espelhado lá e prova quem realmente logou naquela noite.\"",
      clueId: "fabio_lead",
      tags: ["fabio", "everaldo", "2023", "laranja", "staging"],
    },
    {
      id: "ce-barca-fofoca",
      title: "@catraca_velha · 'Portão B marcando hora do futuro faz uma semana'",
      meta: "Postado há 2 dias",
      body: "\"Quase levei falta ontem porque a catraca do Portão B tá adiantada pra caramba em relação ao rádio da barca. O pessoal do sindicato tá procurando investigador pra provar isso.\"",
      tags: ["portao b", "relogio", "barca", "catraca", "sindicato"],
    },
  ],
  "nautica-dantas.sb": [
    {
      id: "nd-seguro-sinistro",
      title: "Pequeno susto no píer da Marina Sul (Seguro acionado!)",
      meta: "Postado há 3 semanas · Marina Sul",
      body: "Raspão leve no casco da minha querida `SB-409` enquanto o `Netuno` latia no convés. O pessoal da Seguradora Atlântico faz tanta pergunta quanto o TI da Linha Clara reclamando das minhas senhas!",
      clueId: "renato_osint",
      tags: ["seguro", "sb-409", "netuno", "marina", "senha"],
    },
  ],
  "webmail.sb": [
    {
      id: "wm-spam-phish",
      title: "[SPAM] Ganhe acesso VIP à Regata de Santa Bruma!",
      meta: "Filtro automático · Descartável",
      body: "Promoção náutica sem relação com o caso.",
      tags: ["spam", "regata"],
    },
  ],
};
