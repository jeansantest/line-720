cenario: produtividade
titulo: Produtividade de devs com Claude

# Contexto
Uma empresa monta, com o Claude Agent SDK, um assistente interno que ajuda devs a entender sistemas legados, gerar código repetitivo e automatizar tarefas. Ele usa as tools nativas (Read, Write, Edit, Bash, Grep, Glob) e servidores MCP com o catálogo de serviços e o sistema de tickets.

# Questões

## tooling-506
tipo: unica
skill: Built-in Tools

Um dev pergunta "como funciona a autenticação deste sistema?". O assistente abriu com Read os 120 arquivos da pasta `src/` antes de responder, e a resposta saiu genérica e lenta. Qual estratégia é melhor?

- [ ] Achar com Glob os arquivos com `auth` no caminho e abrir todos eles com Read
- [ ] Ler o README e responder a partir dele, sem abrir arquivos de código
- [ ] Usar Bash com `cat src/**/*` e carregar tudo
- [x] Achar as entradas com Grep e seguir os imports com Read

> Construir o entendimento aos poucos, das entradas para as dependências, foca no que importa. Glob por nome perde arquivos de auth com outros nomes; o README pode estar desatualizado; carregar tudo repete o problema.

## tooling-507
tipo: unica
skill: MCP Server Integration

O servidor MCP do catálogo tem a tool `find_service`, que devolve dono, dependências e SLA de cada serviço. Mesmo assim, o assistente prefere procurar no código com Grep e responde sem o dono e o SLA. A descrição atual é "busca serviços". O que fazer?

- [ ] Pôr no prompt "use sempre o catálogo para serviços"
- [ ] Expor o catálogo como resource, além da tool, para que o assistente o veja
- [x] Detalhar a descrição de `find_service`, dizendo o que ela devolve e que o código não tem
- [ ] Remover o Grep do assistente, para que ele só possa usar a tool do catálogo

> Uma descrição rica mostra por que a tool MCP é melhor que o Grep para essa pergunta. Tirar o Grep atrapalha outras tarefas; a regra no prompt cria atalho por palavra; o resource ajuda a descobrir dados, mas não explica a tool.

## tooling-508
tipo: multipla
skill: Built-in Tools

Para reduzir chamadas desnecessárias, o time está revisando os registros do assistente e marcando quais escolhas de tool nativa foram adequadas para cada tarefa. Quais pares de tool e tarefa estão certos? (Escolha 2)

- [ ] Grep para listar os arquivos de uma pasta pela extensão
- [x] Glob para achar todos os arquivos `**/*.stories.tsx` do projeto
- [x] Grep para achar onde a mensagem "token expirado" é gerada
- [ ] Glob para achar quais arquivos importam o hook `useAuth`
- [ ] Edit para recriar do zero um arquivo gerado inteiramente novo

> Glob casa caminhos; Grep busca conteúdo. Achar quem importa algo é busca de conteúdo (Grep); arquivo novo inteiro é Write; listar por extensão é padrão de caminho (Glob).

## tooling-509
tipo: unica
skill: Tool Interface Design

A tool `tickets(acao, ...)` atende nove ações (criar, comentar, fechar, reabrir...) com 25 parâmetros opcionais. O assistente manda parâmetros de uma ação em outra, como `motivo_fechamento` ao comentar. A descrição já lista as nove ações. Qual mudança reduz mais os erros?

- [ ] Validar na tool e devolver erro quando chegar um parâmetro que não pertence à ação
- [ ] Exemplos few-shot de chamadas certas no system prompt
- [x] Dividir em tools específicas, como `criar_ticket` e `fechar_ticket`, cada uma com só os seus parâmetros
- [ ] Transformar `acao` num enum e acrescentar exemplos de chamada de cada ação na descrição

> Contratos próprios por ação tiram do caminho os parâmetros que não cabem. Enum e exemplos ainda deixam os 25 parâmetros juntos; validar só detecta depois do erro; exemplos no prompt não mudam o contrato.

## ccfg-507
tipo: unica
skill: Slash Commands and Skills

O roteiro `/checar-deploy` que o time inteiro usa está em `~/.claude/commands/` de um dev só. Quando ele sai de férias, ninguém tem o comando. O time quer que todos o tenham e que mudanças passem por review. O que fazer?

- [x] Levar o roteiro para uma Skill do projeto, versionada no git
- [ ] Pedir que cada dev copie o arquivo para o seu próprio `~/.claude/commands/`
- [ ] Colar o roteiro no `CLAUDE.md` do projeto
- [ ] Expor o roteiro como tool de um servidor MCP no escopo de usuário de cada um

