import type { AliasId, CharacterId, DeviceId, LineId } from "./types.ts";
import { characterMap } from "./characters.ts";

export type Stance = Readonly<{ trust: number; suspicion: number; fear: number }>;

export type PastMessage = Readonly<{
  id: string;
  from: "npc" | "owner";
  time: string;
  text: string;
}>;

export type LineContact = Readonly<{
  character: CharacterId;
  // Who this contact believes is writing, and what they are to each other.
  speakAs: string;
  relation: string;
  // Name shown in the device's own address book.
  savedAs?: string;
  stance?: Stance;
  history?: readonly PastMessage[];
}>;

export type DeviceNote = Readonly<{ title: string; time: string; body: string }>;
export type DeviceLogEntry = Readonly<{ time: string; text: string }>;
export type ClosedChat = Readonly<{
  id: string;
  name: string;
  messages: readonly PastMessage[];
}>;

export type RemoteDeviceId = Exclude<DeviceId, "detetive">;

export type RemoteDevice = Readonly<{
  id: RemoteDeviceId;
  label: string;
  owner: CharacterId;
  ownerName: string;
  system: string;
  access: string;
  lockedHint: string;
  description: string;
  battery?: number;
  signal: string;
  contacts: readonly LineContact[];
  closedChats: readonly ClosedChat[];
  notes: readonly DeviceNote[];
  log: readonly DeviceLogEntry[];
}>;

