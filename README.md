<div align="center">

```
██████╗ ███████╗███████╗██╗  ██╗████████╗ ██████╗ ██████╗     ██████╗  ██████╗ ███████╗███████╗██╗███████╗
██╔══██╗██╔════╝██╔════╝██║ ██╔╝╚══██╔══╝██╔═══██╗██╔══██╗    ██╔══██╗██╔═══██╗██╔════╝██╔════╝██║██╔════╝
██║  ██║█████╗  ███████╗█████╔╝    ██║   ██║   ██║██████╔╝    ██║  ██║██║   ██║███████╗███████╗██║█████╗
██║  ██║██╔══╝  ╚════██║██╔═██╗    ██║   ██║   ██║██╔═══╝     ██║  ██║██║   ██║╚════██║╚════██║██║██╔══╝
██████╔╝███████╗███████║██║  ██╗   ██║   ╚██████╔╝██║         ██████╔╝╚██████╔╝███████║███████║██║███████╗
╚═════╝ ╚══════╝╚══════╝╚═╝  ╚═╝   ╚═╝    ╚═════╝ ╚═╝         ╚═════╝  ╚═════╝ ╚══════╝╚══════╝╚═╝╚══════╝
```

### `OPERAÇÃO TABELA ZERO` · Santa Bruma · 23h47

**Um thriller cyber-detetive e RPG investigativo inteiro dentro de um desktop fictício.**  
*7 dias. 12 pessoas. 16 vozes na sua cabeça. Nenhum tutorial segurando sua mão.*

