import type {
  DialogueCheckDef,
  PassiveCheckDef,
  ServerFileDef,
  ServerId,
  WebsiteRecord,
} from "./types.ts";

/** Additional forensic files, audio transcripts, police reports, red herrings & personal memos across all 9 servers. */
export const extraServerFiles: Partial<Record<ServerId, readonly ServerFileDef[]>> = {
  "estacao-local": [
    {
      name: "boletim-ocorrencia-cais4.txt",
      folder: "Fontes",
      access: "livre",
      clueId: "bo_cais4",
      exif: {
        Delegacia: "2ª DP Portuária · Santa Bruma",
        FotoAnexa: "assets/evidence_pier4.jpg",
        TestemunhaVigia: "Relatou vulto de capa escura perto do banco às 23h39 (pista ambígua)",
        ObservacaoPericia: "Mochila seca por dentro apesar da chuva — colocada ali depois das 23h35.",
      },
      body:
        "BOLETIM DE OCORRÊNCIA #2026-0814 · 2ª DP PORTUÁRIA\n" +
        "Local: Cais 4 · Banco de concreto próximo ao poste 07.\n" +
        "Objeto recolhido: mochila escura de Lia Vidal, dobrada com cuidado incomum; celular principal ausente.\n" +
        "Depoimento preliminar de um vigia (pista enganosa?): afirmou ter visto alguém de capa escura caminhando em direção à borda às 23h39, mas a névoa reduzia a visibilidade a 6 metros.\n" +
        "Anexo fotográfico oficial disponível em `jornaldavolta.sb` e no ExifScope.",
    },
    {
      name: "transcricao-audio-lia.txt",
      folder: "Fontes",
      access: "livre",
      clueId: "audio_lia_2122",
      hexPayload: "42 55 5A 49 4E 41 5F 42 41 52 43 41 5F 32 31 48 32 30 3A 3A 54 41 42 45 4C 41 5F 5A 45 52 4F 5F 43 4F 4D 50 4F 52 54 41 5F 33",
      decodedText: "ANÁLISE ESPECTRO (FUNDO DE ÁUDIO): Buzina da Barca 21h20 + Sussurro limpo: 'TABELA_ZERO — COMPORTA 3 — 14 NOMES'.",
      body:
        "MEMO DE VOZ RECUPERADO · CELULAR RESERVA DE LIA (Dia 0 · 21h22)\n" +
        "\"[respiração ofegante, barulho de chuva forte] ...se alguma coisa acontecer comigo, o arquivo `porto-07` é só a ponta. Eles não emigraram em 2021. [buzina grave de barca em ~140Hz corta a frase] ...olha a `tabela_zero` no banco da saúde... vou deixar esse celular na redação com a Helena...\"\n" +
        "Nota acústica: há quatro segundos de fala abafada exatamente na faixa grave da buzina da barca.",
    },
    {
      name: "cobranca-aluguel-atraso.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "IMOBILIÁRIA MIRANTE DO CANAL · AVISO DE VENCIMENTO\n" +
        "Sala 304 (Escritório) + Fibra Comercial: R$ 600,00 — vencimento improrrogável na Noite do Dia 3.\n" +
        "\"Não aceitamos mais promessa de matéria publicada. Pague em dia ou cortamos o acesso e trocamos a fechadura.\"",
    },
    {
      name: "fatura-fantasma-ivo.pdf",
      folder: "Fontes",
      access: "livre",
      clueId: "fatura_ivo_raw",
      exif: {
        EmissorPDF: "Maré Viva Serviços Ltda. (CNPJ 44.109.204/0001-88)",
        CriadoEm: "MacBook-Pro-RenatoDantas · Marina Sul",
        EnderecoDeclarado: "Rua do Canal, Lote 14-B (Baixada)",
      },
      body:
        "COBRANÇA DE FRETE PORTUÁRIO #MV-091 · CLIENTE: BANCA DO SEU IVO\n" +
        "Valor: R$ 1.240,00 · Transporte emergencial cais/doca.\n" +
        "Nota de Seu Ivo: 'Nunca contratei essa Maré Viva! E o caminhão deles tem placa de passeio da Marina Sul. Confere `mareviva-log.sb` pra mim.'",
    },
    {
      name: "spam-porto-sul.eml",
      folder: "Fontes",
      access: "livre",
      body:
        "NEWSLETTER · CONSÓRCIO PORTO SUL (Material promocional — sem valor probatório direto)\n" +
        "\"Santa Bruma rumo ao futuro! O novo Terminal Privado no Lote 14-B vai gerar empregos e revitalizar áreas desocupadas da Baixada do Canal. Apoio institucional: Jornal da Volta.\"",
    },
  ],
  "chuva-node.sb": [
    {
      name: "foto-enchente-2021.meta",
      folder: "Fontes",
      access: "livre",
      clueId: "foto_2021_exif",
      exif: {
        ArquivoImagem: "assets/evidence_flood_2021.jpg",
        Fotografo: "Voluntário Arquivo da Chuva (Câmera Nikon D3500)",
        TimestampReal: "19/11/2021 · 02:55:18 -03:00 (6 minutos ANTES da Comporta 3 abrir!)",
        NivelAgua: "1,75m dentro das residências do Beco da Maré (Lote 14-B)",
      },
      body:
        "METADADOS DA FOTOGRAFIA ARQUIVADA · ENCHENTE 19/11/2021\n" +
        "Capturada às 02h55 no Beco da Maré: água barrenta já alcançava o batente superior das janelas térreas enquanto moradores gritavam por resgate de barco.\n" +
        "Cruze esse horário com o log SCADA da Comporta 3 (`02h14 -> 03h01`).",
    },
    {
      name: "diario-de-bordo-nina.txt",
      folder: "Fontes",
      access: "livre",
      clueId: "nina_notes_missing",
      body:
        "ANOTAÇÕES RESERVADAS · NINA BARROS\n" +
        "Jun/2023: Everaldo (técnico das comportas) prometeu me entregar um pendrive com logs de 2021. Sumiu no cais naquela mesma noite.\n" +
        "Fev/2025: Marcelo (vigia portuário) tirou foto do painel da Draga Maré-IX. Nunca mais atendeu o telefone.\n" +
        "Hoje: Lia Vidal sumiu duas horas depois de falar com Helena Prado. Isso não é coincidência.",
    },
    {
      name: "ata-audiencia-2022.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "ATA DA AUDIÊNCIA PÚBLICA · CÂMARA DE SANTA BRUMA (MAR/2022)\n" +
        "Carlos Viana (Linha Clara): \"Os antigos lotes do Beco da Maré foram declarados inabitáveis e os antigos residentes constam como devidamente realocados no portal Janela.\"\n" +
        "Tereza Nascimento (interrompida pelo microfone cortado): \"Meu filho não foi realocado, ele morreu afogado quando vocês travaram a comporta!\"",
    },
    {
      name: "boletim-mare-nov2021.csv",
      folder: "Fontes",
      access: "livre",
      clueId: "tide_proof_2021",
      body:
        "HIDROLOGIA HISTÓRICA · 18-19/11/2021\n" +
        "01h30 · Chuva 44mm/h · Maré +1.2m · Comporta 3: ABERTA (nível estável)\n" +
        "02h14 · Chuva 48mm/h · Comporta 3: FECHADA SEM FALHA ELÉTRICA · Nível dispara +2.6m em 40 min\n" +
        "03h01 · Comporta 3: REABERTA · Dano irreversível nos porões do Lote 14-B.",
    },
  ],
  "term-mares.sb": [
    {
      name: "escala-turno-dia0.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "ESCALA NOTURNA · DIA 0 · TERMINAL & REDAÇÃO LINHA CLARA\n" +
        "- Plantão-2 (Supervisor): Mauro Costa (20h00–04h00) — saída não autorizada registrada no crachá às 22h26.\n" +
        "- Mesa de Conferência: Joana Reis (20h00–04h00) — permaneceu no andar até 23h25, saiu de moto às 23h27.\n" +
        "- Manutenção NTP: chamado aberto apenas para o Portão A (Portão B permaneceu +14 min adiantado).",
    },
    {
      name: "alerta-placa-van.log",
      folder: "Fontes",
      access: "livre",
      clueId: "van_cais4_hit",
      body:
        "SENSOR DE CANCELA NORTE · CAIS 4 (DIA 0)\n" +
        "23:28:40 · ENTRADA · Van utilitária escura · Placa SBX-4091 (registrada em nome de Maré Viva Serviços Ltda.)\n" +
        "23:39:12 · ALARME DE IMPACTO · Colisão lateral com motocicleta junto à saída norte do píer.\n" +
        "23:41:05 · SAÍDA EM ALTA VELOCIDADE · Van SBX-4091 rumo ao Anexo do Cais (parachoques avariado).",
    },
    {
      name: "audio-radio-barca.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "TRANSCRIÇÃO RÁDIO VHF · COMANDANTE DA BARCA 22h40\n" +
        "\"Torre, aqui é Barca Bruma-II. Embarque no Portão B encerrado às 22h39:40, soltando amarras pontualmente às 22h40. Nenhum atraso.\"",
    },
  ],
  "farol-tx.sb": [
    {
      name: "bateria-log.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "DIAGNÓSTICO DE ENERGIA · FAROL VELHO\n" +
        "Dia 3: 44% · Dia 4: 31% · Dia 5: 19% · Dia 6: 9% (crítico — desligamento previsto após 23h59 do Dia 6).",
    },
    {
      name: "notas-lia-farol.txt",
      folder: "Fontes",
      access: "livre",
      clueId: "lia_diary_farol",
      body:
        "RASCUNHO NO REPETIDOR · LIA VIDAL\n" +
        "\"Meu tornozelo inchou quando pulei na garupa da Joana no Cais 4. O cara de gorro preto tinha um rádio sintonizado direto com a Draga Maré-IX. Se alguém achar isso: a Helena me traiu. Ela era a única pessoa que sabia que eu ia pegar a barca no Cais 4.\"",
    },
    {
      name: "varredura-rf-mar.log",
      folder: "Fontes",
      access: "livre",
      body:
        "DETECTOR DE VARREDURA RF · BARRA DE SANTA BRUMA\n" +
        "Dia 4 · 01h10: Ping direcional a 2.4 milhas náuticas.\n" +
        "Dia 5 · 01h45: Ping direcional a 1.2 milhas náuticas (assinatura de radar da Draga Maré-IX).\n" +
        "Dia 6 · Previsto: triangulação completa às 23h30 se a embarcação não for desviada.",
    },
  ],
  "mail.jornaldavolta.sb": [
    {
      name: "contrato-patrocinio-portosul.pdf",
      folder: "Fontes",
      access: "livre",
      clueId: "helena_subsidy",
      exif: {
        AssinadoPor: "Helena Prado (Jornal da Volta) & Carlos Viana (Porto Sul)",
        ValorAnual: "R$ 480.000,00",
        ClausulaSecreta: "Cláusula 4.2 — Aviso prévio de 24h sobre qualquer investigação ligada ao Lote 14-B",
      },
      body:
        "TERMO CONFIDENCIAL DE APORTE PUBLICITÁRIO · PORTO SUL / JORNAL DA VOLTA\n" +
        "Valor: R$ 40.000,00 mensais (R$ 480.000,00/ano).\n" +
        "Cláusula 4.2 (Anexo sigiloso): A direção editorial compromete-se a notificar a diretoria da Linha Clara sobre denúncias envolvendo a gestão do portal Janela antes de qualquer veiculação.",
    },
    {
      name: "email-viana-helena-resolvido.eml",
      folder: "Fontes",
      access: "livre",
      clueId: "helena_complicity",
      body:
        "DE: cviana@linhaclara.sb · PARA: helena.prado@jornaldavolta.sb · DIA 1 · 00h12\n" +
        "\"Helena, o nosso pessoal no cais encontrou resistência mas já cuidou da nota pública dela. Mantenha o investigador terceirizado trabalhando para nós descobrirmos se existe outra cópia de `tabela_zero` fora da redação. A parcela de dezembro já foi liberada.\"",
    },
    {
      name: "orcamento-redacao.csv",
      folder: "Fontes",
      access: "livre",
      body:
        "BALANÇO INTERNO · JORNAL DA VOLTA\n" +
        "Receita assinantes: R$ 14.200/mês · Custos gráfica e folha: R$ 49.800/mês.\n" +
        "Sem o aporte de R$ 40.000/mês do Consórcio Porto Sul, o jornal fecha as portas em 45 dias.",
    },
    {
      name: "demissao-reporter-2022.eml",
      folder: "Fontes",
      access: "livre",
      body:
        "DE: pedro.alencar@jornaldavolta.sb · PARA: helena.prado@jornaldavolta.sb (ABR/2022)\n" +
        "\"Você me demitiu porque eu pedi o log elétrico da Comporta 3! Um dia a água vai cobrar essa conta de você, Helena.\"",
    },
  ],
  "srv-jan-stage.sb": [
    {
      name: "deploy-historico.log",
      folder: "Fontes",
      access: "livre",
      body:
        "HISTÓRICO DE SCRIPTS `scrub_*` · PORTAL JANELA\n" +
        "- 2022-03-14: scrub_ata_camara.sh (cviana)\n" +
        "- 2023-06-15: scrub_escala_everaldo.sh (cviana — 1 dia após desaparecimento de Everaldo)\n" +
        "- 2025-02-10: scrub_cracha_marcelo.sh (cviana — 1 dia após desaparecimento de Marcelo)\n" +
        "- Dia 0 23:09: scrub_r5.sh (cviana — removeu Lote 14-B de porto-07.ods)",
    },
    {
      name: "chamado-ti-clonagem.txt",
      folder: "Fontes",
      access: "livre",
      clueId: "spoofed_suicide",
      body:
        "TICKET TI #994 · ESTAGIÁRIO DE REDE (DIA 1 · 07h40)\n" +
        "\"Alguém deixou um endpoint de teste de clonagem SIM ligado no Anexo do Cais (10.14.8.44) ontem à noite! Foi exatamente desse IP que saiu um post pra conta `@lia.vidal` às 23h47. Quando tentei avisar o diretor, o ticket foi fechado como 'falso positivo'.\"",
    },
  ],
  "srv-saude-sync.sb": [
    {
      name: "lista-quatorze-nomes.csv",
      folder: "Fontes",
      access: "livre",
      clueId: "fourteen_names_list",
      body:
        "REGISTROS APAGADOS POR `sync-obito.sh` · BECO DA MARÉ (18–19/11/2021)\n" +
        "01. Mateus Nascimento (22) · Filho de Tereza Nascimento\n" +
        "02. Jonas Reis (54) · Tio de Joana Reis\n" +
        "03. Antônio Ferreira (67) · Pescador aposentado\n" +
        "04. Cleide Souza (41) · Merendeira escolar\n" +
        "05. Beatriz Souza (9) · Filha de Cleide\n" +
        "06. Raimundo Braga (61) · Estivador\n" +
        "07. Lúcia Menezes (38) · Costureira\n" +
        "08. Caio Menezes (12) · Filho de Lúcia\n" +
        "09. Sebastião Prado (70) · Vigia noturno\n" +
        "10. Marisa Lima (29) · Auxiliar de enfermagem\n" +
        "11. Valter Gomes (52) · Carpinteiro naval\n" +
        "12. Iraci Gomes (49) · Esposa de Valter\n" +
        "13. Paulo Henrique Costa (19) · Aprendiz de mecânica\n" +
        "14. Dona Nair Oliveira (78) · Parteira da Baixada\n" +
        "TODOS RECLASSIFICADOS COMO: 'ENDEREÇO INVÁLIDO / EMIGRADO'.",
    },
    {
      name: "email-ameaca-otavio.eml",
      folder: "Fontes",
      access: "livre",
      body:
        "DE: cviana@linhaclara.sb · PARA: otavio.lemos@saude-baixada.sb (DEZ/2021)\n" +
        "\"Dr. Otávio, a assinatura eletrônica da sincronia é simples. O posto da Baixada precisa de repasse para manter a ala pediátrica aberta. Pense nas crianças que ainda estão vivas.\"",
    },
  ],
  "srv-draga-09.sb": [
    {
      name: "manual-scada-comporta.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "MANUAL TÉCNICO · COMPORTA HIDRÁULICA 3 (CANAL DE SANTA BRUMA)\n" +
        "A comporta possui abertura gravitacional automática em caso de queda de energia.\n" +
        "O ÚNICO modo de mantê-la fechada sob nível > 3.5m é o comando manual `VALVULA_03_HOLD` autenticado com Chave Física #01 (cadastrada exclusivamente para o Diretor de Operações: Carlos Viana).",
    },
    {
      name: "comprovante-pagamento-corvo.csv",
      folder: "Fontes",
      access: "livre",
      clueId: "dario_payments",
      body:
        "PAGAMENTOS FORA DE FOLHA · MARÉ VIVA SERVIÇOS → DÁRIO BRAGA (@corvo_mar)\n" +
        "15/06/2023 · R$ 18.000 · 'Serviço de lastro noturno' (1 dia após sumiço de Everaldo)\n" +
        "10/02/2025 · R$ 22.000 · 'Limpeza de calado' (1 dia após sumiço de Marcelo)\n" +
        "Dia 0 · 23h15 · R$ 15.000 (sinal) · 'Coleta emergencial Cais 4 / Farol Velho'",
    },
    {
      name: "carta-nautica-ponto-cego.txt",
      folder: "Fontes",
      access: "livre",
      body:
        "ROTA DE DESVIO · DRAGA MARÉ-IX\n" +
        "Ponto cego atual: Barra do Farol Velho (23h30 Dia 6).\n" +
        "Coordenada segura de isca: Doca Norte (zona patrulhada pela Capitania). Use `spoof-ais` aqui ou o burner clonado `@corvo_mar` em Mensagens!",
    },
  ],
  "srv-clara-ops.sb": [
    {
      name: "dossie-investigador-alvo.txt",
      folder: "Fontes",
      access: "livre",
      clueId: "viana_watches_player",
      body:
        "ARQUIVO DE MONITORAMENTO ATIVO · ALVO: INVESTIGADOR INDEPENDENTE (SALA 304)\n" +
        "Contratado por Helena Prado em Dia 1. Situação financeira: frágil (aluguel vence Dia 3).\n" +
        "Plano A: Helena coleta relatórios parciais. Plano B: Oferta de R$ 4.000 no Dia 5.\n" +
        "Plano C: Se Calor >= 70% ou recusa de acordo, executar `expurgo-script.sh` sobre o CPF do investigador.",
    },
    {
      name: "expurgo-script.sh",
      folder: "Fontes",
      access: "livre",
      body:
        "#!/bin/sim — PROTOCOLO EXPURGO CIVIL (LINHA CLARA)\n" +
        "# Bloqueia conta bancária municipal, corta fibra óptica e marca moradia como ENDEREÇO INVÁLIDO.\n" +
        "# Para desarmar permanentemente, execute `expurgo-kill` no Terminal conectado em `srv-clara-ops.sb`.",
    },
  ],
};

