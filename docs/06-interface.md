# Interface da estação de Santa Bruma

A estação serve à investigação do Jornal da Volta. Quem consulta uma prova precisa enxergar a origem, o item selecionado e a ação seguinte, inclusive quando trabalha com duas janelas.

## Referências e decisões

- **Grok Build Desktop** orienta o interior das ferramentas. Veja o [anúncio da mudança de nome](https://grok.com/news/cursor-is-now-grok-build?full=1), a [captura do editor com abas](https://cursor.com/changelog/3-0#agent-tabs-in-the-editor) e os [controles de layout](https://cursor.com/changelog/2-3). Compare o alinhamento das abas, a continuidade dos painéis e o contraste contido entre lista e inspetor. Use o editor gráfico como referência. Evite reproduzir a página comercial ou a interface de linha de comando.
- **macOS** orienta o sistema. Os guias de [janelas](https://developer.apple.com/design/human-interface-guidelines/windows), [menus](https://developer.apple.com/design/human-interface-guidelines/menus), [barras de ferramentas](https://developer.apple.com/design/human-interface-guidelines/toolbars), [barras laterais](https://developer.apple.com/design/human-interface-guidelines/sidebars) e [painéis divididos](https://developer.apple.com/design/human-interface-guidelines/split-views) orientam foco, comandos locais e seleção persistente.
- Em **Arquivos**, siga a [prévia do Finder](https://support.apple.com/en-gb/guide/mac-help/mchl1e4644c2/27/mac/27). Em **Processos**, use as [colunas e a inspeção do Monitor de Atividade](https://support.apple.com/en-bh/guide/activity-monitor/actmntr1001/mac). Em **Logs**, combine busca e filtro como no [Console](https://support.apple.com/en-mide/guide/console/cnslbf30b61a/1.1/mac/27).
- [Linear](https://linear.app/now/behind-the-latest-design-refresh) é uma referência secundária para reduzir a competição entre títulos, ícones e conteúdo. A carta da baía, os símbolos e os dados são próprios de Santa Bruma.

## Estação de Operação Tabela Zero

Em **Santa Bruma** (`Alt+B`), escolha um aplicativo ou ative **Layout compacto** para reduzir a altura das linhas e das barras. A preferência de densidade fica neste computador, separada do save. O tamanho da fonte continua nas preferências do Contrato.

- Use `Alt+1` a `Alt+0` na ordem dos aplicativos do Dock. `Alt+J` percorre as janelas abertas. Clique no nome da janela ou com o botão direito na barra de título para ver os comandos.
- Arraste pela barra, redimensione pelas bordas ou use `Alt` + setas para mover e `Alt+Shift` + setas para redimensionar. Use `Alt+[` e `Alt+]` para dividir a área de trabalho. Duplo clique na barra ou `Alt+Enter` maximiza ou restaura. `Alt+M` minimiza e `Alt+Q` fecha.
- Abaixo de 1040 px, o **Fluxo Mental** abre sobre a janela quando solicitado. `Alt+F` alterna o painel e `Esc` o recolhe.
- Em **Mensagens**, os rascunhos ficam separados por contato e aparelho enquanto a janela está aberta. Em pouco espaço, clique em **Manobras de habilidade** para expandir as opções.
- Em **Arquivos**, use `Ctrl+F` ou `Cmd+F`. A busca começa na pasta atual e pode abranger o disco da estação selecionada. A busca ignora acentos e só encontra arquivos cifrados pelo nome. Use as setas para percorrer resultados, `Enter` para abrir e `Esc` no campo para limpar.
- Clique com o botão direito em um arquivo, pressione `Shift+F10` na lista ou abra **…** na prévia. O menu mostra as ações disponíveis para aquele arquivo. As setas, `Home`, `End`, `Enter` e `Esc` funcionam nos menus.
- Depois de fixar uma fala ou arquivo, **Ver no Mural** leva ao cartão correspondente. Arraste o cartão ou mova-o com as setas enquanto ele estiver em foco. Em **Reconstrução**, selecione um capítulo bloqueado para reler a pista de abertura.

## Conferência no Chromium

Com as dependências instaladas e o Bun no PATH, execute `CHROMIUM_PATH=/caminho/do/chromium npm run test:all`. A suíte empacota `src/view/index.ts` e serve os arquivos declarados no Electrobun localmente. Para reproduzir as capturas do primeiro dia, defina `BRUMA_WORKSPACE_SHOTS` com o diretório de saída e execute `npm run test:files:ui`. A janela nativa exige uma sessão gráfica e uma execução separada com `npm run dev`.
