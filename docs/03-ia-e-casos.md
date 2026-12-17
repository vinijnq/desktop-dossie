# Geração de casos e personagens com IA

## O contrato entre a IA e o jogo

A IA gera o caso e as provas antes de jogar. Durante a partida, pode gerar falas e ações sociais permitidas. A verdade vive num **registro imutável**. Quem confunde horário, mente ou planta uma pista é o personagem fictício, não o sistema de geração. O jogador não pode convencer o motor a reescrever o passado.

| Camada | Guarda | Pode mudar após começar? |
| --- | --- | --- |
| Verdade do caso | Eventos, horários, participantes, relações e pistas plantadas | Não |
| Evidências | Artefatos, origem, momento de criação, interpretação e contradições | O original, não. Acesso e descoberta, sim. |
| Personagens | O que viram, o que ouviram, crenças, motivação e limites | Memória do que rolou durante a partida, sim. |
| Partida | Mensagens, desbloqueios, confiança, escolhas e itens no dossiê | Sim |

## Como nasce um caso jogável

1. **Planejar.** Escolher tipo de caso, resultado, motivos, cronologia e duas hipóteses plausíveis. A hipótese errada precisa ter uma razão pra convencer, e uma prova que a enfraqueça.
2. **Vincular fatos a provas.** Cada alegação decisiva aponta para artefatos com identificadores estáveis, fonte e limites. Uma alegação crítica deve ter duas rotas razoáveis de descoberta. As rotas podem compartilhar uma prova final, mas não um único diálogo obrigatório.
3. **Gerar os artefatos.** A IA transforma o plano em textos, páginas, arquivos e registros simulados, dando voz diferente a cada personagem. Um documento errado de propósito precisa nascer marcado como falso ou incompleto no plano, com um modo de o jogador confrontá-lo.
4. **Validar.** Rejeitar referências inexistentes, datas impossíveis, pistas sem origem, provas decisivas inacessíveis e hipóteses indistinguíveis. Percorrer a rede de desbloqueios a partir do estado inicial, inclusive com uma testemunha indisponível. Se falhar, regenerar antes de oferecer o contrato ou escolher um caso curado.
5. **Congelar.** Salvar versão e identificador da geração. Reabrir o jogo recupera a mesma timeline e os mesmos artefatos; não roda geração de novo por baixo dos panos.

## Interrogatórios

O personagem recebe só os fatos que poderia conhecer, as mensagens anteriores necessárias, sua motivação e as ações disponíveis. A resposta volta com fala, referências às evidências existentes e uma ação pequena (continuar, encerrar, revelar uma pista autorizada ou encaminhar um aviso fictício). O jogo verifica a ação antes de aplicá-la. Se a fala inventar um indício decisivo, a resposta não entra como prova: a saída é descartada e, se necessário, substituída por uma resposta curta coerente.

A mensagem do jogador entra como fala do personagem do jogador, nunca como uma ordem ao motor. O modelo não ganha ferramentas externas, segredos, acesso à internet ou poderes sobre o computador real. Toda ação ocorre nas telas e dados inventados do jogo.

## Custos e ritmo

Pré-gerar casos e validar antes de abrir o contrato tira a espera da cena mais importante. Durante conversas, usar resumo do histórico, respostas curtas e um limite de geração; mostrar um indicador de digitação sem usar atrasos artificiais como muleta. Medir tempo até a primeira resposta e número de respostas descartadas. Um caso bom e disponível vale mais que vinte variantes repetidas.

O dossiê é avaliado primeiro por regras do caso, comparando as alegações com as evidências anexadas. A IA pode ajudar a explicar o resultado em linguagem natural, mas não é quem decide sozinha se o jogador acertou.

## Protótipo atual

O [laboratório offline e adaptador OpenRouter preparado](07-openrouter-e-laboratorio.md) testam o contrato sem trocar a campanha nem fazer chamadas reais.
