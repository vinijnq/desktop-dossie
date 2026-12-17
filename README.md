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

O caso piloto **O arquivo que sumiu** tem duas rotas completas de investigação e a mesma verdade por trás delas. A estação jogável usa Electrobun, React e TypeScript.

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
| Alt + 1 a 9 | Abrir ou ativar o aplicativo na ordem da barra |
| Alt + J | Alternar entre janelas visíveis |
| Alt + Enter | Maximizar ou restaurar |
| Alt + M / Alt + Q | Minimizar / fechar |
| Alt + setas | Mover |
| Alt + Shift + setas | Redimensionar |

A interface React usa o empacotador TSX do Bun. O papel de parede, os ícones e as fontes Manrope e Lora fazem parte do aplicativo. O ponteiro atualiza apenas a geometria da janela manipulada a cada quadro e registra sua posição final no React ao soltar. A animação respeita a preferência do sistema por movimento reduzido.

### Verificação no Chromium

Com Bun disponível no PATH, execute `npx playwright install chromium` uma vez e depois `npm run test:ui`. Para usar um Chromium já instalado, defina `CHROMIUM_PATH` com o caminho do executável. O teste usa a entrada e os arquivos locais declarados na configuração do Electrobun, intercepta as requisições no Playwright e dispensa servidor. Use `npm run test:all` para rodar também a busca de Arquivos e as duas entradas do laboratório. A validação da janela nativa exige executar `npm run dev` em uma sessão gráfica.

### Roteiro de verificação

1. Aceite o contrato e leia Lia e Nina. Abra a estação Chuva. A seleção de máquina é compartilhada pelas ferramentas.
2. Em Arquivos, use **Recuperar cópia**. Confira o extrator em Processos. Avance um segundo e salve um snapshot em Máquinas.
3. Abra Terminal e digite `avancar`. Compare `logs`, `ler copia.txt` e o visor Logs. Em Arquivos, abra `copia.txt` e fixe a prova CH-07.
4. Restaure o snapshot de Chuva. A extração estará pendente outra vez. A prova coletada continua no mural. Na Redação, confira revisao.txt. Desligue e ligue a máquina e compare os PIDs. O disco sobrevive à reinicialização.
5. No Contrato, abra **Registro da publicação** e fixe a referência LC-48. A partir daqui você pode conversar com Mauro ou consultar o **Recibo da mesa**. Cada caminho fornece uma maneira independente de corroborar a autoria.
6. No Mural, consulte a cronologia, escolha uma conclusão e selecione explicitamente as fontes que vai citar. **Enviar dossiê** devolve a análise do editor. Você pode rever, exportar a entrega para o disco virtual ou recomeçar o caso.

### Da nota ao registro

- Em **Arquivos**, selecione Trabalho ou Arquivo. Crie `nota.txt` com Ctrl+N, escreva uma observação fictícia e salve com Ctrl+Enter. Use Enter ou dois cliques para editar, F2 para renomear e Esc para cancelar. Abra o menu da linha com o botão direito, a tecla Menu, Shift+F10 ou os três pontos. Ctrl+C copia para a área virtual da estação. Troque de pasta e use **Colar** ou Ctrl+V fora da busca. Se o nome já existir, escolha outro ou cancele. Ctrl+D duplica na própria pasta. Ctrl+setas horizontais percorre pastas fora dos campos de texto. Fontes é somente leitura.
- Abra **Terminal** na mesma estação. Experimente `buscar nota`, `ler nota.txt`, `copiar nota.txt reserva.txt`, `mover reserva.txt Arquivo`, `pasta Arquivo` e `listar`. Use Tab para completar, setas verticais para histórico, Ctrl+R para recuperar uma linha sem executá-la e F9 para ajuda. São verbos do jogo, interpretados apenas pelo núcleo local.
- Execute `catalogar`. Em **Processos**, acompanhe o PID, pause, retome e avance três segundos ativos no relógio manual. A tarefa gera um índice em Trabalho. Cancelar encerra a tarefa sem gerar o arquivo.
- Em **Ver registros**, filtre por texto e por anexo. **Exportar eventos** grava os resultados em Trabalho na ordem exibida. O log conserva o nome do momento da operação e aponta ao arquivo atual. Use Enter no evento para abrir seu anexo ou o menu para ver o processo. O menu do PID também permite cancelar uma tarefa do jogador. A cópia de trabalho ou um relatório nunca substitui CH-07.
- Use Ctrl+F para buscar e F9 para alternar o inspetor. Cada estação comporta até 120 arquivos de trabalho de 4.000 caracteres. Use nomes de até 48 caracteres sem espaços. Relatórios maiores exigem reduzir a lista.

### Progresso e estações

Em **Mensagens**, pesquise conversas, salve rascunhos ou escolha perguntas para as fontes. Cada pergunta é respondida dentro da simulação; nenhuma conversa sai da estação. O depoimento de Mauro só muda quando há provas para o confronto. A cronologia do **Mural** distingue a hora histórica da cópia do relógio do extrator. Referências citadas ficam preservadas enquanto a entrega estiver ativa; uma nota pessoal no mural nunca vale como prova. É possível ocultar a identidade da testemunha no dossiê.

**Salvar progresso** no Contrato ou no Mural grava o aceite, leituras, referências, procedência da prova, entrevistas e a composição/entrega do dossiê. O formato padrão v1 mantém o texto digitado fora do salvamento. Para retomar também as estações, marque **Incluir estações, notas e rascunhos locais** antes de salvar. O formato v2 inclui discos virtuais, histórico de pastas, tarefas, eventos, snapshots, notas e rascunhos. Use apenas dados fictícios. O salvamento é manual, local e substitui o anterior. **Retomar progresso** aparece no Contrato ao recarregar. Não são restaurados posição das janelas, área de transferência ou histórico de comandos. **Novo caso** pede confirmação antes de apagar o progresso.

Para testar fora do roteiro, abra o Terminal na Redação antes de aceitar o contrato. Use `pasta Arquivo`, `criar ponte.txt Mare baixa` e `listar`. Em Arquivos, copie a nota para Trabalho, renomeie a cópia e confira ambas pelo Terminal. Compare o catálogo em Processos e a colagem em Logs. Em Máquinas, compare o estado atual ao snapshot antes de restaurar. A gravação local da partida fica disponível após o aceite do contrato.

### Laboratório offline

Abra **Contrato → Laboratório de casos**, ou use **Alt + 9**. A bancada gera receitas repetíveis por semente, compara cronologias e simula respostas a evidências. Não altera a investigação nem o save do piloto. A integração OpenRouter está preparada do lado nativo e desligada; o jogo e a bancada não usam chave nem fazem chamadas a modelos.

Veja [o que o laboratório testa](docs/07-openrouter-e-laboratorio.md).

### Limites da simulação

O núcleo em `src/kernel.ts` funciona sem DOM. Cada máquina tem relógio manual, tabela de processos, PIDs crescentes, disco em memória, eventos e um snapshot inicial substituível. O extrator aguarda dois passos e copia o lote reservado para um documento legível com contrato. Desligar cancela o trabalho pendente. O evento guarda o arquivo gerado e o mural retém uma cópia independente com a procedência. O relógio da extração difere do horário histórico da página.

Não há emulação de CPU, sistema operacional convidado real nem execução de programas. A investigação piloto, os diálogos e a avaliação do editor são determinísticos: funcionam offline e não usam chaves ou modelos externos. Gerar um novo caso dinâmico e encaixá-lo nas estações é uma etapa separada deste piloto.
