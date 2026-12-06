id: tooling
nome: Tool Design & MCP Integration
cor: #2f7f6f
usa: tools-01, tools-03, tools-09, tools-11, tools-14, tools-15, tools-21, tools-25, code-20, code-21

# Briefing
- A descrição é o que o modelo usa para escolher a tool.
- Erros dizem tipo, se vale repetir e o que aconteceu.
- Cada agent recebe só as tools da sua função.
- `.mcp.json` do projeto para o time; escopo de usuário para o pessoal.
- Grep busca conteúdo; Glob busca caminhos; Edit precisa de âncora única.

# Questões

## tooling-01
tipo: unica
skill: Tool Interface Design

Um agent tem `analyze_content` e `analyze_document`, com descrições quase iguais. Ele envia páginas web para a segunda e PDFs para a primeira. Qual correção?

- [x] Renomear e reescrever as descrições para dizer a entrada, a saída e quando usar cada uma
- [ ] Manter os nomes e pedir no system prompt atenção à diferença entre as duas tools
- [ ] Juntar as duas numa tool genérica `analyze`, que aceita qualquer tipo de conteúdo
- [ ] Remover uma das tools e deixar a outra tratar também os casos que eram da removida

> A descrição é o principal sinal de escolha; nomes e contratos claros acabam com a sobreposição. O prompt não corrige descrições ruins; uma tool genérica esconde o problema.

## tooling-02
tipo: unica
skill: Tool Interface Design

Uma tool de busca tem descrição bem escrita, mas o agent a ignora sempre que o usuário fala "procure no código". O system prompt diz: "quando procurar no código, use Grep". O que revisar?

- [x] A frase do system prompt, que associa a palavra à tool errada
- [ ] A descrição da tool, aumentando-a até ficar maior que a do Grep
- [ ] A ordem das tools, pondo a de busca antes do Grep na lista
- [ ] O modelo, trocando por um maior que entenda melhor as descrições

> Instruções sensíveis a palavras-chave no system prompt podem vencer uma boa descrição. Tamanho e ordem não removem a associação.

## tooling-03
tipo: unica
skill: Structured Tool Errors

Uma tool de pedidos devolve "Operation failed" em todos os erros. O agent repete a chamada quando o cliente não tem permissão e desiste quando há só um timeout. Qual mudança?

- [x] Devolver o tipo do erro, se vale repetir e uma descrição legível em cada falha
- [ ] Repetir dentro da tool até três vezes antes de devolver qualquer erro ao agent
- [ ] Devolver o código HTTP original, que o modelo sabe interpretar sem mais contexto
- [ ] Instruir o agent a sempre repetir uma vez e então escalar para um atendente humano

> Metadados de erro permitem decidir: repetir o transitório, explicar o de permissão. Repetir tudo ou seguir uma regra única ignora a diferença.

## tooling-04
tipo: unica
skill: Structured Tool Errors

Uma busca de clientes devolve lista vazia tanto quando não há resultado quanto quando o banco cai. O agent diz "cliente não encontrado" durante quedas. Como corrigir?

- [ ] Devolver erro em toda busca vazia, para o agent nunca concluir que o cliente não existe
- [ ] Fazer o agent repetir toda busca vazia, já que ela pode ter sido uma queda do banco
- [ ] Mudar a mensagem para "nenhum cliente encontrado ou serviço indisponível" nos dois casos
- [x] Distinguir a falha de acesso, marcada como erro, da busca bem-sucedida sem resultados

> Vazio válido e falha de acesso pedem decisões diferentes. Tratar todo vazio como erro esconde a resposta legítima "não existe"; repetir tudo desperdiça; a mensagem ambígua mantém a dúvida.

## tooling-05
tipo: unica
skill: Tool Distribution and Tool Choice

Um sistema tem 45 tools disponíveis para todos os subagents. O subagent de síntese passou a fazer buscas na web e a escolher tools erradas. O que fazer?

- [ ] Manter as 45 para todos e descrever no prompt de cada subagent quais ele não deve usar
- [ ] Dar as 45 só ao coordenador e nenhuma tool aos subagents, que passam a pedir tudo a ele
- [ ] Juntar as 45 tools em cinco tools genéricas, cada uma com um parâmetro de operação
- [x] Dar a cada subagent só as tools da função, com poucas exceções

> Ferramentas demais e fora da especialidade pioram a escolha. Proibir no prompt é probabilístico; tirar tudo trava os subagents; tools genéricas escondem contratos.

## tooling-06
tipo: unica
skill: Tool Distribution and Tool Choice

Um extrator tem três schemas (nota fiscal, contrato, recibo) definidos como tools e não sabe o tipo do documento antes. Às vezes o modelo responde em texto. Em um modelo que aceita forçar a escolha, qual `tool_choice`?

- [ ] `auto`, acompanhado de uma frase pedindo que sempre chame uma tool
- [ ] Forçar a tool de nota fiscal, que é o tipo de documento mais comum
- [ ] `none`, deixando o modelo descrever em texto o tipo e os campos
- [x] `any`, que obriga a chamar uma tool e deixa o modelo escolher qual

> `any` garante uma chamada sem fixar o tipo. `auto` permite texto; forçar um tipo erra os outros; `none` impede as tools. Alguns modelos recentes rejeitam forçar: confira na documentação do modelo.

## tooling-07
tipo: unica
skill: MCP Server Integration

Um time quer o servidor MCP do Jira disponível para todos no repositório, sem expor o token de ninguém no git. Um dev também quer testar um servidor experimental só para si. Como configurar?

