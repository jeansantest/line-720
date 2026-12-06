id: ccfg
nome: Claude Code Configuration & Workflows
cor: #6b4fbb
usa: code-01, code-03, code-04, code-08, code-10, code-15, code-16, code-17, code-18, code-22, code-23, code-25

# Briefing
- `CLAUDE.md` de usuário é pessoal; o do projeto vai pelo git.
- Regras em `.claude/rules/` com `paths` carregam só nos arquivos certos.
- Skill sob demanda; `CLAUDE.md` para o que vale sempre.
- Plan mode para mudanças amplas; execução direta para as pequenas.
- Em CI: `-p`, saída estruturada e revisão por instância independente.

# Questões

## ccfg-01
tipo: unica
skill: CLAUDE.md Hierarchy

Uma dev nova no time diz que o Claude Code não segue as convenções de testes que todos usam. Os colegas escreveram essas regras em `~/.claude/CLAUDE.md`. Qual é a causa?

- [ ] A dev precisa rodar `/init` para que as regras dos colegas sejam importadas
- [ ] As regras de usuário são ignoradas quando o repositório tem um `CLAUDE.md` próprio
- [x] As regras estão no nível de usuário, que vale só para cada pessoa e não vai pelo git
- [ ] O `CLAUDE.md` de usuário é carregado só depois de alguns dias de uso do projeto

> Instruções de usuário são pessoais; o que o time compartilha vai no `CLAUDE.md` do projeto. As outras explicações não correspondem ao funcionamento da hierarquia.

## ccfg-02
tipo: unica
skill: CLAUDE.md Hierarchy

O Claude Code se comporta diferente em duas sessões no mesmo repositório. O dev suspeita que um arquivo de memória a mais está sendo carregado. Qual é o primeiro passo?

- [ ] Rodar `/compact` nas duas sessões e comparar os resultados
- [ ] Trocar o modelo de uma das sessões para isolar a diferença
- [x] Usar `/memory` para ver os arquivos de memória carregados
- [ ] Apagar o `CLAUDE.md` do projeto e recriá-lo com `/init`

> `/memory` mostra os arquivos em uso, permitindo comparar. Recriar apaga regras; compactar e trocar modelo não revelam a origem.

## ccfg-03
tipo: unica
skill: Slash Commands and Skills

Uma análise de código produz milhares de linhas de saída e, no fim, só interessa um resumo. Ela é uma Skill usada várias vezes por dia. Como evitar que a saída polua a conversa principal?

- [ ] Rodar `/clear` depois de cada uso, para descartar a saída da análise
- [ ] Mover a análise para o `CLAUDE.md`, que é carregado no início da sessão
- [x] Configurar a Skill com `context: fork`, para rodar em um subagent isolado
- [ ] Pedir no `SKILL.md` que a análise escreva a saída de forma mais resumida

> O fork isola o trabalho verboso e devolve só o resultado. Resumir no texto não garante; `/clear` perde o resto da conversa; `CLAUDE.md` ocupa contexto sempre.

## ccfg-04
tipo: unica
skill: Slash Commands and Skills

Um dev quer uma variação pessoal da Skill `revisar` do time, com critérios mais rígidos, sem afetar os colegas. O que fazer?

- [ ] Criar em `.claude/skills/` uma Skill com o mesmo nome `revisar`
- [ ] Acrescentar os critérios no `CLAUDE.md` do projeto, para todos
- [x] Criar em `~/.claude/skills/` uma Skill pessoal com outro nome
- [ ] Editar a Skill `revisar` do projeto e não fazer commit da mudança

> Skill pessoal com nome próprio não interfere no time. Edição local fica suja no git; mesmo nome no projeto substitui a do time; o `CLAUDE.md` afeta todos.

## ccfg-05
tipo: unica
skill: Path-Specific Rules

Convenções de testes valem para arquivos `*.test.ts` espalhados por 60 pastas. O time quer que sejam carregadas só ao mexer nesses arquivos. Qual solução?

- [ ] Uma Skill de testes, com a invocação pelo modelo desativada
- [x] Um arquivo em `.claude/rules/` com `paths: ["**/*.test.ts"]`
- [ ] Um `CLAUDE.md` em cada uma das 60 pastas com testes
- [ ] Uma seção no `CLAUDE.md` da raiz marcada como "só para testes"

> A regra com glob vale por tipo de arquivo, em qualquer pasta, e só carrega quando usada. 60 cópias divergem; seção na raiz carrega sempre; Skill manual exige lembrar.

## ccfg-06
tipo: multipla
skill: Plan Mode vs Direct Execution

Quais tarefas pedem plan mode antes de editar? (Escolha 2)

- [ ] Corrigir um erro com stack trace claro em uma única função
- [ ] Acrescentar uma validação de data em um formulário já existente
- [ ] Renomear uma variável local dentro de uma função de 20 linhas
- [x] Migrar uma biblioteca usada em 45 arquivos de vários serviços
- [x] Escolher entre duas formas de integração com custos de infraestrutura diferentes

> Plan mode serve a mudanças amplas, com decisão de arquitetura ou várias abordagens válidas. Mudanças pequenas e bem delimitadas vão direto.

