// Notebook entries summarize facts the player has already acquired. They also
// give discoveries without a source window (e.g. passive checks) a physical pin.
function record(title: string, source: string, excerpt: string, photo?: string) {
  return { title, source, excerpt, photo };
}

export const evidence = {
  scene: record("Cais 4", "Local do sumiço", "A mochila de Lia foi encontrada dobrada no banco do píer.", "evidence_pier4"),
  farewell: record("A despedida", "23h47 · @lia.vidal", "“Eu estraguei o cadastro todo. Não aguento mais.”"),
  briefing_helena: record("Lia Vidal", "Analista · Linha Clara", "Às 21h40, Lia deixou o telefone reserva na redação. Ninguém mais conseguiu falar com ela.", "portrait_lia"),
  post_2347: record("A despedida", "23h47 · @lia.vidal", "“Eu estraguei o cadastro todo. Não aguento mais.”"),
  spoofed_suicide: record("Origem da mensagem", "Cabeçalho · 23h47", "A sessão usou um SIM clonado. O endereço de origem aponta para o Anexo do Cais."),
  catraca_mauro: record("Cartão de Mauro", "Portão B · 22h52", "O cartão TC-8841 passou na catraca da barca das 22h40.", "portrait_mauro"),
  clock_skew: record("Relógio da catraca", "Terminal das Marés", "O relógio local marca 14 minutos a mais que o rádio da Capitania."),
  barca_official_time: record("Partida da barca", "AIS PortoBR", "A barca saiu às 22h40 em ponto, pelo relógio oficial."),
  cam_reboot: record("Doze minutos sem imagem", "CFTV · 23h32", "Uma reinicialização remota cortou a imagem do banco no Cais 4."),
  mauro_blackmail: record("Cirurgia de Clara", "Fila do posto", "A prioridade da filha de Mauro foi suspensa e depois restaurada às 23h35."),
  mauro_confession: record("Depoimento de Mauro", "Mensagens", "Mauro conta como usaram a cirurgia da filha para pressioná-lo.", "portrait_mauro"),
  revisao_lia: record("Revisão interna", "22h36 · Auditoria", "Lia revisou a nota e questionou o cadastro da fornecedora na célula F14."),
  pub_plantao2: record("Publicação da nota", "22h48 · TERM-04", "A conta Plantão-2 publicou a revisão r4. O nome do turno não identifica quem estava ao teclado."),
  link_renovado: record("Novo link", "23h14 · Plantão-2", "A operação apenas renovou um link para a versão r5."),
  joana_confession: record("A voz de @marebaixa", "Joana Reis", "Joana assume a publicação da r4 e diz que Lia está no Farol Velho.", "portrait_joana"),
  copia_ch07: record("Cópia CH-07", "Arquivo da Chuva", "A cópia das 22h53 inclui os R$ 4,2 milhões destinados à Maré Viva."),
  scrub_r5_log: record("Registro da limpeza", "Auditoria · 23h09", "A conta cviana executou scrub_r5.sh e substituiu a planilha."),
  diff_r4_r5: record("Duas versões da Nota 07", "Comparador", "A linha de dragagem do Lote 14-B desapareceu entre r4 e r5."),
  censo_2021: record("Censo da Baixada", "Outubro de 2021", "O Beco da Maré tinha 14 moradores antes da enchente."),
  mateus_erased: record("O cadastro de Mateus", "Lote 14-B", "O cadastro de Mateus foi apagado, como se ele não morasse ali."),
  fourteen_names_list: record("Lista de moradores", "Beco da Maré", "Quatorze nomes constam na lista da Baixada."),
  foto_2021_exif: record("Marca da inundação", "Arquivo da Chuva", "A fotografia preserva o nível da água na noite da enchente.", "evidence_flood_2021"),
  tide_proof_2021: record("Maré da enchente", "Novembro de 2021", "Os registros de maré não explicam sozinhos o nível da água na Baixada."),
  valvula_2021: record("Comporta 3", "Registro de operação", "A ordem VALVULA_03_HOLD, assinada por cviana, manteve a comporta travada por 47 minutos."),
  lote_14b_mareviva: record("Destino do Lote 14-B", "Cadastro imobiliário", "O endereço do Beco da Maré reaparece no projeto portuário da Maré Viva."),
  contrato_mv14: record("Contrato MV-14", "Diretoria", "O contrato de dragagem vincula o projeto do terminal privado ao Lote 14-B."),
  mareviva_exif: record("A suposta sede", "Maré Viva · Fotografia", "A foto de divulgação da sede foi feita na Marina Sul de Renato Dantas.", "foto-sede-mareviva"),
  renato_osint: record("Batismo da lancha", "Renato Dantas", "Uma postagem de Renato na Marina Sul liga a embarcação SB-409 à família de Viana.", "lancha-netuno-2021"),
  viana_dantas_kinship: record("Laço de família", "Registro societário", "Renato Dantas e Carlos Viana são cunhados.", "portrait_renato"),
  otavio_coerced: record("Pressão sobre Otávio", "Posto da Baixada", "O médico recebeu ordens para alterar os registros das vítimas.", "portrait_otavio"),
  otavio_testimony: record("Relato do médico", "Otávio Lemos", "Otávio descreve a pressão para alterar os óbitos de 2021.", "portrait_otavio"),
  sync_obito_script: record("Rotina de sincronia", "Saúde Baixada", "A rotina substitui registros de óbito por mudanças de endereço."),
  otavio_diff_2021: record("Boletim adulterado", "Comparador · Saúde", "Os 14 óbitos do boletim original aparecem como migrações na versão atual."),
  tabela_zero_master: record("Tabela Zero", "Arquivo da diretoria", "O banco da diretoria relaciona os cadastros ao destino dos recursos do lote."),
  helena_ad_tie: record("Apoio cultural", "Jornal da Volta", "Um anúncio do Porto Sul tomou o lugar de parte da cobertura da enchente."),
  helena_subsidy: record("Verba do Porto Sul", "Redação", "O patrocínio do consórcio pesa nas decisões editoriais do jornal."),
  helena_betrayal: record("Aviso das 21h58", "Correio da redação", "Helena avisou Carlos Viana sobre a travessia de Lia.", "portrait_helena"),
  helena_complicity: record("Resposta de Viana", "Correio da redação", "Viana respondeu à editora depois do ocorrido no cais.", "portrait_viana"),
  alert_771: record("Alerta 771", "Registro de despacho", "O alerta da publicação acionou a operação no cais."),
  corvo_forum_post: record("A carga da noite", "Fórum · @corvo_mar", "O operador comenta a abordagem no Cais 4."),
  dario_payments: record("Pagamento por fora", "Maré Viva", "A empresa remunerou Dário Braga, que usa o nome @corvo_mar.", "portrait_dario"),
  ais_blackout: record("Silêncio no radar", "AIS · 23h20", "O transponder da Draga Maré-IX foi desligado perto do cais."),
  draga_disappearances: record("Manifesto da draga", "Maré-IX", "O operador @corvo_mar consta nos registros da embarcação."),
  joana_scooter_exit: record("Saída da moto", "Garagem · 23h27", "Joana saiu às pressas na moto BMA-204.", "portrait_joana"),
  lia_diary_farol: record("Rascunho de Lia", "Repetidor", "Lia fala de ter saltado na garupa da moto de Joana no cais."),
  van_cais4_hit: record("Amassado na van", "Cais 4", "A van envolvida na abordagem ficou com marcas de uma moto."),
  farol_discovered: record("Estação meteorológica", "Farol Velho", "Um repetidor na barra transmite dados meteorológicos."),
  farol_raw: record("Pacote de vento", "Telemetria", "Há 85 bytes a mais depois das medições do sensor."),
  lia_sos_decoded: record("Sinal de Lia", "Espectro", "A mensagem recuperada confirma que Lia está viva. Ela envia o código BAIXADA14."),
  lia_rescued: record("Resgate na barra", "Capitania", "A draga foi desviada e Lia foi resgatada."),
} as const;

export type EvidenceId = keyof typeof evidence;
export type Finding = Readonly<{
  question: string;
  hint: string;
  left: readonly EvidenceId[];
  right: readonly EvidenceId[];
  conclusion: string;
}>;

export function isEvidence(id: string): id is EvidenceId {
  return Object.hasOwn(evidence, id);
}
