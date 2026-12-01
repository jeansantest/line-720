cenario: codigo
titulo: Geração de código com Claude Code

# Contexto
Um time de 15 pessoas usa o Claude Code para gerar código, refatorar, depurar e documentar um monorepo com backend, frontend e infraestrutura. Quer integrar a ferramenta ao fluxo do time com comandos próprios, configurações em `CLAUDE.md` e critério para usar plan mode ou execução direta.

# Questões

## ccfg-501
tipo: unica
skill: Path-Specific Rules

O time tem duas convenções novas: regras de Terraform, que só valem para a pasta `infra/`, e regras de testes, que valem para arquivos `*.test.ts` espalhados por 40 pastas. Qual organização carrega cada uma só quando importa?

- [ ] As duas no `CLAUDE.md` da raiz, em seções separadas
- [x] `infra/CLAUDE.md` e uma regra em `.claude/rules/` com `paths: **/*.test.ts`
- [ ] Dois arquivos em `.claude/rules/` sem `paths`, um para Terraform e outro para testes
- [ ] `infra/CLAUDE.md` para o Terraform e um `CLAUDE.md` em cada uma das 40 pastas de testes

> Uma pasta só pede o `CLAUDE.md` dela; arquivos espalhados pedem regra por glob. Regras sem `paths` carregam sempre; 40 cópias divergem; a raiz carrega tudo o tempo todo.

## ccfg-502
tipo: unica
skill: Slash Commands and Skills

Uma vez por sprint, alguém gera as notas de versão a partir dos commits, seguindo um roteiro de 150 linhas do time. Não há um arquivo específico sendo editado durante a tarefa. Onde guardar o roteiro?

- [ ] Numa Skill pessoal de quem costuma gerar as notas no time
- [x] Numa Skill de projeto, invocada por quem for gerar as notas
- [ ] Num arquivo em `.claude/rules/` com `paths: CHANGELOG.md`
- [ ] Num import com `@` no `CLAUDE.md` da raiz do repositório

> Fluxo ocasional e sob demanda é papel de Skill de projeto. A regra por caminho depende de editar aquele arquivo; o import carrega 150 linhas em toda sessão; a Skill pessoal some quando outra pessoa faz a tarefa.

## ccfg-503
tipo: unica
skill: Plan Mode vs Direct Execution

A dev usou plan mode para planejar a troca do ORM em 45 arquivos, discutiu duas abordagens e aprovou um plano com etapas e testes por etapa. Como seguir?

- [ ] Refazer o plano para cada arquivo antes de editá-lo, para garantir o mesmo cuidado
- [x] Executar o plano aprovado, etapa por etapa, rodando os testes previstos em cada uma
- [ ] Continuar em plan mode, que aplica sozinho as mudanças que já foram aprovadas
- [ ] Pedir ao subagent Explore que faça as alterações, para poupar a conversa principal

> Plan mode serve para investigar e decidir; depois vem a execução do plano. Plan mode não edita; o Explore é só de leitura; replanejar arquivo por arquivo desperdiça o plano aprovado.

## ccfg-504
tipo: unica
skill: Iterative Refinement

Um dev vai implementar idempotência nos webhooks de pagamento, área que nunca estudou. Ele não sabe quais decisões precisa tomar: validade das chaves, reenvios, concorrência. Qual primeiro passo rende mais?

- [x] Pedir que o Claude o entreviste antes de implementar
- [ ] Entrar em plan mode e pedir um plano completo de implementação
- [ ] Escrever testes primeiro e iterar passando as falhas ao Claude
- [ ] Pedir três implementações diferentes e comparar as três depois

> O padrão de entrevista revela considerações que o dev não anteciparia. Um plano e testes dependem de saber o que decidir; três versões não dizem qual premissa importa.

## ccfg-505
tipo: unica
skill: Slash Commands and Skills

A Skill `arquitetura` gera 15 alternativas de desenho antes que o time escolha uma. Depois disso, a conversa segue cheia de alternativas descartadas, e o Claude às vezes volta a citá-las. Qual ajuste?

- [x] Rodar a Skill com `context: fork`, devolvendo só as três melhores
- [ ] Rodar `/compact` depois de cada uso da Skill para resumir as alternativas
- [ ] Rodar `/clear` assim que o time escolher uma delas
- [ ] Mover a Skill para `~/.claude/skills/` de cada pessoa que costuma usá-la