- [ ] Jira e experimental no `.mcp.json` do projeto, com o token de um dev comum a todo o time
- [ ] Jira no escopo de usuário de cada dev e o experimental no `.mcp.json`, para o time avaliar
- [ ] Jira e experimental no escopo de usuário, com um README explicando a todos como instalar
- [x] Jira no `.mcp.json` com token via `${VAR}`; o experimental no escopo de usuário

> Projeto compartilha; usuário fica pessoal; `${VAR}` mantém o segredo fora do git. Token comum vaza; escopos trocados invertem quem recebe o quê.

## tooling-08
tipo: unica
skill: MCP Server Integration

Um agent faz dezenas de buscas exploratórias só para descobrir quais tabelas existem em um banco antes de consultar. O servidor MCP é do próprio time. O que reduz essas chamadas?

- [ ] Pedir ao agent que adivinhe primeiro o nome provável da tabela
- [ ] Criar uma tool para cada tabela, com o nome dela no nome da tool
- [x] Expor o catálogo de tabelas e colunas como resource do servidor MCP
- [ ] Aumentar o limite de resultados de cada busca exploratória da tool

> Resources dão visibilidade do que existe sem chamadas de exploração. Mais resultados ainda exigem buscas; adivinhar erra; uma tool por tabela explode a lista.

## tooling-09
tipo: unica
skill: Built-in Tools

Um agent precisa achar todos os arquivos de teste do projeto, que seguem o padrão `*.test.tsx`, espalhados em várias pastas. Qual tool é a mais direta?

- [ ] Read, abrindo cada pasta até achar os testes
- [ ] Bash, listando o repositório inteiro com `ls -R`
- [x] Glob, com o padrão `**/*.test.tsx`
- [ ] Grep, buscando a palavra "test" nos arquivos

> Glob encontra arquivos pelo padrão do caminho. Grep busca conteúdo; Read e `ls -R` gastam contexto para o mesmo resultado.

## tooling-10
tipo: unica
skill: Built-in Tools

O Claude precisa renomear a constante `LIMITE_MB` para `LIMITE_MIB` nas três vezes em que ela aparece num arquivo, e o Edit falha porque o trecho não é único. O que fazer?

- [x] Repetir o Edit com `replace_all`, que troca todas as ocorrências
- [ ] Ler com Read e regravar o arquivo inteiro com Write, já trocado
- [ ] Usar Bash com `sed` para trocar as três linhas de uma vez
- [ ] Fazer três Edits, ampliando cada trecho com as linhas vizinhas

> Quando todas as ocorrências devem mudar, `replace_all` é o recurso do próprio Edit. Regravar o arquivo inteiro arrisca perder conteúdo; `sed` contorna a tool e sua revisão; três Edits funcionam, mas dão mais trabalho e mais chance de erro. Se só uma ocorrência deve mudar, aí sim amplie o trecho.

## tooling-11
tipo: multipla
skill: Structured Tool Errors

Uma tool MCP de pagamentos devolve `isError: true` com o texto "Operation failed" para tudo: timeout, cartão inválido, limite da política. O agent ora repete sem parar, ora desiste cedo. Quais mudanças ajudam? (Escolha 2)

- [x] Incluir no erro uma categoria: transitório, validação, permissão ou regra de negócio
- [ ] Trocar `isError` por uma resposta de sucesso que traga o texto do erro no corpo
- [x] Dizer no erro se vale repetir e, na regra de negócio, um motivo para o cliente
- [ ] Repetir dentro da própria tool até dar certo, para o agent nunca ver uma falha
- [ ] Encerrar a sessão do agent sempre que a tool devolver qualquer tipo de erro

> Categoria e "pode repetir" deixam o agent decidir: repetir o timeout, corrigir a entrada, explicar a recusa. Sucesso falso esconde a falha; repetir sem fim trava no erro permanente; encerrar desperdiça o que dava para resolver.

## tooling-12
tipo: unica
skill: Structured Tool Errors

A tool de troca recusa um pedido fora do prazo de 30 dias e devolve `{"isError": true, "errorCategory": "business", "isRetryable": false}`. O agent diz ao cliente "erro interno, tente mais tarde". O que falta?

- [ ] Marcar o erro como transitório, para o agent sugerir uma nova tentativa depois
- [x] Uma descrição legível do motivo no erro, que o agent possa repassar ao cliente
- [ ] Remover o `isError` e devolver só a mensagem, que soa mais amigável ao cliente
- [ ] Fazer a tool escalar para um humano todo erro de regra de negócio que aparecer

> Categoria e "não repetir" dizem ao agent que insistir não adianta, mas sem o motivo ele não sabe o que explicar. Marcar como transitório engana; tirar o `isError` esconde a falha; escalar toda regra de negócio sobrecarrega o time.

## tooling-13
tipo: unica
skill: Built-in Tools

A função `enviarPix` é reexportada por `pagamentos/index.ts` com o nome `pagar`. Um Grep por `enviarPix` acha só duas chamadas, mas os logs mostram muitas mais. Como achar todas?

- [ ] Abrir com Read todos os arquivos de `src/`, que mostram cada chamada
- [x] Ver no índice os nomes com que ela é exportada e fazer Grep por cada um
- [ ] Usar Glob com `**/*pix*` para achar os arquivos que chamam a função
- [ ] Repetir o Grep por `enviarPix` sem diferenciar maiúsculas e minúsculas

> Quem importa pelo módulo usa o nome reexportado. Listar os nomes exportados e buscar cada um cobre os apelidos. Ler tudo é caro; Glob acha arquivos pelo nome, não chamadas; ignorar maiúsculas não acha outro nome.
