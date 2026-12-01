cenario: pesquisa
titulo: Sistema de pesquisa com vários agents

# Contexto
Uma consultoria monta relatórios de mercado com um coordenador que delega a subagents: um busca na web, um analisa documentos internos, um sintetiza e um gera o relatório final com citações. Cada subagent tem suas próprias tools. Os clientes pagam pela precisão e pela rastreabilidade de cada número.

# Questões

## orch-507
tipo: unica
skill: Coordinator and Subagents

Depois da síntese, o relatório sobre logística refrigerada saiu sem dados da América Latina, que o cliente pediu. O cliente aceita esperar algumas horas a mais, mas não aceita lacunas. O que o coordenador deve fazer?

- [ ] Entregar o relatório com uma nota indicando que a América Latina ficou sem fontes
- [x] Avaliar a síntese, achar a lacuna e redelegar buscas específicas antes de sintetizar de novo
- [ ] Dar ao sintetizador as tools de busca, para ele mesmo completar o que faltar
- [ ] Rodar o pipeline inteiro de novo, desde a busca, com o dobro de fontes por tema

> O coordenador fecha o ciclo: avalia, redelega o que falta e sintetiza de novo. Busca no sintetizador mistura papéis; refazer tudo desperdiça o que estava bom; a nota de lacuna serve quando não há como buscar, e aqui o cliente prefere esperar.

## orch-508
tipo: unica
skill: Coordinator and Subagents

Três subagents de busca recebem o mesmo tema e devolvem 60% das fontes em comum. O tempo e o custo subiram sem ganho de cobertura. Qual mudança no coordenador?

- [ ] Fazer os três consultarem uma lista comum das URLs já visitadas
- [x] Dividir o escopo entre eles por subtema ou tipo de fonte, sem sobreposição
- [ ] Manter o mesmo tema e remover as fontes repetidas no sintetizador
- [ ] Reduzir para um único subagent de busca com um prompt mais longo

> Particionar o escopo evita trabalho duplicado desde a origem. Deduplicar no fim ainda paga a busca repetida; um só subagent perde o paralelismo; subagents não compartilham memória entre si.

## orch-509
tipo: unica
skill: Coordinator and Subagents

O coordenador dá ao subagent de busca um procedimento de 15 passos ("busque X, depois abra os três primeiros, depois..."). Quando um tema tem fontes em formatos diferentes, como planilhas e vídeos, o subagent trava ou segue passos inúteis. O que mudar?

- [ ] Trocar o subagent por uma cadeia fixa de prompts, uma etapa para cada passo atual
- [x] Descrever o objetivo e os critérios de qualidade (fontes primárias, últimos dois anos), não o passo a passo
- [ ] Acrescentar ao procedimento passos específicos para planilhas, vídeos e outros formatos
- [ ] Exemplos few-shot de cada formato com os mesmos 15 passos

> Objetivos e critérios deixam o subagent se adaptar ao que encontrar. Mais passos só adiam o próximo formato imprevisto; exemplos do mesmo roteiro mantêm a rigidez; cadeia fixa piora a adaptação.

## orch-510
tipo: unica
skill: Coordinator and Subagents

Para ganhar tempo, o subagent de análise passou a chamar o sintetizador diretamente, sem passar pelo coordenador. Desde então, falhas da análise somem dos logs e o coordenador não sabe o que foi sintetizado. Qual desenho?

- [ ] Unir análise e síntese num único subagent com as duas funções
- [ ] Dar ao coordenador acesso de leitura aos logs de cada subagent
- [x] Fazer toda comunicação entre subagents passar pelo coordenador
- [ ] Manter as chamadas diretas e gravar um log em cada subagent

> O hub central dá visibilidade, tratamento de erro uniforme e controle do fluxo. Logs espalhados não devolvem o controle; unir papéis perde a especialização; ler logs depois não decide nada a tempo.

## orch-511
tipo: unica
skill: Subagent Context Passing

O coordenador recebe o pedido, escreve que vai delegar a busca e a análise, mas responde sozinho, sem criar subagents. O prompt do coordenador manda delegar e as descrições dos subagents foram revisadas. Nos logs, ele nunca chega a tentar criar um subagent. Qual a causa mais provável?

- [ ] O coordenador usa um modelo menor, que não consegue planejar a delegação
- [ ] Os subagents não têm system prompt próprio, e o coordenador evita usá-los
- [x] As tools permitidas do coordenador não incluem a que cria subagents
- [ ] As descrições dos subagents são curtas demais para o coordenador escolher um

