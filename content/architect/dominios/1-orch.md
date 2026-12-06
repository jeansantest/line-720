id: orch
nome: Agentic Architecture & Orchestration
cor: #c2452d
usa: agents-01, agents-02, agents-04, agents-07, agents-10, agents-13, agents-14, agents-16, agents-20, agents-23, agents-29, agents-30, agents-34, agents-40, agents-42

# Briefing
- Loop: continue em `tool_use`, termine em `end_turn`; nunca pelo texto.
- O coordenador decompõe, escolhe subagents e junta resultados.
- Subagents não herdam contexto: passe no prompt tudo o que precisam.
- Regra obrigatória vai em hook ou pré-requisito em código, não em prompt.
- Retome sessões quando o contexto ainda vale; senão, comece com resumo.

# Questões

## orch-01
tipo: unica
skill: Agentic Loops

Um loop próprio encerra quando a resposta do modelo contém texto. Às vezes ele para logo depois de um "Vou consultar o pedido agora", sem consultar nada. O que corrigir?

- [ ] Pedir no system prompt que o modelo nunca escreva texto antes de chamar tools
- [x] Decidir pelo `stop_reason`: seguir em `tool_use`, parar em `end_turn`
- [ ] Procurar no texto frases como "concluí" ou "pronto" antes de encerrar o loop
- [ ] Encerrar só depois de um número fixo de iterações, igual para todas as tarefas

> O sinal de controle é o `stop_reason`, e não o texto. Frases e contagem fixa são heurísticas frágeis; proibir texto não muda o critério do loop.

## orch-02
tipo: unica
skill: Coordinator-Subagent Orchestration

Um coordenador de pesquisa chama sempre os quatro subagents (busca, análise, síntese, relatório), mesmo para perguntas que um deles resolve. O custo triplicou. Qual mudança no coordenador?

- [ ] Unir os quatro subagents em um só, com um system prompt que descreve as quatro funções
- [x] Analisar a pergunta e escolher quais subagents chamar, em vez de rodar sempre a cadeia inteira
- [ ] Rodar os quatro subagents em paralelo, para que o custo extra ao menos não aumente a latência
- [ ] Trocar o coordenador por um modelo menor, já que ele só repassa tarefas aos subagents

> O coordenador deve decompor e selecionar conforme a complexidade. Paralelizar mantém o custo; um modelo menor pode decidir pior; fundir tudo perde o isolamento de contexto.

## orch-03
tipo: unica
skill: Coordinator-Subagent Orchestration

Um relatório sobre "impacto da IA na indústria criativa" saiu só com música e cinema. Cada subagent cumpriu bem a tarefa que recebeu, e a síntese usou tudo o que chegou. Onde está a falha mais provável?

- [x] Na decomposição do coordenador, estreita demais para o tema pedido
- [ ] Na síntese, que descartou os resultados sobre as demais áreas
- [ ] Na busca, cujo prompt deveria pedir para ampliar o tema por conta própria
- [ ] No relatório, que resumiu demais o que a síntese tinha entregado

> Os subagents fizeram o que receberam; o recorte nasceu no coordenador. As outras etapas não podem cobrir o que nunca foi pedido.

## orch-04
tipo: unica
skill: Subagent Context Passing

O subagent de síntese escreve conclusões sem citar as fontes que a busca encontrou. O coordenador pede apenas "sintetize as descobertas". O que deve mudar?

- [x] Passar no prompt da síntese os resultados completos, com as fontes
- [ ] Esperar que a síntese leia o histórico do coordenador, onde os resultados já estão
- [ ] Dar à síntese uma tool de busca na web, para que ela encontre as fontes de novo
- [ ] Pedir à busca que guarde os resultados na memória compartilhada entre os subagents

> Subagents não herdam o contexto do pai; o que precisam vai no prompt. Uma busca nova duplica trabalho e foge da especialidade da síntese.

## orch-05
tipo: unica
skill: Subagent Context Passing

Três buscas independentes levam 40 s cada e o coordenador as faz uma depois da outra, em turnos separados. Como reduzir a latência sem perder cobertura?