/** Additional searchable website records & forensic photo captions across the 10 simulated sites. */
export const extraWebsiteRecords: Record<string, readonly WebsiteRecord[]> = {
  "jornaldavolta.sb": [
    {
      id: "jv-pier4-photo",
      title: "Foto da Ocorrência · Mochila encontrada no Cais 4 (assets/evidence_pier4.jpg)",
      meta: "Foto: 2ª DP Portuária · Publicada na edição de hoje",
      body: "A mochila de Lia Vidal foi fotografada seca e cuidadosamente dobrada sob o poste 07 do Cais 4. Especialistas questionam por que não havia sinais de escorregão no cais molhado.",
      clueId: "bo_cais4",
      tags: ["foto", "cais 4", "mochila", "lia", "suicidio"],
    },
    {
      id: "jv-colunista-2023",
      title: "Nota Breve (Jun/2023) · Técnico de comportas desaparece na baía",
      meta: "Arquivo de notas policiais · 3 linhas na página 14",
      body: "Everaldo M., ex-operador das comportas do canal, desapareceu após sair do turno. Caso arquivado por falta de testemunhas.",
      tags: ["everaldo", "2023", "comporta", "desapareceu"],
    },
  ],
  "chuva.arq.sb": [
    {
      id: "snap-foto-2021",
      title: "Registro Fotográfico · Beco da Maré às 02h55 (19/11/2021)",
      meta: "Arquivo Visual · assets/evidence_flood_2021.jpg",
      body: "Fotografia tirada 6 minutos antes da abertura tardia da Comporta 3. Água barrenta acima da cintura nas portas do Lote 14-B enquanto vizinhos improvisavam barcos.",
      clueId: "foto_2021_exif",
      tags: ["foto", "2021", "enchente", "beco", "comporta", "lote 14-b"],
    },
    {
      id: "snap-jonas-reis",
      title: "Ficha Comunitária · Jonas Reis (Tio de Joana Reis)",
      meta: "Censo Voluntário Out/2021 · Casa 07, Beco da Maré",
      body: "Morador há 31 anos no Beco da Maré. Ajudou a criar a sobrinha Joana Reis. Apagado do portal Janela em 19/11/2021 como 'emigrado'.",
      clueId: "censo_2021",
      tags: ["jonas", "joana", "reis", "2021", "baixada"],
    },
  ],
  "janela.santabruma.sb": [
    {
      id: "jonas-erased",
      title: "Registro Civil · Jonas Reis",
      meta: "Status: ENDEREÇO INVÁLIDO · EMIGRADO (19/11/2021)",
      body: "Reclassificado automaticamente pelo lote TZ-02 na mesma madrugada de Mateus Nascimento. Nenhuma certidão de óbito emitida.",
      clueId: "censo_2021",
      tags: ["jonas", "reis", "joana", "emigrado", "tz-02", "tabela_zero"],
    },
    {
      id: "viana-bio",
      title: "Diretoria Operacional · Carlos Viana",
      meta: "Consórcio Linha Clara / Porto Sul",
      body: "Engenheiro-chefe responsável pela integração do portal Janela e detentor exclusivo da Chave Física SCADA #01 das comportas do canal.",
      tags: ["viana", "carlos", "scada", "chave", "comporta"],
    },
  ],
  "cais-escuro.onion.sb": [
    {
      id: "ce-van-bateu",
      title: "@mecanico_doca · 'Van escura da Maré Viva chegou amassada ontem à noite'",
      meta: "Postado Dia 1 · 06h20",
      body: "\"Placa SBX-4091 entrou na oficina do Anexo do Cais com tinta de moto no parachoque traseiro às 23h45. O motorista de gorro preto mandou desamassar sem nota fiscal.\"",
      clueId: "van_cais4_hit",
      tags: ["van", "moto", "joana", "dario", "mare viva", "sbx-4091"],
    },
    {
      id: "ce-helena-fofoca",
      title: "@tinta_fria · 'Jornal da Volta só não fechou porque o Porto Sul paga a gráfica'",
      meta: "Postado há 2 semanas",
      body: "\"Todo mundo na gráfica sabe que Helena Prado almoça com Carlos Viana toda última sexta do mês. Não manda dossiê sensível pra lá sem guardar cópia fora.\"",
      clueId: "helena_ad_tie",
      tags: ["helena", "jornal", "viana", "porto sul", "patrocinio"],
    },
  ],
  "saude-baixada.sb": [
    {
      id: "sb-nota-nair",
      title: "Homenagem Apagada · Dona Nair Oliveira (Parteira da Baixada)",
      meta: "Nota comunitária removida do mural digital em Dez/2021",
      body: "Moradores tentaram registrar missa de sétimo dia para Dona Nair (78) e as 13 outras vítimas do Beco da Maré, mas o portal marcou o endereço como 'inexistente'.",
      clueId: "fourteen_names_list",
      tags: ["nair", "14", "2021", "vitimas", "baixada"],
    },
  ],
};

