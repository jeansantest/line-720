cenario: ci
titulo: Claude Code no pipeline de CI/CD

# Contexto
Uma empresa de software roda o Claude Code no pipeline de integração contínua: ele revisa cada pull request, sugere testes que faltam e comenta direto no pull request. O pipeline não tem ninguém para responder perguntas e precisa de saída que um script consiga ler. Os devs reclamam quando há comentários demais.

# Questões

## ccfg-510
tipo: unica
skill: CI/CD Integration

A sugestão de testes segue bem as convenções de fixtures, que já estão no `CLAUDE.md` do projeto. O problema agora é outro: metade dos testes sugeridos já existe na suíte. O que corrige isso?

- [ ] Limitar a sugestão a três testes por pull request, os de maior prioridade
- [x] Incluir no contexto do job os arquivos de teste existentes dos módulos alterados
- [ ] Acrescentar ao `CLAUDE.md` a lista de todos os testes que já existem no repositório
- [ ] Pedir no prompt que o Claude Code evite sugerir testes que provavelmente já existam

> Ver os testes existentes dos módulos tocados evita repetir cenários já cobertos. Uma lista de todos os testes no `CLAUDE.md` envelhece e pesa em toda sessão; pedir para evitar não dá a informação; limitar a três não impede duplicatas.

## ccfg-511
tipo: unica
skill: CI/CD Integration

O job já roda com `-p` e termina sozinho. Mas o script que posta comentários quebra em 10% das execuções: às vezes vem um parágrafo antes do JSON, às vezes um campo com outro nome. O que configurar?

- [x] `--output-format json` com `--json-schema`
- [ ] Uma instrução no prompt pedindo "responda apenas com JSON, sem texto adicional"
- [ ] Um passo no script que extrai o primeiro bloco entre chaves e ignora o resto
- [ ] O modo interativo com um terminal virtual, que deixa a saída mais previsível

> As flags de saída estruturada impõem forma e nomes de campos. A instrução reduz, mas não garante; extrair chaves não corrige nomes trocados; o modo interativo volta ao problema da espera.

## ccfg-512
tipo: unica
skill: CI/CD Integration

Cada novo push no mesmo pull request dispara a revisão de novo, e ela repete comentários que o dev já resolveu ou respondeu. Os comentários anteriores estão disponíveis na API do repositório. Qual mudança?

- [x] Passar os achados anteriores e pedir só os novos ou não resolvidos
- [ ] Apagar os comentários anteriores do bot antes de publicar os da nova revisão
- [ ] Revisar só o diff do último push, sem olhar o restante do pull request
- [ ] Rodar a revisão só quando o dev pedir, em vez de a cada novo push

> Com o histórico, a revisão foca no que mudou e no que ficou aberto. Apagar perde o registro das discussões; olhar só o último diff perde problemas que cruzam pushes; revisar sob demanda abre mão da automação.

## output-503
tipo: unica
skill: Validation and Retry

Os devs dispensam 40% dos achados da revisão, e o time não sabe quais tipos de código geram esses falsos positivos. Os achados já saem em JSON. O que permite descobrir os padrões?

- [ ] Um campo `confidence` em cada achado, para esconder os que vierem com nota baixa
- [ ] Pedir aos devs que escrevam o motivo sempre que dispensarem um dos achados
- [ ] Baixar a gravidade das categorias mais dispensadas
- [x] Um campo `detected_pattern` em cada achado, cruzado depois com os achados dispensados

> Registrar qual construção disparou cada achado permite analisar os dispensados por padrão. Confiança não diz o que gerou o erro; motivo livre dos devs é irregular; baixar gravidade esconde sem entender.

## output-504
tipo: unica
skill: Multi-Pass Review

O time ativou pensamento estendido com orçamento alto na sessão que gera o código e depois o revisa. A revisão continua deixando passar os mesmos tipos de bug. O que tende a funcionar melhor?

- [ ] Pedir à mesma sessão três rodadas seguidas de autocrítica antes de concluir
- [ ] Trocar para um modelo maior na mesma sessão só durante a etapa de revisão
- [x] Uma instância independente, sem o raciocínio da geração, faz a revisão
- [ ] Aumentar ainda mais o orçamento de pensamento da sessão