export const remoteDevicesCatalog: readonly RemoteDevice[] = [
  {
    id: "lia_phone",
    label: "Celular de Lia",
    owner: "lia",
    ownerName: "Lia Vidal",
    system: "Telefone reserva",
    access: "Pareado por Helena no Dia 1",
    lockedHint: "",
    description:
      "Lia deixou este aparelho na redação às 21h40, antes de sumir. Quem recebe uma mensagem daqui vê o nome dela.",
    battery: 61,
    signal: "Baixada 4G",
    contacts: [
      {
        character: "joana",
        speakAs: "Lia Vidal",
        savedAs: "Jo",
        relation:
          "Lia é sua amiga mais próxima. Você sabe que ela está sem esse celular desde a noite do sumiço, então qualquer mensagem vinda dele assusta.",
      },
      {
        character: "mauro",
        speakAs: "Lia Vidal",
        savedAs: "Mauro (plantão)",
        relation:
          "Lia é a analista terceirizada do seu turno. Você culpa a si mesmo pelo sumiço dela e teme que alguém esteja usando o telefone para testar você.",
        stance: { trust: 30, suspicion: 50, fear: 85 },
        history: [
          { id: "lia-mau-1", from: "npc", time: "3 dias atrás · 17h20", text: "Vidal, fecha a conferência da nota 07 até quinta, por favor. A diretoria tá no meu pé." },
          { id: "lia-mau-2", from: "owner", time: "3 dias atrás · 17h31", text: "Fecho. Mas o Lote 14-B tá com endereço de casa, não de empresa. Quem cadastrou essa fornecedora?" },
          { id: "lia-mau-3", from: "npc", time: "3 dias atrás · 17h34", text: "Vem pronto de cima. Não é teu escopo, nem meu." },
          { id: "lia-mau-4", from: "owner", time: "Dia 0 · 19h40", text: "Vou deixar a pergunta na célula F14, então. Alguém vai ter que responder." },
          { id: "lia-mau-5", from: "npc", time: "Dia 0 · 19h52", text: "Deixa lá. Só não manda por e-mail." },
          { id: "lia-mau-6", from: "npc", time: "Dia 1 · 01h10", text: "Lia? Me atende. Só me diz que você chegou em casa." },
        ],
      },
      {
        character: "helena",
        speakAs: "Lia Vidal",
        savedAs: "Helena Prado (JV)",
        relation:
          "Lia é a fonte que você entregou a Viana às 21h58. Você mesma deu este aparelho ao investigador, então desconfia que seja ele brincando com o telefone.",
        stance: { trust: 20, suspicion: 70, fear: 35 },
        history: [
          { id: "lia-hel-1", from: "owner", time: "2 dias atrás · 22h14", text: "Helena, aqui é a Lia, da conferência da Linha Clara. Tenho uma coisa sobre o orçamento do porto. Não dá pra mandar por e-mail." },
          { id: "lia-hel-2", from: "npc", time: "2 dias atrás · 22h30", text: "Então não mande. Passe na redação amanhã depois das 21h e não comente com ninguém até eu ver." },
          { id: "lia-hel-3", from: "owner", time: "Dia 0 · 21h02", text: "Tô a caminho. Vou deixar um aparelho com você por segurança." },
          { id: "lia-hel-4", from: "npc", time: "Dia 0 · 21h04", text: "Entre pela lateral. Estou sozinha na sala." },
        ],
      },
    ],
    closedChats: [
      {
        id: "seu-ivo",
        name: "Seu Ivo (banca)",
        messages: [
          { id: "ivo-1", from: "npc", time: "4 dias atrás · 18h05", text: "Menina, você esqueceu a sombrinha aqui de novo. É a terceira. Vou começar a vender." },
          { id: "ivo-2", from: "owner", time: "4 dias atrás · 18h22", text: "Desconta do café, Seu Ivo!" },
          { id: "ivo-3", from: "npc", time: "Dia 0 · 18h40", text: "A Joana já pagou o seu de hoje. Vem antes da chuva." },
        ],
      },
    ],
    notes: [
      { title: "14-B", time: "Dia 0 · 18h20", body: "14-B não é galpão. É rua. É o Beco da Maré.\nPerguntar pra Jo o número da casa do tio dela.\nConferir se \"emigrado\" aparece em mais algum bloco." },
      { title: "Ônibus", time: "5 dias atrás", body: "Linha 04 passa 18h50 e 19h20.\nSe perder a de 19h20, a próxima só 20h05." },
      { title: "senhas", time: "2 meses atrás", body: "PARAR de guardar senha no bloco de notas. Sério, Lia." },
    ],
    log: [
      { time: "Dia 0 · 21h02", text: "Chamada feita para Helena Prado, 1 min 12 s" },
      { time: "Dia 0 · 21h31", text: "Wi-Fi conectado: JVOLTA-VISITANTE" },
      { time: "Dia 0 · 21h40", text: "Tela bloqueada pela última vez" },
      { time: "Dia 0 · 22h51", text: "Três chamadas perdidas de Jo" },
      { time: "Dia 0 · 23h47", text: "Aviso: @lia.vidal publicou de outro aparelho" },
      { time: "Dia 1 · 08h02", text: "Pareado com a estação da Sala 304" },
    ],
  },
  {
    id: "mauro_session",
    label: "Plantão-2",
    owner: "mauro",
    ownerName: "Mauro Costa",
    system: "Estação Linha Clara, TERM-04",
    access: "Sessão gravada no Clonador",
    lockedHint:
      "Consiga `sessao-plantao2.tok` em `srv-jan-stage.sb` e grave a sessão no Clonador.",
    description:
      "A sessão corporativa que Mauro deixou aberta. Para a prefeitura e para o posto, quem escreve daqui é a Linha Clara.",
    signal: "VLAN 10.14.2.19",
    contacts: [
      {
        character: "sergio",
        speakAs: "Mauro Costa, Plantão-2",
        relation:
          "Mauro é o supervisor da Linha Clara que confere seus cadastros. Um pedido dele com número de protocolo é rotina, e você quer se livrar rápido.",
        stance: { trust: 55, suspicion: 15, fear: 30 },
        history: [
          { id: "mau-ser-1", from: "owner", time: "6 dias atrás · 10h12", text: "Sérgio, a Maré Viva entrou na minha fila sem vistoria de endereço." },
          { id: "mau-ser-2", from: "npc", time: "6 dias atrás · 11h40", text: "Entrou com protocolo, saiu com protocolo. Se tem carimbo, pra mim existe." },
          { id: "mau-ser-3", from: "owner", time: "6 dias atrás · 11h43", text: "E quem pediu a urgência?" },
          { id: "mau-ser-4", from: "npc", time: "6 dias atrás · 14h02", text: "Gabinete da diretoria. Agora me deixa almoçar." },
        ],
      },
      {
        character: "otavio",
        speakAs: "Mauro Costa, Plantão-2",
        relation:
          "Mauro é o pai de Clara, sua paciente de 8 anos na fila de cirurgia. Você tem pena dele e culpa pelo que o sistema fez com a menina.",
        stance: { trust: 55, suspicion: 15, fear: 75 },
        history: [
          { id: "mau-ota-1", from: "owner", time: "4 dias atrás · 13h20", text: "Doutor, alguma previsão pra Clara?" },
          { id: "mau-ota-2", from: "npc", time: "4 dias atrás · 15h05", text: "Continua como prioridade. Semana que vem, se o sistema não inventar nada." },
          { id: "mau-ota-3", from: "owner", time: "Dia 0 · 22h21", text: "Doutor, o portal diz que ela está SUSPENSA. O que aconteceu?" },
          { id: "mau-ota-4", from: "npc", time: "Dia 0 · 22h26", text: "Não fui eu. Não ligue para o posto. Vou olhar." },
          { id: "mau-ota-5", from: "npc", time: "Dia 0 · 23h41", text: "Voltou. Não me pergunte como." },
        ],
      },
      {
        character: "joana",
        speakAs: "Mauro Costa, Plantão-2",
        relation:
          "Mauro é seu supervisor. Você usou a sessão dele às 22h48 para publicar a planilha e não quer que ele perceba.",
        stance: { trust: 35, suspicion: 45, fear: 60 },
        history: [
          { id: "mau-joa-1", from: "owner", time: "Dia 0 · 22h08", text: "Joana, vou ter que sair mais cedo. Fecha o terminal pra mim?" },
          { id: "mau-joa-2", from: "npc", time: "Dia 0 · 22h09", text: "De novo? Tá. Deixa logado que eu termino a conferência." },
          { id: "mau-joa-3", from: "npc", time: "Dia 1 · 06h12", text: "A nota saiu no teu nome. Vão te perguntar. Diz a verdade: que você não tava aqui." },
        ],
      },
      {
        character: "viana",
        speakAs: "Mauro Costa, Plantão-2",
        relation:
          "Mauro é um subordinado que você controla pela cirurgia da filha. Ele nunca questiona, só confirma ordens.",
        stance: { trust: 25, suspicion: 40, fear: 5 },
        history: [
          { id: "mau-via-1", from: "npc", time: "Dia 0 · 23h12", text: "Plantão-2, confirme a renovação do link da Nota 07." },
          { id: "mau-via-2", from: "owner", time: "Dia 0 · 23h15", text: "Renovado." },
          { id: "mau-via-3", from: "npc", time: "Dia 0 · 23h16", text: "Ótimo. O restante do turno segue como combinado." },
          { id: "mau-via-4", from: "owner", time: "Dia 1 · 06h50", text: "O senhor disse que era só o link." },
          { id: "mau-via-5", from: "npc", time: "Dia 1 · 07h30", text: "E foi. Descanse. Lembranças à Clara." },
        ],
      },
    ],
    closedChats: [
      {
        id: "ti-interno",
        name: "TI Interno",
        messages: [
          { id: "ti-1", from: "npc", time: "9 dias atrás · 09h00", text: "Lembrete: sessões abertas em TERM-04 devem ser encerradas no fim do turno." },
          { id: "ti-2", from: "npc", time: "2 dias atrás · 09h00", text: "Lembrete: sessões abertas em TERM-04 devem ser encerradas no fim do turno." },
        ],
      },
    ],
    notes: [
      { title: "Clara", time: "4 dias atrás", body: "Consulta quinta, 14h. Levar o exame antigo.\nEla quer o estojo azul, não o verde." },
      { title: "Passagem de turno", time: "Dia 0", body: "Nota 07 em conferência com a Vidal.\nJoana fecha o terminal.\nNão esquecer de deslogar." },
    ],
    log: [
      { time: "Dia 0 · 22h48", text: "TERM-04 publicou a Nota 07 (porto-07.ods, r4)" },
      { time: "Dia 0 · 23h14", text: "VPN 187.44.91.12 renovou o link da Nota 07" },
      { time: "Dia 0 · 23h32", text: "VPN 187.44.91.12 reiniciou CAM-CAIS-04" },
      { time: "Dia 1 · 06h48", text: "Sessão retomada pela VPN 187.44.91.12" },
    ],
  },
  {
    id: "corvo_burner",
    label: "Rádio de @corvo_mar",
    owner: "dario",
    ownerName: "Dário Braga",
    system: "Aparelho descartável, Relay Cais",
    access: "Chave gravada no Clonador",
    lockedHint:
      "Consiga `burner-corvo.key` em `srv-draga-09.sb` e grave a chave no Clonador.",
    description:
      "O descartável por onde Dário recebe ordens. Com a chave, dá para responder a Viana como Dário ou soltar uma ordem na ponte da draga.",
    battery: 23,
    signal: "Relay Cais",
    contacts: [
      {
        character: "dario",
        speakAs: "CV, pelo relay",
        savedAs: "Ponte da Maré-IX",
        relation:
          "O relay só transmite ordens de Carlos Viana (CV) para a ponte da draga. Você obedece se a ordem for curta, seca e fizer sentido com a varredura.",
        stance: { trust: 50, suspicion: 35, fear: 10 },
        history: [
          { id: "cor-dar-1", from: "owner", time: "Dia 1 · 02h20", text: "ORDEM CV: varrer a barra até clarear. Ela não foi longe." },
          { id: "cor-dar-2", from: "npc", time: "Dia 1 · 02h31", text: "Recebido. AIS apagado, motor baixo." },
          { id: "cor-dar-3", from: "npc", time: "Dia 1 · 04h50", text: "Nada na barra. Volto na próxima maré." },
        ],
      },
      {
        character: "viana",
        speakAs: "Dário Braga",
        savedAs: "CV",
        relation:
          "Dário é o homem que você paga para fazer pessoas sumirem. Ele escreve curto, sem saudação e sem explicar.",
        stance: { trust: 40, suspicion: 30, fear: 15 },
        history: [
          { id: "cor-via-1", from: "npc", time: "Dia 0 · 23h10", text: "Cais 4. Mulher, mochila escura. A câmera cai às 23h32." },
          { id: "cor-via-2", from: "owner", time: "Dia 0 · 23h11", text: "Quanto tempo?" },
          { id: "cor-via-3", from: "npc", time: "Dia 0 · 23h11", text: "Doze minutos." },
          { id: "cor-via-4", from: "owner", time: "Dia 1 · 00h05", text: "Uma moto bateu na van e levou a garota. Peguei o celular principal dela e subi a nota." },
          { id: "cor-via-5", from: "npc", time: "Dia 1 · 00h07", text: "Quem pilotava?" },
          { id: "cor-via-6", from: "owner", time: "Dia 1 · 00h08", text: "Não vi. Capacete." },
        ],
      },
      {
        character: "renato",
        speakAs: "Dário Braga",
        savedAs: "Renato lancha",
        relation:
          "Dário opera a draga da sua empresa e dá medo. Você quer distância dele e do que ele faz à noite.",
        stance: { trust: 20, suspicion: 30, fear: 75 },
        history: [
          { id: "cor-ren-1", from: "owner", time: "8 dias atrás · 19h02", text: "Diesel atrasado." },
          { id: "cor-ren-2", from: "npc", time: "8 dias atrás · 19h20", text: "Fala com o Carlos, eu só assino! E não me chama nesse número quando eu tô na marina." },
          { id: "cor-ren-3", from: "owner", time: "Dia 1 · 00h30", text: "Van amassou." },
          { id: "cor-ren-4", from: "npc", time: "Dia 1 · 09h15", text: "Conserta sem nota. Não quero saber como foi." },
        ],
      },
    ],
    closedChats: [],
    notes: [
      { title: "ROTA", time: "Dia 1", body: "AIS OFF 23H20\nBARRA MOTOR BAIXO\nFAROL VELHO: NADA" },
      { title: "OFICINA", time: "Dia 0", body: "SBX-4091\nPARACHOQUE TRAS.\nTINTA VERMELHA. TIRAR." },
    ],
    log: [
      { time: "Dia 0 · 23h10", text: "Despacho recebido de CV" },
      { time: "Dia 0 · 23h20", text: "Transponder da Maré-IX desligado" },
      { time: "Dia 0 · 23h45", text: "SBX-4091 no Anexo do Cais" },
      { time: "Dia 1 · 02h20", text: "Ordem de varredura repassada à ponte" },
    ],
  },
];

