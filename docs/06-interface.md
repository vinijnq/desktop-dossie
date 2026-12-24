# Interface da estação de Santa Bruma

A estação serve à investigação do Jornal da Volta. Quem consulta uma prova precisa enxergar a origem, o item selecionado e a ação seguinte, inclusive quando trabalha com duas janelas.

## O sistema

O BrumaOS é um desktop completo, com a gramática de Windows, KDE e GNOME clássico. Nada nele deve lembrar uma página.

- **Barra de tarefas** embaixo: menu iniciar, aplicativos abertos, dinheiro, calor, Fôlego, Moral, avisos e relógio do turno. Cada indicador abre um painel ali mesmo.
- **Janelas** com barra de título (documento e aplicativo), barra de menus própria e barra de status. Encostar numa borda divide a tela; encostar em cima maximiza. O Navegador troca os menus pelas abas. Tamanho e posição ficam guardados.
- **Diálogos** são janelas arrastáveis. Os que apagam algo pedem confirmação.
- **Cores e controles** saem de `src/view/system.css`. O interior dos aplicativos fica em `apps.css`, `board.css`, `tools.css`, `remote.css` e `browser.css`, sempre com as variáveis do sistema. `.dark-surface` e `.light-surface` fixam a paleta de uma área que não acompanha o tema, como o terminal e os sites.
- **Aparência** automática segue o turno: clara de manhã e à tarde, escura à noite. Em Configurações é possível fixar uma delas e trocar a cor de destaque.
- A interface usa a fonte do sistema, com Noto Sans de reserva. Lora fica para o que se lê como literatura: jornal, vozes, cartas.

### NetMap

Cada servidor é o lugar em que está: catraca, farol, draga, cofre. As colunas contam os saltos desde a mesa do investigador, a rota até a máquina escolhida fica destacada e a linha pontilhada leva a uma máquina trancada. O painel à direita reúne descrição, credencial e serviços. **Lista** mostra a mesma rede em tabela.

### Mural

Capítulos à esquerda, provas no centro, detalhes ou acervo à direita. Fio vermelho é ligação confirmada; tracejado é hipótese. `Ctrl` + rolagem aproxima, **Mostrar tudo** enquadra e **Mural → Organizar em grade** desembaraça os cartões. Em janela estreita, os painéis laterais viram diálogos.

## Uso

- `Alt+B` abre o menu iniciar; digite para achar aplicativos, arquivos e comandos. `Alt+1` a `Alt+0` abrem aplicativos na ordem da barra. `Alt+J` alterna entre janelas e confirma ao soltar `Alt`.
- `F10` foca os menus da janela. `Ctrl+S` salva no Slot 1. **Ajuda → Atalhos do teclado** lista todos.
- Arraste pela barra, redimensione pelas bordas ou use `Alt` + setas para mover e `Alt+Shift` + setas para redimensionar. `Alt+[` e `Alt+]` dividem a área de trabalho. Duplo clique na barra ou `Alt+Enter` maximiza ou restaura. `Alt+M` minimiza e `Alt+Q` fecha.
- Abaixo de 1040 px, o **Fluxo Mental** abre sobre a janela quando solicitado. `Alt+F` alterna o painel e `Esc` o recolhe.
- Em **Mensagens**, os rascunhos ficam separados por contato e aparelho enquanto a janela está aberta. Em pouco espaço, clique em **Manobras de habilidade** para expandir as opções.
- Em **Arquivos**, pastas e servidores ficam na barra lateral e as colunas ordenam a lista. `Ctrl+F` ou `Cmd+F` busca na pasta atual ou no disco inteiro, sem diferenciar acentos. Arquivos cifrados só aparecem pelo nome.
- O botão direito, `Shift+F10` ou **…** na prévia mostram as ações do arquivo. As setas, `Home`, `End`, `Enter` e `Esc` funcionam nos menus.
- Depois de fixar uma fala ou arquivo, **Ver no Mural** leva ao cartão correspondente. Arraste o cartão ou mova-o com as setas enquanto ele estiver em foco.

## Conferência no Chromium

Com as dependências instaladas e o Bun no PATH, execute `CHROMIUM_PATH=/caminho/do/chromium npm run test:all`. A suíte empacota `src/view/index.ts` e serve os arquivos declarados no Electrobun localmente. Para reproduzir as capturas do primeiro dia, defina `BRUMA_WORKSPACE_SHOTS` com o diretório de saída e execute `npm run test:files:ui`. A janela nativa exige uma sessão gráfica e uma execução separada com `npm run dev`.
