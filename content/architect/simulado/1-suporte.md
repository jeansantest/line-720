cenario: suporte
titulo: Agent de suporte de uma loja

# Contexto
Uma loja on-line usa o Claude Agent SDK num agent de suporte que resolve trocas, cobranças e problemas de conta. Ele acessa o backend por tools MCP próprias: `get_customer`, `lookup_order`, `process_refund` e `escalate_to_human`. A meta é resolver 80% dos casos no primeiro contato, sabendo quando passar para uma pessoa.

# Questões

## orch-501
tipo: unica
skill: Workflow Enforcement and Handoff

O time já bloqueia em código `process_refund` até `get_customer` devolver um cliente verificado, e os reembolsos indevidos zeraram. Mas a resolução no primeiro contato caiu: quando o bloqueio dispara, o agent diz ao cliente que não consegue reembolsar e encerra. O que ajustar?

- [ ] Trocar o bloqueio por uma instrução no prompt, mais natural ao modelo
- [ ] Manter o bloqueio e forçar com `tool_choice` a chamada de `get_customer` no primeiro turno de toda conversa
- [ ] Manter o bloqueio e acrescentar um hook depois de `process_refund` que registre cada recusa para análise
- [x] Fazer o bloqueio dizer qual etapa falta, para o agent verificar o cliente e tentar de novo

> O bloqueio está certo; falta dizer ao agent como sair dele. Voltar ao prompt reabre a falha; forçar `get_customer` em toda conversa atrapalha os casos sem reembolso; registrar recusas não muda o comportamento.

## orch-502
tipo: unica
skill: Agent SDK Hooks

`lookup_order` devolve datas em Unix timestamp e o sistema legado de cobrança devolve "dd/mm/aa". O agent erra o prazo de 30 dias para devolução em cerca de 5% dos casos, quase sempre misturando as duas fontes. Qual solução?

- [ ] Um hook PreToolUse que valida o formato das datas enviadas como parâmetro em cada chamada
- [ ] Uma seção no system prompt explicando os dois formatos, com exemplos de conversão
- [ ] Um passo em que o agent confirma com o cliente a data da compra antes de calcular o prazo
- [x] Um hook PostToolUse que converte as datas para ISO 8601 antes de o modelo ler

> Normalizar o resultado antes de ele chegar ao modelo elimina a origem do erro. O PreToolUse olha a entrada, não a saída; explicação no prompt reduz, mas não zera; perguntar ao cliente traz um dado menos confiável que o do sistema.

## orch-503
tipo: unica
skill: Task Decomposition

Um cliente traz três assuntos: troca de um tênis com defeito, cobrança dupla e um pedido para igualar o preço de uma loja concorrente. A política cobre os dois primeiros e não diz nada sobre preço de concorrentes. Como o agent deve conduzir?

- [ ] Resolver os dois casos cobertos e pedir que o cliente abra outro chamado para o terceiro
- [ ] Tratar os três, aplicando ao terceiro a regra de preço do site
- [x] Resolver os dois cobertos e escalar só o terceiro, com resumo do que foi feito
- [ ] Escalar a conversa inteira, já que um dos assuntos exige a decisão de uma pessoa

> Decompor permite resolver o que a política cobre e escalar só a lacuna. Escalar tudo derruba a meta; outro chamado transfere o trabalho ao cliente; aplicar a regra mais próxima é decidir algo que a política não autoriza.

## orch-504
tipo: unica
skill: Agentic Loop

Para economizar tokens, o loop do agent executa a tool pedida e, na requisição seguinte, envia só a mensagem original do cliente e o system prompt. O agent passou a chamar `lookup_order` várias vezes seguidas para o mesmo pedido. Qual é a causa?

- [ ] Falta um limite fixo de iterações, que deveria ser o critério principal de parada do loop
- [ ] O resultado deveria voltar como texto do usuário
- [x] O histórico precisa trazer o pedido da tool e o `tool_result` correspondente
- [ ] O loop deveria encerrar logo após a primeira tool, já que o resultado está disponível

> O modelo decide o próximo passo com base no histórico; sem o resultado, repete a busca. Parar cedo impede o raciocínio; limite fixo não é critério principal; texto do usuário perde a ligação com a chamada.

## tooling-501
tipo: multipla
skill: Structured Tool Errors

O agent precisa decidir sozinho, a cada falha de `process_refund`, se tenta de novo, explica ao cliente ou escala. Quais informações o erro da tool deve trazer? (Escolha 2)

- [ ] O código HTTP do backend, que o agent pode interpretar sozinho
- [ ] O stack trace do serviço, para que o agent identifique a causa exata
- [ ] O nome do servidor que falhou, para que o agent escolha outro na próxima chamada
- [x] A categoria da falha: transitória, validação, regra de negócio ou permissão
- [x] Se repetir a chamada pode dar certo, como um campo booleano explícito