/** 32 additional Disco Elysium passive inner-voice checks covering ALL 16 skills! */
export const extraPassiveChecks: readonly PassiveCheckDef[] = [
  {
    id: "pc_bo_percepcao",
    trigger: "file:boletim-ocorrencia-cais4.txt",
    skill: "percepcao",
    difficulty: 7,
    text: "Mochila seca por dentro numa noite de 18mm/h de chuva. Ninguém caminha até o píer no temporal com uma mochila seca — alguém tirou isso de dentro de uma van e dobrou no banco.",
  },
  {
    id: "pc_bo_enciclopedia",
    trigger: "file:boletim-ocorrencia-cais4.txt",
    skill: "enciclopedia",
    difficulty: 8,
    text: "A 2ª DP Portuária divide o orçamento de câmeras com o Consórcio Porto Sul desde 2022. Se chamarem isso de suicídio antes da necropsia, o inquérito morre em 72 horas.",
  },
  {
    id: "pc_audio_percepcao",
    trigger: "file:transcricao-audio-lia.txt",
    skill: "percepcao",
    difficulty: 7,
    text: "A buzina da barca das 21h20 tem frequência fixa de 140Hz. Se o `Espectro` filtrar esse grave, você ouve exatamente o que Lia sussurrou no meio do temporal.",
  },
  {
    id: "pc_aluguel_eletroquimica",
    trigger: "file:cobranca-aluguel-atraso.txt",
    skill: "eletroquimica",
    difficulty: 7,
    text: "Seiscentos paus até a Noite do Dia 3. Faz uns dois bicos rápidos, pega um café quente e para de bancar o mártir de barriga vazia.",
  },
  {
    id: "pc_fatura_forense",
    trigger: "file:fatura-fantasma-ivo.pdf",
    skill: "forense",
    difficulty: 8,
    text: "Uma empresa de 'dragagem portuária de quatro milhões' emitindo PDF a partir do MacBook pessoal de Renato Dantas na Marina Sul. Fachada mal pintada.",
  },
  {
    id: "pc_spam_retorica",
    trigger: "file:spam-porto-sul.eml",
    skill: "retorica",
    difficulty: 8,
    text: "'Áreas desocupadas da Baixada do Canal.' Repara como eles escolhem cada adjetivo: ninguém precisa explicar onde foram parar as famílias se chamar o bairro inteiro de terreno vazio.",
  },
  {
    id: "pc_foto2021_espirito",
    trigger: "file:foto-enchente-2021.meta",
    skill: "espirito",
    difficulty: 7,
    text: "Você sente o cheiro de lama fria subindo pelo assoalho do escritório. Às 02h55 a água já batia nos joelhos de quem tentava puxar uma criança pela janela — e lá no alto, alguém segurava uma chave de metal.",
  },
  {
    id: "pc_nina_diary_paranoia",
    trigger: "file:diario-de-bordo-nina.txt",
    skill: "paranoia",
    difficulty: 8,
    text: "2023: Everaldo sumiu. 2025: Marcelo sumiu. Hoje: Lia. E você acabou de aceitar dinheiro para sentar no mesmo trilho. Compra o `Tormenta` antes de encostar na Linha Clara.",
  },
  {
    id: "pc_ata2022_enciclopedia",
    trigger: "file:ata-audiencia-2022.txt",
    skill: "enciclopedia",
    difficulty: 8,
    text: "Pela Lei Orgânica de Santa Bruma, um terreno só vira concessão portuária sem indenização se não houver moradores ativos no cadastro municipal. O `tabela_zero` não é só acobertamento — é escritura imobiliária.",
  },
  {
    id: "pc_van_logica",
    trigger: "file:alerta-placa-van.log",
    skill: "logica",
    difficulty: 8,
    text: "Van da Maré Viva entra às 23h28, câmera apaga às 23h32, batida de moto às 23h39, van foge às 23h41, post 'suicida' sai do Anexo às 23h47. A linha do tempo fechou com precisão de relógio suíço.",
  },
  {
    id: "pc_bateria_insonia",
    trigger: "file:bateria-log.txt",
    skill: "insonia",
    difficulty: 7,
    text: "Nove por cento no Dia 6. Você vai ter que virar a madrugada pra tirar Lia de lá antes que aquele transmissor morra de vez.",
    unlocksThought: "vigilia_salobra",
  },
  {
    id: "pc_lia_farol_empatia",
    trigger: "file:notas-lia-farol.txt",
    skill: "empatia",
    difficulty: 7,
    text: "Tornozelo inchado, escuro, frio de maresia e o som do motor de uma draga procurando o sinal dela. Ela não é um arquivo no seu disco — é gente viva lá fora.",
  },
  {
    id: "pc_helena_contract_retorica",
    trigger: "file:contrato-patrocinio-portosul.pdf",
    skill: "retorica",
    difficulty: 8,
    text: "Cláusula 4.2: aviso prévio de 24 horas sobre qualquer pauta do Lote 14-B. Helena não vendeu só a capa — vendeu a própria fonte por quarenta mil por mês.",
  },
  {
    id: "pc_helena_budget_empatia",
    trigger: "file:orcamento-redacao.csv",
    skill: "empatia",
    difficulty: 9,
    text: "Quarenta e nove mil de folha contra catorze mil de assinantes. Ela escolheu salvar o jornal vendendo a alma em parcelas mensais — e agora o diabo veio cobrar sangue.",
  },
  {
    id: "pc_deploy_intrusao",
    trigger: "file:deploy-historico.log",
    skill: "intrusao",
    difficulty: 8,
    text: "Três scripts `scrub_*` em três anos, todos disparados pela conta `cviana` no dia seguinte a cada desaparecimento. Esse sistema é uma máquina industrial de esquecimento.",
  },
  {
    id: "pc_quatorze_vontade",
    trigger: "file:lista-quatorze-nomes.csv",
    skill: "vontade",
    difficulty: 7,
    text: "Beatriz Souza, nove anos. Dona Nair Oliveira, setenta e oito. Lê cada um dos catorze nomes até o fim. Não desvia o olho da tela.",
    unlocksThought: "quatorze_enchente",
  },
  {
    id: "pc_otavio_threat_frieza",
    trigger: "file:email-ameaca-otavio.eml",
    skill: "frieza",
    difficulty: 8,
    text: "'Pense nas crianças que ainda estão vivas.' Viana nunca grita, nunca usa ponto de exclamação. Ele aperta o pescoço sorrindo.",
  },
  {
    id: "pc_manual_scada_forense",
    trigger: "file:manual-scada-comporta.txt",
    skill: "forense",
    difficulty: 8,
    text: "Abertura gravitacional automática em queda de energia. Isso pulveriza a desculpa oficial de 2021: sem a Chave Física #01 de Carlos Viana, a comporta teria aberto sozinha.",
  },
  {
    id: "pc_corvo_pay_submundo",
    trigger: "file:comprovante-pagamento-corvo.csv",
    skill: "submundo",
    difficulty: 8,
    text: "Quinze mil de sinal e o resto na entrega. Gente como o Dário não tem lealdade ao chefe — tem lealdade ao protocolo de pagamento. Usa o burner dele contra ele.",
  },
  {
    id: "pc_viana_dossie_paranoia",
    trigger: "file:dossie-investigador-alvo.txt",
    skill: "paranoia",
    difficulty: 7,
    text: "ELE SABE O NÚMERO DA SUA SALA. Sabe o dia do seu aluguel. Sabe quando você acorda. Roda `expurgo-kill` antes de desconectar ou você é o décimo quinto nome da tabela.",
    unlocksThought: "ultimo_homem_pe",
  },
  {
    id: "pc_site_janela_enciclopedia",
    trigger: "site:janela.santabruma.sb",
    skill: "enciclopedia",
    difficulty: 8,
    text: "O Janela era pra durar seis meses depois da enchente de 2021. Cinco anos depois, quem controla o banco de dados controla quem existe em Santa Bruma.",
  },
  {
    id: "pc_site_ais_insonia",
    trigger: "site:ais.portobr.sb",
    skill: "insonia",
    difficulty: 8,
    text: "Os apagões da Draga Maré-IX acontecem sempre entre 23h20 e 01h00 — exatamente quando a Capitania troca o turno do radar.",
  },
  {
    id: "pc_site_nautica_camaleao",
    trigger: "site:nautica-dantas.sb",
    skill: "camaleao",
    difficulty: 7,
    text: "Homem vaidoso que posta o nome do cachorro e o casco da lancha em blog aberto. Dá pra desmontar o Renato Dantas em duas mensagens.",
  },
  {
    id: "pc_site_saude_insinuacao",
    trigger: "site:saude-baixada.sb",
    skill: "insinuacao",
    difficulty: 8,
    text: "'0 óbitos confirmados — 14 famílias deslocadas.' A mentira mais descarada de Santa Bruma, embrulhada em fonte limpa do governo.",
  },
];

