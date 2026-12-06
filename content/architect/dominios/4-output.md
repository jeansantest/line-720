id: output
nome: Prompt Engineering & Structured Output
cor: #c98a12
usa: apps-05, apps-06, apps-11, apps-34, prompt-01, prompt-04, prompt-08, prompt-21, prompt-22, prompt-23, prompt-32, prompt-33

# Briefing
- Critérios categóricos e concretos vencem "seja conservador".
- Exemplos few-shot fixam formato e ensinam os casos ambíguos.
- Schema garante forma, não coerência: valide em código.
- Retry com o erro específico; não adianta se o dado não está na entrada.
- Batch para o que espera até 24 h; síncrono para o que bloqueia.

# Questões

## output-01
tipo: unica
skill: Explicit Criteria

Um revisor automático de PRs tem 40% de falsos positivos e os devs passaram a ignorar tudo. O prompt diz "seja conservador e só aponte o que tiver alta confiança". O que funciona melhor?

- [ ] Reforçar a instrução com "seja MUITO conservador" no começo e no fim do prompt
- [ ] Trocar para um modelo maior, que tende a ter mais critério nas revisões
- [x] Definir categorias a reportar (bugs, segurança) e a ignorar (estilo)
- [ ] Pedir uma nota de confiança em cada achado e mostrar só os acima de 0,8

> Critérios categóricos específicos melhoram a precisão; instruções vagas e autoconfiança não. Modelo maior sem critério repete o problema.

## output-02
tipo: unica
skill: Explicit Criteria

Um revisor aponta comentários "imprecisos" demais. A instrução atual é "verifique se os comentários estão corretos". Qual reescrita reduz os falsos positivos?

- [ ] "Verifique os comentários e dê uma nota de precisão de 1 a 10 a cada um"
- [x] "Aponte o comentário só se o que ele descreve contradiz o código"
- [ ] "Verifique com atenção redobrada se os comentários do código estão corretos"
- [ ] "Aponte comentários imprecisos, mas só quando tiver certeza absoluta disso"

> Um critério concreto e verificável define o que conta como problema. Ênfase, certeza e notas mantêm a regra vaga.

## output-03
tipo: unica
skill: Explicit Criteria

Uma categoria do revisor ("nomes ruins") gera 70% dos falsos positivos e está derrubando a confiança nas categorias boas. O time precisa de algumas semanas para melhorar o prompt dela. O que fazer agora?

- [ ] Manter tudo e pedir aos devs que marquem os falsos positivos que encontrarem
- [x] Desligar temporariamente essa categoria enquanto o prompt dela é melhorado
- [ ] Manter a categoria e avisar os devs de que ela costuma ter falsos positivos
- [ ] Desligar o revisor inteiro até que todas as categorias fiquem confiáveis

> Isolar a categoria ruim protege a confiança no resto. Avisar não resolve o ruído; desligar tudo perde o que funciona; esperar marcações mantém o desgaste.

## output-04
tipo: unica
skill: Few-Shot Prompting

Instruções detalhadas não deixam consistente o formato dos achados de revisão (local, problema, gravidade, correção). Cada execução usa uma estrutura diferente. O que fazer?

- [ ] Aumentar o limite de tokens, para que caiba a descrição completa
- [x] Incluir alguns exemplos completos de achados no formato desejado
- [ ] Repetir a descrição do formato em maiúsculas no início do prompt
- [ ] Pedir que o modelo escolha o formato mais claro para cada caso

> Exemplos são a forma mais eficaz de fixar formato quando a instrução sozinha falha. Ênfase e liberdade mantêm a variação; tokens não são o problema.

## output-05
tipo: unica
skill: Few-Shot Prompting

Um agent de suporte erra sempre em pedidos ambíguos, como "quero cancelar" quando há pedido e assinatura. Quais exemplos few-shot ajudam mais?

