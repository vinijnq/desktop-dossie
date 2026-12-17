# Laboratório de casos e OpenRouter

A campanha da Estação 01 continua sendo o piloto. O laboratório serve para experimentar
novas receitas em paralelo, sem mudar o save ou a jogabilidade do piloto.
No desktop, abra **Contrato → Laboratório de casos** (ou **Alt + 9**).
Você pode minimizar a bancada e voltar à mesma receita. Fechá-la reinicia apenas a bancada.
A estação não começa uma campanha nova quando você gera uma receita.

```sh
npm ci
npm test
DOSSIE_AI_LAB=1 npm run dev
# Com Bun e Chromium disponíveis:
npm run test:ai:ui
```

No PowerShell, a entrada alternativa é `$env:DOSSIE_AI_LAB = "1"; npm run dev`.

A janela alternativa e o desktop mantêm o sandbox ligado e usam a mesma bancada. Não tem servidor ou RPC privilegiado.
O navegador recebe apenas os contratos e o mock puro, não o SDK. Em Chromium,
o teste intercepta somente os arquivos empacotados e falha se houver outra requisição.

## Receita, vestígios e fala

- `src/ai/contracts.ts` define o contrato de passagem entre jogo e provedor.
- `generateMockCase({ seed, theme })` combina três temas e três tipos de desenlace,
  além de elenco, cronologia e tom. As duas rotas têm fontes distintas e cada uma
  consegue sustentar a contradição central. Não são chamadas a um modelo.
- A receita versão 1 é o formato para preservar a escolha antes de começar uma partida.
  Guarde a receita efetivamente usada (o que inclui tema, variante e tom), não apenas
  a semente. `restoreCase(recipe)` recria o mesmo registro imutável sem nova geração.
- O personagem só referencia uma evidência que conhece e que o jogador apresenta.
  A fala expõe referências existentes, não acrescenta provas nem altera o caso. O
  motor da campanha ainda precisa confirmar que o jogador já descobriu o artefato
  antes de enviá-lo no pedido de diálogo.

## Adaptador nativo, preparado mas desligado

`src/main/ai.ts` é exclusivamente do lado Bun. O adaptador usa
[OpenRouter TypeScript SDK](https://openrouter.ai/developers/) e
[saída estruturada](https://openrouter.ai/docs/guides/features/structured-outputs/).
O padrão continua mock mesmo se um processo já possuir uma variável de chave.
O aplicativo ainda não fornece um caminho de ativação, não guarda chave e não
publica um endpoint. Operar o laboratório nunca chama a OpenRouter.

O adaptador preparado envia **só seletores enumerados** como tema, intenção e
postura. Ele não envia semente, nome, fala livre, timeline, arquivo, artefato,
documento real, prova ou dados do usuário. O caso vem de conteúdo local aprovado:
o modelo pode escolher variante e tom antes de montar o caso e só o tom durante
o diálogo. Não há ferramentas, comandos, acesso externo ou ação decidida pelo
modelo. As chaves de seleção na resposta são conferidas localmente: ausência,
categoria fora da lista, texto extra, recusa, truncamento ou falha de provedor
voltam ao mock com um motivo previsível. O limite por chamada é curto, sem
tentativa automática. Recomenda-se manter essa separação ao integrar a campanha.

O teste em Node utiliza o SDK oficial com transporte falso para conferir formato,
permissões, router e falhas sem gastar tokens. O caminho remoto real e a geração de
conteúdo livre não fazem parte desta entrega.
