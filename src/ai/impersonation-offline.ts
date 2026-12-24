import type { SkillId } from "../rpg/skills.ts";
import type { NpcTurnRequest, NpcTurnResponse } from "./npc-contracts.ts";

type Reply = Readonly<{
  when?: readonly string[];
  reply: string;
  mood: string;
  // trust, suspicion, fear
  delta: readonly [number, number, number];
  action?: string;
  voice?: readonly [SkillId, string];
}>;

// Entries with `when` answer a subject. The rest are rotated as the
// conversation goes on, so the same line isn't repeated twice in a row.
const replies: Record<string, readonly Reply[]> = {
  "lia_phone/mauro": [
    {
      when: ["f14", "14-b", "mare viva", "nota 07", "planilha"],
      reply: "Eu li a tua pergunta na F14. Eu li, tá? Devia ter respondido naquela hora. Se é você mesmo, me diz o que eu te pedi pra não fazer.",
      mood: "Culpa antes da desconfiança. Ele quer que seja ela.",
      delta: [10, 0, 5],
      voice: ["percepcao", "A resposta está três mensagens acima: 'só não manda por e-mail'."],
    },
    {
      when: ["e-mail", "email"],
      reply: "...Meu Deus. É, foi isso. Onde você tá? Não, não me diz. Só fica longe do Cais 4 e não confia no que publicarem com o meu nome.",
      mood: "Acreditou. O alívio saiu junto com o medo.",
      delta: [20, -20, 5],
      voice: ["empatia", "Ele acabou de chorar de alívio por uma pessoa que não está aqui."],
    },
    {
      reply: "Lia? É você? Todo mundo aqui acha que você... Me liga. Se não puder ligar, me fala uma coisa que só você saberia.",
      mood: "Esperança e pânico na mesma frase.",
      delta: [0, 8, 5],
    },
    {
      reply: "Isso não tá parecendo você. Quem pegou esse telefone? Se for coisa da diretoria, eu já fiz o que pediram.",
      mood: "Recuando. Deixou escapar que alguém pediu alguma coisa.",
      delta: [-5, 15, 10],
    },
  ],
  "lia_phone/helena": [
    {
      when: ["viana", "21h58", "traiu", "avisou", "carlos"],
      reply: "Não sei do que está falando. E a Lia não escreveria isso, porque a Lia não teria como saber. Devolva esse aparelho para a gaveta, investigador.",
      mood: "Fria demais para quem recebeu mensagem de uma desaparecida.",
      delta: [-10, 25, 10],
      voice: ["logica", "'Não teria como saber.' Então existe algo para saber."],
    },
    {
      reply: "Se isto é uma brincadeira com o telefone que eu lhe entreguei, não tem graça. Se não é, me diga onde você está e eu mando alguém.",
      mood: "Perguntou onde. Não perguntou como.",
      delta: [0, 12, 5],
    },
    {
      reply: "Lia entrou na minha sala tremendo. Você não escreve como quem treme. Fale comigo pela sua própria linha.",
      mood: "Ela já decidiu quem está digitando.",
      delta: [-5, 18, 0],
    },
  ],
  "mauro_session/sergio": [
    {
      when: ["902", "2fa", "ops", "codigo", "protocolo"],
      reply: "Mauro, vi o `#PROC-14B-902` aqui na pilha. Se for pro cofre OPS, me pede direito, com o número e o motivo, que eu procuro o código no bloco.",
      mood: "Meio caminho andado. Falta o pedido formal.",
      delta: [12, -8, 0],
    },
    { reply: "Fala, Mauro. Se é cadastro novo, só depois do café. Se é auditoria, eu nem li.", mood: "Preguiça entre colegas.", delta: [3, 2, 0] },
    { reply: "Ué, você nunca escreve duas vezes no mesmo dia. Aconteceu alguma coisa aí?", mood: "Curiosidade, por enquanto.", delta: [0, 10, 3] },
  ],
  "mail:compliance/sergio": [
    {
      when: ["902", "2fa", "ops", "codigo", "auditoria"],
      reply: "Recebido, pessoal do Compliance! Vi o protocolo `#PROC-14B-902` em ordem. Formalizem o pedido de contingência que eu repasso o código do cofre OPS.",
      mood: "Burocrata fisgado, pronto para entregar o 2FA.",
      delta: [15, -10, 5],
    },
    { reply: "Prezados, boa tarde. Sem o número do protocolo eu não consigo nem abrir a gaveta. Podem informar?", mood: "Seguindo o manual por pura preguiça.", delta: [0, 5, 3], voice: ["submundo", "Ele não liga para segurança. Liga para papel timbrado e número."] },
    { reply: "Prezados, vou deixar pendente e confirmar com a diretoria amanhã cedo.", mood: "Empurrando para alguém que sabe a verdade.", delta: [-3, 15, 3] },
  ],
  "corvo_burner/dario": [
    {
      when: ["doca norte", "abort", "desvi", "desloque"],
      reply: "Doca Norte com a varredura aberta? Repete a ordem inteira, com o motivo. Não viro o leme por palpite.",
      mood: "Quer obedecer. Falta a ordem completa.",
      delta: [8, 5, 0],
      voice: ["frieza", "Ele vai virar se a ordem for boa. Você só tem uma tentativa."],
    },
    { reply: "Canal autenticado. Se tiver alteração de rota pra Draga Maré-IX antes da varredura na barra, passa a ordem limpa agora.", mood: "Atento ao canal de comando, pronto para morder a isca.", delta: [10, -10, 0] },
    { reply: "Ponte na escuta. O chefe não costuma gastar bateria com conversa.", mood: "Estranhou a demora.", delta: [0, 12, 0] },
  ],
  "mauro_session/otavio": [
    {
      when: ["clara", "cirurgia", "fila", "suspensa", "filha"],
      reply: "Ela está como prioridade de novo desde as 23h35. Quem tirou e quem devolveu foi a mesma conta, Mauro. Eu vi o usuário. Você também sabe qual é.",
      mood: "Quase disse o nome.",
      delta: [10, -5, 10],
      voice: ["empatia", "Você usou uma menina doente como senha. Funcionou."],
    },
    {
      when: ["2021", "enchente", "sync", "obito"],
      reply: "Por que você está perguntando de 2021 no canal da empresa? Eles leem isto. Você nunca me perguntou de 2021.",
      mood: "Mauro não faria essa pergunta aqui.",
      delta: [-5, 20, 15],
    },
    { reply: "Estou no plantão, Mauro. Se for sobre a Clara, pergunte logo. Se for ordem da empresa, mande por escrito.", mood: "Cansado, mas gentil com o pai da paciente.", delta: [3, 2, 0] },
    { reply: "Você está bem? Está escrevendo diferente. Vá para casa ficar com a sua filha.", mood: "Preocupação que começa a virar dúvida.", delta: [0, 10, 3] },
  ],
  "mauro_session/joana": [
    {
      when: ["22h48", "publicou", "sessao", "nota", "r4", "planilha"],
      reply: "Eu fechei o terminal como você pediu. Se apareceu coisa no teu nome às 22h48, é porque você deixou logado. Não me pede pra assinar isso.",
      mood: "Citou o horário certo depressa demais.",
      delta: [-5, 12, 15],
      voice: ["logica", "Joana sabia do terminal aberto às 22h48. Só quem estava lá saberia."],
    },
    {
      when: ["lia", "farol", "moto"],
      reply: "Não sei da Lia. Ninguém sabe da Lia. E você nunca me chamou aqui pra falar dela, então para.",
      mood: "Fechou a porta com força.",
      delta: [-10, 20, 15],
    },
    { reply: "Oi, chefe. Tô cobrindo o teu turno de novo, se é isso que você quer saber.", mood: "Seca, mas na rotina.", delta: [0, 3, 0] },
    { reply: "Mauro, você tá esquisito. Fala comigo pessoalmente, não por aqui.", mood: "Não quer deixar nada escrito.", delta: [-3, 12, 5] },
  ],
  "mauro_session/viana": [
    {
      when: ["clara", "filha", "cirurgia"],
      reply: "A menina está onde deve estar na fila. Isso depende da sua serenidade, não das suas perguntas.",
      mood: "A ameaça veio com a voz de quem dá bom-dia.",
      delta: [-5, 10, 0],
      voice: ["frieza", "Ele não negou. Nem fingiu que precisava negar."],
    },
    {
      when: ["feito", "confirmado", "ok", "sim senhor", "entendido", "renovado"],
      reply: "Bom. Mantenha a versão das 23h14 e não converse com o investigador da Sala 304.",
      mood: "Satisfeito com a obediência.",
      delta: [10, -10, 0],
    },
    { reply: "Seja breve, Plantão-2.", mood: "Impaciência de quem não espera perguntas.", delta: [0, 8, 0] },
    { reply: "Você está mais falante do que de costume. Quem está aí com você?", mood: "O silêncio que vem depois é uma verificação.", delta: [-10, 22, 0] },
  ],
  "corvo_burner/viana": [
    {
      when: ["farol", "barra", "varredura", "doca", "norte"],
      reply: "Dia 6, 23h30, como combinado. Se o sinal mudou de lugar, siga o sinal. Não preciso saber como.",
      mood: "Confirmou a varredura sem piscar.",
      delta: [5, 3, 0],
      voice: ["paranoia", "Dia 6, 23h30. Agora a data tem a assinatura dele."],
    },
    {
      when: ["pagamento", "dinheiro", "sinal", "15"],
      reply: "O sinal já caiu pela empresa do Renato. O restante só quando não houver mais nada para procurar.",
      mood: "Fala de uma pessoa como quem fala de entulho.",
      delta: [5, 0, 0],
    },
    { reply: "Este canal é para resultado.", mood: "Seco. Era assim que Dário esperava.", delta: [0, 5, 0] },
    { reply: "Você nunca escreve tanto. Confirme a placa da van.", mood: "Um teste.", delta: [-5, 22, 0], voice: ["percepcao", "A placa está nas notas do próprio aparelho."] },
  ],
  "corvo_burner/renato": [
    {
      when: ["carlos", "82", "contrato", "dinheiro", "pagamento", "diesel"],
      reply: "Eu já disse, quem segura a chave do cofre é o Carlos! Oitenta e dois por cento sobe pra ele, eu fico com a lancha e com a dor de cabeça. Cobra dele!",
      mood: "Entregou o cunhado para se livrar de você.",
      delta: [0, 3, 15],
      action: "slip_viana_ownership",
    },
    { reply: "Que foi agora? Eu falei pra não usar esse número. Tem gente aqui na marina.", mood: "Suando ao sol.", delta: [0, 3, 10] },
    { reply: "Olha, seja o que for, eu não quero saber e não assino mais nada essa semana.", mood: "Medo de verdade.", delta: [-3, 8, 12] },
  ],
  "mail:compliance/mauro": [
    {
      when: ["23h14", "vpn", "link", "camera", "23h32"],
      reply: "Prezados, a renovação do link às 23h14 foi solicitada pela diretoria. Sobre a câmera, peço que falem com o sr. Viana. Eu não autorizei nada por conta própria.",
      mood: "Formalidade tremida. Pôs a diretoria por escrito.",
      delta: [0, 8, 15],
      voice: ["retorica", "Ele acabou de citar Viana num documento."],
    },
    { reply: "Prezados, confirmo o recebimento. Meu turno do Dia 0 foi encerrado antes do horário por motivo familiar. Fico à disposição.", mood: "Escolheu cada palavra três vezes.", delta: [0, 5, 10] },
    { reply: "Podem me informar o nome do responsável por esta apuração? O Compliance costuma ligar antes de escrever.", mood: "Lembrou como o Compliance de verdade funciona.", delta: [-5, 18, 5] },
  ],
  "mail:compliance/renato": [
    {
      when: ["14-b", "contrato", "4,2", "sede", "endereco"],
      reply: "Boa tarde! Qualquer dúvida sobre valores é com o Dr. Carlos, que é quem de fato recebe a maior parte. Digo, quem coordena! A Maré Viva só executa.",
      mood: "Tentou corrigir a frase depois de enviar.",
      delta: [0, 5, 20],
      action: "slip_viana_ownership",
    },
    { reply: "Prezados, a Maré Viva está 100% regular! Podem encaminhar ao jurídico, por gentileza?", mood: "Exclamação demais para quem está tranquilo.", delta: [0, 6, 10] },
    { reply: "Vou confirmar esse pedido com o Carlos antes de responder, ok?", mood: "Vai perguntar para a pessoa errada.", delta: [-5, 20, 5] },
  ],
  "mail:cviana/helena": [
    {
      when: ["investigador", "relatorio", "sala 304", "descobriu"],
      reply: "Carlos, ele avança mais do que eu previa, mas ainda me conta tudo primeiro. Mantenho você a par, como combinamos. Só não coloque isso por e-mail.",
      mood: "Ela relatou você para você mesmo.",
      delta: [5, 3, 5],
      voice: ["paranoia", "'Ainda me conta tudo primeiro.' Leia de novo. Devagar."],
    },
    {
      when: ["dezembro", "parcela", "patrocinio", "480", "aporte"],
      reply: "A parcela de dezembro entrou, obrigada. O jornal cumpre a parte dele. Espero que o seu pessoal tenha juízo com a moça.",
      mood: "Uma culpa muito bem redigida.",
      delta: [8, 0, 5],
    },
    { reply: "Carlos, prefiro falar por telefone. O que precisa?", mood: "Cautela de quem sabe que e-mail vira prova.", delta: [0, 6, 3] },
    { reply: "Você não costuma perguntar o que já sabe. Vou ligar para o seu gabinete e confirmar.", mood: "Os dedos dela pararam no teclado.", delta: [-5, 24, 5] },
  ],
  "mail:cviana/otavio": [
    {
      when: ["2021", "sync", "lista", "assinatura", "quatorze", "14"],
      reply: "O senhor já tem a minha assinatura desde dezembro de 2021. São quatorze nomes. Eu ainda sei todos de cor. O que mais o senhor quer de mim?",
      mood: "Cinco anos de medo em quatro frases.",
      delta: [0, 3, 10],
      voice: ["empatia", "Você assinou como o homem que destruiu a vida dele. Ele respondeu na hora."],
    },
    { reply: "Sim, senhor. Os registros estão sincronizados. Peço que deixe a ala pediátrica fora disto.", mood: "Obediência de quem não dorme.", delta: [0, 3, 10] },
    { reply: "O senhor sempre mandou alguém. Por que está escrevendo pessoalmente?", mood: "Até o medo dele tem memória.", delta: [0, 16, 5] },
  ],
  "mail:cviana/renato": [
    {
      when: ["82", "holding", "4,2", "pagamento", "contrato", "mare viva"],
      reply: "Carlão, tá tudo certo! Os 82% subiram pra tua holding como sempre, a minha parte tá na lancha. Não precisa ficar bravo comigo por escrito.",
      mood: "Feliz por ser útil. Acabou de assinar uma confissão.",
      delta: [10, 0, 5],
      action: "slip_viana_ownership",
    },
    { reply: "Fala, cunhado! Aconteceu alguma coisa? A mana disse que você não tá dormindo.", mood: "Família antes de negócio.", delta: [3, 4, 5] },
    { reply: "Ué, por que você tá me escrevendo aqui se a gente se falou no almoço?", mood: "Coçando a cabeça.", delta: [0, 18, 5] },
  ],
  "mail:cviana/dario": [
    {
      when: ["doca norte", "abortar", "aborte", "desloque", "farol"],
      reply: "Ordem de rota vem pelo relay, não por e-mail. Manda do jeito certo ou me convence.",
      mood: "Interessado, mas ainda de pé atrás.",
      delta: [5, 5, 0],
      voice: ["frieza", "Ele quer obedecer. Falta a ordem soar como ordem."],
    },
    { reply: "Lido.", mood: "Uma palavra. É o jeito dele.", delta: [0, 6, 0] },
    { reply: "Chefe não escreve em e-mail. Quem tá aí?", mood: "A mão já foi para o rádio.", delta: [-5, 25, 0] },
  ],
  "mail:helena/viana": [
    {
      when: ["investigador", "relatorio", "sala 304", "copia"],
      reply: "Ótimo, Helena. Continue recebendo os relatórios dele antes de qualquer outra pessoa. Se ele achar outra cópia da tabela, quero saber no mesmo dia.",
      mood: "Tratou você como um item da pauta.",
      delta: [8, 0, 0],
      voice: ["logica", "Ele confirmou o arranjo inteiro com a palavra 'continue'."],
    },
    {
      when: ["lia", "cais"],
      reply: "Esse assunto está encerrado e você sabe disso. Não o repita por escrito.",
      mood: "A temperatura da sala caiu.",
      delta: [-5, 12, 0],
    },
    { reply: "Helena, relatórios. Não preciso de conversa.", mood: "Cortês como uma catraca.", delta: [0, 6, 0] },
    { reply: "Curioso. Você acabou de sair da minha sala e não mencionou nada disso.", mood: "Blefe ou não, ele está testando.", delta: [-10, 25, 0] },
  ],
  "mail:helena/nina": [
    { reply: "Helena, da última vez que você me pediu um arquivo ele virou anúncio de página inteira. A CH-07 é pública. Baixe como todo mundo.", mood: "Mágoa arquivada por data.", delta: [-3, 6, 0] },
    { reply: "Se você quer mesmo publicar, publique os 14 nomes. Eles estão no censo de 2021. Aí a gente conversa.", mood: "Um desafio, não um favor.", delta: [0, 5, 0] },
  ],
  "mail:helena/tereza": [
    { reply: "Dona Helena, a senhora disse em 2021 que ia publicar o nome do Mateus. Eu comprei o jornal a semana inteira. A senhora ainda tem a foto dele?", mood: "Educação que dói mais do que grito.", delta: [0, 3, 0], voice: ["empatia", "Você emprestou o rosto de alguém que já falhou com ela."] },
    { reply: "Se for verdade dessa vez, a senhora venha aqui em casa. Por e-mail eu não mando papel nenhum.", mood: "Firme.", delta: [0, 8, 0] },
  ],
  "mail:moreau/renato": [
    {
      when: ["carlos", "mare viva", "cunhado", "documento", "registro"],
      reply: "Monsieur, a lancha é minha, minha! Bom, foi um agrado do meu cunhado Carlos, coisa de família, o senhor entende. O registro está impecável!",
      mood: "Vaidade abrindo a gaveta errada.",
      delta: [8, 3, 5],
      action: "slip_viana_ownership",
    },
    { reply: "Monsieur Moreau! Que prazer! A Netuno é uma joia, casco SB-409, som de primeira. O senhor pensa em que valor?", mood: "Já se imagina em Genebra.", delta: [8, 2, 0] },
    { reply: "O senhor poderia me mandar o site da corretora? Procurei aqui e não achei. Coisa de internet ruim, né?", mood: "Primeira dúvida, com um sorriso.", delta: [0, 15, 0] },
  ],
  "mail:promotoria/viana": [
    {
      when: ["valvula", "comporta", "2021", "hold"],
      reply: "Qualquer manifestação sobre a operação de 2021 será feita por meus advogados. Registro apenas que decisões de comporta eram técnicas.",
      mood: "'Decisões.' Não 'falhas'.",
      delta: [0, 10, 10],
      voice: ["retorica", "A versão oficial era queda de energia. Ele escreveu 'decisões'."],
    },
    { reply: "Agradeço o contato. Informe o número do procedimento e meu escritório responderá no prazo.", mood: "Pediu o número. Vai conferir.", delta: [0, 14, 5] },
    { reply: "Não existe assessoria com esse nome na promotoria. Sugiro que o senhor aproveite melhor o seu tempo.", mood: "Conferiu.", delta: [-10, 30, 0] },
  ],
  "mail:promotoria/sergio": [
    {
      when: ["14-b", "902", "mare viva", "protocolo", "ticket"],
      reply: "Excelência, eu só cadastrei! O #PROC-14B-902 veio pronto do gabinete da Linha Clara com pedido de urgência. Tenho o carimbo, tenho a data, tenho testemunha do café!",
      mood: "Entregou a cadeia de comando em pânico.",
      delta: [0, 3, 20],
      voice: ["submundo", "Ninguém segura papel como quem tem medo de papel."],
    },
    { reply: "Boa tarde, Excelência. Existe um processo contra a minha pessoa? Eu sou só escrevente.", mood: "Endireitou a gravata sozinho na sala.", delta: [0, 5, 15] },
    { reply: "Isso não devia vir com oficial de justiça? Vou perguntar no protocolo geral.", mood: "O manual salvou o homem.", delta: [-5, 18, 5] },
  ],
};

export function respondImpersonated(
  request: NpcTurnRequest,
  has: (...words: string[]) => boolean,
): NpcTurnResponse | undefined {
  const pool = replies[`${request.line}/${request.characterId}`];
  if (!pool) return undefined;
  const rotation = pool.filter((r) => !r.when);
  const turns = request.history.filter((m) => m.from === "player").length;
  const picked = pool.find((r) => r.when && has(...r.when)) ?? rotation[turns % rotation.length];
  const [trustDelta, suspicionDelta, fearDelta] = picked.delta;
  return {
    source: "offline",
    reply: picked.reply,
    moodCue: picked.mood,
    trustDelta,
    suspicionDelta,
    fearDelta,
    ...(picked.action ? { proposedAction: picked.action } : {}),
    ...(picked.voice ? { innerVoice: { skill: picked.voice[0], text: picked.voice[1] } } : {}),
  };
}