- [ ] Exemplos só com a resposta final, sem o raciocínio, para economizar tokens
- [x] Casos ambíguos, mostrando a ação escolhida e por que as alternativas foram descartadas
- [ ] Casos simples e claros, para que o modelo aprenda primeiro o comportamento padrão
- [ ] Muitos exemplos do mesmo caso, para que o modelo memorize a resposta exata

> Exemplos dos casos difíceis, com o porquê, permitem generalizar o julgamento. Casos fáceis não ensinam o difícil; repetir um caso leva a copiar.

## output-06
tipo: unica
skill: Structured Output with Schemas

Um extrator usa tool com JSON Schema. O JSON sai sempre válido, mas às vezes os itens não somam o total e valores aparecem em campos trocados. O que isso mostra?

- [x] O schema elimina erros de sintaxe, não de significado, que pedem validação
- [ ] O schema não está sendo aplicado, e o JSON só parece válido por acaso
- [ ] O modelo precisa de um schema maior, com todos os campos como obrigatórios
- [ ] A tool deve ser trocada por um prompt que peça o JSON em texto livre

> Forma garantida não garante coerência: some e confira em código. Campos obrigatórios forçam invenção; texto livre perde a garantia de forma.

## output-07
tipo: unica
skill: Structured Output with Schemas

Um schema de classificação tem o campo `categoria` com cinco valores fixos. Novos tipos de documento aparecem todo mês e são forçados em categorias erradas. Como ajustar o schema?

- [x] Acrescentar "outro" com campo de detalhe e "incerto" para os ambíguos
- [ ] Acrescentar ao enum todos os tipos que possam aparecer nos próximos anos
- [ ] Trocar o enum por texto livre, deixando o modelo dar o nome que quiser
- [ ] Manter os cinco valores e pedir no prompt que escolha o mais próximo

> "Outro" com detalhe dá uma saída honesta e mostra o que adicionar depois. Enum gigante não prevê o novo; texto livre perde a padronização; "o mais próximo" mantém o erro.

## output-08
tipo: unica
skill: Validation and Retry Loops

Uma extração falhou na validação porque a data veio como "março/24" em vez de ISO. Como fazer a nova tentativa?

- [x] Reenviar o documento, a extração anterior e o erro específico da validação
- [ ] Repetir a mesma chamada, já que a variação natural pode corrigir o formato
- [ ] Reenviar só o documento, com a instrução "não erre o formato desta vez"
- [ ] Converter a data em código e não registrar que a extração falhou

> O retorno com o erro concreto guia a correção. Repetir igual é sorte; uma ordem genérica não diz o que mudar. Converter em código é válido, mas esconder a falha impede medir.

## output-09
tipo: unica
skill: Validation and Retry Loops

Um contrato não traz a data de vigência; ela está em um aditivo que não foi enviado. A validação falha e o sistema tenta de novo três vezes. O que concluir?

- [x] Tentar de novo não cria dado ausente: registre a falta ou peça o aditivo
- [ ] Reenviar com o erro de validação e o trecho do contrato onde a data costuma estar
- [ ] Pedir na nova tentativa que o modelo estime a data mais provável pelo contexto
- [ ] Tornar o campo obrigatório, para o modelo ser forçado a preenchê-lo na próxima

> Retry com o erro corrige formato e estrutura, não dado que não está na entrada. Apontar o trecho não ajuda se a data está no aditivo; estimar ou tornar obrigatório leva a inventar.

## output-10
tipo: multipla
skill: Batch Processing

Quais cargas combinam com a Message Batches API? (Escolha 2)

- [ ] Agent que chama tools várias vezes dentro do mesmo pedido
- [x] Relatório de auditoria semanal sobre todos os contratos do mês
- [x] Geração noturna de testes para os módulos alterados no dia
- [ ] Checagem obrigatória que bloqueia o merge até terminar
- [ ] Resposta a um cliente que espera no chat da loja

