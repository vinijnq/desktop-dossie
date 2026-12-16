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

A primeira entrega é um caso de 15–20 minutos com duas rotas de investigação e a mesma verdade por trás delas. Nomes e cenário são provisórios. O recorte jogável usa Electrobun, React e TypeScript.

Dispositivos, identidades, serviços, dados e ferramentas de investigação existem apenas dentro da simulação. O desktop do jogo não acessa sites, contas ou máquinas reais.

## Protótipo jogável • estação 01

Em um computador com sessão gráfica, WebView do sistema e Node.js 24 com npm, execute na raiz do projeto:

```sh
npm ci
npm test
npm run dev
```

O primeiro build precisa de internet para o [Hutch](https://docs.electrobun.dev/electrobun/guides/hutch/) obter o SDK e o Bun. Para apenas compilar, use `npm run build`. A janela abre os [recursos empacotados](https://docs.electrobun.dev/electrobun/apis/bundled-assets/) em `views://desktop/index.html`. O jogo não depende de servidor. O terminal aceita somente verbos fictícios locais. Não há integração com contas, rede, arquivos do usuário ou comandos do sistema.

### Desktop de Santa Bruma

![Contrato do Jornal da Volta no Chromium](screenshots/bruma-contrato.png)

Clique em **Santa Bruma** para abrir os aplicativos e em **Janela** para consultar os atalhos. Arraste pelo título, redimensione pelas bordas e dê dois cliques no título para maximizar ou restaurar. Na barra inferior, clique no aplicativo ativo para minimizá-lo e clique de novo para voltar.

| Atalho | Ação |
| --- | --- |
| Alt + B / Esc | Abrir ou fechar o menu de aplicativos / dispensar um menu |
| Alt + 1 a 8 | Abrir ou ativar o aplicativo na ordem da barra |
| Alt + J | Alternar entre janelas visíveis |
| Alt + Enter | Maximizar ou restaurar |
| Alt + M / Alt + Q | Minimizar / fechar |
| Alt + setas | Mover |
| Alt + Shift + setas | Redimensionar |

A interface React usa o empacotador TSX do Bun. O papel de parede, os ícones e as fontes Manrope e Lora fazem parte do aplicativo. O ponteiro atualiza apenas a geometria da janela manipulada a cada quadro e registra sua posição final no React ao soltar. A animação respeita a preferência do sistema por movimento reduzido.

### Verificação no Chromium

Com Bun disponível no PATH, execute `npx playwright install chromium` uma vez e depois `npm run test:ui`. Para usar um Chromium já instalado, defina `CHROMIUM_PATH` com o caminho do executável. O teste usa a entrada e os arquivos locais declarados na configuração do Electrobun, intercepta as requisições no Playwright e dispensa servidor. A validação da janela nativa exige executar `npm run dev` em uma sessão gráfica.

### Roteiro de verificação

1. Aceite o contrato e leia Lia e Nina. Abra a estação Chuva. A seleção de máquina é compartilhada pelas ferramentas.
2. Em Arquivos, use **Recuperar cópia**. Confira o extrator em Processos. Avance um segundo e salve um snapshot em Máquinas.
3. Abra Terminal e digite `avancar`. Compare `logs`, `ler copia.txt` e o visor Logs. Em Arquivos, abra copia.txt e fixe a prova. Escolha uma conclusão no Mural.
4. Restaure o snapshot de Chuva. A extração estará pendente outra vez. A prova coletada continua no mural. Na Redação, confira revisao.txt. Desligue e ligue a máquina e compare os PIDs. O disco sobrevive à reinicialização.
5. Digite `ajuda` no console de qualquer máquina para consultar os verbos disponíveis. Para iniciar de novo, use **Novo caso** após a conclusão.

### Da nota ao registro

- Em **Arquivos**, selecione Trabalho ou Arquivo. Crie `nota.txt` com Ctrl+N, escreva uma observação fictícia e salve com Ctrl+Enter. Use Enter ou dois cliques para editar, F2 para renomear, Shift+F10 ou o botão direito para abrir o menu e Esc para cancelar. Ctrl+setas horizontais percorre pastas fora dos campos de texto. Fontes é somente leitura.
- Abra **Terminal** na mesma estação. Experimente `buscar nota`, `ler nota.txt`, `copiar nota.txt reserva.txt`, `mover reserva.txt Arquivo`, `pasta Arquivo` e `listar`. Use Tab para completar, setas verticais para histórico e F9 para ajuda. São verbos do jogo, interpretados apenas pelo núcleo local.
- Execute `catalogar`. Em **Processos**, acompanhe o PID, pause, retome e avance três segundos ativos no relógio manual. A tarefa gera um índice em Trabalho. Cancelar encerra a tarefa sem gerar o arquivo.
- Em **Ver registros**, filtre por texto e por anexo. **Exportar eventos** grava os resultados em Trabalho na ordem exibida. O log conserva o nome do momento da operação e aponta ao arquivo atual. A cópia de trabalho ou um relatório nunca substitui CH-07.
- Use Ctrl+F para buscar e F9 para alternar o inspetor. Cada estação comporta até 120 arquivos de trabalho de 4.000 caracteres. Use nomes de até 48 caracteres sem espaços. Relatórios maiores exigem reduzir a lista.

### Limites da simulação

O núcleo em `src/kernel.ts` funciona sem DOM. Cada máquina tem relógio manual, tabela de processos, PIDs crescentes, disco em memória, eventos e um snapshot inicial substituível. O extrator aguarda dois passos e copia o lote reservado para um documento legível com contrato. Desligar cancela o trabalho pendente. O evento guarda o arquivo gerado e o mural retém uma cópia independente com a procedência. O relógio da extração difere do horário histórico da página.

**Salvar progresso** no Contrato ou Mural grava localmente o contrato, leituras, referências, procedência de CH-07 e decisão (versão 1). Use **Retomar progresso** no Contrato após recarregar. As máquinas começam limpas. Notas, nomes digitados, comandos, janelas e snapshots ficam só na sessão. **Novo caso** pede confirmação antes de apagar o progresso. Não há emulação de CPU, sistema operacional convidado real, execução de programas ou IA. Esta fatia curta permite contestar o horário da acusação. As outras provas, o confronto com Mauro, casos gerados e a avaliação completa continuam no plano de design.
