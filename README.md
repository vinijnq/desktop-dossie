# Desktop Dossiê · Operação Tabela Zero

Thriller cyber-detetive e RPG investigativo inteiro dentro de um desktop fictício em **Santa Bruma**. Um **único caso sombrio, complexo e 100% autoral** (~6h de investigação) que se desenrola ao longo de **7 dias** (`Manhã`, `Tarde`, `Noite`), combinando mecânicas de RPG no estilo *Disco Elysium*, 103 vozes internas passivas, 16 eventos aleatórios interativos, invasão de servidores fictícios, 10 sites temáticos dinâmicos, dispositivos emprestados/clonados, 8 bicos laterais em duas etapas com dilemas éticos, forense tátil e um mural progressivo sem spoilers.

![Mensagens com Retratos Pictóricos, Celular Emprestado, Dados 2d6 e Fluxo Mental](screenshots/tabela-zero/02-comms-portraits-and-dice.png)

## Jogar Agora (Jeito Mais Fácil)

Pré-requisitos: **Node.js 22+** e **Bun** (`curl -fsSL https://bun.sh/install | bash`).

### Opção 1 — Rodar no navegador (recomendado · 2 comandos)

```sh
npm install
npm run play
```

O comando compila o jogo em menos de 1 segundo, sobe um servidor local em **`http://127.0.0.1:4173`** e abre o jogo automaticamente no seu navegador.

- Funciona **100% offline** sem precisar criar conta nem configurar chave de API.
- Suporta **IA ao vivo via OpenRouter** diretamente pela tela de **Configurações** dentro do jogo (sem precisar editar `.env`).
- Se a porta `4173` estiver ocupada, o launcher escolhe automaticamente a próxima porta livre (ou use `PORT=5000 npm run play`). Use `NO_OPEN=1 npm run play` se não quiser abrir a aba automaticamente.

### Opção 2 — Rodar como aplicativo desktop nativo (Electrobun)

```sh
npm install
npm run dev
```

Abre o jogo em janela nativa com Electrobun (também com suporte completo à tela de **Configurações** da OpenRouter).

---

## Configurar IA Viva com OpenRouter (Opcional)

O jogo já vem completo no modo **Offline Determinístico** para todas as 12 personagens, dispositivos emprestados e testes `2d6`. Se quiser que as personagens improvisem respostas com IA em tempo real:

1. Inicie o jogo com `npm run play` (navegador) ou `npm run dev` (app nativo).
2. Clique em **Config IA** na barra superior — ou em **Configurar IA (OpenRouter)** logo na tela inicial.
3. Cole sua chave de API gerada em [openrouter.ai/keys](https://openrouter.ai/keys) e clique em **Salvar chave**.
4. Escolha um dos **modelos recomendados** com 1 clique (`openai/gpt-4o-mini`, `google/gemini-2.5-flash`, `anthropic/claude-3.5-haiku`, `openai/gpt-4.1-mini`, `anthropic/claude-sonnet-4` ou `meta-llama/llama-3.3-70b-instruct`) ou informe qualquer `provedor/modelo` personalizado da OpenRouter.
5. Clique em **Testar conexão** para confirmar a chave e o modelo, e ative o botão **OpenRouter: ATIVADO**.

![Tela de Configurações & OpenRouter](screenshots/tabela-zero/08-config-openrouter.png)

> **Privacidade e segurança:** sua chave é salva apenas localmente no seu dispositivo (separada dos arquivos de save do jogo), nunca é gravada no repositório e as respostas da IA continuam estritamente validadas contra os fatos e ações permitidas de cada personagem. Se ficar sem rede ou créditos, o jogo continua sem travar no modo offline.
>
> *(Opcional para usuários avançados)* Você também pode pré-configurar via variáveis de ambiente antes de iniciar:
> ```sh
> OPENROUTER_API_KEY="sk-or-v1-..." DOSSIE_OPENROUTER_MODEL="openai/gpt-4o-mini" npm run play
> ```

---

## O que dá identidade ao jogo

- **Caso único autoral com 3 grandes reviravoltas e múltiplas rotas (`Operação Tabela Zero`):** Começa como o desaparecimento de Lia Vidal após um vazamento portuário no Cais 4 e se desdobra sem spoilers antecipados nem tutoriais quebrando a imersão — toda pista é diegética e cada trava crítica oferece 3 a 4 rotas independentes (hacking, OSINT, engenharia social, empatia ou bicos).
- **RPG estilo *Disco Elysium* (`Ficha RPG` + `Fluxo Mental`):** 4 atributos × 4 vozes internas (**16 habilidades**), **103 checagens passivas** (incluindo debates internos entre vozes), **16 eventos interativos de Santa Bruma**, **testes `2d6` Brancos e Vermelhos** com dados animados, **Gabinete de Ideias** (10 pensamentos), **Fôlego**, **Moral**, XP/níveis, equipamentos e consumíveis.
- **Forense Tátil & Tocas de Coelho (10 sites dinâmicos + 9 servidores + 68 arquivos + 10 ferramentas):** Navegador com skins próprias, fotografia forense, radar AIS e notícias que evoluem dia a dia (`minDay`), mais bancada tátil (`Espectro` com filtro notch de frequência 140Hz e fatiador hexadecimal `0x40`, `Traço` com calibração manual de desvio `-14 min`, `Comparador` linha-a-linha clicável, `Chaveiro` OSINT, `NetMap`, `ExifScope`, `Tormenta`, `Correio Mascarado`, `Clonador` e `GhostTrace`).
- **Dispositivos emprestados & IA viva (`src/main/ai.ts`):** Alterne entre sua estação, o **Celular de Lia**, a sessão clonada **Plantão-2 (Mauro)** e o burner **`@corvo_mar`**. O adaptador OpenRouter usa saída estruturada JSON validada contra as ações permitidas de cada personagem, com fallback offline completo e determinístico.
- **Economia, Calor (`Expurgo`) e 8 Bicos Laterais em 2 Etapas:** Pague boletos nos Dias 3, 5 e 6, controle seu Calor (invadir à Noite reduz rastreamento), enfrente a retaliação `Expurgo` e conclua bicos investigativos escolhendo entre entrega **Limpa**, **Comunidade** (+Moral/+XP) ou **Submundo** (+Dinheiro/+Calor).
- **Mural Progressivo sem Spoilers (`Mural`) & Qualidade de Vida:** Capítulos III–VI e tokens de dedução só se destravam conforme você descobre as pistas (misturados a pistas falsas realistas), quadro visual com cartões arrastáveis e fios curvos, **6 finais distintos**, **3 espaços de salvamento + Autosave**, escala de fonte e paisagem sonora procedural em Web Audio (chuva e buzina do porto).

## Testes automatizados

```sh
npm test                                              # Testes unitários em Node
CHROMIUM_PATH=/usr/bin/google-chrome npm run test:all # Suíte completa (unitários + E2E no Chromium)
```

Dispositivos, domínios `.sb`, servidores, credenciais e ferramentas existem exclusivamente dentro da simulação local do jogo.

## Documentos de design

1. [Universo: Santa Bruma](docs/01-universo.md)
2. [Mecânicas e aplicativos](docs/02-mecanicas.md)
3. [IA para personagens, interrogatórios e manipulação](docs/03-ia-e-casos.md)
4. [Operação Tabela Zero — Caso Único (7 Dias)](docs/04-caso-piloto.md) *(spoilers)*
5. [Interface da estação de Santa Bruma](docs/06-interface.md)