- [x] Emitir as três chamadas de subagent na mesma resposta do coordenador
- [ ] Juntar as três buscas num subagent só, com um prompt que cubra tudo
- [ ] Criar os subagents com `context: fork` para que herdem a conversa
- [ ] Cortar cada busca à metade das fontes para caber em 20 s

> Várias chamadas na mesma resposta rodam juntas; espalhadas por turnos ficam em série. Um subagent só continua em série; `context: fork` é de Skills e não paraleliza; cortar fontes perde cobertura.

## orch-06
tipo: unica
skill: Workflow Enforcement and Handoff

Um agent de reembolso deve verificar a identidade do cliente antes de `process_refund`. A instrução está no system prompt, mas em 2% dos casos ele pula a verificação. A regra é obrigatória. O que fazer?

- [x] Bloquear `process_refund` em código até que `verify_identity` tenha retornado um ID válido
- [ ] Repetir a instrução no fim do system prompt e incluir dois exemplos do fluxo correto
- [ ] Juntar verificação e reembolso numa tool só, que o modelo chama quando achar adequado
- [ ] Pedir ao modelo que confirme em texto que verificou a identidade antes de reembolsar

> Instrução tem taxa de falha diferente de zero; pré-requisito em código garante. A tool única ainda depende do modelo escolher o caminho certo, e a confirmação em texto não prova nada.

## orch-07
tipo: unica
skill: Workflow Enforcement and Handoff

Ao escalar para um atendente humano, o agent envia "cliente insatisfeito, favor verificar". O atendente não vê a conversa e precisa ler tudo de novo com o cliente. O que o handoff deve levar?

- [ ] A transcrição completa da conversa, para que o atendente tenha todos os detalhes à disposição
- [ ] Uma nota de 1 a 10 sobre a irritação do cliente, para que o atendente priorize o caso
- [ ] O link para o painel do cliente, onde o atendente encontra o histórico dos pedidos
- [x] Resumo estruturado: ID do cliente, problema, causa, tentativas e ação sugerida

> Quem recebe não tem a conversa: precisa de fatos e próximos passos prontos. A transcrição força a releitura; nota de irritação e link não explicam o caso.

## orch-08
tipo: unica
skill: Agent SDK Hooks

Três tools MCP devolvem datas em formatos diferentes: Unix timestamp, ISO 8601 e "dd/mm/aa". O agent às vezes compara datas errado. As tools são de terceiros. Onde normalizar?

- [ ] No system prompt, explicando os três formatos e pedindo atenção ao comparar datas
- [ ] Em um hook `PreToolUse`, que muda os argumentos para pedir sempre o mesmo formato
- [ ] Em uma tool extra de conversão, que o modelo chama quando encontrar uma data estranha
- [x] Em um hook `PostToolUse`, que converte as datas antes de o modelo ver o resultado

> `PostToolUse` intercepta o resultado e o normaliza de forma determinística. O prompt é probabilístico; mudar argumentos não muda o formato devolvido por terceiros; a tool extra depende do modelo lembrar.

## orch-09
tipo: unica
skill: Agent SDK Hooks

A política proíbe reembolsos acima de US$ 500 sem um humano. O agent já respeita isso em 99% dos casos por instrução. O jurídico exige 100% e um caminho para os casos bloqueados. Qual desenho atende?

- [ ] Um hook depois da tool que registra os reembolsos altos para auditoria mensal
- [ ] Um exemplo few-shot de recusa acima de US$ 500, somado à instrução que já existe
- [ ] Uma tool de escalonamento disponível, que o agent usa quando o valor parecer alto
- [x] Um hook antes da tool que nega valores acima do limite e orienta o agent a escalar

> Interceptar a chamada de saída garante o limite e o retorno orienta o desvio. Registrar depois não impede; exemplo e tool opcional continuam probabilísticos.

## orch-10
tipo: multipla
skill: Agent SDK Hooks

Quais regras pedem hook em vez de instrução no prompt? (Escolha 2)

- [x] Remover CPF dos resultados de tools antes de o modelo lê-los
- [ ] Responder com tom cordial mesmo quando o cliente estiver irritado
- [ ] Preferir explicações curtas quando o cliente for um usuário experiente
- [ ] Sugerir produtos relacionados quando fizer sentido para a conversa
- [x] Nunca enviar e-mail para domínios fora da lista aprovada

