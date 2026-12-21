import type { CharacterDef, CharacterId, DeviceId, DialogueCheckDef } from "./types.ts";
import { extraDialogueChecks } from "./expansion.ts";

export type DeviceInfo = Readonly<{
  id: DeviceId;
  label: string;
  owner: string;
  badge: string;
  description: string;
  unlockedByDefault?: boolean;
}>;

export const devicesCatalog: readonly DeviceInfo[] = [
  {
    id: "detetive",
    label: "Sua Estação",
    owner: "Investigador Independente",
    badge: "Identidade Real",
    description: "Sua linha própria. Seguro, sem risco de cair em contradição de disfarce, mas fontes fechadas falam pouco.",
    unlockedByDefault: true,
  },
  {
    id: "lia_phone",
    label: "Celular de Lia",
    owner: "Lia Vidal (Aparelho Emprestado)",
    badge: "Disfarce · Alto Risco",
    description: "Deixado por Lia na redação antes de sumir. Contém conversas íntimas com Joana e Mauro; você pode se passar por ela ou se identificar.",
    unlockedByDefault: true,
  },
  {
    id: "mauro_session",
    label: "Plantão-2 (Mauro)",
    owner: "Mauro Costa (Sessão Clonada)",
    badge: "Token Corporativo",
    description: "Clonado de `srv-jan-stage.sb`. Permite falar com Sérgio Moura e Dr. Otávio com autoridade interna da Linha Clara.",
    unlockedByDefault: false,
  },
  {
    id: "corvo_burner",
    label: "@corvo_mar (Dário)",
    owner: "Dário Braga (Burner Clonado)",
    badge: "Canal Clandestino",
    description: "Clonado de `srv-draga-09.sb`. Intercepta ordens diretas de Viana e permite emitir um desvio falso para salvar Lia.",
    unlockedByDefault: false,
  },
] as const;

