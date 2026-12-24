# IA para Personagens, Interrogatórios e Manipulação

## O papel da IA após o pivot para caso único

O caso (**Operação Tabela Zero**) é **100% autoral e imutável**. A IA não gera casos nem altera fatos do passado. Em vez disso, o adaptador nativo OpenRouter (`src/main/ai.ts`) atua exclusivamente na **camada social viva**:

- Conversas livres por **Mensagens**, **E-mail** e **fórum subterrâneo (`Cais Escuro`)**.
- **Impersonação** pelas máquinas do `Acesso Remoto` (Celular de Lia, Plantão-2, rádio de `@corvo_mar`) e por **e-mails forjados** no `Correio`.
- **Reações dinâmicas a testes `2d6` (Brancos e Vermelhos):** O núcleo rola `2d6 + Habilidade + Modificadores` localmente e entrega o resultado exato (`CRITICO`, `SUCESSO`, `FALHA`, `DESASTRE`) junto do estado oculto do personagem (`confianca`, `suspeita`, `medo`, `bloqueado`).
- **Ações validadas pelo núcleo:** A saída estruturada JSON do modelo pode propor apenas `actionId` permitido pelo personagem naquele estado (por exemplo, liberar uma credencial, anexar um arquivo real, alertar Carlos Viana ou encerrar o contato). O motor local valida cada pré-condição antes de aplicar qualquer efeito.
- **Fallback offline determinístico:** Sem chave da OpenRouter (ou em testes automatizados/sandbox), o mesmo contrato usa respostas autorais ricas e sensíveis ao dispositivo ativo, provas anexadas e resultado da rolagem `2d6`.

## O que o modelo recebe em cada turno

O texto fixo vive em `src/ai/world-context.ts`. O prompt é montado em `src/main/ai.ts`.

- **Sistema:** ficha do personagem, a cidade e o que é público, as pessoas da vida dele, o que ele viveu (liberado por dia), o que ele **não** sabe, jeito de falar com até 5 falas autorais, segredos, ações permitidas e quem ele acredita que está escrevendo.
- **Conversa atual:** as últimas 60 mensagens daquela linha.
- **Outras conversas do personagem:** as últimas 14 de cada linha, assinadas por quem ele acha que era. Joana lembra de "Lia" e do investigador como pessoas diferentes.
- **Mundo:** manchetes até o dia atual e acontecimentos do jogo que esse personagem presenciou.
- **Estado:** dia, turno, confiança, suspeita e medo daquela linha.
- **Anotações do investigador:** todas as provas descobertas, marcadas como invisíveis ao personagem. Servem para separar prova real de blefe.
- **Limites:** 600 caracteres por mensagem, 600 tokens de resposta, 10 s de espera, sem nova tentativa. Qualquer falha usa a resposta offline.