> Revisar sem o contexto da geração evita confirmar as próprias premissas. Mais pensamento, autocrítica ou modelo maior na mesma sessão ainda partem do mesmo raciocínio.

## output-505
tipo: unica
skill: Batch Processing

Uma auditoria completa do código deve ficar pronta até 30 horas depois de cada commit. A Message Batches API pode levar até 24 horas para processar um lote. Com que frequência enviar lotes para cumprir o prazo?

- [ ] Uma vez por dia
- [ ] A cada 12 horas
- [x] A cada 4 horas
- [ ] A cada 8 horas

> Um commit pode esperar até o próximo envio e depois até 24 h de processamento: 4 + 24 = 28 h cabe nas 30 h. Com 8 h, o pior caso dá 32 h; com 12 h, 36 h; uma vez por dia, 48 h.

## output-506
tipo: unica
skill: Batch Processing

A auditoria noturna em lote usa um prompt em que o modelo chama a tool `ler_arquivo` várias vezes, conforme decide o que olhar. Nos testes síncronos funcionou, mas no lote os resultados vêm incompletos. Qual ajuste?

- [ ] Reenviar só os pedidos incompletos, identificados pelo `custom_id`, até que terminem
- [ ] Usar `tool_choice: any` nos pedidos do lote, para garantir que a tool seja executada
- [x] Mandar os arquivos no próprio pedido, pois o lote não executa tools
- [ ] Aumentar o `max_tokens` de cada pedido do lote, para que caibam todas as chamadas de tool

> Um pedido em lote não tem quem execute a tool e devolva o resultado: o conteúdo precisa ir junto. Mais tokens, reenvio ou forçar a tool não criam esse ciclo.

## tooling-510
tipo: unica
skill: MCP Server Integration

O job precisa do servidor MCP do GitHub para ler o pull request, autenticado por um token. O mesmo `.mcp.json` é usado pelos devs nas próprias máquinas. Como configurar o token?

- [ ] O token do bot escrito no `.mcp.json`, já que o repositório é privado e só o time acessa
- [ ] Um `~/.claude.json` criado pelo job no runner, com o token escrito dentro do arquivo
- [ ] O token passado no texto do prompt do `-p`
- [x] `${GITHUB_TOKEN}` no `.mcp.json`, com o valor nos segredos do CI

> A expansão de variáveis mantém um só arquivo e o segredo fora do git. Token no arquivo vaza com o histórico; o arquivo de usuário no runner cria uma configuração paralela; o prompt expõe o segredo ao modelo e aos logs.

## ctx-508
tipo: unica
skill: Error Propagation

A etapa de testes sugeridos às vezes falha por tempo esgotado na API e, numa segunda tentativa, funciona. Hoje qualquer falha dela derruba o job inteiro. O que fazer?

- [ ] Tratar o tempo esgotado como lista vazia de testes e seguir sem avisar
- [ ] Remover a etapa do pipeline até que a API fique mais estável
- [x] Tentar de novo na própria etapa e só propagar a falha se persistir
- [ ] Propagar toda falha ao job, que decide se roda o pipeline inteiro outra vez

> Falhas transitórias se resolvem localmente; só o que persiste sobe, com contexto. Propagar tudo derruba o job à toa; lista vazia esconde a falha; remover a etapa perde a função.

## orch-514
tipo: unica
skill: Agentic Loop

O loop da revisão para sempre na quinta iteração, por um limite fixo. Em pull requests grandes, a revisão sai incompleta e ninguém percebe. Qual critério de parada?

- [ ] Parar na primeira resposta que vier sem chamadas de tool, mesmo que traga texto
- [x] Parar pelo `stop_reason`, com um limite alto só como proteção, avisando quando ele for atingido
- [ ] Aumentar o limite fixo para 20 iterações, suficiente para os maiores pull requests
- [ ] Parar quando a resposta trouxer a palavra "fim"

> O `stop_reason` indica o fim; um limite pode existir como rede de segurança, desde que visível. Só aumentar o limite mantém o corte silencioso; palavra no texto é frágil. A última opção chega perto, mas ignora o `stop_reason` e casos como `max_tokens`.