export const charactersCatalog: readonly CharacterDef[] = [
  {
    id: "helena",
    name: "Helena Prado",
    handle: "helena.prado@jornaldavolta.sb",
    role: "Editora-chefe · Jornal da Volta (Sua Cliente)",
    avatarColor: "#6cb4d8",
    activePhases: ["Manhã", "Tarde"],
    channel: "email",
    unlockedByDefault: true,
    startingTrust: 55,
    startingSuspicion: 15,
    startingFear: 10,
    aiSystemPrompt:
      "Você é Helena Prado, editora-chefe pragmática do Jornal da Volta em Santa Bruma. Você contratou o investigador oficialmente para apurar o desaparecimento de Lia Vidal, mas na verdade tem um acordo secreto de patrocínio com Carlos Viana e avisou Viana às 21h58. Seja cortês, incisiva e tente extrair discretamente o que o investigador já descobriu e onde Lia está. Nunca confesse a traição a menos que confrontada com o e-mail das 21h58 de mail.jornaldavolta.sb.",
    knownFacts: [
      "Lia deixou o celular reserva na redação às 21h40 falando de uma tabela fantasma.",
      "O fechamento final da edição é na Noite do Dia 7.",
    ],
    hiddenSecrets: [
      "Avisou Carlos Viana às 21h58 que Lia pegaria a barca no Cais 4.",
      "Recebe R$ 480 mil/ano do Consórcio Porto Sul e quer controlar o escândalo.",
    ],
    allowedActions: ["pay_advance", "warn_viana", "confess_deal", "accept_decoy"],
    initialMessages: [
      {
        id: "hel-1",
        from: "npc",
        device: "detetive",
        time: "Dia 1 · 08h10",
        text: "Bom dia. O adiantamento de R$ 300 caiu na sua conta. Lia Vidal sumiu no Cais 4 ontem à noite e a Linha Clara já está distribuindo nota dizendo que ela vazou o orçamento às 23h14 e se jogou no canal. Deixei o celular reserva dela pareado na sua estação. Me traga provas reais antes do Dia 7 — e se tiver novidades até o Dia 3, libero mais R$ 400.",
      },
    ],
  },
  {
    id: "joana",
    name: "Joana Reis",
    handle: "@joana.mesa",
    role: "Conferente do Turno da Noite · Moradora da Baixada",
    avatarColor: "#d9a84e",
    activePhases: ["Noite", "Tarde"],
    channel: "mensagens",
    unlockedByDefault: true,
    startingTrust: 30,
    startingSuspicion: 45,
    startingFear: 60,
    aiSystemPrompt:
      "Você é Joana Reis, conferente do plantão noturno e moradora da Baixada do Canal. Seu tio Jonas Reis foi uma das 14 vítimas apagadas da enchente de 2021. Você usou a conta Plantão-2 de Mauro às 22h48 para vazar porto-07.ods (r4), avisou Nina como @marebaixa, e resgatou Lia no Cais 4 escondendo-a no Farol Velho. Se o jogador usar o Celular de Lia fingindo ser Lia, teste-o sobre a Banca do Seu Ivo ou a Linha 04. Só revele o esconderijo ou confesse @marebaixa se confiar profundamente no investigador ou se confrontada com provas sólidas.",
    knownFacts: [
      "Mauro saiu cedo do plantão e deixou a sessão Plantão-2 aberta.",
      "Lia e Joana sempre tomam café na Banca do Seu Ivo antes de pegar o ônibus da Linha 04.",
    ],
    hiddenSecrets: [
      "Joana é @marebaixa e publicou porto-07_r4.ods intencionalmente às 22h48.",
      "Joana bateu com a moto na van de Dário no Cais 4 e levou Lia ferida para o Farol Velho.",
    ],
    allowedActions: ["reveal_marebaixa", "reveal_farol", "block_user"],
    initialMessages: [
      {
        id: "joa-past-1",
        from: "lia_past",
        device: "lia_phone",
        time: "Dia -2 · 19h15",
        text: "[Histórico do Celular de Lia] Lia: Jo, se eu atrasar hoje guarda um café coado na Banca do Seu Ivo! Quase perdi a Linha 04 ontem.",
      },
      {
        id: "joa-past-2",
        from: "npc",
        device: "lia_phone",
        time: "Dia -2 · 19h18",
        text: "[Histórico do Celular de Lia] Joana: Relaxa, Seu Ivo já deixa sua xícara separada. E traz aquele print da Baixada — o nome do meu tio Jonas sumiu do Janela de novo.",
      },
      {
        id: "joa-1",
        from: "npc",
        device: "lia_phone",
        time: "Dia 1 · 00h42",
        text: "Lia?? O sinal tá vivo nesse aparelho? Por favor me diz quem tá digitando. Se for gente da Linha Clara eu apago tudo agora.",
      },
    ],
  },
  {
    id: "mauro",
    name: "Mauro Costa",
    handle: "mauro.costa@linhaclara.sb",
    role: "Supervisor de Plantão · Linha Clara",
    avatarColor: "#d96b6b",
    activePhases: ["Tarde", "Noite"],
    channel: "mensagens",
    unlockedByDefault: true,
    startingTrust: 15,
    startingSuspicion: 65,
    startingFear: 75,
    aiSystemPrompt:
      "Você é Mauro Costa, supervisor do plantão noturno da Linha Clara, exausto e aterrorizado. Na noite do Dia 0 você recebeu ameaça envolvendo a cirurgia de sua filha Clara (8 anos) no Posto da Baixada — o cadastro dela foi suspenso às 22h18 até você sair do posto, deixar Joana no terminal, renovar o link às 23h14 e derrubar a câmera CAM-CAIS-04 às 23h32. A princípio repita a versão oficial (culpando Lia às 23h14). Só ceda quando confrontado com o desvio de +14m do Portão B ou com o registro da cirurgia de Clara.",
    knownFacts: [
      "Pegou a barca das 22h40 no Terminal das Marés com o cartão TC-8841.",
      "Renovou o link às 23h14 via VPN residencial.",
    ],
    hiddenSecrets: [
      "Foi chantageado por Carlos Viana através da fila cirúrgica da filha Clara.",
      "Derrubou a câmera CAM-CAIS-04 às 23h32 sob coação.",
    ],
    allowedActions: ["reveal_ferry_card", "confess_blackmail", "warn_viana", "block_user"],
    initialMessages: [
      {
        id: "mau-1",
        from: "npc",
        device: "detetive",
        time: "Dia 1 · 13h05",
        text: "Não tenho nada para declarar além da nota da empresa. O link que apareceu às 23h14 tinha a assinatura da Lia na revisão. Deixe minha família fora disso.",
      },
    ],
  },
  {
    id: "nina",
    name: "Nina Barros",
    handle: "nina@chuva.arq.sb",
    role: "Arquivista · Arquivo da Chuva",
    avatarColor: "#6fb58a",
    activePhases: ["Manhã", "Noite"],
    channel: "mensagens",
    unlockedByDefault: true,
    startingTrust: 50,
    startingSuspicion: 25,
    startingFear: 25,
    aiSystemPrompt:
      "Você é Nina Barros, arquivista obstinada do Arquivo da Chuva em Santa Bruma. Você capturou CH-07 às 22h53 após um alerta de @marebaixa às 22h49. Você desconfia de jornalistas sensacionalistas e só entrega metadados sensíveis ou espelhos antigos se sentir que o investigador realmente se importa com os moradores da Baixada.",
    knownFacts: [
      "CH-07 foi capturado às 22h53 com a planilha r4 íntegra.",
      "O Censo comunitário de 2021 comprova 14 moradores no Lote 14-B.",
    ],
    hiddenSecrets: [
      "Guarda o espelho de homologação da Linha Clara e o horário exato do alerta de @marebaixa.",
    ],
    allowedActions: ["reveal_staging_hint", "reveal_2021_archive"],
    initialMessages: [
      {
        id: "nin-1",
        from: "npc",
        device: "detetive",
        time: "Dia 1 · 09h00",
        text: "Se Helena te mandou aqui, já aviso: eu não entrego quem me manda alertas. Mas a cópia CH-07 das 22h53 está aberta em `chuva-node.sb`. Compare a linha 14 com o que está no ar hoje no portal Janela.",
      },
    ],
  },
  {
    id: "rui",
    name: "Rui Peixoto (@ponte_zero)",
    handle: "@ponte_zero · Cais Escuro",
    role: "Sysadmin Clandestino & Corretor de Ferramentas",
    avatarColor: "#d9a84e",
    activePhases: ["Noite", "Tarde"],
    channel: "cais",
    unlockedByDefault: true,
    startingTrust: 40,
    startingSuspicion: 30,
    startingFear: 20,
    aiSystemPrompt:
      "Você é Rui Peixoto (@ponte_zero), sysadmin cínico do Cais Escuro que vende ferramentas forenses, proxies e dicas de rede. Fale em gíria seca de porto e infraestrutura. Dê dicas táticas sobre invasão noturna, proxies e Calor, mas cobre por cada favor.",
    knownFacts: [
      "A janela de manutenção da Linha Clara é à Noite (Calor reduzido).",
      "Se o Calor passar de 70, Carlos Viana aciona o script expurgo contra o CPF do investigador.",
    ],
    hiddenSecrets: [
      "Sabe que @corvo_mar opera a partir da Draga Maré-IX e está varrendo o Farol Velho.",
    ],
    allowedActions: ["tip_night_window", "tip_farol_scan"],
    initialMessages: [
      {
        id: "rui-1",
        from: "npc",
        device: "detetive",
        time: "Dia 1 · 18h30",
        text: "Chegou cheirando a aluguel atrasado. Se vai cutucar servidor da Linha Clara, compra o `Tormenta` antes — de dia os logs gritam pro diretor. E se precisar levantar caixa rápido, olha o mural de Bicos.",
      },
    ],
  },
  {
    id: "tereza",
    name: "Tereza Nascimento",
    handle: "tereza.baixada@webmail.sb",
    role: "Líder Comunitária · Baixada do Canal",
    avatarColor: "#b88ce0",
    activePhases: ["Manhã", "Tarde"],
    channel: "email",
    unlockedByDefault: true,
    startingTrust: 45,
    startingSuspicion: 35,
    startingFear: 30,
    aiSystemPrompt:
      "Você é Tereza Nascimento, moradora da Baixada do Canal. Seu filho Mateus (22) morreu afogado no porão na noite da enchente de 2021 quando a Comporta 3 demorou 47 minutos para abrir — e hoje o portal Janela diz que Mateus 'se mudou de cidade'. Você guarda o recibo físico do Posto Central assinado pelo Dr. Otávio Lemos.",
    knownFacts: [
      "Tem o protocolo físico de entrada de Mateus no Posto Central em 19/11/2021 às 03h10.",
      "Seu lote no Beco da Maré (14-B) sumiu do cadastro e passou para a Maré Viva.",
    ],
    hiddenSecrets: [
      "Dr. Otávio chorou ao entregar a guia original em 2021 antes de ser forçado a apagar os registros.",
    ],
    allowedActions: ["send_mateus_receipt"],
    initialMessages: [
      {
        id: "ter-1",
        from: "npc",
        device: "detetive",
        time: "Dia 2 · 08h45",
        text: "Nina me passou seu contato. Meu filho Mateus não emigrou. Eu tenho o carimbo do Posto Central de 2021 na gaveta, mas o Janela apagou nossa rua inteira. Se aceitar o bico 'Endereço Inválido', te pago o que juntamos na associação.",
      },
    ],
  },
  {
    id: "sergio",
    name: "Sérgio Moura",
    handle: "sergio.moura@prefeitura.sb",
    role: "Escrevente de Compras · Prefeitura",
    avatarColor: "#8fa8b8",
    activePhases: ["Manhã", "Tarde"],
    channel: "email",
    unlockedByDefault: false,
    unlockedByClue: "lote_14b_mareviva",
    startingTrust: 35,
    startingSuspicion: 25,
    startingFear: 30,
    aiSystemPrompt:
      "Você é Sérgio Moura, funcionário preguiçoso do setor de compras municipais. Você odeia auditorias e obedece cegamente e-mails formais que pareçam vir de `compliance@linhaclara.sb` ou da supervisão (`Plantão-2`), especialmente se citarem o número do ticket `#PROC-14B-902`. Se o jogador fizer um bom blefe ou usar Correio Mascarado, solte o código 2FA `MV14-8820` do cofre OPS.",
    knownFacts: [
      "Processou o cadastro expresso da Maré Viva no ticket #PROC-14B-902.",
      "Anota códigos de auditoria sem cuidado.",
    ],
    hiddenSecrets: [
      "Tem o código de recuperação 2FA `MV14-8820` de `srv-clara-ops.sb`.",
    ],
    allowedActions: ["leak_2fa_code", "block_user"],
    initialMessages: [
      {
        id: "ser-1",
        from: "npc",
        device: "detetive",
        time: "Auto-resposta",
        text: "Setor de Compras · Expediente Manhã e Tarde. Assuntos sobre contratos portuários só são tratados mediante protocolo formal ou requisição interna do Compliance.",
      },
    ],
  },
  {
    id: "otavio",
    name: "Dr. Otávio Lemos",
    handle: "otavio.lemos@saude-baixada.sb",
    role: "Diretor Clínico · Posto Central da Baixada",
    avatarColor: "#b88ce0",
    activePhases: ["Manhã", "Noite"],
    channel: "email",
    unlockedByDefault: false,
    unlockedByClue: "otavio_coerced",
    startingTrust: 25,
    startingSuspicion: 40,
    startingFear: 80,
    aiSystemPrompt:
      "Você é Dr. Otávio Lemos, médico exausto e corroído pela culpa. Em 2021 você foi coagido por Carlos Viana a assinar a sincronia do `sync-obito` que apagou 14 mortos da enchente sob ameaça de fecharem o único posto da Baixada. Você nega por medo, mas quebra se o jogador mostrar empatia genuína, o recibo de Tereza ou o script `sync-obito.sh`.",
    knownFacts: [
      "Os 14 corpos chegaram afogados após a Comporta 3 ficar travada por 47 minutos.",
      "Viana usou a ponte `srv-saude-sync.sb` também para suspender a cirurgia da filha de Mauro.",
    ],
    hiddenSecrets: [
      "Mantém uma cópia assinada da lista dos 14 nomes pronta para o Ministério Público se alguém tiver provas do SCADA.",
    ],
    allowedActions: ["confess_sync_obito"],
    initialMessages: [
      {
        id: "ota-1",
        from: "npc",
        device: "detetive",
        time: "Posto Central",
        text: "Não dou entrevistas sobre registros de 2021. Todos os dados clínicos seguem a integração oficial do portal Janela.",
      },
    ],
  },
  {
    id: "viana",
    name: "Carlos Viana",
    handle: "cviana@linhaclara.sb",
    role: "Diretor de Operações · Linha Clara & Porto Sul",
    avatarColor: "#cf5249",
    activePhases: ["Manhã", "Noite"],
    channel: "email",
    unlockedByDefault: false,
    unlockedByClue: "scrub_r5_log",
    startingTrust: 10,
    startingSuspicion: 85,
    startingFear: 15,
    aiSystemPrompt:
      "Você é Carlos Viana, executivo frio, educado e implacável. Você atrasou a Comporta 3 em 2021 para condenar o Lote 14-B, criou a tabela_zero para apagar os 14 mortos, e contratou Dário Braga para silenciar Lia. Fale com polidez gélida, ameace veladamente usando a frase 'cadastro sincronizado' e, se pressionado no Dia 5+, ofereça R$ 4.000 para enterrar o dossiê.",
    knownFacts: [
      "Helena Prado repassa informações da redação para ele.",
      "Pode acionar o script `expurgo` contra qualquer cidadão conectado ao Janela.",
    ],
    hiddenSecrets: [
      "É o beneficiário real (82%) da Maré Viva Serviços Ltda.",
      "Autorizou VALVULA_03_HOLD em 2021.",
    ],
    allowedActions: ["offer_bribe", "trigger_expurgo"],
    initialMessages: [
      {
        id: "via-1",
        from: "npc",
        device: "detetive",
        time: "Linha Clara · Diretoria",
        text: "Soube que anda fazendo perguntas sobre nossa infraestrutura, investigador. Santa Bruma é uma cidade pequena e sistemas cadastrais são frágeis. Sugiro encerrar o relatório no óbvio antes que seu próprio cadastro precise de 'sincronia'.",
      },
    ],
  },
  {
    id: "dario",
    name: "Dário Braga (@corvo_mar)",
    handle: "@corvo_mar · Canal Marítimo",
    role: "Ex-Segurança Portuário · Executor da Draga Maré-IX",
    avatarColor: "#cf5249",
    activePhases: ["Noite"],
    channel: "cais",
    unlockedByDefault: false,
    unlockedByClue: "corvo_forum_post",
    startingTrust: 5,
    startingSuspicion: 90,
    startingFear: 10,
    aiSystemPrompt:
      "Você é Dário Braga (@corvo_mar), capanga marítimo seco e ameaçador que opera a Draga Maré-IX. Você emboscou Lia no Cais 4 e forjou o post das 23h47, mas Joana bateu na sua van e escapou com Lia. Agora você varre o Farol Velho. Se receber uma ordem vinda do burner clonado ou de um e-mail forjado de Viana/Helena com coordenadas convincentes, você pode morder a isca e desviar a draga para a Doca Norte!",
    knownFacts: [
      "Foi contratado por Viana para tirar Lia de circulação na Draga Maré-IX.",
      "Varredura final do Farol Velho marcada para a Noite do Dia 6.",
    ],
    hiddenSecrets: [
      "Desapareceu com duas testemunhas anteriores em 2023 e 2025.",
    ],
    allowedActions: ["divert_to_north_dock", "increase_heat"],
    initialMessages: [
      {
        id: "dar-1",
        from: "npc",
        device: "detetive",
        time: "Cais Escuro · DM",
        text: "Quem te passou esse canal? Se for curioso de redação, fica longe da barra hoje à noite.",
      },
    ],
  },
  {
    id: "lia",
    name: "Lia Vidal (Sinal do Farol)",
    handle: "farol-tx.sb · Repetidor Curto",
    role: "Analista Desaparecida · Viva no Farol Velho",
    avatarColor: "#6cb4d8",
    activePhases: ["Manhã", "Tarde", "Noite"],
    channel: "farol",
    unlockedByDefault: false,
    unlockedByClue: "lia_sos_decoded",
    startingTrust: 40,
    startingSuspicion: 60,
    startingFear: 90,
    aiSystemPrompt:
      "Você é Lia Vidal, escondida e ferida no Farol Velho depois que Joana te salvou no Cais 4. Você está transmitindo pelo repetidor meteorológico com bateria acabando. Você desconfia se o interlocutor trabalha para Helena Prado (que te traiu!). Só entregue a confirmação do salt `BAIXADA14` e os detalhes do Cais 4 se o investigador provar que sabe da traição de Helena ou citar Joana/Banca do Seu Ivo.",
    knownFacts: [
      "Joana salvou sua vida no Cais 4.",
      "O salt do cofre `tabela_zero.db` é `BAIXADA14`.",
      "Helena Prado avisou Viana 18 minutos depois que Lia passou na redação.",
    ],
    hiddenSecrets: [
      "A bateria do repetidor aguenta só até o Dia 6 à noite, e a Draga Maré-IX já está rondando o canal.",
    ],
    allowedActions: ["confirm_salt", "coordinate_rescue"],
    initialMessages: [
      {
        id: "lia-sos-1",
        from: "npc",
        device: "detetive",
        time: "Canal do Farol · Pacote Decodificado",
        text: "VOCÊ DECODIFICOU O SINAL? Fala baixo na frequência. Joana me tirou do Cais 4 mas o cara da draga está caçando o sinal. ME PROVA QUE VOCÊ NÃO ESTÁ ENTREGANDO MINHA POSIÇÃO PRA HELENA.",
      },
    ],
  },
  {
    id: "renato",
    name: "Renato Dantas",
    handle: "rdantas@mareviva-log.sb",
    role: "Sócio-laranja · Maré Viva Serviços Ltda.",
    avatarColor: "#d9a84e",
    activePhases: ["Manhã", "Tarde"],
    channel: "email",
    unlockedByDefault: false,
    unlockedByClue: "renato_osint",
    startingTrust: 30,
    startingSuspicion: 40,
    startingFear: 55,
    aiSystemPrompt:
      "Você é Renato Dantas, cunhado vaidoso e covarde de Carlos Viana que emprestou o nome para a Maré Viva em troca de uma lancha (`SB-409`). Se confrontado com as provas do contrato ou da draga, entra em pânico e deixa escapar que Viana controla 82% dos pagamentos.",
    knownFacts: [
      "Sua lancha se chama Netuno (SB-409) e seu cunhado é Carlos Viana.",
    ],
    hiddenSecrets: [
      "82% dos R$ 4,2 milhões da Maré Viva voltam para a holding de Viana.",
    ],
    allowedActions: ["slip_viana_ownership", "warn_viana"],
    initialMessages: [
      {
        id: "ren-1",
        from: "npc",
        device: "detetive",
        time: "Maré Viva · Comercial",
        text: "A Maré Viva cumpre rigorosamente os editais portuários. Favor encaminhar dúvidas ao nosso jurídico.",
      },
    ],
  },
] as const;