## ccfg-07
tipo: unica
skill: Plan Mode vs Direct Execution

Uma migração começa com uma fase de descoberta que lê centenas de arquivos. Na fase de implementação, o contexto já está cheio e as edições saem ruins. Como organizar?

- [ ] Pular a descoberta e implementar direto, corrigindo os arquivos conforme os testes falharem
- [x] Descobrir com o subagent Explore, que devolve um resumo, e implementar na principal
- [ ] Fazer a descoberta na conversa principal e rodar `/clear` antes de começar a implementação
- [ ] Fazer a descoberta e a implementação no mesmo subagent, para que o contexto fique todo junto

> O Explore absorve o volume e preserva o contexto principal. `/clear` apaga o que foi aprendido; tudo num subagent esconde as decisões; pular a descoberta gera retrabalho.

## ccfg-08
tipo: unica
skill: Iterative Refinement

Um script de migração deve converter datas em formatos variados. Descrições em prosa geraram três versões diferentes e nenhuma tratou valores nulos. O que tende a funcionar melhor?

- [ ] Pedir um script genérico e tratar os casos estranhos à mão depois
- [x] Dar dois ou três exemplos concretos de entrada e saída, incluindo um nulo
- [ ] Reescrever a descrição em prosa com mais detalhes sobre cada formato
- [ ] Pedir que o modelo pense com mais cuidado antes de escrever o script

> Exemplos concretos comunicam a transformação melhor do que prosa e cobrem o caso de borda. Mais prosa e mais esforço repetem a ambiguidade.

## ccfg-09
tipo: unica
skill: Iterative Refinement

Um dev vai implementar cache em um domínio que não conhece e não sabe quais decisões importam. O que fazer antes de pedir o código?

- [x] Pedir que o Claude o entreviste com perguntas sobre invalidação, falhas e limites
- [ ] Pedir o código direto e descobrir as decisões nas revisões do pull request
- [ ] Copiar a implementação de cache de outro projeto e pedir que o Claude a adapte
- [ ] Pedir uma lista das bibliotecas de cache mais populares e escolher a primeira

> O padrão de entrevista revela considerações antes da implementação. Descobrir no PR é caro; copiar ou escolher por popularidade ignora o caso.

## ccfg-10
tipo: unica
skill: Iterative Refinement

Uma revisão encontrou três problemas: dois interagem (mudar um quebra o outro) e um é independente. Como pedir as correções?

- [ ] Os três em mensagens separadas, um de cada vez, na ordem em que foram achados
- [ ] Só o independente primeiro, deixando os outros dois para outra sessão
- [x] Os dois que interagem juntos numa mensagem detalhada; o independente à parte
- [ ] Os três juntos numa só mensagem, para economizar idas e vindas

> Problemas que interagem precisam ser resolvidos juntos; os independentes podem seguir em sequência. Misturar tudo ou separar tudo cria conflito ou retrabalho.

## ccfg-11
tipo: unica
skill: CI/CD Integration

Um job de CI roda o Claude Code e trava esperando entrada. Depois, o time quer postar as descobertas como comentários na linha certa do PR. Qual combinação?

- [ ] Rodar com `-p` e extrair os comentários do texto livre com expressões regulares
- [ ] Rodar no modo interativo e responder às perguntas com um script que digita "sim"
- [x] Rodar com `-p` e saída validada por JSON Schema, que o CI converte em comentários
- [ ] Rodar no modo interativo com um timeout curto e copiar o texto final para o PR

> `-p` evita a espera por entrada e o schema dá uma saída que o script consegue ler. Texto livre com regex quebra; simular respostas é frágil e inseguro.

## ccfg-12
tipo: unica
skill: CI/CD Integration

O mesmo job gera código e depois revisa o próprio código na mesma sessão. A revisão quase nunca aponta problemas que humanos acham depois. O que mudar?

- [ ] Rodar a revisão duas vezes na mesma sessão e unir os achados
- [x] Revisar em outra instância, sem o raciocínio da geração
- [ ] Pedir na mesma sessão uma revisão mais crítica e detalhada
- [ ] Ativar mais esforço de raciocínio na mesma sessão de revisão

> Quem gerou tende a não questionar as próprias decisões; uma instância independente revisa melhor. Pedir mais rigor ou esforço na mesma sessão mantém o viés.

## ccfg-13
tipo: unica
skill: Path-Specific Rules

A regra `.claude/rules/api.md` tem `paths: ["src/api/*.ts"]`. Ela vale ao editar `src/api/users.ts`, mas não ao editar `src/api/v2/orders.ts`. Por quê?

- [x] `*` não atravessa pastas; para incluir subpastas o padrão precisa de `**`
- [ ] Regras por caminho só valem para arquivos que ficam na raiz do projeto
- [ ] Cada subpasta precisa de um `CLAUDE.md` próprio para herdar a regra
- [ ] O campo `paths` aceita só um nível; para mais, é preciso uma Skill

> Em glob, `*` casa nomes dentro de uma pasta e `**` atravessa subpastas: `src/api/**/*.ts` cobre as duas. Regras valem em qualquer pasta; não dependem de `CLAUDE.md` nem de Skill.
