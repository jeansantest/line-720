# Design

**Fantasia:** um mapa de metrô. Cada domínio da prova é uma linha, cuja espessura é o peso na prova. O destino é a estação 720.

**Pilar:** toda mecânica ensina um conceito.

| Mecânica | Conceito |
|---|---|
| Janela de contexto enche a cada questão; cheia, a viagem acaba | Context window finita |
| Erro gasta muito mais tokens | Contexto poluído |
| 3 acertos seguidos = cache hit, questão custa pouco | Prompt caching |
| `/compact` libera espaço | Compaction |
| `grep` elimina 2 alternativas, mas gasta tokens | Tool call tem custo |
| `advisor` mostra a ideia-chave, gasta mais tokens | Consultar outro modelo |

**Modos**
1. *Estações*: 5 questões, feedback imediato, 1–3 estrelas; 60% libera a próxima.
2. *Revisão*: repetição espaçada (caixas Leitner; intervalos em `balanceamento.md`).
3. *Simulado*: pesos e tempo da prova, sem ajuda nem feedback até o fim. Usa primeiro os cenários inéditos de `content/simulado/`, depois os já vistos, depois questões das estações. Cenários não contam no domínio nem acendem janelas; erros entram na revisão.

**Nota de treino:** 100 + 900 × acerto. A Anthropic não publica a conversão real, então é só referência.

**Dados:** `localStorage`, chave `linha720`; exportar/importar na tela inicial.

## Recompensas visuais (v1.1)
Regra: **só aprender dispara recompensa**. Sem sorteio, sem moeda paga, sem perda por faltar um dia além de zerar a contagem.

| Recompensa | Dispara quando | Onde mudar |
|---|---|---|
| Janela acende na cidade (1 por questão) | último acerto da questão vale; errar depois apaga | `Cena.mapa` em `src/visual.js` |
| Farol no topo da torre | domínio inteiro aceso | idem |
| Vagão novo no trem | cada acerto da viagem | `Cena.estado` |
| Turbo, confete dourado, acorde | cache hit | `responder()` em `src/jogo.js` |
| Tom sobe a cada acerto seguido | sequência | `Som.certo` |
| Freada e tremor | erro | `Cena.erro` |
| 3 missões diárias | metas em `balanceamento.md` | `progresso()` |
| Trens novos | níveis 2, 4, 6, 8, 11 | `TRENS` em `src/visual.js` |

Simulado: sem cena e sem efeitos até a nota, para simular a prova. Som pode ser desligado no mapa; `prefers-reduced-motion` desliga o movimento.

## Chama, nível e missões (v1.2)
Marcação em `src/painel.js`, estilo no fim de `src/estilo.css`, regras em `src/jogo.js`.
- **Chama:** acende na 1ª questão do dia (momento em tela cheia). Cinza se ainda não jogou. Cores: laranja, rubra (7+ dias), azul (30+); ajuste em `CHAMAS`.
- **Semana:** últimos 7 dias, calculados da sequência atual.
- **Nível:** medalhão com anel de XP e o próximo trem. Aparece no mapa, na viagem e no resultado.
- **Missões:** selo ao cumprir; as barras enchem no resultado a partir do valor do início da viagem.

## Idioma e mapa (v1.3)
- Seletor PT/EN no topo da tela inicial. Trocar não altera progresso; primeira vez segue o idioma do navegador.
- Mapa: cada linha é um domínio, espessura = peso, trecho aceso = estações concluídas, estação amarela = próxima, cadeado = bloqueada. Todas descem até a estação 720, onde fica o simulado; a linha só acende até lá quando completa.
- Linhas com muitas estações viram serpentina; a última fila sempre segue para a direita, rumo à 720.

## Duas provas (v1.6)
- Seletor Developer/Architect na tela inicial. XP, nível, chama, missões e garagem são comuns; mapa, estações, percentual e simulado são de cada prova.
- No Architect, cada linha mistura questões próprias com questões do Developer que cobrem o mesmo objetivo (`usa:`). Acertar uma delas acende a janela nas duas cidades.
- O simulado do Architect mostra o contexto do cenário acima de cada questão, como na prova real.

## Vontade de terminar a linha (v1.7)
Tudo recompensa aprendizado: nenhuma mecânica pune nem dá prêmio por acaso.
- **Passageiros:** cada estação liberada mostra um passageiro por questão ainda não dominada (máximo 5 desenhados). Passar com 4/5 deixa 1 esperando, um convite para voltar e fazer 3 estrelas.
- **Estação terminal:** a última parada de cada linha (troféu) libera quando todas as estações têm estrela. Mini-simulado de `terminal_questoes` questões sorteadas da linha inteira, sem /compact, grep nem advisor e sem custo de tokens. Com `terminal_corte`% a linha conclui e acende até a 720. Medalha: bronze (corte), prata (80%), ouro (100%). Guardada em `S.term[dominio]`, separada das estrelas, para continuar valendo quando a linha ganhar estações.
- **Quase lá:** a linha começada mais perto do fim ganha um selo quando faltam de 1 a 3 paradas (terminal conta). O resultado da estação diz quantas paradas faltam e, na última, leva direto à terminal.
- **Missão da linha:** 4ª missão diária, "avançar uma estação na linha X". A linha é escolhida na primeira visita do dia (a começada mais perto do fim; senão a primeira por concluir) e só muda se o jogador trocar de prova antes de avançar. Conta quando uma estação ganha estrela nova ou mais estrelas, ou a terminal sobe de medalha.

## Guia da prova (v1.8)
- Só na Architect. Abaixo do mapa, os 30 itens do guia oficial agrupados por linha, cada um com o seu domínio (questões cujo último acerto vale ÷ questões do item).
- "Treinar" abre até `treino_questoes` questões daquele item, primeiro as não dominadas. Sem custo de tokens e sem poderes, como a revisão. XP normal por acerto; conta para a missão de estação ou revisão.
- Questões do simulado só entram no item depois de vistas, para o treino não gastar cenários inéditos.
- Um destaque no topo aponta o item mais fraco ("Comece por" enquanto não há progresso).
- O item de cada questão vem de `content/architect/guia.md` (ver COMO-EDITAR).