export type MailAlias = Readonly<{
  id: AliasId;
  name: string;
  address: string;
  recipients: readonly LineContact[];
}>;

export const mailAliasesCatalog: readonly MailAlias[] = [
  {
    id: "compliance",
    name: "Compliance Linha Clara",
    address: "compliance@linhaclara.sb",
    recipients: [
      {
        character: "sergio",
        speakAs: "Compliance da Linha Clara",
        relation:
          "O Compliance da Linha Clara é quem audita seus processos. Você obedece a qualquer coisa com cara de ofício e número de protocolo.",
        stance: { trust: 45, suspicion: 20, fear: 50 },
      },
      {
        character: "mauro",
        speakAs: "Compliance da Linha Clara",
        relation: "O Compliance pode demitir você e já sabe que sua conta aparece na Nota 07. Você responde com medo e formalidade.",
        stance: { trust: 20, suspicion: 35, fear: 85 },
      },
      {
        character: "renato",
        speakAs: "Compliance da Linha Clara",
        relation: "O Compliance da contratante pode travar os pagamentos da Maré Viva. Você tenta empurrar tudo para o seu cunhado.",
        stance: { trust: 30, suspicion: 35, fear: 60 },
      },
    ],
  },
  {
    id: "cviana",
    name: "Carlos Viana",
    address: "cviana@linhaclara.sb",
    recipients: [
      {
        character: "dario",
        speakAs: "Carlos Viana",
        relation:
          "Viana paga você, mas quase sempre manda ordem pelo relay. E-mail dele é incomum: obedeça só se for curto e bater com a varredura.",
        stance: { trust: 35, suspicion: 50, fear: 10 },
      },
      {
        character: "helena",
        speakAs: "Carlos Viana",
        relation:
          "Viana sustenta o jornal com R$ 480 mil por ano. Vocês combinam tudo por e-mail e você tenta não deixar nada explícito por escrito.",
        stance: { trust: 55, suspicion: 25, fear: 45 },
      },
      {
        character: "otavio",
        speakAs: "Carlos Viana",
        relation: "Viana obrigou você a apagar 14 mortos em 2021. Uma mensagem dele dá pavor, e você responde o mínimo.",
        stance: { trust: 10, suspicion: 25, fear: 95 },
      },
      {
        character: "renato",
        speakAs: "Carlos Viana",
        relation: "Viana é seu cunhado e manda em tudo que você assina. Você fala demais com ele e morre de medo de irritá-lo.",
        stance: { trust: 60, suspicion: 20, fear: 60 },
      },
    ],
  },
  {
    id: "helena",
    name: "Helena Prado",
    address: "helena.prado@jornaldavolta.sb",
    recipients: [
      {
        character: "viana",
        speakAs: "Helena Prado",
        relation:
          "Helena repassa a você o que o investigador descobre, em troca do patrocínio. Você espera relatórios dela, não perguntas.",
        stance: { trust: 45, suspicion: 35, fear: 5 },
      },
      {
        character: "nina",
        speakAs: "Helena Prado",
        relation: "Você não confia em Helena: o jornal dela trocou a cobertura da enchente por anúncio do porto.",
        stance: { trust: 20, suspicion: 60, fear: 20 },
      },
      {
        character: "tereza",
        speakAs: "Helena Prado",
        relation: "O jornal de Helena nunca publicou o nome do seu filho. Você responde com educação e mágoa.",
        stance: { trust: 25, suspicion: 45, fear: 20 },
      },
    ],
  },
  {
    id: "moreau",
    name: "Laurent Moreau",
    address: "l.moreau@geneva-yacht.sb",
    recipients: [
      {
        character: "renato",
        speakAs: "Laurent Moreau, corretor de iates em Genebra",
        relation: "Um corretor suíço que você não conhece quer comprar sua lancha SB-409. Você está lisonjeado e quer impressionar.",
        stance: { trust: 45, suspicion: 30, fear: 15 },
      },
    ],
  },
  {
    id: "promotoria",
    name: "Promotoria Portuária",
    address: "despacho@mp-porto.sb",
    recipients: [
      {
        character: "viana",
        speakAs: "Assessoria do Ministério Público Portuário",
        relation: "A promotoria nunca escreve direto para você, sempre passa pelo seu advogado. Isso é estranho, mas perigoso demais para ignorar.",
        stance: { trust: 10, suspicion: 55, fear: 35 },
      },
      {
        character: "sergio",
        speakAs: "Assessoria do Ministério Público Portuário",
        relation: "Uma intimação da promotoria é o seu maior pesadelo. Você quer mostrar que só cumpriu ordens.",
        stance: { trust: 25, suspicion: 35, fear: 75 },
      },
    ],
  },
];

