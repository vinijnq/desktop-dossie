# IA para Personagens, Interrogatórios e Manipulação

## O papel da IA após o pivot para caso único

O caso (**Operação Tabela Zero**) é **100% autoral e imutável**. A IA não gera casos nem altera fatos do passado. Em vez disso, o adaptador nativo OpenRouter (`src/main/ai.ts`) atua exclusivamente na **camada social viva**:

- Conversas livres por **Mensagens**, **E-mail** e **fórum subterrâneo (`Cais Escuro`)**.
- **Impersonação em dispositivos emprestados/clonados** (`Lia · Aparelho`, `Mauro · Plantão-2`, `@corvo_mar`) e **e-mails forjados (`Correio Mascarado`)**.
- **Reações dinâmicas a testes `2d6` (Brancos e Vermelhos):** O núcleo rola `2d6 + Habilidade + Modificadores` localmente e entrega o resultado exato (`CRITICO`, `SUCESSO`, `FALHA`, `DESASTRE`) junto do estado oculto do personagem (`confianca`, `suspeita`, `medo`, `bloqueado`).
- **Ações validadas pelo núcleo:** A saída estruturada JSON do modelo pode propor apenas `actionId` permitido pelo personagem naquele estado (por exemplo, liberar uma credencial, anexar um arquivo real, alertar Carlos Viana ou encerrar o contato). O motor local valida cada pré-condição antes de aplicar qualquer efeito.
- **Fallback offline determinístico:** Sem chave da OpenRouter (ou em testes automatizados/sandbox), o mesmo contrato usa respostas autorais ricas e sensíveis ao dispositivo ativo, provas anexadas e resultado da rolagem `2d6`.
