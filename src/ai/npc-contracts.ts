import type { CharacterId, DeviceId, Phase } from "../case/types.ts";
import { characterMap } from "../case/characters.ts";
import type { ArchetypeId, RollResult, SkillId } from "../rpg/skills.ts";

export type NpcTurnRequest = Readonly<{
  characterId: CharacterId;
  deviceId: DeviceId;
  archetype?: ArchetypeId;
  spoofedSender?: string;
  playerMessage: string;
  attachedClues: readonly string[];
  day: number;
  phase: Phase;
  trust: number;
  suspicion: number;
  fear: number;
  roll?: RollResult;
  history: readonly Readonly<{ from: string; text: string }>[];
}>;

export type NpcTurnResponse = Readonly<{
  source: "offline" | "openrouter";
  reply: string;
  moodCue: string;
  innerVoice?: Readonly<{ skill: SkillId; text: string }>;
  proposedAction?: string;
  trustDelta: number;
  suspicionDelta: number;
  fearDelta: number;
  fallback?: "unavailable" | "invalid-output";
}>;

export interface NpcEngine {
  respond(request: NpcTurnRequest): Promise<NpcTurnResponse>;
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * Rich, handcrafted deterministic fallback engine for free-text emails, chats,
 * impersonations, and 2d6 roll reactions when OpenRouter is not configured or offline.
 */
export function respondOffline(request: NpcTurnRequest): NpcTurnResponse {
  const npc = characterMap[request.characterId];
  const q = norm(request.playerMessage);
  const clues = new Set(request.attachedClues);
  const has = (...words: string[]) => words.some((w) => q.includes(norm(w)));
  const isSpoof = !!request.spoofedSender;

  // If a roll was attached, let roll result guide the emotional reaction
  if (request.roll) {
    const r = request.roll;
    if (r.outcome === "critico") {
      return {
        source: "offline",
        reply: `${npc.name.split(" ")[0]} hesita por dois segundos — sua abordagem acertou exatamente o ponto fraco. "Você sabe detalhes demais... escuta, não espalha meu nome."`,
        moodCue: "Acerto crítico (6+6) — guarda completamente derrubada.",
        innerVoice: {
          skill: r.skill,
          text: "Duplo seis. Em Santa Bruma, a sorte só sorri assim quando alguém está prestes a falar mais do que devia.",
        },
        trustDelta: 20,
        suspicionDelta: -10,
        fearDelta: 10,
      };
    }
    if (r.outcome === "desastre") {
      return {
        source: "offline",
        reply: "Isso soou completamente falso. Acho melhor encerrarmos essa conversa por aqui.",
        moodCue: "Olhos de cobra (1+1) — escorregão desastroso.",
        innerVoice: {
          skill: "paranoia",
          text: "Duplo um. Você praticamente gritou que está blefando. Tente contornar por outro servidor ou outra fonte.",
        },
        trustDelta: -20,
        suspicionDelta: 25,
        fearDelta: 0,
      };
    }
  }

  switch (request.characterId) {
    case "helena": {
      if (has("21h58", "viana", "traicao", "imap", "patrocinio", "porto sul") || clues.has("helena_betrayal")) {
        return {
          source: "offline",
          reply: "Acho que você está misturando relações comerciais do jornal com teoria da conspiração. Se tem algo concreto sobre Lia, mande — mas cuidado com acusações sem lastro.",
          moodCue: "Tensão seca — ela mudou o tom na hora em que você citou Viana.",
          innerVoice: {
            skill: "paranoia",
            text: "Olha a pressa dela em encerrar o assunto. Ela sabe que você chegou perto do servidor `mail.jornaldavolta.sb`.",
          },
          proposedAction: "warn_viana",
          trustDelta: -15,
          suspicionDelta: 20,
          fearDelta: 10,
        };
      }
      if (has("farol", "viva", "lia") && clues.has("lia_sos_decoded")) {
        return {
          source: "offline",
          reply: "Lia está viva?! Onde exatamente no Farol? Me passa as coordenadas agora para eu mandar equipe — e já libero o bônus na sua conta!",
          moodCue: "Ávida demais — ela quer a localização exata mais do que a prova.",
          innerVoice: {
            skill: "paranoia",
            text: "NÃO DÊ AS COORDENADAS. Nenhuma editora pergunta 'onde exatamente' antes de perguntar se a fonte está bem.",
          },
          proposedAction: "warn_viana",
          trustDelta: 5,
          suspicionDelta: 15,
          fearDelta: 0,
        };
      }
      if (has("bonus", "adiantamento", "dinheiro", "pagar", "ch-07", "inocente") || clues.has("copia_ch07")) {
        return {
          source: "offline",
          reply: "Ótimo — provar que `porto-07` já estava no ar às 22h53 já derruba a versão das 23h14. Mantenha esse ritmo e me avise se descobrir quem realmente está por trás do `Lote 14-B`.",
          moodCue: "Profissional e calculista — anotando cada passo seu.",
          proposedAction: "pay_advance",
          trustDelta: 10,
          suspicionDelta: 5,
          fearDelta: 0,
        };
      }
      return {
        source: "offline",
        reply: "O fechamento é no Dia 7 à meia-noite. Confira o celular reserva de Lia, cruze os arquivos da Estação Local com o Arquivo da Chuva e me informe assim que tiver algo sólido.",
        moodCue: "Impaciente com o prazo da redação.",
        trustDelta: 2,
        suspicionDelta: 0,
        fearDelta: 0,
      };
    }

    case "joana": {
      if (request.deviceId === "lia_phone") {
        if (has("seu ivo", "linha 04", "jonas", "cafe")) {
          return {
            source: "offline",
            reply: "Peraí... você conhece a Banca do Seu Ivo e sabe do meu tio Jonas. Mesmo que não seja a Lia digitando, você não caiu aqui por acaso. Fala direito comigo agora — quem é você de verdade?",
            moodCue: "Respiração suspensa — a guarda baixou um pouco.",
            innerVoice: {
              skill: "empatia",
              text: "Ela está por um fio de confiar ou desligar para sempre. Escolha bem se vai continuar no disfarce ou abrir o peito.",
            },
            trustDelta: 15,
            suspicionDelta: -10,
            fearDelta: -5,
          };
        }
        return {
          source: "offline",
          reply: "Se você é mesmo a Lia, onde a gente toma café antes de pegar o ônibus do turno? Não vou falar nada enquanto não tiver certeza!",
          moodCue: "Em alerta máximo — testando sua identidade.",
          innerVoice: {
            skill: "percepcao",
            text: "Ela está testando memória cotidiana. Releia as mensagens antigas no celular emprestado com calma.",
          },
          trustDelta: -5,
          suspicionDelta: 10,
          fearDelta: 5,
        };
      }
      if (has("marebaixa", "22h48", "term-04", "farol", "jonas", "2021")) {
        return {
          source: "offline",
          reply: "Fala baixo! Você achou coisas demais pra um estranho. Se quer que eu diga mais alguma palavra, me prova que você não está aqui a mando de quem pagou o silêncio da Baixada.",
          moodCue: "Nervosa, mas enxergando um possível aliado.",
          trustDelta: 10,
          suspicionDelta: -5,
          fearDelta: 5,
        };
      }
      return {
        source: "offline",
        reply: "Eu só conferia as notas da noite. Não tenho nada pra dizer a estranhos — se quiser falar de verdade, mostra que sabe o que fizeram na Baixada.",
        moodCue: "Ríspida e defensiva.",
        trustDelta: 0,
        suspicionDelta: 5,
        fearDelta: 5,
      };
    }

    case "mauro": {
      if (has("clara", "filha", "cirurgia", "posto", "chantagem", "22h18") || clues.has("mauro_blackmail")) {
        return {
          source: "offline",
          reply: "Como você sabe da minha filha?! ...Eu não tive escolha! Se eles souberem que estou falando com você, tiram ela da fila outra vez. Me diz o que você tem em mãos antes de me pedir qualquer nome.",
          moodCue: "Mãos tremendo — a máscara dele rachou ao ouvir o nome da filha.",
          innerVoice: {
            skill: "empatia",
            text: "Você acertou a ferida aberta. Ele está a um passo de ceder se você fechar o cerco ou prometer proteção.",
          },
          trustDelta: 15,
          suspicionDelta: -10,
          fearDelta: 20,
        };
      }
      if (has("barca", "22h38", "22h52", "14", "relogio", "camera", "cais 4")) {
        return {
          source: "offline",
          reply: "O cartão TC-8841 é meu, sim, eu peguei a barca 22h40 pra casa! Se o Portão B marcou 22h52 o problema é do terminal, não meu! Para de cavar isso antes que sobre pra você também.",
          moodCue: "Suando frio — acabou de confirmar o número do cartão TC-8841.",
          proposedAction: "reveal_ferry_card",
          trustDelta: 5,
          suspicionDelta: 10,
          fearDelta: 15,
        };
      }
      return {
        source: "offline",
        reply: "Já falei tudo que podia. O nome da Lia estava na revisão das 22h36 e o link saiu às 23h14. Procure a assessoria da Linha Clara.",
        moodCue: "Resposta ensaiada de cor.",
        trustDelta: 0,
        suspicionDelta: 5,
        fearDelta: 0,
      };
    }

    case "nina": {
      if (has("staging", "servidor", "config", "senha", "2021", "baixada", "tabela_zero")) {
        return {
          source: "offline",
          reply: "Se você já chegou em `tabela_zero`, então vale o risco: dê uma olhada no nosso acervo em `chuva-node.sb`. Os catorze nomes de 2021 e um espelho antigo de homologação ficaram preservados ali antes do Janela reescrever tudo.",
          moodCue: "Determinada — abriu o arquivo de 2021 para você.",
          proposedAction: "reveal_staging_hint",
          trustDelta: 15,
          suspicionDelta: -10,
          fearDelta: 0,
        };
      }
      return {
        source: "offline",
        reply: "A cópia das 22h53 está íntegra em `chuva-node.sb`. Compare linha por linha com o que está publicado hoje no portal da prefeitura.",
        moodCue: "Firme e colaborativa.",
        trustDelta: 5,
        suspicionDelta: 0,
        fearDelta: 0,
      };
    }

    case "sergio": {
      if ((isSpoof || request.deviceId === "mauro_session") && has("proc-14b-902", "compliance", "auditoria", "2fa", "ops", "codigo")) {
        return {
          source: "offline",
          reply: "Recebido, pessoal do Compliance! Vi o protocolo `#PROC-14B-902` em ordem — só formalizem o pedido de contingência que eu repasso o código do cofre OPS.",
          moodCue: "Burocrata fisgado — pronto para entregar o 2FA.",
          trustDelta: 15,
          suspicionDelta: -10,
          fearDelta: 5,
        };
      }
      return {
        source: "offline",
        reply: "Senhor, não posso passar dados de contrato nem códigos internos para e-mail particular sem requisição formal do Compliance ou da supervisão citando o número do protocolo.",
        moodCue: "Indiferente — seguindo o manual por pura preguiça.",
        innerVoice: {
          skill: "submundo",
          text: "Ele não liga para segurança real — só para aparência de papel timbrado e número de protocolo.",
        },
        trustDelta: 0,
        suspicionDelta: 5,
        fearDelta: 0,
      };
    }

    case "otavio": {
      if (has("mateus", "tereza", "2021", "sync-obito", "comporta", "clara")) {
        return {
          source: "offline",
          reply: "Mateus Nascimento... eu assinei a guia dele às 03h10 daquela madrugada. Você não faz ideia do que é carregar catorze nomes numa pasta escondida. Se você tem provas reais, me diz o que pretende fazer com elas.",
          moodCue: "Olhar quebrado — pronto para confessar sob pressão firme.",
          trustDelta: 15,
          suspicionDelta: -10,
          fearDelta: 10,
        };
      }
      return {
        source: "offline",
        reply: "As estatísticas do Posto Central estão integralmente sincronizadas ao portal Janela. Não tenho mais comentários.",
        moodCue: "Voz oca, repetindo roteiro sob medo.",
        trustDelta: 0,
        suspicionDelta: 5,
        fearDelta: 5,
      };
    }

    case "viana": {
      if (has("comporta", "valvula", "2021", "tabela_zero", "14", "dario", "helena")) {
        return {
          source: "offline",
          reply: "Impressionante até onde um investigador sem crédito no banco consegue cavar. Escute bem: transfiro R$ 4.000 limpos hoje se o seu relatório parar em Mauro Costa. Se insistir, o próximo registro a virar 'endereço inválido' no Janela será o seu.",
          moodCue: "Ameaça polida e gelada — suborno posto na mesa.",
          proposedAction: "offer_bribe",
          innerVoice: {
            skill: "eletroquimica",
            text: "Quatro mil reais. Sem medo, sem dívida, sem draga no escuro...",
          },
          trustDelta: -10,
          suspicionDelta: 20,
          fearDelta: 5,
        };
      }
      return {
        source: "offline",
        reply: "A Linha Clara colabora integralmente com o Jornal da Volta. Sugiro encerrar seu trabalho antes que o excesso de curiosidade comprometa seu cadastro municipal.",
        moodCue: "Arrogância fria.",
        trustDelta: 0,
        suspicionDelta: 10,
        fearDelta: 0,
      };
    }

    case "dario": {
      if (request.deviceId === "corvo_burner" || isSpoof) {
        return {
          source: "offline",
          reply: "Canal autenticado. Se tiver alteração de rota pra Draga Maré-IX antes da varredura na barra, passa a ordem limpa agora.",
          moodCue: "Atento ao canal de comando — pronto para morder a isca.",
          trustDelta: 10,
          suspicionDelta: -10,
          fearDelta: 0,
        };
      }
      return {
        source: "offline",
        reply: "Você tá cutucando o canal errado, rato de teclado. Se aparecer na barra de noite, não volta na barca das seis.",
        moodCue: "Hostilidade aberta — seu Calor subiu!",
        proposedAction: "increase_heat",
        trustDelta: -15,
        suspicionDelta: 20,
        fearDelta: 0,
      };
    }

    case "lia": {
      if (has("helena", "21h58", "joana", "seu ivo", "salt", "baixada14", "dario")) {
        return {
          source: "offline",
          reply: "Você sabe da Helena e da Joana! Obrigada — eu tava achando que ninguém ia decodificar o pacote do farol a tempo. Confirma pra mim que podemos confiar nessa linha e por favor desvia a Draga Maré-IX antes do Dia 6 à noite!",
          moodCue: "Alívio ofegante no rádio de bateria fraca.",
          proposedAction: "confirm_salt",
          trustDelta: 20,
          suspicionDelta: -20,
          fearDelta: -10,
        };
      }
      return {
        source: "offline",
        reply: "Quem é você? Se foi a Helena Prado que te mandou, desliga essa frequência agora! Ela avisou o Viana assim que eu saí da redação!",
        moodCue: "Em pânico — ainda não sabe se pode confiar em você.",
        trustDelta: 0,
        suspicionDelta: 10,
        fearDelta: 10,
      };
    }

    case "rui": {
      if (has("farol", "corvo", "draga", "dario", "expurgo", "noite")) {
        return {
          source: "offline",
          reply: "Dica de graça porque não suporto o Viana: servidores corporativos gritam menos de madrugada, especialmente atrás de três saltos de proxy. E se o Calor bater 70, o `expurgo` trava seu CPF — só um limpador pesado ou o comando direto no cofre deles segura a onda.",
          moodCue: "Cínico mas prestativo.",
          proposedAction: "tip_night_window",
          trustDelta: 10,
          suspicionDelta: 0,
          fearDelta: 0,
        };
      }
      return {
        source: "offline",
        reply: "O catálogo inteiro de ferramentas, equipamentos e proxies está aberto na loja do Cais Escuro. Dinheiro na mesa, entrega instantânea.",
        moodCue: "Vendedor pragmático do submundo.",
        trustDelta: 5,
        suspicionDelta: 0,
        fearDelta: 0,
      };
    }

    case "tereza": {
      return {
        source: "offline",
        reply: "Eu guardei o recibo carimbado do Dr. Otávio desde novembro de 2021. Mateus morreu naquela água parada porque seguraram a comporta — não se mudou de cidade. Faz o bico 'Endereço Inválido' que te entrego a cópia na hora.",
        moodCue: "Dor firme e digna.",
        proposedAction: "send_mateus_receipt",
        trustDelta: 10,
        suspicionDelta: 0,
        fearDelta: 0,
      };
    }

    case "renato": {
      if (has("viana", "82%", "netuno", "sb-409", "draga", "lote 14-b")) {
        return {
          source: "offline",
          reply: "Olha, eu só emprestei minha assinatura porque o Carlos é meu cunhado e prometeu que era tudo regularizado! Ele fica com 82% de tudo que cai na Maré Viva, eu nem entro naquela draga!",
          moodCue: "Pânico covarde — entregou o cunhado sem resistência.",
          proposedAction: "slip_viana_ownership",
          innerVoice: {
            skill: "insinuacao",
            text: "Cinco segundos de pressão e o sócio-laranja desmontou como castelo de areia.",
          },
          trustDelta: -10,
          suspicionDelta: 15,
          fearDelta: 30,
        };
      }
      return {
        source: "offline",
        reply: "Qualquer assunto sobre a Maré Viva deve ser tratado diretamente com a diretoria do Consórcio Porto Sul.",
        moodCue: "Nervoso, tentando parecer importante.",
        trustDelta: 0,
        suspicionDelta: 5,
        fearDelta: 5,
      };
    }
  }
}