export const remoteDeviceMap = Object.fromEntries(
  remoteDevicesCatalog.map((d) => [d.id, d]),
) as Record<RemoteDeviceId, RemoteDevice>;

export const mailLine = (id: AliasId): LineId => `mail:${id}`;
export const aliasOf = (line: LineId) =>
  mailAliasesCatalog.find((a) => mailLine(a.id) === line);
export const deviceOf = (line: LineId) => remoteDevicesCatalog.find((d) => d.id === line);

export function isLineId(value: unknown): value is LineId {
  return (
    value === "detetive" ||
    remoteDevicesCatalog.some((d) => d.id === value) ||
    mailAliasesCatalog.some((a) => mailLine(a.id) === value)
  );
}

export function lineContact(line: LineId, character: CharacterId): LineContact | undefined {
  return (deviceOf(line)?.contacts ?? aliasOf(line)?.recipients)?.find(
    (c) => c.character === character,
  );
}

export const threadKey = (line: LineId, character: CharacterId) => `${line}/${character}`;

export function parseThreadKey(key: string): { line: LineId; character: CharacterId } | null {
  const [line, character, extra] = key.split("/");
  if (extra !== undefined || !isLineId(line) || !Object.hasOwn(characterMap, character)) return null;
  const id = character as CharacterId;
  return line === "detetive" || lineContact(line, id) ? { line, character: id } : null;
}

export function lineLabel(line: LineId): string {
  return deviceOf(line)?.label ?? aliasOf(line)?.address ?? "Sua estação";
}
