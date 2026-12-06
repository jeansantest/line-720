id: ctx
nome: Context Management & Reliability
cor: #1f6fb2
usa: agents-32, agents-33, agents-45, prompt-05, prompt-13, prompt-26, prompt-28, prompt-31, apps-15

# Briefing
- Fatos do caso (valores, datas, IDs) ficam fora do resumo.
- Escale quando o cliente pede, quando a política não cobre ou sem progresso.
- Erro propagado leva tipo, tentativa e resultado parcial.
- Anotações em arquivo resistem à degradação de contexto.
- Mantenha o vínculo afirmação-fonte em todas as etapas.

# Questões

## ctx-01
tipo: unica
skill: Long Conversation Context

Um agent de suporte resume o histórico a cada 20 turnos. Depois do resumo, ele passou a dizer "valor combinado anteriormente" em vez de "R$ 1.240,00" e esqueceu o prazo pedido. O que fazer?

- [ ] Desligar o resumo e enviar sempre o histórico completo, mesmo perto do limite
- [x] Manter fatos do caso (valores, datas, IDs) num bloco fora do resumo
- [ ] Resumir com mais frequência, para que cada resumo cubra menos turnos de conversa
- [ ] Pedir que o resumo seja mais longo, com pelo menos o dobro de palavras do atual

> Resumos tendem a apagar números e datas; fatos críticos precisam de um lugar próprio. Resumir mais ou mais longo mantém o risco; o histórico completo esbarra no limite.

## ctx-02
tipo: unica
skill: Long Conversation Context

Um agregador junta 12 relatórios de subagents em uma só entrada. A síntese costuma omitir achados dos relatórios do meio. Que ajuste ajuda?

- [ ] Juntar os 12 relatórios num parágrafo contínuo, sem títulos que distraiam
- [x] Abrir com um resumo dos achados e organizar o resto em seções
- [ ] Ordenar os relatórios por tamanho, deixando os menores no começo da entrada
- [ ] Pedir à síntese que leia tudo duas vezes antes de escrever o texto final

> Modelos aproveitam melhor início e fim; um resumo inicial e seções claras reduzem a perda do meio. Ordenar por tamanho não ataca a posição; texto corrido piora.

## ctx-03
tipo: unica
skill: Long Conversation Context

Um agent de devoluções consulta pedidos e recebe 40 campos por pedido, mas usa 5. Em conversas com vários pedidos, o contexto enche rápido. O que fazer primeiro?

- [ ] Limitar a conversa a dois pedidos e pedir ao cliente que abra outro chamado
- [x] Cortar o resultado aos campos usados antes de entrar no contexto
- [ ] Trocar por um modelo com janela maior, para caber mais pedidos por conversa
- [ ] Rodar `/compact` a cada nova consulta de pedido feita na conversa

> Cortar o que não é usado na origem evita o acúmulo. Janela maior e compactação tratam o sintoma; limitar pedidos piora o atendimento.

## ctx-04
tipo: unica
skill: Escalation and Ambiguity

Um cliente escreve "quero falar com um humano" logo no início, sobre uma troca simples que o agent resolveria. O que o agent deve fazer?

- [ ] Pedir o motivo antes de aceitar o encaminhamento
- [x] Encaminhar ao humano imediatamente, como pedido
- [ ] Resolver primeiro a troca e oferecer o humano depois
- [ ] Investigar o pedido para ver se é mesmo necessário

> Pedido explícito de humano é atendido na hora, mesmo em caso simples. Resolver antes ou pedir o motivo condiciona o atendimento a algo que o cliente não pediu e costuma piorar a experiência.

## ctx-05
tipo: unica
skill: Escalation and Ambiguity

A política de preços cobre ajuste para promoções do próprio site. Um cliente pede para igualar o preço de um concorrente. Nada na política fala disso. O que o agent deve fazer?

- [x] Escalar para um humano, pois a política não cobre o pedido
- [ ] Recusar, já que a política não autoriza igualar preços
- [ ] Aceitar, já que a política não proíbe igualar preços
- [ ] Aplicar a regra de promoções do site como aproximação

> Lacuna de política é gatilho de escalonamento. Recusar, aceitar ou aproximar é o agent criando política por conta própria.

## ctx-06
tipo: unica
skill: Escalation and Ambiguity

A busca por "Maria Souza" retorna três clientes. O agent escolhe o que tem pedido mais recente e segue com a troca. Qual é o comportamento certo?

