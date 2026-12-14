# Protótipo: o que testar primeiro

**Hipótese:** investigar é divertido quando o jogador descobre uma contradição, escolhe como confrontá-la e monta uma conclusão que consegue defender.

## Entrega mínima

- Um contrato de 15–20 minutos e uma cidade visível só pelos artefatos do caso.
- Quatro janelas: **Mensagens**, **Navegador**, **Arquivos** e **Mural/Dossiê**.
- Três personagens, um dispositivo fictício de vítima, duas rotas, três provas decisivas, uma testemunha que pode fechar a conversa.
- Um caso curado como controle e uma versão gerada que passa pelo mesmo formato e pelos mesmos testes. Sem gerar uma cidade inteira enquanto o jogo roda.

## Ordem de implementação

1. **Provar o caso no papel.** Conceder as pistas de acordo com os caminhos escolhidos e avaliar o dossiê à mão. Cortar qualquer pista de que todo mundo precisa, mas ninguém acha sozinho.
2. **Montar a partida offline.** Janelas, estados, histórico, evidências clicáveis e conjunto fixo de diálogos. Permitir recomeçar com a mesma versão do caso.
3. **Adicionar um interrogatório livre.** Começar com Nina e Lia; comparar se a conversa aberta melhora a investigação em relação aos atalhos. Adicionar reação à identidade do aparelho só após o básico funcionar.
4. **Gerar variantes.** Variar cronologia, motivos e documentos dentro do mesmo tipo de caso. Reprovar gerações sem solução, repetitivas ou que exigem adivinhar um acesso.
5. **Testar com cinco pessoas.** Observar onde ficam presas antes de explicar algo e perguntar ao final qual prova mudou a hipótese inicial.

## Critérios pra dizer que funcionou

- Pelo menos quatro dos cinco testadores conseguem entregar uma conclusão sustentada em até 25 minutos, com no máximo uma dica.
- Duas rotas de investigação aparecem. Nenhum caminho depende de o jogador adivinhar uma frase específica.
- Reabrir a mesma partida preserva a verdade e os artefatos; retomar depois de perder uma testemunha ainda permite chegar a uma conclusão.
- Rodar 20 casos gerados no validador não pode liberar pistas decisivas inventadas, provas inalcançáveis ou deduções contraditórias. Registrar os casos rejeitados antes de qualquer tentativa de correção.
- Separar “onde me perdi?” de “onde fiquei curioso?”. O primeiro indica atrito de interface; o segundo pode ser justamente o que faz o caso funcionar.

**Fora da primeira entrega:** mundo aberto, campanha longa, multiplayer, editor público de casos, integração com apps ou rede reais, escolha de stack sem prototipar a experiência.