> Regras verificáveis que precisam valer sempre vão em hook. Tom, estilo e sugestões são julgamento e cabem em instrução.

## orch-11
tipo: unica
skill: Task Decomposition

Pedem a um agent "adicionar testes abrangentes a um sistema legado de 400 arquivos". Ele começou pelo primeiro arquivo em ordem alfabética e gastou o orçamento em utilitários triviais. Qual abordagem?

- [x] Mapear a estrutura e seguir um plano priorizado por impacto, ajustado ao que descobrir
- [ ] Começar pelos módulos com mais commits recentes e seguir essa ordem até o fim
- [ ] Gerar primeiro testes para os arquivos mais curtos, que terminam rápido e aumentam a cobertura
- [ ] Usar plan mode para fixar os 400 arquivos em ordem antes de escrever testes

> Tarefa aberta pede decomposição adaptativa guiada pelo impacto. Ordem por commits é um bom sinal, mas fixá-la ignora o que se descobre; arquivos curtos otimizam volume; um plano rígido de 400 arquivos não se ajusta.

## orch-12
tipo: unica
skill: Session State and Forking

Um time analisou um sistema por uma hora e quer comparar duas estratégias de refatoração a partir dessa mesma análise, sem que uma contamine a outra. O que usar?

- [x] Bifurcar a sessão (fork) em duas, cada uma seguindo uma estratégia
- [ ] Retomar a mesma sessão duas vezes seguidas, uma estratégia por vez
- [ ] Começar duas sessões novas e repetir a análise inteira em cada uma
- [ ] Pedir na mesma sessão as duas estratégias, alternando as mensagens

> O fork cria ramos independentes de uma base comum. Retomar a mesma sessão acumula as duas; recomeçar repete a hora de análise.

## orch-13
tipo: unica
skill: Session State and Forking

Ontem um agent analisou um módulo. Hoje, depois que o time mudou 30 dos 40 arquivos, alguém quer retomar a sessão. As leituras antigas estão no histórico. O que é mais confiável?

- [x] Começar uma sessão nova com um resumo estruturado da análise e a lista do que mudou
- [ ] Retomar a sessão de ontem e pedir que o agent continue de onde parou na análise
- [ ] Retomar a sessão de ontem e deixar o agent descobrir sozinho quais arquivos mudaram
- [ ] Retomar a sessão de ontem com um modelo de janela maior, para caber o que for relido

> Com a maior parte do material velho, os resultados antigos enganam mais do que ajudam. Retomar compensa quando o contexto ainda vale; avisar das mudanças ajuda quando são poucas.

## orch-14
tipo: unica
skill: Subagent Context Passing

Um coordenador no Agent SDK tem três subagents definidos em `agents`, com descrições claras, mas nunca delega: faz tudo sozinho. O que conferir primeiro?

- [x] Se a tool de subagent (`Agent`, antes `Task`) está entre as permitidas
- [ ] Se cada subagent usa o mesmo `model` do coordenador, condição para a delegação
- [ ] Se o prompt do coordenador repete a lista de subagents em instruções passo a passo
- [ ] Se os subagents recebem o histórico do coordenador, sem o qual não são chamados

> Sem a tool de subagent o coordenador não tem como delegar, por melhores que sejam as definições. O modelo não precisa ser igual; repetir a lista no prompt não cria a tool; subagent nunca herda o histórico.

## orch-15
tipo: unica
skill: Subagent Context Passing

Dois subagents, `revisor` e `auditor`, têm a mesma `description`: "Analisa código". O coordenador passou a mandar revisões de estilo para o auditor de segurança. O que ajustar?

- [ ] Dar ao auditor um `model` mais capaz, que recuse sozinho as tarefas de estilo
- [x] Reescrever cada `description` dizendo quando usar aquele subagent e quando não
- [ ] Juntar os dois num subagent só, com todas as tools e as duas especialidades
- [ ] Restringir as `tools` do auditor, que assim deixa de ser escolhido para estilo

> A `description` da AgentDefinition é o que o coordenador lê para escolher. Modelo e tools não mudam a escolha; juntar os dois perde a especialização e o isolamento.