/** 6 additional White & Red 2d6 skill checks across Renato, Rui, Tereza, Nina, Mauro, and Helena! */
export const extraDialogueChecks: readonly DialogueCheckDef[] = [
  {
    id: "chk_renato_bluff",
    character: "renato",
    kind: "white",
    skill: "insinuacao",
    target: 10,
    label: "[BRANCO · Insinuação] Blefar que a Receita já travou o CNPJ da Maré Viva e arrancar a confissão sobre Viana",
    prompt: "Renato, o Ministério Público já bloqueou o aditivo de R$ 4,2M da Maré Viva e a foto da Marina Sul desmontou o endereço do Lote 14-B. Você vai responder sozinho ou vai confirmar para onde vai o dinheiro?",
    modifiers: [
      { label: "EXIF da Marina Sul (mareviva-log.sb)", value: 2, clue: "mareviva_exif" },
      { label: "Ligação familiar Viana/Dantas", value: 2, clue: "viana_dantas_kinship" },
      { label: "Contrato MV14 em mãos", value: 3, clue: "contrato_mv14" },
    ],
    onSuccess: {
      reply: "Espera, espera, não bota tudo nas minhas costas!! Eu só emprestei o nome porque o Carlos é meu cunhado e me deu a lancha SB-409! 82% dos quatro milhões voltam direto pra holding dele — e a chave da draga (`srv-draga-09.sb`) tá no meu e-mail com a senha `netuno409`! Só me deixa fora da prisão!",
      moodCue: "Desespero covarde — entregou Viana e o servidor da draga de bandeja.",
      innerVoice: {
        skill: "insinuacao",
        text: "Um blefe limpo e o playboy derreteu igual manteiga no sol da marina.",
      },
      unlocksClue: "draga_creds",
      unlocksServer: "srv-draga-09.sb",
      trustDelta: -10,
      fearDelta: 35,
      xp: 45,
    },
    onFailure: {
      reply: "Haha, boa tentativa. Se tivesse bloqueio mesmo meu advogado já teria ligado. Vou avisar o Carlos que tem curioso rondando a Maré Viva.",
      moodCue: "Arrogante — não engoliu o blefe sem provas.",
      innerVoice: {
        skill: "submundo",
        text: "Faltou munição. Traz o EXIF da Marina Sul ou os dados de `nautica-dantas.sb` antes de apertar o cunhado.",
      },
      heatDelta: 8,
    },
  },
  {
    id: "chk_rui_haggle",
    character: "rui",
    kind: "white",
    skill: "submundo",
    target: 10,
    label: "[BRANCO · Submundo] Negociar mapa interno e janela de baixa vigilância com @ponte_zero",
    prompt: "Rui, sem conversa fiada: eu sei que você já prestou serviço na rede do porto. Me passa a rota do staging e como contornar o `expurgo` sem me cobrar o olho da cara.",
    modifiers: [
      { label: "Pensamento: O Preço do Silêncio", value: 2, thought: "preco_silencio" },
      { label: "Visitou o Cais Escuro", value: 1, clue: "corvo_forum_post" },
    ],
    onSuccess: {
      reply: "Tá bom, você fala a língua do cais. Anota aí: o staging da Linha Clara é `srv-jan-stage.sb` (usuário `svc_janela`, senha padrão `janela2021`). Invade sempre na fase da **Noite** com `Tormenta` ligado — o Calor cai pela metade. E se quiser quebrar o cofre de Viana, vai precisar da 2FA do Sérgio ou do salt da garota.",
      moodCue: "Respeito seco de quem vive na sombra.",
      innerVoice: {
        skill: "submundo",
        text: "Informação de primeira mão sem gastar um centavo a mais.",
      },
      unlocksClue: "staging_creds",
      unlocksServer: "srv-jan-stage.sb",
      unlocksThought: "vigilia_salobra",
      trustDelta: 20,
      xp: 35,
    },
    onFailure: {
      reply: "Cara, você fala igual estagiário de delegacia. Compra as ferramentas na Loja e descobre o resto sozinho.",
      moodCue: "Desdém irônico.",
      innerVoice: {
        skill: "submundo",
        text: "Suba Submundo ou vista a Jaqueta Encerada do Porto antes de tentar intimidade no Cais Escuro.",
      },
    },
  },
  {
    id: "chk_nina_archive_deep",
    character: "nina",
    kind: "white",
    skill: "enciclopedia",
    target: 10,
    label: "[BRANCO · Enciclopédia] Pedir o arquivo hidrológico de 2021 e as notas sobre os sumiços anteriores",
    prompt: "Nina, pela Lei Orgânica o Lote 14-B só podia virar concessão se os moradores 'sumissem' do cadastro. Me abre os dados hidrológicos de 2021 e o que aconteceu com Everaldo e Marcelo.",
    modifiers: [
      { label: "Censo 2021 consultado", value: 2, clue: "censo_2021" },
      { label: "Diff r4 × r5 realizado", value: 2, clue: "diff_r4_r5" },
      { label: "Pensamento: Os Quatorze da Enchente", value: 2, thought: "quatorze_enchente" },
    ],
    onSuccess: {
      reply: "Você realmente fez o dever de casa... Pouca gente em Santa Bruma ainda lembra do Everaldo e do Marcelo. Liberei o boletim hidrológico e meu diário em `chuva-node.sb`, além da foto original das 02h55. A água não subiu por chuva — a Comporta 3 foi travada na mão.",
      moodCue: "Admiração contida — agora ela é sua aliada total.",
      innerVoice: {
        skill: "enciclopedia",
        text: "A história oficial da cidade acaba de rachar ao meio. Agora prove com o log SCADA.",
      },
      unlocksClue: "tide_proof_2021",
      unlocksThought: "olhos_comporta",
      trustDelta: 30,
      xp: 40,
    },
    onFailure: {
      reply: "Ainda não sei se você vai publicar isso ou vender pro jornal da Helena. Me mostra primeiro que comparou `CH-07` com o portal atual.",
      moodCue: "Cautelosa.",
      innerVoice: {
        skill: "retorica",
        text: "Faça o diff do `CH-07` ou explore o Censo de 2021 em `chuva.arq.sb` para ganhar a confiança dela.",
      },
    },
  },
  {
    id: "chk_helena_plant_decoy",
    character: "helena",
    kind: "red",
    skill: "insinuacao",
    target: 11,
    label: "[VERMELHO · Insinuação] Plantar isca falsa na Helena: dizer que Lia fugiu para a Doca Norte",
    prompt: "Helena, só um aviso reservado: confirmei que Lia está escondida num galpão na Doca Norte tentando pegar carona amanhã. Mantenha em sigilo enquanto fecho os papéis.",
    requiresClue: "helena_betrayal",
    modifiers: [
      { label: "Leu o e-mail das 21h58 (sabe que ela repassa ao Viana)", value: 3, clue: "helena_betrayal" },
      { label: "Pensamento: Jornalismo de Aluguel", value: 2, thought: "jornalismo_aluguel" },
      { label: "Sinal SOS real do Farol Velho em mãos", value: 2, clue: "lia_sos_decoded" },
    ],
    onSuccess: {
      reply: "Doca Norte?! Obrigada por me avisar tão rápido... vou manter sigilo absoluto aqui na redação, pode deixar comigo.",
      moodCue: "Olhos brilhando — ela mordeu a isca e acabou de repassar a pista falsa pro Viana e pro Dário!",
      innerVoice: {
        skill: "insinuacao",
        text: "Obra de arte! Em vinte minutos a Draga Maré-IX vai estar procurando fantasmas na Doca Norte — bem longe do Farol Velho. Lia está salva!",
      },
      unlocksClue: "lia_rescued",
      flag: "lia_saved",
      xp: 75,
    },
    onFailure: {
      reply: "Doca Norte? Engraçado... minhas fontes disseram que houve sinal de rádio vindo do outro lado da barra. Você está tentando me testar?",
      moodCue: "Sorriso congelado — ela desconfiou da isca.",
      innerVoice: {
        skill: "paranoia",
        text: "Não colou. Você ainda pode desviar Dário usando o burner `@corvo_mar` ou `spoof-ais` em `srv-draga-09.sb`.",
      },
      heatDelta: 12,
      suspicionDelta: 25,
    },
  },
  {
    id: "chk_tereza_comfort",
    character: "tereza",
    kind: "white",
    skill: "empatia",
    target: 8,
    label: "[BRANCO · Empatia] Prometer que o nome de Mateus vai voltar ao cadastro — não como emigrado",
    prompt: "Dona Tereza, eu vi a foto das 02h55 e o cadastro apagado do Mateus. Eu não vou aceitar dinheiro sujo nem matéria pela metade. Me dá a cópia do recibo do Dr. Otávio.",
    modifiers: [
      { label: "Foto da enchente 2021 (02h55)", value: 2, clue: "foto_2021_exif" },
      { label: "Pensamento: Os Quatorze da Enchente", value: 2, thought: "quatorze_enchente" },
    ],
    onSuccess: {
      reply: "Que Deus te dê firmeza, meu filho. Toma a digitalização do carimbo do Posto Central — às 03h10 de 19 de novembro de 2021, assinado pelo Dr. Otávio Lemos. Mostra isso pra ele e vê se ele ainda consegue olhar no espelho.",
      moodCue: "Lágrimas firmes — a benção silenciosa da Baixada.",
      innerVoice: {
        skill: "espirito",
        text: "A chuva lá fora parece menos hostil agora. +1 Moral.",
      },
      unlocksClue: "mateus_receipt",
      moraleDelta: 1,
      trustDelta: 35,
      xp: 35,
    },
    onFailure: {
      reply: "Promessa de investigador eu já ouvi três vezes desde 2021. Faz o bico 'Endereço Inválido' primeiro pra eu ver seu trabalho.",
      moodCue: "Cansada de promessas vazias.",
      innerVoice: {
        skill: "empatia",
        text: "Ela merece provas de compromisso, não discurso. Resolva 'Endereço Inválido' em Bicos.",
      },
    },
  },
  {
    id: "chk_mauro_protect_daughter",
    character: "mauro",
    kind: "white",
    skill: "empatia",
    target: 10,
    label: "[BRANCO · Empatia] Falar de pai pra investigador: eu sei sobre a cirurgia da Clara",
    prompt: "Mauro, eu vi o log das 22h18 no posto da Baixada. Sei que suspenderam a cirurgia da Clara pra te obrigar a apagar a câmera. Eu posso proteger seu nome no dossiê, mas você precisa abrir tudo.",
    requiresClue: "mauro_blackmail",
    modifiers: [
      { label: "Log da cirurgia de Clara Costa", value: 3, clue: "mauro_blackmail" },
      { label: "Pensamento: Cadastro Sincronizado", value: 2, thought: "cadastro_sincronizado" },
    ],
    onSuccess: {
      reply: "...Você tem noção do que é olhar uma tela dizendo que sua filha de oito anos 'perdeu vínculo cadastral' na véspera da cirurgia? Eu fiz tudo que Viana mandou às 23h14 e 23h32. Se você realmente me proteger no relatório final, toma minha credencial antiga de staging (`janela2021`) e vai atrás dele em `srv-jan-stage.sb`.",
      moodCue: "Choro contido — virou testemunha protegida.",
      innerVoice: {
        skill: "vontade",
        text: "Lembre-se de marcar a proteção do Mauro na hora de entregar o dossiê final.",
      },
      unlocksClue: "mauro_confession",
      unlocksServer: "srv-jan-stage.sb",
      trustDelta: 40,
      xp: 45,
    },
    onFailure: {
      reply: "Não fala o nome da minha filha nesse chat! Se o Viana ler isso acabou pra nós dois!",
      moodCue: "Pânico puro.",
      innerVoice: {
        skill: "empatia",
        text: "Ele está paralisado de medo. Suba Empatia ou tente o confronto lógico com o horário da barca.",
      },
      fearDelta: 15,
    },
  },
];