> Batch serve a cargas que toleram espera de até 24 horas. Bloqueios e chat precisam de resposta síncrona; o lote não executa tools no meio do pedido.

## output-11
tipo: unica
skill: Batch Processing

Um lote de 20 mil documentos voltou com 300 erros por exceder o limite de contexto. O resto está certo. O que fazer?

- [ ] Descartar os 300 e marcar esses documentos como impossíveis de processar
- [x] Reenviar só os 300, identificados pelo `custom_id`, divididos em partes menores
- [ ] Reenviar o lote inteiro com um modelo de janela maior, para garantir consistência
- [ ] Reenviar os 300 como estão, pois erros de lote costumam ser temporários

> Reenvie só o que falhou, corrigindo a causa. O lote inteiro paga de novo o que deu certo; repetir sem mudar falha igual; descartar perde dados recuperáveis.

## output-12
tipo: unica
skill: Multi-Pass Review

Um PR com 30 arquivos é revisado numa chamada só. Os achados são superficiais e às vezes contraditórios entre arquivos. Qual arquitetura?

- [ ] Uma passada por arquivo, sem a de integração, já que cada arquivo foi verificado
- [x] Uma passada por arquivo e outra de integração para o fluxo entre eles
- [ ] Uma passada única com um modelo de janela maior, para caber todo o PR com folga
- [ ] Três passadas iguais sobre o PR inteiro, ficando com os achados que se repetirem

> Dividir evita diluição da atenção e a passada de integração pega o que cruza arquivos. Janela maior mantém a diluição; repetir igual repete o defeito; sem integração perde o fluxo.

## output-13
tipo: unica
skill: Multi-Pass Review

Uma revisão acha muitos itens, mas os humanos só têm tempo para 20% deles. O time quer priorizar sem perder os graves. O que acrescentar?

- [x] Uma passada de verificação que dá confiança a cada achado, calibrada com revisões passadas
- [ ] Uma regra que mostra apenas os primeiros 20% dos achados, na ordem em que surgiram
- [ ] Um pedido para que o modelo produza 80% menos achados na mesma revisão
- [ ] Uma ordenação dos achados pelo tamanho do arquivo em que cada um aparece

> Uma passada separada, com confiança calibrada contra achados já revisados, permite encaminhar a atenção. É diferente de pedir ao gerador a própria confiança, que vem sem calibração. Cortar pela ordem ou pelo tamanho é arbitrário; pedir menos achados descarta ao acaso.

## output-14
tipo: unica
skill: Multi-Pass Review

Um agent gera uma migração de banco e, na mesma sessão, recebe "revise com cuidado o seu código". Ele aprova tudo. Ligar o thinking com effort alto não mudou o resultado. O que tende a funcionar?

- [ ] Repetir o pedido de revisão três vezes na mesma sessão, com ênfase crescente
- [ ] Pedir ao agent que liste os próprios erros antes de afirmar que está correto
- [x] Uma instância nova, sem o raciocínio da geração, revisando só o código
- [ ] Subir ainda mais o effort, até que o thinking encontre os problemas sozinho

> Quem gerou carrega as mesmas premissas e tende a confirmá-las, pense o quanto pensar. Uma instância sem esse contexto vê o código como ele é. Insistir na mesma sessão herda o viés.

## output-15
tipo: unica
skill: Multi-Pass Review

Mesmo modelo, mesma configuração. Qual montagem de revisão tende a pegar mais problemas sutis num módulo recém-gerado?

- [ ] A mesma sessão, com a instrução de revisar como se fosse outra pessoa
- [ ] A mesma sessão, com extended thinking ligado e effort alto na revisão
- [x] Uma sessão nova com o código e a especificação, sem a conversa da geração
- [ ] Uma sessão nova que recebe toda a conversa da geração, para ter contexto

> Independência vem de não herdar o raciocínio. Fingir ser outro ou pensar mais na mesma sessão não apaga as premissas; passar a conversa da geração para a sessão nova traz o viés de volta.