- [x] Pedir outro identificador, como e-mail ou número do pedido
- [ ] Escolher o cliente com mais pedidos, que tende a ser o mais provável
- [ ] Seguir com o mais recente, mas registrar a escolha para auditoria
- [ ] Mostrar os três cadastros completos e pedir ao cliente que escolha

> Várias correspondências pedem esclarecimento, e não heurística. Mostrar cadastros completos expõe dados de outras pessoas.

## ctx-07
tipo: multipla
skill: Error Propagation

O subagent de busca falha após um timeout e devolve "busca indisponível". O coordenador encerra o relatório inteiro. Quais mudanças tornam a recuperação melhor? (Escolha 2)

- [x] O subagent tenta de novo localmente as falhas transitórias antes de propagar
- [x] O erro propagado diz o que foi tentado, o resultado parcial e alternativas
- [ ] O subagent devolve lista vazia como sucesso, para não interromper o fluxo
- [ ] O coordenador encerra o relatório em qualquer falha, por segurança
- [ ] O coordenador repete a pesquisa toda desde o início a cada falha

> Recuperação local e erro com contexto permitem decidir. Esconder a falha e encerrar tudo são os dois antipadrões; recomeçar tudo desperdiça.

## ctx-08
tipo: unica
skill: Error Propagation

Duas das seis fontes de uma pesquisa ficaram indisponíveis, mas o relatório final não diz nada e soa completo. Como a síntese deve tratar isso?

- [x] Indicar o que está bem apoiado e quais áreas ficaram sem fonte
- [ ] Repetir as buscas das duas fontes e, se falharem de novo, interromper o relatório
- [ ] Trocar as duas fontes pelas mais próximas encontradas e seguir sem mencionar a troca
- [ ] Atrasar o relatório até que todas as seis fontes voltem a funcionar normalmente

> Anotar a cobertura mantém o leitor informado. Interromper tudo por duas fontes é exagero; trocar sem avisar esconde a mudança; esperar pode nunca terminar.

## ctx-09
tipo: unica
skill: Error Propagation

Um subagent de análise encontra um PDF corrompido entre 50. Hoje ele lança uma exceção e o coordenador perde as 49 análises prontas. O que fazer?

- [ ] Ignorar o PDF corrompido e devolver as 49 análises sem mencioná-lo
- [ ] Manter a exceção, para que alguém corrija o PDF e rode tudo outra vez
- [ ] Repetir a análise do PDF até três vezes e só então lançar a exceção
- [x] Devolver as 49 análises e um erro estruturado sobre o PDF corrompido

> Resultado parcial com erro explícito preserva trabalho e informa a decisão. Ignorar esconde; a exceção desperdiça; repetir não conserta um arquivo corrompido e ainda termina em exceção.

## ctx-10
tipo: unica
skill: Large Codebase Exploration

Depois de duas horas explorando um sistema grande, o agent passou a citar "padrões típicos" em vez das classes que encontrou antes. O que ajuda a manter o que foi descoberto?

- [ ] Aumentar o esforço de raciocínio, para que o agent pense mais antes de responder
- [x] Registrar os achados num arquivo de anotações e consultá-lo depois
- [ ] Reler todos os arquivos já explorados antes de responder a cada nova pergunta
- [ ] Pedir ao agent que se esforce para lembrar as classes específicas encontradas

> Um arquivo de anotações sobrevive à degradação do contexto. Reler tudo enche o contexto de novo; pedir esforço não recupera o que se perdeu.

## ctx-11
tipo: unica
skill: Large Codebase Exploration

Um coordenador de exploração com cinco agents precisa sobreviver a uma queda do processo e retomar de onde parou. O que desenhar?

- [ ] Retomar a sessão do coordenador com `--resume`, que traz o estado dos cinco agents
- [x] Cada agent exporta o estado num local fixo, lido pelo coordenador ao retomar
- [ ] Manter todo o estado no contexto do coordenador, que é salvo no fim da execução
- [ ] Fazer o coordenador salvar um resumo em prosa da exploração a cada hora

> Estado estruturado de cada agent, em local conhecido, permite retomar. Contexto em memória se perde na queda; retomar a sessão do coordenador não traz o estado dos outros agents; resumo em prosa a cada hora perde detalhes e o que veio depois.

## ctx-12
tipo: multipla
skill: Human Review and Confidence

Um extrator de notas tem 97% de acerto geral e o time quer tirar a revisão humana. Quais verificações vêm antes? (Escolha 2)

- [ ] Confirmar que o acerto geral ficou acima de 95%
- [ ] Pedir ao modelo uma nota de confiança mais alta
- [ ] Rodar o mesmo conjunto de teste outra vez
- [x] Medir o acerto por tipo de documento e por campo
- [x] Calibrar os limiares de confiança com um conjunto rotulado