> Sem a tool de criar subagents entre as permitidas, o coordenador não tem como delegar, por melhor que seja o prompt. As descrições já foram revisadas; tamanho do modelo e prompts dos subagents não impedem a tentativa.

## tooling-504
tipo: unica
skill: Tool Distribution and Tool Choice

O subagent de busca tem uma tool `fetch_url` genérica e às vezes traz páginas de agregadores sem autoria, que o cliente não aceita como fonte. O cliente mantém uma lista de 200 domínios aprovados. Qual solução?

- [ ] Pôr a lista de domínios no system prompt do subagent, com a ordem de respeitá-la
- [ ] Manter `fetch_url` e pedir ao sintetizador que descarte fontes fora da lista
- [ ] Criar um subagent revisor que confere as fontes no final, antes da entrega
- [x] Trocar `fetch_url` por `load_document`, que só aceita URLs de domínios aprovados

> Uma tool restrita impede o problema na origem. A lista no prompt é probabilística; filtrar depois desperdiça a busca e pode deixar passar; o revisor no fim descobre tarde, depois da síntese.

## tooling-505
tipo: unica
skill: Tool Distribution and Tool Choice

No passo final, o sintetizador deve chamar a tool `emit_report`, cujo schema o gerador de relatório usa. Antes disso, ele às vezes usa `verify_fact` para checar datas. Em 6% das execuções, termina respondendo em texto. O modelo aceita escolha forçada de tool. O que configurar?

- [ ] Forçar `emit_report` com `tool_choice` em todas as chamadas, desde a primeira
- [ ] Remover `verify_fact`, deixando só `emit_report`
- [ ] Manter `tool_choice: auto` e reforçar no prompt que a saída deve vir pela tool
- [x] Forçar `emit_report` com `tool_choice` só na chamada final

> Forçar só no passo final garante o formato sem tirar as checagens. Forçar desde o início impede usar `verify_fact`; remover a tool perde a checagem; `auto` deixa o texto possível.

## ctx-506
tipo: unica
skill: Long Conversation Context

Os analisadores devolvem textos longos com todo o raciocínio, e o contexto do sintetizador estoura em relatórios grandes. Ao cortar, perde-se justamente o fim dos textos, onde ficam as conclusões. O que mudar?

- [ ] Fazer o coordenador resumir em prosa a saída de cada analisador antes de repassá-la
- [ ] Mandar ao sintetizador só os cinco achados que cada analisador considerar mais fortes
- [x] Analisadores devolvem fatos-chave, citações e relevância, estruturados
- [ ] Passar o sintetizador para um modelo de janela maior

> Saída estruturada e enxuta na origem cabe no orçamento sem perder fontes. Janela maior adia o problema; resumo em prosa perde a ligação com as fontes; cortar em cinco descarta achados sem critério comum.

## ctx-507
tipo: unica
skill: Information Provenance

O sintetizador aponta conflito entre "mercado de US$ 3 bi" e "mercado de US$ 7 bi". Depois, um analista descobre que o primeiro número é de 2021 e só conta vendas para empresas. O sintetizador não tinha como saber. O que evita esses falsos conflitos?

- [ ] Dar ao sintetizador uma tool de busca para conferir a origem dos números em conflito
- [ ] Descartar dados com mais de três anos antes de mandá-los à etapa de síntese
- [x] Exigir que os subagents entreguem data, abrangência e método junto de cada número
- [ ] Instruir o sintetizador a sempre preferir o número mais recente quando houver conflito

> Metadados de origem permitem comparar números de forma correta. Preferir o mais recente esconde diferenças de escopo; busca no sintetizador mistura papéis; descartar dados antigos perde séries históricas.

## output-501
tipo: unica
skill: Few-Shot Prompting

O subagent de análise extrai as fontes citadas em estudos internos. Alguns estudos citam no meio do texto ("Silva, 2024"), outros só numa bibliografia ao final, e outros em notas de rodapé. Nesses dois últimos casos, a extração vem vazia. O que mais ajuda?

- [ ] Um schema com três campos de fontes, um para cada lugar em que a citação pode estar
- [ ] Uma instrução dizendo que as citações podem aparecer no texto, ao final ou em notas
- [ ] Uma etapa prévia que converte os documentos para texto simples, sem notas nem seções
- [x] Exemplos de extração para cada estrutura de citação

> Exemplos variados ensinam a achar o dado em estruturas diferentes. Campos separados não ensinam onde procurar; a instrução genérica não mostra como; converter para texto simples pode apagar justamente as notas.
