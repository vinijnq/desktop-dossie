# Desktop Dossiê · Operação Tabela Zero

Thriller cyber-detetive e RPG investigativo inteiro dentro de um desktop fictício em **Santa Bruma**. Um **único caso sombrio, complexo e 100% autoral** (~6h de investigação) que se desenrola ao longo de **7 dias** (`Manhã`, `Tarde`, `Noite`), combinando mecânicas de RPG no estilo *Disco Elysium*, 103 vozes internas passivas, 16 eventos aleatórios interativos, invasão de servidores fictícios, 10 sites temáticos dinâmicos, dispositivos emprestados/clonados, 8 bicos laterais em duas etapas com dilemas éticos, forense tátil e um mural progressivo sem spoilers.

![Mensagens com Retratos Pictóricos, Celular Emprestado, Dados 2d6 e Fluxo Mental](screenshots/tabela-zero/02-comms-portraits-and-dice.png)

## O que dá identidade ao jogo

- **Caso único autoral com 3 grandes reviravoltas e múltiplas rotas (`Operação Tabela Zero`):** Começa como o desaparecimento de Lia Vidal após um vazamento portuário no Cais 4 e se desdobra sem spoilers antecipados nem tutoriais quebrando a imersão — toda pista é diegética e cada trava crítica oferece 3 a 4 rotas independentes (hacking, OSINT, engenharia social, empatia ou bicos).
- **RPG estilo *Disco Elysium* (`Ficha RPG` + `Fluxo Mental`):** 4 atributos × 4 vozes internas (**16 habilidades**), **103 checagens passivas** (incluindo debates internos entre vozes), **16 eventos interativos de Santa Bruma**, **testes `2d6` Brancos e Vermelhos** com dados animados, **Gabinete de Ideias** (10 pensamentos), **Fôlego**, **Moral**, XP/níveis, equipamentos e consumíveis.
- **Forense Tátil & Tocas de Coelho (10 sites dinâmicos + 9 servidores + 68 arquivos + 10 ferramentas):** Navegador com skins próprias, fotografia forense, radar AIS e notícias que evoluem dia a dia (`minDay`), mais bancada tátil (`Espectro` com filtro notch de frequência 140Hz e fatiador hexadecimal `0x40`, `Traço` com calibração manual de desvio `-14 min`, `Comparador` linha-a-linha clicável, `Chaveiro` OSINT, `NetMap`, `ExifScope`, `Tormenta`, `Correio Mascarado`, `Clonador` e `GhostTrace`).
- **Dispositivos emprestados & IA viva (`src/main/ai.ts`):** Alterne entre sua estação, o **Celular de Lia**, a sessão clonada **Plantão-2 (Mauro)** e o burner **`@corvo_mar`**. O adaptador nativo OpenRouter usa saída estruturada JSON validada contra as ações permitidas de cada personagem, com fallback offline completo e determinístico.
- **Economia, Calor (`Expurgo`) e 8 Bicos Laterais em 2 Etapas:** Pague boletos nos Dias 3, 5 e 6, controle seu Calor (invadir à Noite reduz rastreamento), enfrente a retaliação `Expurgo` e conclua bicos investigativos escolhendo entre entrega **Limpa**, **Comunidade** (+Moral/+XP) ou **Submundo** (+Dinheiro/+Calor).
- **Mural Progressivo sem Spoilers (`Mural`) & Qualidade de Vida:** Capítulos III–VI e tokens de dedução só se destravam conforme você descobre as pistas (misturados a pistas falsas realistas), quadro visual com cartões arrastáveis e fios curvos, **6 finais distintos**, **3 espaços de salvamento + Autosave**, escala de fonte e paisagem sonora procedural em Web Audio (chuva e buzina do porto).

## Como executar e testar

Em um computador com Node.js 22+, Bun e sessão gráfica:

```sh
npm ci
npm test
npm run dev
```

Para rodar a suíte completa de testes (unitários em Node + E2E no Chromium sem servidor externo):

```sh
CHROMIUM_PATH=/usr/bin/google-chrome npm run test:all
```

Dispositivos, domínios `.sb`, servidores, credenciais e ferramentas existem exclusivamente dentro da simulação local do jogo.

### Diálogo opcional com OpenRouter

O jogo funciona offline por padrão. No app nativo, configure
`OPENROUTER_API_KEY` e `DOSSIE_OPENROUTER_ENABLED=1` no ambiente do processo,
abra **Contrato** e escolha **Habilitar ponte OpenRouter**. O modelo padrão
vem de `DOSSIE_OPENROUTER_MODEL` (ou `openai/gpt-4o-mini`), com substituição
opcional no campo da interface. As mensagens da conversa podem consumir
créditos e são enviadas junto de um contexto fictício limitado. A chave fica
no processo principal. Sem configuração, sem rede ou com falha na ponte,
as respostas continuam no motor offline.


## Documentos de design

1. [Universo: Santa Bruma](docs/01-universo.md)
2. [Mecânicas e aplicativos](docs/02-mecanicas.md)
3. [IA para personagens, interrogatórios e manipulação](docs/03-ia-e-casos.md)
4. [Operação Tabela Zero — Caso Único (7 Dias)](docs/04-caso-piloto.md) *(spoilers)*
5. [Interface da estação de Santa Bruma](docs/06-interface.md)