> O que é do time vai para o escopo do projeto, que passa por review. Cópias pessoais divergem; o `CLAUDE.md` carrega sempre e não é invocável; escopo de usuário continua pessoal.

## ccfg-508
tipo: unica
skill: Iterative Refinement

Um script de migração quebra quando o campo `data_cancelamento` vem nulo. O dev já pediu duas vezes "trate os nulos com cuidado" e cada versão tratou de um jeito diferente: uma usou a data de hoje, outra pulou o registro. Qual o próximo pedido?

- [ ] Pedir ao Claude que revise o script inteiro procurando problemas parecidos
- [ ] Pedir uma terceira versão e escolher, das três, a que parecer mais correta
- [ ] Descrever em prosa, com mais detalhes, o que significa tratar nulos com cuidado
- [x] Um caso de teste com um registro nulo na entrada e a saída esperada para ele

> Um exemplo concreto de entrada e saída fixa o comportamento que a prosa deixou ambíguo. Revisar o script não diz o que é certo; escolher entre versões não converge; mais prosa repete a ambiguidade.

## ccfg-509
tipo: unica
skill: Slash Commands and Skills

A Skill `/novo-servico` cria o esqueleto de um serviço a partir de um nome. Devs novos a chamam sem argumento porque não sabem que ela espera um nome, e o resultado sai como `servico-sem-nome`. O time quer orientar quem invoca, sem bloquear ninguém. O que configurar?

- [ ] Uma regra no `CLAUDE.md` pedindo sempre o nome antes de rodar a Skill
- [ ] Um hook `UserPromptSubmit` que bloqueia `/novo-servico` sem texto depois
- [ ] Um nome padrão na Skill, a ser renomeado depois pelo próprio dev
- [x] `argument-hint` no frontmatter da Skill, indicando o nome esperado

> O `argument-hint` mostra a quem invoca qual parâmetro a Skill espera. A regra no `CLAUDE.md` é indireta; o hook bloqueia sem orientar; um nome padrão é o problema atual.

## orch-512
tipo: unica
skill: Subagent Context Passing

O assistente tem um subagent `revisor-seguranca`, configurado com tools e prompt próprios, mas ele quase nunca é usado, mesmo em pedidos como "veja se esse endpoint vaza dados". A descrição dele é "agent auxiliar". O que ajustar?

- [ ] Acrescentar ao prompt principal uma lista de palavras que devem acionar o revisor
- [ ] Passar o conteúdo do revisor para o prompt principal e remover o subagent
- [x] Reescrever a descrição dizendo o que ele faz e quando usá-lo
- [ ] Dar ao subagent mais tools, para que ele se torne útil em mais tipos de pedido

> A descrição na definição do subagent é o que orienta a delegação. Mais tools não tornam a escolha mais clara; lista de palavras é frágil; incorporar ao prompt principal perde o isolamento.

## orch-513
tipo: unica
skill: Workflow Enforcement and Handoff

O assistente abre pull requests pela tool `abrir_pr`. O time quer que nenhum PR seja aberto sem os testes terem passado localmente na mesma tarefa. O CI já roda os testes depois que o PR é aberto. O que garante a regra?

- [ ] O CI atual, que bloqueia o merge se algum teste falhar
- [ ] Exemplos no prompt de tarefas que rodam os testes antes de abrir o PR
- [x] `abrir_pr` só funciona se houver registro de testes aprovados na tarefa atual
- [ ] Um hook depois de `abrir_pr` que roda os testes e comenta o resultado no PR

> Um pré-requisito em código impede a ação antes que ela aconteça. O hook depois e o CI agem com o PR já aberto; exemplos no prompt reduzem, mas não garantem.

## output-502
tipo: unica
skill: Prompt Criteria

O assistente classifica a gravidade dos bugs abertos em quatro níveis. Duas pessoas que pedem a mesma análise recebem níveis diferentes para bugs parecidos. Hoje o prompt só lista os nomes dos níveis. O que traz consistência?

- [ ] Exemplos few-shot de um bug por nível, sem critérios escritos entre eles
- [ ] Uma segunda instância que revisa a gravidade dada pela primeira
- [ ] Reduzir para dois níveis, que são mais fáceis de distinguir
- [x] Critérios escritos por nível, com exemplos concretos de cada um

> Critérios explícitos com exemplos por nível definem a fronteira. Exemplos sem critério deixam o motivo implícito; outra instância herda a mesma falta de critério; dois níveis perdem informação que o time usa.