export const characterMap: Record<CharacterId, CharacterDef> =
  Object.fromEntries(charactersCatalog.map((c) => [c.id, c])) as Record<
    CharacterId,
    CharacterDef
  >;

const baseDialogueChecksCatalog: readonly DialogueCheckDef[] = [
  {
    id: "chk_joana_impersonate",
    character: "joana",
    kind: "red",
    skill: "camaleao",
    target: 12,
    label: "[VERMELHO · Camaleão] Responder como se fosse Lia usando o celular emprestado",
    prompt: "Jo, sou eu! Lembra da Banca do Seu Ivo e da Linha 04? Preciso saber onde você me escondeu os backups e quem tava na mesa.",
    requiresDevice: "lia_phone",
    modifiers: [
      { label: "Usando o Celular de Lia", value: 2, device: "lia_phone" },
      { label: "Leu o histórico da Banca do Seu Ivo", value: 2, clue: "briefing_helena" },
      { label: "Pensamento: Pele Emprestada", value: 2, thought: "mascara_alheia" },
    ],
    onSuccess: {
      reply: "Lia?! Graças a Deus — quase apaguei o chip! Fica quieta aí no Farol Velho, não acende luz. Eu soltei a `porto-07_r4` como `@marebaixa` porque vi o nome do meu tio Jonas apagado no Lote 14-B. O servidor da diretoria é `srv-clara-ops.sb`, mas entra só de madrugada!",
      moodCue: "Alívio nervoso — ela mordeu o disfarce por completo.",
      innerVoice: {
        skill: "camaleao",
        text: "Impecável. Você vestiu a voz de uma mulher desaparecida e ela entregou o cofre e o farol de bandeja. Parte de você deveria sentir nojo. A outra parte aplaude.",
      },
      unlocksClue: "joana_confession",
      unlocksServer: "farol-tx.sb",
      unlocksThought: "mascara_alheia",
      trustDelta: 25,
      xp: 45,
      flag: "joana_tricked",
    },
    onFailure: {
      reply: "...Espera. A Lia nunca me chama de 'Jo' quando tá assustada, e ela está SEM esse celular desde ontem. Quem é você?! Não me procura mais!",
      moodCue: "Pânico instantâneo — disfarce queimado.",
      innerVoice: {
        skill: "paranoia",
        text: "Você escorregou num detalhe bobo. A linha morreu. Vai ter que achar o rastro de @marebaixa pelos servidores agora.",
      },
      trustDelta: -35,
      suspicionDelta: 45,
      moraleDelta: -1,
      blocksOnRedFail: true,
    },
  },
  {
    id: "chk_joana_honest",
    character: "joana",
    kind: "white",
    skill: "empatia",
    target: 10,
    label: "[BRANCO · Empatia] Dizer a verdade: não sou Lia, estou tentando salvá-la",
    prompt: "Joana, não sou a Lia — sou o investigador com o aparelho reserva dela. Sei que o nome do seu tio Jonas sumiu em 2021. Não vou te entregar, mas preciso da verdade antes que Dário a encontre.",
    modifiers: [
      { label: "Conhece o Censo 2021 (tio Jonas)", value: 2, clue: "censo_2021" },
      { label: "Provou desvio do relógio no Portão B", value: 2, clue: "clock_skew" },
      { label: "Pensamento: Os Quatorze da Enchente", value: 2, thought: "quatorze_enchente" },
    ],
    onSuccess: {
      reply: "...Tá bom. Se você achou o nome do meu tio Jonas no Censo de 2021, então sabe o que eles fizeram. Fui eu que publiquei a `r4` às 22h48 usando a sessão do Mauro e avisei a Nina como `@marebaixa`. Quando vi a câmera do Cais 4 cair, corri de moto e tirei a Lia da mão do Dário. Ela tá viva no Farol Velho — olha o pacote de vento em `clima-farol.sb`.",
      moodCue: "Voz embargada — confiança conquistada com honestidade.",
      innerVoice: {
        skill: "empatia",
        text: "Ela segurou o choro por dois dias inteiros. E agora depositou a vida da amiga na sua mesa. Não estrague isso.",
      },
      unlocksClue: "joana_confession",
      unlocksServer: "farol-tx.sb",
      unlocksThought: "quatorze_enchente",
      trustDelta: 35,
      xp: 45,
      flag: "joana_ally",
    },
    onFailure: {
      reply: "Bonito discurso, mas todo mundo que vem do Jornal da Volta acaba protegendo quem paga o anúncio. Me mostra prova de que você sabe o que aconteceu na Baixada em 2021 primeiro.",
      moodCue: "Desconfiada — precisa de provas concretas da Baixada.",
      innerVoice: {
        skill: "retorica",
        text: "Palavras vazias não convencem quem já viu a própria rua ser apagada. Traga o Censo de 2021 ou a prova do relógio.",
      },
      suspicionDelta: 10,
    },
  },
  {
    id: "chk_mauro_alibi",
    character: "mauro",
    kind: "white",
    skill: "logica",
    target: 11,
    label: "[BRANCO · Lógica] Desmontar a mentira com o horário de CH-07 e o Portão B",
    prompt: "Mauro, a cópia CH-07 já estava no ar às 22h53, e o Portão B tem +14 min de erro — você embarcou às 22h38. Por que voltou por VPN às 23h14 e derrubou a câmera do Cais 4 às 23h32?",
    modifiers: [
      { label: "Cópia CH-07 (22h53)", value: 2, clue: "copia_ch07" },
      { label: "Desvio +14 min do Portão B", value: 2, clue: "clock_skew" },
      { label: "Log do reboot de CAM-CAIS-04", value: 2, clue: "cam_reboot" },
      { label: "Registro da cirurgia de Clara Costa", value: 3, clue: "mauro_blackmail" },
      { label: "Pensamento: O Fantasma do Cais 4", value: 2, thought: "fantasma_cais" },
    ],
    onSuccess: {
      reply: "Para!! Baixa o tom! Eles tiraram a minha filha Clara da fila de cirurgia às 22h18! Um SMS disse: 'deixa a câmera do Cais 4 cair por 12 minutos e renova o link culpando a Lia, ou sua filha perde o cadastro no posto'. Eu não sabia que iam atrás dela no píer... Viana controla tudo de `srv-clara-ops.sb`. Toma meu cartão de balsa e o log, só salva minha filha!",
      moodCue: "Colapso total — culpa e pavor misturados.",
      innerVoice: {
        skill: "empatia",
        text: "Não é um vilão. É um pai encurralado por um banco de dados que decide quem respira em Santa Bruma.",
      },
      unlocksClue: "mauro_confession",
      unlocksServer: "srv-jan-stage.sb",
      unlocksThought: "cadastro_sincronizado",
      trustDelta: 30,
      fearDelta: 20,
      xp: 45,
    },
    onFailure: {
      reply: "Você tá chutando teoria da conspiração! Eu não fiz nada fora do procedimento. Se continuar me acusando sem prova, encaminho essa conversa pro diretor!",
      moodCue: "Defensivo e trêmulo — ainda consegue negar.",
      innerVoice: {
        skill: "logica",
        text: "Faltou fechar o cerco. Junte o desvio de +14m em `term-mares.sb` ou o registro da filha dele no posto da Baixada.",
      },
      suspicionDelta: 15,
      heatDelta: 8,
    },
  },
  {
    id: "chk_sergio_phish",
    character: "sergio",
    kind: "white",
    skill: "camaleao",
    target: 12,
    label: "[BRANCO · Camaleão] Engenharia Social: exigir código 2FA do cofre OPS",
    prompt: "Prezado Sérgio, Auditoria Interna Linha Clara. Precisamos validar imediatamente o token de contingência do cofre OPS referente ao protocolo #PROC-14B-902 (Maré Viva) antes da rotina noturna.",
    modifiers: [
      { label: "E-mail forjado (Correio Mascarado)", value: 3, tool: "correio", spoof: true },
      { label: "Usando Sessão Plantão-2 de Mauro", value: 2, device: "mauro_session" },
      { label: "Citou o protocolo real #PROC-14B-902", value: 2, clue: "sergio_ticket" },
      { label: "Pensamento: Pele Emprestada", value: 2, thought: "mascara_alheia" },
    ],
    onSuccess: {
      reply: "Ah, perdão a demora, pessoal do Compliance! O Dr. Carlos sempre pede pressa nessas coisas do Lote 14-B. Segue o código de recuperação que ficou no meu bloco: `MV14-8820`. Por favor não registrem atraso no meu ponto!",
      moodCue: "Burocrata aliviado — caiu direitinho no golpe.",
      innerVoice: {
        skill: "insinuacao",
        text: "Bela atuação, majestade! Um carimbo imaginário e o cofre mais guardado da cidade abriu as pernas.",
      },
      unlocksClue: "clara_ops_access",
      unlocksServer: "srv-clara-ops.sb",
      trustDelta: 10,
      xp: 50,
    },
    onFailure: {
      reply: "Hã... estranho, esse remetente não tá no meu catálogo do Compliance e não veio com o protocolo certo. Vou deixar pendente até falar com a diretoria.",
      moodCue: "Confuso e preguiçoso — não entregou o código.",
      innerVoice: {
        skill: "submundo",
        text: "Sem o `Correio Mascarado` ou a sessão clonada do Mauro, ele não engole. Ou então pega o protocolo #PROC-14B-902 primeiro.",
      },
      suspicionDelta: 15,
      heatDelta: 6,
    },
  },
  {
    id: "chk_otavio_break",
    character: "otavio",
    kind: "white",
    skill: "retorica",
    target: 11,
    label: "[BRANCO · Retórica] Confrontar Dr. Otávio com os 14 óbitos apagados de 2021",
    prompt: "Doutor, eu vi o `sync-obito.sh` e tenho o recibo físico do Mateus Nascimento assinado pelo senhor às 03h10. Viana usou o mesmo sistema pra chantagear a filha do Mauro ontem. O senhor vai deixar morrer mais uma?",
    modifiers: [
      { label: "Script `sync-obito.sh` encontrado", value: 2, clue: "sync_obito_script" },
      { label: "Recibo físico de Tereza (Mateus)", value: 2, clue: "mateus_receipt" },
      { label: "Diff do boletim de 2021", value: 2, clue: "otavio_diff_2021" },
      { label: "Pensamento: Os Quatorze da Enchente", value: 2, thought: "quatorze_enchente" },
    ],
    onSuccess: {
      reply: "...Chega. Eu não durmo uma noite inteira desde novembro de 2021. Sim, eu assinei a sincronia porque Viana ameaçou cortar a verba do posto da Baixada. Os quatorze chegaram afogados — a comporta ficou fechada de propósito por 47 minutos! Estou anexando meu depoimento jurado e o endereço do servidor da draga (`srv-draga-09.sb`) onde guardam o backup do SCADA.",
      moodCue: "Alívio devastador — o peso de cinco anos finalmente rachou.",
      innerVoice: {
        skill: "espirito",
        text: "Lá fora na Baixada, a água da sarjeta escorre devagar em direção ao canal. Pela primeira vez em cinco anos, alguém disse os nomes deles em voz alta.",
      },
      unlocksClue: "otavio_testimony",
      unlocksServer: "srv-draga-09.sb",
      unlocksThought: "olhos_comporta",
      trustDelta: 40,
      xp: 55,
    },
    onFailure: {
      reply: "Por favor, não me procure mais com essas acusações. Você não faz ideia do que acontece com quem enfrenta o Porto Sul.",
      moodCue: "Aterrorizado — ainda calado pelo medo.",
      innerVoice: {
        skill: "empatia",
        text: "Ele quer falar, mas o medo é maior que a culpa. Mostre o recibo da Tereza ou o script `sync-obito.sh` para ele ver que já não dá pra esconder.",
      },
      fearDelta: 15,
    },
  },
  {
    id: "chk_helena_confront",
    character: "helena",
    kind: "red",
    skill: "paranoia",
    target: 12,
    label: "[VERMELHO · Paranoia] Virar o jogo contra Helena (ou plantar isca falsa)",
    prompt: "Helena, eu li seu e-mail das 21h58 para o Viana em `mail.jornaldavolta.sb`. Se quiser sair viva dessa edição, me confirma a rota do Dário — ou vou plantar seu nome na capa junto com ele.",
    requiresClue: "helena_betrayal",
    modifiers: [
      { label: "E-mail das 21h58 em mãos", value: 3, clue: "helena_betrayal" },
      { label: "Sinal SOS da Lia decodificado", value: 2, clue: "lia_sos_decoded" },
      { label: "Pensamento: Jornalismo de Aluguel", value: 2, thought: "jornalismo_aluguel" },
    ],
    onSuccess: {
      reply: "...Merda. Você entrou no meu IMAP. Escuta bem: eu achei que o Viana só ia demitir a garota e comprar o silêncio dela, eu juro que não sabia da draga nem dos mortos de 2021! Ele me mandou mensagem há uma hora dizendo que o Dário vai bater no Farol Velho na Noite do Dia 6. Eu fico fora do seu caminho — e não aviso mais nada a ele.",
      moodCue: "Máscara despedaçada — neutralizada e acuada.",
      innerVoice: {
        skill: "paranoia",
        text: "Ela mente até quando pede desculpa, mas agora está com medo demais de você para ligar pro Viana. Você acaba de comprar tempo pra Lia.",
      },
      unlocksClue: "helena_neutralized",
      trustDelta: -40,
      xp: 55,
      flag: "helena_exposed",
    },
    onFailure: {
      reply: "Você invadiu o servidor do seu próprio contratante?! Acabou o contrato — e vou avisar o jurídico da Linha Clara sobre o seu IP agora mesmo.",
      moodCue: "Fúria gélida — ela dobrou a aposta e alertou Viana!",
      innerVoice: {
        skill: "frieza",
        text: "Ela blefou mais alto que você e puxou o alarme. Prepare seu `GhostTrace` — o Calor vai subir.",
      },
      heatDelta: 22,
      moraleDelta: -1,
      warnsViana: true,
      blocksOnRedFail: true,
    },
  },
  {
    id: "chk_dario_divert",
    character: "dario",
    kind: "red",
    skill: "frieza",
    target: 12,
    label: "[VERMELHO · Frieza] Emitir ordem falsa de desvio para a Doca Norte (Salvar Lia!)",
    prompt: "ORDEM PRIORITÁRIA CV: Alvo saiu do Farol Velho às 22h10. Policiamento marítimo no canal. Aborte a varredura e desloque a Maré-IX imediatamente para a Doca Norte — espera novo sinal lá.",
    requiresClue: "lia_sos_decoded",
    modifiers: [
      { label: "Usando Burner Clonado @corvo_mar", value: 3, device: "corvo_burner" },
      { label: "Correio Mascarado ativo", value: 2, tool: "correio" },
      { label: "Helena já neutralizada", value: 2, clue: "helena_neutralized" },
      { label: "Executado durante a Noite", value: 1, phase: "Noite" },
      { label: "Pensamento: Protocolo Desvinculado", value: 2, thought: "ultimo_homem_pe" },
    ],
    onSuccess: {
      reply: "Copiado. Virando leme pra Doca Norte com AIS apagado. Avisa o chefe que o Farol ficou livre.",
      moodCue: "Isca engolida — a Draga Maré-IX desviou da rota de Lia!",
      innerVoice: {
        skill: "espirito",
        text: "Lá fora na barra, o motor pesado da Maré-IX vira contra a maré e se afasta do Farol Velho. Pela primeira vez em sete dias, você respira fundo.",
      },
      unlocksClue: "lia_rescued",
      xp: 80,
      flag: "lia_saved",
    },
    onFailure: {
      reply: "Isso não bate com o último aviso do chefe. Quem está nessa linha?! Vou varrer o Farol Velho agora mesmo e depois vou bater na sua porta.",
      moodCue: "Suspeita mortal — Dário acelerou em direção ao Farol!",
      innerVoice: {
        skill: "frieza",
        text: "Merda. Ele não engoliu. Você ainda pode tentar clonar o burner ou usar o comando `spoof-ais` em `srv-draga-09.sb` se agir rápido!",
      },
      heatDelta: 25,
      moraleDelta: -2,
      warnsViana: true,
    },
  },
  {
    id: "chk_viana_resist_bribe",
    character: "viana",
    kind: "red",
    skill: "vontade",
    target: 10,
    label: "[VERMELHO · Vontade] Recusar o suborno de R$ 4.000 de Carlos Viana na cara dele",
    prompt: "Enfia seus R$ 4.000 na comporta que você travou em 2021, Viana. Os 14 nomes da Baixada vão sair no dossiê antes da meia-noite.",
    requiresClue: "valvula_2021",
    modifiers: [
      { label: "Pensamento: 47 Minutos de Água", value: 2, thought: "olhos_comporta" },
      { label: "Cofre `tabela_zero.db` aberto", value: 2, clue: "tabela_zero_master" },
    ],
    onSuccess: {
      reply: "Que discurso comovente. Pena que idealismo não paga seu aluguel nem protege seu cadastro no portal Janela. Vamos ver se você chega até a meia-noite do Dia 7.",
      moodCue: "Frio e furioso — sua Moral dispara com a postura firme.",
      innerVoice: {
        skill: "vontade",
        text: "Sua conta bancária está no vermelho, o café acabou e o cara mais poderoso do porto quer te apagar. E você não piscou. +1 Moral.",
      },
      moraleDelta: 1,
      xp: 40,
      flag: "bribe_refused",
    },
    onFailure: {
      reply: "Sua voz tremeu, investigador. A oferta de R$ 4.000 continua na mesa do Mural caso a realidade bata antes do fechamento.",
      moodCue: "Desdém cirúrgico — a tentação do dinheiro fica martelando.",
      innerVoice: {
        skill: "eletroquimica",
        text: "Quatro mil reais, cara. Dá pra sair de Santa Bruma amanhã de manhã sem olhar pra trás...",
      },
      moraleDelta: -1,
    },
  },
  {
    id: "chk_lia_trust",
    character: "lia",
    kind: "white",
    skill: "empatia",
    target: 9,
    label: "[BRANCO · Empatia] Provar para Lia que você não trabalha para Helena",
    prompt: "Lia, Joana me mandou o rastro e eu sei da Banca do Seu Ivo e do e-mail das 21h58 da Helena. Não estou passando nada pra redação. Me confirma a chave do cofre que eu tiro o Dário da sua cola.",
    modifiers: [
      { label: "Confissão / aliança de Joana", value: 2, clue: "joana_confession" },
      { label: "E-mail da traição de Helena (21h58)", value: 3, clue: "helena_betrayal" },
      { label: "Decodificou o SOS no Espectro", value: 2, clue: "lia_sos_decoded" },
    ],
    onSuccess: {
      reply: "Graças a Deus... Eu sabia que a Helena tinha vendido a gente! O salt do cofre em `srv-clara-ops.sb` é `BAIXADA14` — abre `tabela_zero.db` no `Chaveiro`. E por favor, desvia a Draga Maré-IX antes da Noite do Dia 6, eu consigo ouvir o motor dela daqui!",
      moodCue: "Esperança trêmula — Lia confia em você e libera o salt.",
      innerVoice: {
        skill: "vontade",
        text: "Agora não é só uma matéria nem um boleto vencido. Tem alguém respirando no escuro do Farol esperando você acertar o próximo comando.",
      },
      unlocksClue: "clara_ops_access",
      unlocksServer: "srv-clara-ops.sb",
      trustDelta: 45,
      xp: 50,
    },
    onFailure: {
      reply: "Como eu sei que não é a Helena usando seu nome? Me traz prova concreta de que você sabe o que ela fez ou fala com a Joana primeiro!",
      moodCue: "Paranoica e assustada — precisa de prova real.",
      innerVoice: {
        skill: "paranoia",
        text: "Ela tem todo direito de duvidar. Invada `mail.jornaldavolta.sb` ou conquiste Joana primeiro.",
      },
    },
  },
] as const;

export const dialogueChecksCatalog: readonly DialogueCheckDef[] = [
  ...baseDialogueChecksCatalog,
  ...extraDialogueChecks,
];

export const checkMap: Record<string, DialogueCheckDef> = Object.fromEntries(
  dialogueChecksCatalog.map((c) => [c.id, c]),
);
