# Desktop Dossiê

Jogo de detetive inteiro dentro de um desktop fictício. O jogador aceita contratos, fala com vítimas e suspeitos, examina dispositivos e serviços simulados e entrega um dossiê que precisa sustentar uma conclusão com provas.

## O que dá identidade ao jogo

- **A IA escreve o passado antes da partida.** Gera o que aconteceu, quem sabe o quê e os vestígios que ficaram. Depois que o caso começa, os fatos não mudam.
- **As pessoas reagem ao que você faz.** Um suspeito pode mentir, desconfiar ou mudar de versão. Quem você diz ser, o que já contou e o que tem pra mostrar importam.
- **O dossiê vale mais que o palpite.** Você pode encontrar o responsável e ainda perder credibilidade se não demonstrar como chegou nele. Também pode provar que alguém foi incriminado sem resolver tudo.

## Documentos de design

1. [Universo: Santa Bruma](docs/01-universo.md)
2. [Mecânicas e aplicativos](docs/02-mecanicas.md)
3. [Geração de casos e personagens com IA](docs/03-ia-e-casos.md)
4. [Caso piloto: O arquivo que sumiu](docs/04-caso-piloto.md) (spoilers de design)
5. [Escopo e testes do protótipo](docs/05-prototipo.md)

A primeira entrega é um caso de 15–20 minutos com duas rotas de investigação e a mesma verdade por trás delas. Nomes e cenário são provisórios. O recorte jogável usa Electrobun e TypeScript.

Dispositivos, identidades, serviços, dados e ferramentas de investigação existem apenas dentro da simulação. O desktop do jogo não acessa sites, contas ou máquinas reais.

## Protótipo jogável • estação 01

Em um computador com sessão gráfica, WebView do sistema e Node.js 24 com npm, execute na raiz do projeto:

```sh
npm ci
npm test
npm run dev
```

O primeiro build precisa de internet para o [Hutch](https://docs.electrobun.dev/electrobun/guides/hutch/) obter o SDK e o Bun. Para apenas compilar, use `npm run build`. A janela abre os [recursos empacotados](https://docs.electrobun.dev/electrobun/apis/bundled-assets/) em `views://desktop/index.html`. O jogo não depende de servidor. O terminal aceita somente verbos fictícios locais. Não há integração com contas, rede, arquivos do usuário ou comandos do sistema.

### Roteiro de verificação

1. Aceite o contrato e leia Lia e Nina. Abra a estação Chuva. A seleção de máquina é compartilhada pelas ferramentas.
2. Em Arquivos, use **Recuperar cópia**. Confira o extrator em Processos. Avance um segundo e salve um snapshot em Máquinas.
3. Abra Terminal e digite `avancar`. Compare `logs`, `ler copia.txt` e o visor Logs. Em Arquivos, abra copia.txt e fixe a prova. Escolha uma conclusão no Mural.
4. Restaure o snapshot de Chuva. A extração estará pendente outra vez. A prova coletada continua no mural. Na Redação, confira revisao.txt. Desligue e ligue a máquina e compare os PIDs. O disco sobrevive à reinicialização.
5. Digite `ajuda` no console de qualquer máquina para consultar os verbos disponíveis. Para iniciar de novo, use **Novo caso** após a conclusão.

### Limites da simulação

O núcleo em `src/kernel.ts` funciona sem DOM. Cada máquina tem relógio manual, tabela de processos, PIDs crescentes, disco em memória, eventos e um snapshot inicial substituível. O extrator aguarda dois passos e copia o lote reservado para um documento legível com contrato. Desligar cancela o trabalho pendente. O evento guarda o arquivo gerado e o mural retém uma cópia independente com a procedência. O relógio da extração difere do horário histórico da página.

A interface mantém janelas e histórico de console por sessão. Fechar o aplicativo descarta a partida. Não há emulação de CPU, sistema operacional convidado real, execução de programas ou IA. Esta fatia curta permite contestar o horário da acusação. As outras provas, o confronto com Mauro, casos gerados e a avaliação completa continuam no plano de design.