> Médias escondem segmentos ruins, e confiança só serve se calibrada com dados rotulados. Média, nota pedida e repetição não mostram onde falha.

## ctx-13
tipo: unica
skill: Human Review and Confidence

Depois de automatizar as extrações de alta confiança, como o time descobre erros novos que aparecerem nelas?

- [x] Revisar sempre uma amostra aleatória estratificada delas
- [ ] Revalidar o modelo inteiro a cada trimestre com o conjunto rotulado original
- [ ] Revisar só as extrações em que o cliente reclamar depois de usar o dado
- [ ] Revisar as extrações com confiança mais baixa entre as de alta confiança

> A amostragem estratificada contínua mede a taxa de erro e revela padrões novos. O conjunto original não contém os documentos novos; reclamações chegam tarde; olhar só a borda ignora o resto.

## ctx-14
tipo: unica
skill: Human Review and Confidence

Revisores humanos têm capacidade para 15% das extrações, e o objetivo é pegar o maior número de erros de extração. Quais devem ir para eles?

- [x] As de baixa confiança e as de documentos ambíguos ou contraditórios
- [ ] As de valor mais alto, onde um erro custa mais caro
- [ ] As de fornecedores novos, ainda sem histórico de extração
- [ ] Uma amostra uniforme de 15%, sem olhar confiança nem documento

> Priorize onde o erro é mais provável. Valor alto e fornecedor novo podem pedir regras próprias, mas não indicam erro de extração; amostra uniforme serve para medir, não para priorizar.

## ctx-15
tipo: unica
skill: Provenance and Uncertainty

Duas fontes confiáveis trazem taxas diferentes para o mesmo indicador: 12% e 17%. A síntese escolheu 12% sem dizer nada. O que deveria fazer?

- [x] Mostrar os dois valores, com fonte e data, e o conflito
- [ ] Usar a média das duas taxas, que equilibra as fontes
- [ ] Escolher o valor mais recente e omitir o mais antigo
- [ ] Escolher o valor mais conservador, que reduz o risco

> Conflito entre fontes confiáveis é informação: anote-o com a origem. A data pode explicar a diferença, mas descartar ou combinar esconde isso.

## ctx-16
tipo: unica
skill: Provenance and Uncertainty

Na etapa de resumo, as afirmações perdem o vínculo com as fontes, e o relatório final não consegue citar nada. O que exigir dos subagents?

- [ ] Uma lista de fontes consultadas no fim de cada resumo, separada das afirmações
- [ ] Resumos mais longos, para que as fontes caibam no texto de cada afirmação
- [ ] Que a síntese procure de novo a fonte de cada afirmação antes de escrever
- [x] Pares afirmação-fonte (URL, documento, trecho), preservados na síntese

> O mapeamento afirmação-fonte estruturado sobrevive às etapas. Uma lista solta não diz qual fonte apoia o quê; buscar de novo duplica o trabalho.

## ctx-17
tipo: unica
skill: Provenance and Uncertainty

Um agent de pesquisa junta a receita trimestral de cinco empresas, as notícias da semana e achados técnicos. A síntese escreve tudo em parágrafos corridos, e os leitores não conseguem comparar os números. O que pedir?

- [x] Formato por tipo: números em tabela, notícia em prosa, achado em lista
- [ ] Tudo em tabela, o formato mais fácil de comparar para qualquer conteúdo
- [ ] Tudo em lista com marcadores, para que cada fato fique numa linha só
- [ ] Parágrafos mais curtos, com os números em negrito para chamar atenção

> Cada tipo de conteúdo tem o formato que o serve. Notícia em tabela perde o contexto; tudo em lista quebra a narrativa; negrito não resolve a comparação.

## ctx-18
tipo: unica
skill: Provenance and Uncertainty

Num relatório, metade das conclusões tem várias fontes concordando; a outra metade se apoia num estudo só ou em fontes que divergem. Hoje tudo aparece com o mesmo peso. Como estruturar?

- [ ] Remover as conclusões de fonte única, para o relatório ficar mais confiável
- [x] Seções separadas para o estabelecido e o contestado, com as fontes de cada
- [ ] Uma nota de confiança de 0 a 10 em cada conclusão, dada pela própria síntese
- [ ] Apresentar só o consenso e mandar as fontes divergentes para um anexo

> Separar o estabelecido do contestado, mantendo como cada fonte caracteriza o achado, deixa o leitor pesar cada coisa. Remover perde informação; nota sem critério parece precisa e não é; o anexo esconde a divergência.