> O fork isola a exploração e só o resultado volta. Compactar ainda mantém traços das descartadas; `/clear` perde também a escolha e o motivo; mudar o escopo não muda o contexto.

## ccfg-506
tipo: unica
skill: CLAUDE.md Hierarchy

Os oito guias de padrões ficam em `docs/padroes/`, são lidos também fora do Claude Code e não podem ser duplicados. Cada pacote do monorepo tem um responsável que sabe quais guias valem nele. Como configurar?

- [x] No `CLAUDE.md` de cada pacote, importar com `@` só os guias que o responsável escolher
- [ ] Copiar para `.claude/rules/` os guias de cada pacote, com `paths` apontando para ele
- [ ] No `CLAUDE.md` da raiz, importar com `@` os oito guias de uma vez para todo o repositório
- [ ] Pedir em cada `CLAUDE.md` de pacote que o Claude leia `docs/padroes/` quando precisar

> O import reaproveita os arquivos existentes e deixa a escolha com quem conhece o pacote. Copiar para regras cria duplicatas; importar tudo na raiz carrega o irrelevante; "leia quando precisar" não garante a leitura.

## ctx-504
tipo: unica
skill: Large Codebase Exploration

A fase 1 de uma migração terminou: três subagents mapearam dependências, testes e pontos de configuração. Agora a fase 2 vai criar novos subagents para planejar cada serviço. O que eles devem receber?

- [ ] Nada além da tarefa, porque herdam o contexto da conversa que os criou
- [ ] A transcrição completa dos três subagents da fase 1, para não perder detalhes
- [ ] A mesma instrução da fase 1, para que repitam o mapeamento com outro foco
- [x] Um resumo dos achados da fase 1, colocado no prompt inicial de cada subagent

> Subagents começam sem o contexto do pai: o resumo leva o que importa sem o volume. Não há herança automática; a transcrição completa enche o contexto; refazer o mapeamento desperdiça a fase 1.

## ctx-505
tipo: unica
skill: Large Codebase Exploration

As funções de pagamento são reexportadas por `lib/index.ts` com outros nomes, como `cobrar` virando `charge`. Um Grep pelo nome original encontrou só 3 usos, mas o time sabe que há dezenas. Como achar todos?

- [ ] Ler com Read todos os arquivos que importam algo de `lib`, um por um, até o fim
- [ ] Buscar com Glob os arquivos cujo caminho contenha `payment` ou `pagamento`
- [ ] Pedir ao subagent Explore que leia o projeto inteiro e devolva a lista de usos
- [x] Listar os nomes que o módulo de fachada exporta e buscar cada um deles com Grep

> Rastrear por módulos intermediários exige descobrir os nomes exportados e buscar cada um. Ler tudo é caro; Glob olha caminhos, não usos; delegar sem a pista dos aliases repete a busca cega.

## orch-505
tipo: unica
skill: Task Decomposition

Toda sexta, o time pede a mesma revisão de segurança em quatro aspectos fixos: dependências, segredos, permissões e injeção. Os resultados variam de semana a semana, e às vezes um aspecto some. Qual estrutura?

- [ ] Um único prompt que pede os quatro aspectos com igual profundidade
- [ ] Um plano criado em plan mode a cada sexta, ajustado ao que mudou desde a última revisão
- [x] Uma cadeia fixa de prompts, uma etapa por aspecto, com um formato de saída comum
- [ ] Um agent autônomo que decide a cada sexta quais aspectos merecem atenção naquela semana

> Etapas previsíveis pedem cadeia fixa, que garante cada aspecto toda semana. Decidir dinamicamente é para investigação aberta; um prompt único dilui a atenção; replanejar toda semana traz a mesma variação.

## orch-506
tipo: unica
skill: Task Decomposition

O build ficou três vezes mais lento desde março e ninguém sabe por quê. Há hipóteses (cache, dependências, testes), mas nenhuma confirmada. Como o Claude deve conduzir a investigação?

- [ ] Criar três subagents em paralelo, um para cada hipótese levantada logo no início
- [ ] Aprovar em plan mode um plano completo para as três hipóteses antes de medir qualquer coisa
- [x] Começar medindo o tempo de cada etapa e gerar novas subtarefas conforme o que descobrir
- [ ] Seguir uma cadeia fixa: dependências, depois cache, depois testes, sempre nessa ordem

> Investigação aberta pede decomposição adaptativa, guiada pelos achados. Ordem fixa e um subagent por hipótese gastam esforço em palpites; planejar tudo antes de medir decide sem dados.