[![Modo Offline](https://img.shields.io/badge/Modo_Offline-100%25_Jog%C3%A1vel-2f855a?style=for-the-badge)](README.md#jogar-em-30-segundos)
[![IA Mistral 5 Flash](https://img.shields.io/badge/IA-mistral--5--flash-d9a84e?style=for-the-badge)](README.md#ia-viva-com-openrouter-ou-mistral-opcional)
[![Campanha](https://img.shields.io/badge/Campanha-7_Dias_%C2%B7_~6h_%C2%B7_6_Finais-3182ce?style=for-the-badge)](README.md#o-dossi%C3%AA-em-n%C3%BAmeros)
[![RPG 2d6](https://img.shields.io/badge/RPG-16_Vozes_%C2%B7_125_Passivas_%C2%B7_10_Mon%C3%B3logos-805ad5?style=for-the-badge)](README.md#os-4-pilares-de-santa-bruma)

<br />

<img src="screenshots/tabela-zero/01-intro-archetypes.png" alt="Desktop Dossiê — Cais 4 sob chuva em Santa Bruma" width="96%" />

> *Ontem à noite, a analista **Lia Vidal** deixou um telefone reserva na redação do Jornal da Volta dizendo ter encontrado uma **"tabela fantasma"** no portal público da cidade. Duas horas depois, uma despedida apareceu na conta dela às `23h47` e sua mochila foi encontrada dobrada no **Cais 4**.*
>
> *Você tem **7 dias** para descobrir o que realmente aconteceu — antes que os boletos vençam, o rastreamento da Linha Clara feche sua estação ou o nome de alguém desapareça do sistema de vez.*

</div>

---

## Jogar em 30 Segundos

Pré-requisitos: **Node.js 22+** e **Bun** (`curl -fsSL https://bun.sh/install | bash`).

### Opção 1 — Navegador (Mais Fácil · 2 comandos)

```sh
npm install
npm run play
```

Compila em menos de 1 segundo, sobe a estação localmente em **`http://127.0.0.1:4173`** e abre em janela própria, sem abas nem barra de endereço, se houver um navegador Chromium (Chrome, Edge, Brave). Sem ele, abre uma aba comum.

- **Já jogava em outro navegador?** Os saves ficam no navegador em que foram criados. Use `OPEN_TAB=1 npm run play` para abrir uma aba no seu navegador padrão.

- **100% jogável offline** desde o primeiro segundo — sem conta, sem cartão, sem chave de API.
- **IA ao vivo integrada** — basta abrir **Configurações** no menu iniciar (`Alt+B`) e colar sua chave da OpenRouter ou da Mistral (sem mexer em `.env`).
- **Porta ocupada?** O launcher escolhe a próxima porta livre automaticamente. Também aceita `PORT=5000 npm run play` e `NO_OPEN=1 npm run play`.

### Opção 2 — Aplicativo Desktop Nativo (Electrobun)

```sh
npm install
npm run dev
```

Abre **Santa Bruma** em janela nativa desktop com Electrobun e a mesma tela de configuração de IA.

---

## Investigar com Íris

Abra um documento e escolha **Conversar com Íris**. No navegador, use o botão do recorte que quer discutir. O **Mural** também dá acesso à mesma conversa. Em **Fontes da conversa**, revise as dezesseis fontes mais recentes que vêm marcadas por padrão. Você pode combinar até trinta e duas.

Conte com suas palavras o que os registros demonstram. Íris pode reconhecer mais de uma pista na mesma fala. Uma pergunta ou uma hipótese sem respaldo continua no histórico da conversa. Abrir uma fonte ou fixá-la no Mural não rende a pista nem XP.

No modo local, Íris reconhece combinações de palavras em português e pode ter dificuldade com paráfrases. Com a IA ativada, o modelo recebe a mensagem e as 128 últimas falas, podendo consultar até 40.000 caracteres de cada uma das 32 fontes selecionadas. O jogo limita as respostas de Íris a observações sobre o raciocínio e citações da sua fala.

A Íris também suporta **tool calling** nos dois provedores: ela pode listar, pesquisar e ler as fontes selecionadas por meio de `iris_list_sources`, `iris_search_sources` e `iris_read_source`. São ferramentas somente leitura, limitadas às fontes da conversa, com no máximo 8 rodadas e 24 chamadas por turno.

Íris também toma a iniciativa. Ela termina a resposta com um próximo passo e, quando você abre duas ou mais fontes sem comentar nenhuma, espera um tempo de leitura e puxa a conversa por uma notificação. Ela só aponta documentos que você já abriu e nunca diz o que eles provam. Com a IA ativada, cada conversa que ela puxa faz chamadas ao provedor com a sua chave.

Para guardar um cartão, abra-o e escolha **Desafixar do Mural**. Os fios ligados a ele são cortados. O cartão, inclusive uma nota pessoal, pode ser fixado novamente pelo **Acervo**.

## O Dossiê em Números

| Dimensão | Escala do Caso |
| :--- | :--- |
| **Campanha Única Autoral** | **7 dias** (`Manhã`, `Tarde`, `Noite`) · ~**6 horas** de investigação · **3 grandes reviravoltas** · **6 finais distintos** |
| **RPG Estilo *Disco Elysium*** | **4 personalidades absurdas** (vantagens, defeitos, testes exclusivos e dossiê de falência) · **16 vozes** · **125 checagens passivas** · **10 monólogos internos interativos** · **10 pensamentos** |
| **Mundo & Tocas de Coelho** | **12 personagens** com retratos pictóricos · **10 sites `.sb`** que evoluem por dia · **9 servidores** · **69 arquivos** |
| **Forense Tátil & Hacking** | **10 ferramentas** (filtro notch `140Hz`, fatiador hex `0x40`, calibração de relógio, diff clicável, OSINT, proxies, clonagem) |
| **Vida na Cidade & Economia** | **16 eventos interativos** · **8 bicos em 2 etapas** com dilemas morais · boletos, **Calor**, **Expurgo**, corretora de dados e agiota |
| **Zero Spoilers / Múltiplas Rotas** | **3 a 4 rotas independentes** para cada trava crítica (hacking, OSINT, engenharia social, empatia ou bicos) + **Mural progressivo** |

---

## Tour Visual por Santa Bruma

[Abra o contrato em andamento](screenshots/tabela-zero/07b-contrato.png) para ver a edição do dia, consultar o próximo boleto e voltar às últimas pistas fixadas no Mural.

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="screenshots/tabela-zero/09-monologo-interno.png" alt="Monólogos Internos Interativos Estilo Disco Elysium" />
      <br />
      <strong>Monólogos Internos Interativos &amp; 4 Personalidades Absurdas</strong><br />
      <sub>Discuta com as próprias vozes da sua cabeça — do <em>Auditor Messiânico do Excel</em> ao <em>Ator Falido de 14 CPFs Emocionais</em>. Cada perfil muda ferramentas iniciais, regras de jogo, falas da IA e manobras <code>2d6</code> exclusivas.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="screenshots/tabela-zero/10-minha-historia-lore.png" alt="Dossiê Pessoal da Sala 304 e Memórias Internas" />
      <br />
      <strong>Minha História · A Falência na Sala 304</strong><br />
      <sub>Acompanhe o dossiê pessoal do protagonista (e o arquivo <code>sobre-mim-sala-304.txt</code> na estação), explicando exatamente por que você aceitou R$ 300 de adiantamento acima de uma lavanderia portuária, com vantagem ativa, defeito crônico e memórias gravadas.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="screenshots/tabela-zero/02-comms-portraits-and-dice.png" alt="Mensagens, Celular Emprestado e Dados 2d6" />
      <br />
      <strong>Interrogatórios, Dispositivos Emprestados &amp; Dados 2d6</strong><br />
      <sub>Fale pela sua linha em Mensagens ou abra o <em>Celular de Lia</em>, a estação <em>Plantão-2</em> e o rádio de um capanga no Acesso Remoto. Teste <code>2d6</code> Brancos (repetíveis) e Vermelhos (únicos) enquanto o <em>Fluxo Mental</em> comenta cada detalhe.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="screenshots/tabela-zero/03b-navegador-ais-radar.png" alt="Radar Marítimo AIS e Sites Dinâmicos" />
      <br />
      <strong>10 Sites Dinâmicos &amp; Radar Marítimo AIS</strong><br />
      <sub>Explore portais governamentais, fóruns do Cais Escuro, arquivos da enchente de 2021 e telemetria marítima ao vivo — com inspeção de código-fonte, EXIF de fotos e diffs de página.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="screenshots/tabela-zero/04-ferramentas-espectro-tactile.png" alt="Bancada de Hacking e Forense Tátil" />
      <br />
      <strong>Bancada Forense Tátil (10 Ferramentas)</strong><br />
      <sub>Sintonize o filtro notch do <em>Espectro</em> em <code>140Hz</code>, calibre manualmente desvios de relógio no <em>Traço</em>, clique em linhas adulteradas no <em>Comparador</em> e quebre hashes com pistas OSINT no <em>Chaveiro</em>.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="screenshots/tabela-zero/05-ficha-rpg-thought-cabinet.png" alt="Ficha RPG e Gabinete de Ideias" />
      <br />
      <strong>16 Vozes Internas &amp; Gabinete de Ideias</strong><br />
      <sub>Evolua habilidades, internalize 10 pensamentos obsessivos ao longo dos turnos, equipe roupas/itens da Loja do Cais Escuro e equilibre <em>Fôlego</em> e <em>Moral</em> sob pressão.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="screenshots/tabela-zero/07-mural-quadro-visual.png" alt="Mural de Dedução com Fios Vermelhos" />
      <br />
      <strong>Mural Progressivo sem Spoilers &amp; Quadro Visual</strong><br />
      <sub>Fixe falas, logs e documentos como cartões arrastáveis, conecte provas com fios coloridos e reconstrua os 6 capítulos do dossiê sem ver pistas de capítulos futuros antes da hora.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="screenshots/tabela-zero/08-config-openrouter.png" alt="Tela de Configurações e OpenRouter" />
      <br />
      <strong>Configuração de conversas e áudio</strong><br />
      <sub>Salve a chave em <strong>Conexão</strong>. Em <strong>Modelos</strong>, escolha como os personagens respondem e teste a conexão. Em <strong>Leitura e áudio</strong>, ajuste o texto e o volume do porto e da chuva.</sub>
    </td>
  </tr>
</table>

---

## Os 4 Pilares de Santa Bruma

### 1. As 16 Vozes na Sua Cabeça (*Disco-like* RPG)
Cada ação dispara testes passivos invisíveis das suas habilidades — às vezes duas vozes **discutem entre si** no *Fluxo Mental* enquanto você lê um documento ou interroga um suspeito.

<details>
<summary><strong>Ver os 4 Atributos e as 16 Vozes Internas</strong></summary>

| Atributo | Vozes Internas | Papel na Investigação |
| :--- | :--- | :--- |
| **Intelecto** | `Lógica`, `Forense`, `Enciclopédia`, `Retórica` | Contradições em logs, metadados, leis municipais e confrontos com provas |
| **Psique** | `Empatia`, `Vontade`, `Paranoia`, `Espírito da Baixada` | Leitura emocional, resistência a subornos, armadilhas e a memória viva da cidade |
| **Técnica** | `Intrusão`, `Percepção`, `Insônia`, `Frieza` | Invadir servidores, notar ruídos e detalhes ocultos, agir sob risco letal |
| **Máscara** | `Camaleão`, `Insinuação`, `Submundo`, `Eletroquímica` | Impersonar Lia no celular emprestado, blefes, Cais Escuro e tentações |

</details>

### 2. Dispositivos Emprestados, Servidores & Forense Tátil
Você não investiga apenas olhando textos:
- **Máquinas dos outros:** o **Acesso Remoto** abre o Celular de Lia, a estação Plantão-2 e o rádio de `@corvo_mar`; o **Correio** forja remetentes. Cada linha tem contatos, histórico e suspeita próprios.
- **9 servidores interligados** com terminal virtual, busca sem acentos em disco multi-servidor, logs reais e pivôs de rede.
- **Forense manual:** nenhuma ferramenta "aperta um botão e resolve sozinha" — você ajusta frequência, offset de relógio, escolhe a linha adulterada no diff e monta dicionários OSINT com o que descobriu.

### 3. Economia de Sobrevivência, Calor & `Expurgo`
- **Boletos reais no calendário** (Dias 3, 5 e 6), **8 bicos laterais em 2 etapas** com escolhas éticas (**Limpa**, **Comunidade** ou **Submundo**), **Corretora de Dados**, upgrades de escritório, ferramentas **Mk.II** e até empréstimo de emergência se o caixa secar.
- **Calor dinâmico:** invadir à **Noite** e com **Tormenta** reduz seu rastro; exagerar dispara o encarecimento de mercado e a retaliação **`Expurgo`**, exigindo neutralização com `GhostTrace`.

### 4. IA Viva + Determinismo Blindado
As 12 personagens têm motor offline completo e determinístico. Quando você ativa a **OpenRouter** ou a **API direta da Mistral**, os diálogos livres ganham respostas improvisadas em tempo real usando **Structured Outputs (`json_schema`)**, estritamente validadas contra a lista imutável de fatos e ações permitidas de cada personagem — a IA nunca alucina senhas, nunca quebra o caso e cai suavemente para o modo offline se a rede oscilar.

---

## IA Viva com OpenRouter ou Mistral (Opcional)

O jogo já é **100% completo offline**. Se quiser ativar respostas improvisadas por LLM nos diálogos livres:

1. Rode o jogo (`npm run play` ou `npm run dev`).
2. Abra **Configurações** no menu iniciar (`Alt+B`) (ou **`Configurar IA`** na tela inicial).
3. Em **Conexão**, escolha **OpenRouter** ou **Mistral AI** e cole sua chave gerada em [openrouter.ai/keys](https://openrouter.ai/keys) ou [console.mistral.ai](https://console.mistral.ai), depois clique em **`Salvar chave`**.
4. Abra **`Modelos`**. O padrão é **Mistral 5 Flash**: **`mistralai/mistral-5-flash`** no OpenRouter ou **`mistral-5-flash`** na API direta. Você também pode escolher outro preset ou digitar um modelo compatível.
5. Clique em **`Testar conexão`** e pronto. Os limites ampliados permitem mensagens de até 20.000 caracteres, 300 mensagens no histórico atual, 32 fontes de até 40.000 caracteres na Íris e até 131.072 tokens de saída.

> **Segurança e privacidade:** sua chave fica salva **apenas localmente** no seu dispositivo (em armazenamento isolado, fora dos arquivos de save e nunca gravada no repositório). O servidor local de `npm run play` escuta apenas em `127.0.0.1` com verificação de origem.
>
> *(Opcional)* Também funciona via variáveis de ambiente:
> ```sh
> OPENROUTER_API_KEY="sk-or-v1-..." DOSSIE_AI_PROVIDER="openrouter" DOSSIE_AI_MODEL="mistralai/mistral-5-flash" npm run play
> MISTRAL_API_KEY="sua-chave" DOSSIE_AI_PROVIDER="mistral" DOSSIE_AI_MODEL="mistral-5-flash" npm run play
> ```

---

## Atalhos & Qualidade de Vida

<details>
<summary><strong>Atalhos de teclado da estação Santa Bruma</strong></summary>

| Atalho | Ação |
| :--- | :--- |
| `Alt + 1` … `Alt + 0` | Abrir / focar aplicativos da barra (`Contrato` até `Mural`) |
| `Alt + F` | Mostrar / ocultar painel **Fluxo Mental** |
| `Alt + B` | Abrir menu **Santa Bruma** (inclui Layout compacto e Configurações) |
| `Alt + [` / `Alt + ]` | Encaixar janela ativa à esquerda ou à direita |
| `Alt + Enter` / `Alt + M` / `Alt + Q` | Maximizar, minimizar ou fechar janela ativa |
| `Ctrl + F` | Buscar arquivos (sem diferenciação de acentos) dentro de **Arquivos** |
| `Esc` | Fechar menus, dados ou modal de configurações |

</details>

- **3 slots manuais + Autosave automático** a cada amanhecer.
- **Escala de fonte (`Normal` / `Grande`)** e **Layout compacto** salvos localmente.
- **Paisagem sonora procedural** em Web Audio (chuva no vidro e buzina do porto, com volumes independentes).

---

## Testes & Arquitetura

```sh
npm test                                              # 23 testes unitários (Node 22, zero rede)
CHROMIUM_PATH=/usr/bin/google-chrome npm run test:all # Suíte completa (Unitários + Playwright E2E)
```

<details>
<summary><strong>Mapa rápido do repositório & documentos de design</strong></summary>

- `scripts/play.mjs` — Launcher 1-comando (`npm run play`) com build via Bun e ponte local de IA (`127.0.0.1`)
- `src/kernel.ts` — Motor determinístico do jogo (tempo, RPG 2d6, economia, servidores, forense, Mural, finais)
- `src/case/` — Conteúdo autoral de *Operação Tabela Zero* (`characters.ts`, `servers.ts`, `websites.ts`, `voices_and_events.ts`, `gigs_and_deduction.ts`, `expansion.ts`)
- `src/ai/` & `src/main/` — Contratos NPC, ponte nativa Electrobun e adaptadores OpenRouter (`@openrouter/sdk`) e Mistral (`@mistralai/mistralai`)
- `src/view/` — Desktop React + janelas arrastáveis, `ConfigModal.tsx`, `CommsApp.tsx`, `HackWorkbench.tsx`, `DeductionBoard.tsx`, `sound.ts`

**Documentos de design:**
1. [Universo: Santa Bruma](docs/01-universo.md)
2. [Mecânicas e aplicativos](docs/02-mecanicas.md)
3. [IA para personagens, interrogatórios e manipulação](docs/03-ia-e-casos.md)
4. [Operação Tabela Zero — Caso Único (7 Dias)](docs/04-caso-piloto.md) *(contém spoilers)*
5. [Interface da estação de Santa Bruma](docs/06-interface.md)

</details>

---

<div align="center">
  <sub>Dispositivos, domínios <code>.sb</code>, servidores, credenciais e ferramentas existem exclusivamente dentro da simulação local do jogo.</sub>
</div>
