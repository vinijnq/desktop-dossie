# IA para Personagens, Interrogatórios e Manipulação

## O papel da IA após o pivot para caso único

O caso (**Operação Tabela Zero**) é **100% autoral e imutável**. A IA não gera casos nem altera fatos do passado. Em vez disso, os adaptadores nativos de OpenRouter e Mistral (`src/main/ai.ts`) atuam exclusivamente na **camada social viva**:

- Conversas livres por **Mensagens**, **E-mail** e **fórum subterrâneo (`Cais Escuro`)**.
- **Impersonação** pelas máquinas do `Acesso Remoto` (Celular de Lia, Plantão-2, rádio de `@corvo_mar`) e por **e-mails forjados** no `Correio`.
- **Reações dinâmicas a testes `2d6` (Brancos e Vermelhos):** O núcleo rola `2d6 + Habilidade + Modificadores` localmente e entrega o resultado exato (`CRITICO`, `SUCESSO`, `FALHA`, `DESASTRE`) junto do estado oculto do personagem (`confianca`, `suspeita`, `medo`, `bloqueado`).
- **Ações validadas pelo núcleo:** A saída estruturada JSON do modelo pode propor apenas `actionId` permitido pelo personagem naquele estado (por exemplo, liberar uma credencial, anexar um arquivo real, alertar Carlos Viana ou encerrar o contato). O motor local valida cada pré-condição antes de aplicar qualquer efeito.
- **Fallback offline determinístico:** Sem chave configurada (ou em testes automatizados/sandbox), o mesmo contrato usa respostas autorais ricas e sensíveis ao dispositivo ativo, provas anexadas e resultado da rolagem `2d6`.

O modelo padrão é **Mistral 5 Flash**, com janela de contexto de 1M tokens: `mistralai/mistral-5-flash` no OpenRouter e `mistral-5-flash` na API direta da Mistral.

## O que o modelo recebe em cada turno

O texto fixo vive em `src/ai/world-context.ts`. O prompt é montado em `src/main/ai.ts`, e os tetos compartilhados ficam em `src/ai/npc-bridge-contract.ts`.

- **Sistema:** ficha do personagem, a cidade e o que é público, as pessoas da vida dele, o que ele viveu (liberado por dia), o que ele **não** sabe, jeito de falar com até 5 falas autorais, segredos, ações permitidas e quem ele acredita que está escrevendo.
- **Conversa atual:** as últimas 300 mensagens daquela linha, com até 4.000 caracteres por mensagem do histórico.
- **Mensagem atual:** até 20.000 caracteres; assuntos têm até 2.000 caracteres dentro desse mesmo teto.
- **Outras conversas do personagem:** até 32 linhas, com as últimas 32 mensagens de cada uma e até 1.000 caracteres por mensagem. Joana lembra de "Lia" e do investigador como pessoas diferentes.
- **Mundo:** manchetes até o dia atual e acontecimentos do jogo que esse personagem presenciou.
- **Estado:** dia, turno, confiança, suspeita e medo daquela linha.
- **Anotações do investigador:** até 1.000 provas descobertas, marcadas como invisíveis ao personagem. Servem para separar prova real de blefe.
- **Íris:** até 128 falas no histórico, 32 fontes selecionadas e 40.000 caracteres por fonte; 16 fontes recentes vêm marcadas por padrão. O payload inicial contém apenas metadados das fontes.
- **Tool calling da Íris:** `iris_list_sources`, `iris_search_sources` e `iris_read_source` consultam somente as fontes selecionadas, com no máximo 8 rodadas e 24 chamadas por turno. Os resultados retornam como mensagens `tool` para o modelo, que ainda precisa entregar o JSON final validado. Ao atingir o limite, a última rodada proíbe ferramentas e pede o veredito com o que já foi lido.
- **Iniciativa da Íris:** o modelo propõe em `lead` um ângulo e índices de fontes; a frase vem do catálogo `leads` em `src/ai/investigator.ts`, então nenhum texto do modelo chega ao jogador. Um turno com `initiative: true` não tem fala do jogador. Ele dispara com 2 fontes abertas ainda não discutidas, após 20 s de leitura e 150 s de intervalo, e nunca se uma mensagem dela ainda não foi lida. Cada fonte só conta uma vez, o que limita as chamadas espontâneas. Falar com Íris cancela a iniciativa em andamento.
- **Resposta:** até 131.072 tokens, 20.000 caracteres de resposta, 2.000 de `moodCue` e 4.000 de voz interna.
- **Espera e transporte:** 300 s para a resposta, 60 s para o teste de conexão e payload local de até 64 MB, sem nova tentativa. Qualquer falha usa a resposta offline.

Esses tetos usam uma parcela grande da janela de 1M tokens do Flash e reserva espaço para o prompt fixo e para a saída. Modelos com janelas menores podem recusar requisições grandes; nesse caso, o jogo mantém o fallback offline.
