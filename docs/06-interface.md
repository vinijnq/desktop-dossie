# Interface da estação de Santa Bruma

A estação serve à investigação do Jornal da Volta. Quem consulta uma prova precisa enxergar a origem, o item selecionado e a ação seguinte, inclusive quando trabalha com duas janelas.

## Referências e decisões

- **Grok Build Desktop** orienta o interior das ferramentas. Veja o [anúncio da mudança de nome](https://grok.com/news/cursor-is-now-grok-build?full=1), a [captura do editor com abas](https://cursor.com/changelog/3-0#agent-tabs-in-the-editor) e os [controles de layout](https://cursor.com/changelog/2-3). Compare o alinhamento das abas, a continuidade dos painéis e o contraste contido entre lista e inspetor. Use o editor gráfico como referência. Evite reproduzir a página comercial ou a interface de linha de comando.
- **macOS** orienta o sistema. Os guias de [janelas](https://developer.apple.com/design/human-interface-guidelines/windows), [menus](https://developer.apple.com/design/human-interface-guidelines/menus), [barras de ferramentas](https://developer.apple.com/design/human-interface-guidelines/toolbars), [barras laterais](https://developer.apple.com/design/human-interface-guidelines/sidebars) e [painéis divididos](https://developer.apple.com/design/human-interface-guidelines/split-views) orientam foco, comandos locais e seleção persistente.
- Em **Arquivos**, siga a [prévia do Finder](https://support.apple.com/en-gb/guide/mac-help/mchl1e4644c2/27/mac/27). Em **Processos**, use as [colunas e a inspeção do Monitor de Atividade](https://support.apple.com/en-bh/guide/activity-monitor/actmntr1001/mac). Em **Logs**, combine busca e filtro como no [Console](https://support.apple.com/en-mide/guide/console/cnslbf30b61a/1.1/mac/27).
- [Linear](https://linear.app/now/behind-the-latest-design-refresh) é uma referência secundária para reduzir a competição entre títulos, ícones e conteúdo. A carta da baía, os símbolos e os dados são próprios de Santa Bruma.

## Como compor uma ferramenta

1. Use os tokens de `src/view/style.css`. A lista usa grafite `#18191b`, o painel lateral `#222325` e o texto `#e5e5e6`. Um filete de 1 px separa regiões. Evite cartões aninhados, sombras internas, pílulas de estado e desfoque indiscriminado.
2. Use Manrope a 12–13 px nos controles, algarismos tabulares em horas e PIDs, monoespaçada no terminal e Lora no texto editorial. Compare a linha de base de ícones de 15 px com as letras ao lado. Corrija o desenho sem reduzir o alvo de clique.
3. Mantenha seleção e detalhes sincronizados. No evento de extração, a hora da máquina pertence aos metadados e a hora da publicação continua no texto de `copia.txt`. Nunca invente linhas para preencher uma tabela.

## Checklist de revisão

- [ ] Em 1280 × 800, coloque Logs e Processos lado a lado com `Alt+[` e `Alt+]`. Alterne com `Alt+J`. A seleção deve continuar visível na janela inativa.
- [ ] Confira busca com `Ctrl+F`, setas, Home, End e Esc. Ordene por nome ou PID. Abra o menu com `Alt+B` e navegue sem mouse.
- [ ] Teste F9 para o inspetor ou a ajuda do terminal. Arraste o divisor ou use Tab e as setas. Duplo clique restaura a largura inicial. Em janelas estreitas, os detalhes ficam abaixo da lista.
- [ ] Confira o caso completo, o estado desligado, a busca vazia e as permissões. Revise os recortes em 390 px e o contraste com movimento reduzido.

### Buscar em Arquivos

A busca começa na pasta aberta. Assim que digitar, escolha **Disco de Redação** ou **Disco de Chuva** para ampliar a busca às três pastas daquela estação virtual. Use termos separados por espaços, sem precisar repetir os acentos. A coluna **Pasta** distingue arquivos com o mesmo nome; o inspetor indica se os termos aparecem no nome ou no texto. Fontes protegidas só são encontradas pelo nome enquanto não puderem ser lidas.

Clique duas vezes, pressione Enter sobre o resultado ou use **Mostrar na pasta** no menu de contexto. O arquivo fica selecionado na pasta correta; **Voltar** reabre a pasta anterior. A busca não altera arquivos ou atravessa estações.

Teste no Chromium com o mesmo entrypoint do jogo: `node tests/desktop-file-search.mjs`. Use `BRUMA_SEARCH_SCREENSHOTS` para gravar capturas de 1280 e 430 px.
