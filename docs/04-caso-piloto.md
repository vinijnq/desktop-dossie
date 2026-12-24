# Operação Tabela Zero — Caso Único (7 Dias em Santa Bruma)

**Spoilers de design. Campanha fechada e totalmente autoral.**

## Premissa
O jogo foi pivotado para um **único caso profundo e sombrio** ambientado em Santa Bruma ao longo de **7 dias** (`Manhã`, `Tarde`, `Noite`). Não há geração procedural de casos: cada arquivo, servidor comprometido, site, registro de balsa, pacote hexadecimal, bico lateral e traição é escrito à mão.

## As 3 Reviravoltas
1. **O Suicídio Forjado (Dias 1–3):** Lia Vidal não pulou do Cais 4 e não publicou o bilhete das `23:47`. O registro do Portão B do Terminal das Marés está adiantado em `+14 min` (provando que Mauro embarcou às `22:38`, não `22:52`), Mauro foi chantageado com a fila cirúrgica da filha no posto da Baixada para derrubar a câmera `cam-cais-04` às `23:32`, e o post das `23:47` partiu de uma sessão clonada dentro do Anexo do Cais.
2. **Tabela Zero e a Enchente de 2021 (Dias 4–5):** Em novembro de 2021, **Carlos Viana** (Linha Clara / Porto Sul) atrasou manualmente a abertura da Comporta 3 (`VALVULA_03_HOLD`, 47 min) para alagar a Baixada do Canal, condenar o `Lote 14-B` e transferi-lo à fachada **Maré Viva** (**Renato Dantas**). **14 moradores morreram.** Para abafar homicídio culposo, Viana criou o daemon `sync-obito` / `tabela_zero` no portal *Janela*, coagindo o **Dr. Otávio Lemos** a apagar os 14 nomes como *"endereço inválido / emigrado"*.
3. **A Traição e o Sinal do Farol (Dias 5–7):** Decodificando bytes "corrompidos" no farol meteorológico (`farol-tx.sb`) com o `Espectro`, surge um SOS de Lia: **ela está viva**, resgatada no Cais 4 por **Joana Reis** (`@marebaixa`), e alerta: *"NÃO CONFIE NA HELENA"*. Invadindo `mail.jornaldavolta.sb`, o jogador descobre que sua própria cliente (**Helena Prado**) repassava seus relatórios a Viana. Resta desviar o matador **Dário Braga (`@corvo_mar`)**, sobreviver ao `expurgo` de Viana e fechar os 6 capítulos do Mural antes da meia-noite do Dia 7.

## Sistemas Integrados
- **RPG estilo Disco Elysium:** 4 atributos × 4 vozes internas (`Fluxo Mental`), testes `2d6` Brancos e Vermelhos com modificadores de pista, `Gabinete de Ideias` (10 pensamentos internalizáveis por turno), `Fôlego`, `Moral`, XP/níveis, equipamentos de mesa e consumíveis.
- **10 Sites Simulados (`Navegador`):** `janela.santabruma.sb`, `chuva.arq.sb`, `jornaldavolta.sb`, `ais.portobr.sb`, `mareviva-log.sb`, `cais-escuro.onion.sb`, `nautica-dantas.sb`, `saude-baixada.sb`, `clima-farol.sb`, `webmail.sb`.
- **9 Servidores Fictícios (`Terminal` + `Ferramentas`):** `estacao-local`, `chuva-node.sb`, `term-mares.sb`, `farol-tx.sb`, `mail.jornaldavolta.sb`, `srv-jan-stage.sb`, `srv-saude-sync.sb`, `srv-draga-09.sb`, `srv-clara-ops.sb`.
- **10 Ferramentas Interativas:** `NetMap`, `Comparador`, `ExifScope`, `Chaveiro`, `ProxyChain`, `Traço`, `Espectro`, `Correio Mascarado`, `Clonador`, `GhostTrace`.
- **3 Máquinas no Acesso Remoto:** Celular de Lia, Plantão-2 (Mauro) e rádio de `@corvo_mar` (Dário), além da linha própria e de 5 remetentes forjados no Correio.
- **7 Bicos Laterais + Economia + Calor (`Expurgo`):** Contas a pagar nos Dias 3, 5 e 6; cada bico rende dinheiro e destrava pistas reais da conspiração principal.
- **Mural Híbrido:** Quadro visual livre com fios tipados + Reconstrução em 6 capítulos verificados em lote + 6 finais distintos.