> Categoria e "pode repetir" são o que a decisão precisa. O código HTTP é ambíguo (um 400 pode ser validação ou regra); stack trace é ruído; o agent não escolhe servidores.

## tooling-502
tipo: unica
skill: Tool Interface Design

As descrições de `get_customer` e `lookup_order` foram reescritas com entradas, saídas e exemplos, e os testes isolados de cada uma passam. Mesmo assim, quando o cliente diz "meu pedido de troca de e-mail", o agent chama `lookup_order`. O system prompt contém "sempre consulte o pedido antes de responder". O que fazer?

- [x] Reescrever a frase do prompt que liga "pedido" à tool de pedidos
- [ ] Acrescentar mais exemplos de perguntas de conta à descrição de `get_customer`
- [ ] Unir as duas tools numa só, que decide internamente se busca conta ou pedido
- [ ] Forçar `get_customer` com `tool_choice` sempre que a mensagem mencionar e-mail

> Uma instrução sensível a palavra-chave no prompt pode vencer boas descrições. Mais exemplos não removem o gatilho; unir esconde os contratos; forçar por palavra cria outro atalho frágil.

## tooling-503
tipo: unica
skill: MCP Server Integration

O time quer ligar o agent ao sistema de chamados, um produto de mercado que já tem servidor MCP mantido pela comunidade, e ao motor interno de regras de reembolso, criado pela própria loja. Qual caminho?

- [ ] Escrever servidores próprios para os dois, para que o time controle todo o código das integrações
- [ ] Usar o servidor da comunidade e adaptar o motor de regras para responder no formato dele
- [ ] Expor os dois pela tool Bash, com chamadas `curl` documentadas no system prompt
- [x] Servidor da comunidade nos chamados e um servidor próprio só para o motor de regras

> Integrações padrão aproveitam servidores existentes; servidor próprio fica para o que é só da empresa. Reescrever tudo custa sem ganho; adaptar o motor ao servidor alheio inverte a dependência; `curl` pelo Bash perde descrição e controle.

## ctx-501
tipo: unica
skill: Escalation and Ambiguity

Um cliente escreve "isso é um absurdo, é a segunda vez que o tamanho vem errado". Ele não pede um atendente, e a troca está dentro do que o agent resolve. O que o agent deve fazer?

- [x] Reconhecer a frustração e oferecer a troca agora, escalando se o cliente insistir em falar com alguém
- [ ] Escalar de imediato, já que a irritação indica um caso que exige atenção humana
- [ ] Perguntar primeiro se o cliente prefere falar com uma pessoa, antes de oferecer a troca
- [ ] Fazer a troca sem comentar a irritação, para resolver o caso no menor número de turnos

> Frustração não é pedido de humano: o agent acolhe, resolve o que pode e escala se o cliente reiterar. Escalar por sentimento é um mau indicador; oferecer o humano primeiro atrasa a solução; ignorar a emoção piora a experiência.

## ctx-502
tipo: multipla
skill: Long Conversation Context

Conversas longas são resumidas a cada 15 turnos. O time vai criar um bloco de fatos enviado em todo pedido, fora do resumo. O que deve entrar nesse bloco? (Escolha 2)

- [x] Números de pedido, valores e situação de cada caso aberto
- [x] Prazos e promessas feitas ao cliente, como "estorno até dia 15"
- [ ] As regras da política de reembolso que se aplicam a este cliente
- [ ] O resultado completo das últimas chamadas de `lookup_order`
- [ ] Um resumo da conversa, refeito a cada turno pelo próprio agent

> Fatos transacionais e expectativas declaradas são o que o resumo costuma apagar. Política pertence ao system prompt; resultados completos enchem o contexto; outro resumo repete o problema.

## ctx-503
tipo: unica
skill: Escalation and Ambiguity

O agent escala 35% dos casos (a meta é 20%): manda trocas simples para humanos e, ao mesmo tempo, resolve sozinho exceções de política que deveriam subir. O system prompt diz "escale casos complexos". O que mudar?

- [ ] Escalar só quando a confiança informada pelo próprio agent ficar abaixo de um limite definido
- [ ] Um classificador de sentimento que escala as mais irritadas
- [ ] Um hook que bloqueia `escalate_to_human` até o agent tentar resolver o caso três vezes
- [x] Critérios explícitos de quando escalar, com exemplos de casos que sobem e de casos que o agent resolve

> "Complexo" é vago; critérios com exemplos ensinam a fronteira nos dois sentidos. Autoconfiança e sentimento medem mal a complexidade real; forçar tentativas ignora pedidos legítimos de humano.
