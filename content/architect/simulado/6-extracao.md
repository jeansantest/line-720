cenario: extracao
titulo: Extração estruturada de dados

# Contexto
Uma seguradora extrai dados de laudos, notas fiscais e contratos em PDF para o seu sistema de sinistros. A extração usa a Claude API com tools de esquema JSON. Os dados seguem para sistemas que não aceitam campos inventados, e casos duvidosos vão para revisão humana.

# Questões

## output-507
tipo: unica
skill: Validation and Retry

Quando a validação falha, a nova tentativa envia só a mensagem "o JSON anterior estava errado, corrija". A segunda tentativa erra de outro jeito em metade dos casos. O que a nova tentativa deve levar?

- [ ] Só o documento original de novo, com temperatura mais alta para variar a saída
- [ ] O documento para uma instância nova, sem a tentativa anterior, para evitar viés
- [x] O documento original, a extração que falhou e os erros específicos de validação
- [ ] Só os erros específicos de validação, para economizar tokens na nova chamada

> Com o documento, a tentativa e o erro exato, o modelo sabe o que corrigir e onde. Só os erros perdem a fonte; repetir às cegas sorteia outro erro; descartar a tentativa perde a pista do que falhou.

## output-508
tipo: unica
skill: Validation and Retry

Algumas notas fiscais trazem um total impresso que não bate com a soma dos itens, por erro do próprio emissor. O time precisa registrar o documento como ele é, sem "corrigir", mas quer saber quando isso acontece. Qual desenho do schema?

- [ ] Descartar as notas inconsistentes e pedir ao emissor que envie outra via
- [x] Extrair `total_declarado` e `total_calculado`, mais um booleano `conflito`
- [ ] Repetir a extração até que o total extraído bata com a soma dos itens
- [ ] Preencher o total com a soma dos itens, que é o valor matematicamente certo

> Guardar os dois valores e o sinal de conflito preserva o documento e expõe a divergência. Repetir até bater força invenção; corrigir altera o registro; descartar perde documentos válidos.

## output-509
tipo: unica
skill: Few-Shot Prompting

Os laudos de vistoria trazem medidas informais: "uns 3 palmos", "2 metros e pouco", "do tamanho de uma porta". O schema pede `dimensao_m` como número, e o modelo inventa valores precisos, como 0,66 m. O que mais ajuda?

- [ ] Uma instrução no prompt dizendo "não invente medidas que não estão no laudo"
- [x] Exemplos desses casos, guardando o texto original e o valor nulo
- [ ] Uma tabela de conversão no prompt (palmo, porta, passo) para o modelo calcular os metros
- [ ] Tornar `dimensao_m` obrigatório e com duas casas decimais, para padronizar a saída

> Exemplos mostram como registrar o que é vago sem fabricar precisão. A tabela de conversão gera números com falsa precisão; obrigar o campo força invenção; a instrução genérica não mostra o que fazer no lugar.

## output-510
tipo: unica
skill: Batch Processing

O time vai mandar pela primeira vez 40 mil documentos em lote, com um prompt que até agora só foi testado em 20 notas de um único fornecedor. Como reduzir o custo de reenvios?

- [ ] Enviar tudo e reenviar só os que falharem
- [ ] Processar os 40 mil de forma síncrona, para corrigir o prompt durante o caminho
- [ ] Dividir em quatro lotes iguais e ajustar o prompt entre um lote e o seguinte
- [x] Ajustar o prompt numa amostra variada (tipos, fornecedores, qualidade) antes de enviar o lote

> Refinar numa amostra representativa aumenta o acerto na primeira passada. Enviar tudo e reenviar paga duas vezes pelos erros sistemáticos; síncrono custa mais; ajustar entre lotes de 10 mil ainda erra em volume.

## output-511
tipo: unica
skill: Structured Output

Os documentos trazem datas como "12/03/2025", "2025-03-12" e "12 mar 25", e valores como "R$ 1.234,56" e "1234.56". O schema exige datas ISO e valores numéricos, e o JSON sempre valida, mas 3% das datas vêm com dia e mês trocados. O que fazer?

- [ ] Pedir as datas como texto livre e converter depois, com uma biblioteca de datas
- [ ] Repetir as datas ambíguas até duas tentativas concordarem
- [x] Regras de normalização no prompt (DD/MM, decimais), junto do schema
- [ ] Acrescentar ao schema `format: date` e um padrão regex para o campo de data

> O schema garante a forma ISO, mas só regras explícitas dizem como ler o formato de origem. O `format` aceita a data trocada, que continua válida; texto livre transfere a mesma ambiguidade ao código; duas tentativas podem concordar no erro.

## output-512
tipo: multipla
skill: Validation and Retry

O time limitou as novas tentativas a casos com boa chance de sucesso, para não pagar por chamadas que só fariam o modelo inventar. Em quais falhas uma nova tentativa com o erro específico tende a resolver? (Escolha 2)

- [ ] O valor da franquia só existe no sistema interno do corretor
- [x] A data veio como "março/25" em vez do formato ISO pedido
- [x] O número da apólice foi parar no campo do número do sinistro
- [ ] O CNPJ do prestador só aparece num anexo que não foi enviado
- [ ] A assinatura do perito está ilegível na imagem digitalizada

> Retry corrige formato e lugar errado, porque o dado está no documento. Quando a informação não está na entrada (anexo ausente, imagem ilegível, sistema externo), tentar de novo só convida a inventar.

## tooling-511
tipo: unica
skill: Tool Interface Design

O extrator tem `extract_invoice` e `extract_receipt`, com descrições quase iguais ("extrai dados de documento fiscal"). Recibos simples de prestador autônomo vão parar em `extract_invoice` e chegam com campos de nota vazios. O que fazer?

- [ ] Unir as duas numa tool `extract_fiscal` com um campo `tipo` que o modelo preenche
- [ ] Forçar `extract_receipt` com `tool_choice` sempre que o documento tiver uma página só
- [ ] Pôr `extract_receipt` antes de `extract_invoice` na lista, para ter prioridade na escolha
- [x] Reescrever as descrições marcando o que distingue nota de recibo

> Descrições que marcam a fronteira entre tools semelhantes corrigem a escolha. Unir mistura contratos diferentes; forçar por número de páginas erra notas curtas; a ordem na lista não define a escolha.

## orch-515
tipo: unica
skill: Agent SDK Hooks

O sistema de sinistros recusa CPFs sem o formato `000.000.000-00`. As extrações chegam à tool `salvar_sinistro` com CPFs em formatos variados, e 2% dos salvamentos falham depois de gravar dados parciais. Como evitar?

- [ ] Revisão humana de todos os sinistros, até que o modelo pare de errar o formato
- [x] Um hook antes de `salvar_sinistro` que bloqueia CPF fora do formato e devolve o erro ao modelo
- [ ] Um hook depois de `salvar_sinistro` que desfaz o registro quando o sistema recusar o CPF
- [ ] Uma regra no prompt com o formato e três exemplos

> Interceptar antes impede a gravação parcial e dá ao modelo a chance de corrigir. Desfazer depois já deixou o sistema inconsistente; a regra no prompt reduz, mas não garante; revisar tudo é caro e não ataca a causa.

## orch-516
tipo: unica
skill: Task Decomposition

Todo sinistro passa pelas mesmas etapas: identificar o tipo de cada documento, extrair, validar entre documentos e salvar. Um dev propõe trocar o fluxo atual por um agent autônomo que decida os passos. O que é mais adequado?

- [ ] Juntar as quatro etapas num único prompt grande, para reduzir as chamadas
- [x] Manter uma cadeia fixa, pois as etapas são sempre as mesmas
- [ ] Usar o agent autônomo, que se adapta melhor aos documentos que aparecerem
- [ ] Usar um coordenador que escolha, a cada sinistro, quais etapas vai executar

> Etapas previsíveis pedem cadeia fixa, mais barata e auditável. Autonomia serve a investigações abertas; escolher etapas a cada caso arrisca pular a validação; um prompt único dilui a atenção.

## ctx-509
tipo: unica
skill: Human Review and Confidence

O modelo já devolve uma confiança de 0 a 1 para cada campo extraído. O time quer usar esse número para mandar à revisão humana só os campos duvidosos. O que fazer antes?

- [ ] Usar a média das confianças do documento, enviando à revisão os abaixo de 0,8
- [ ] Ignorar o número e sortear 10% dos documentos para a revisão humana
- [x] Calibrar os limiares de cada campo com um conjunto de documentos já rotulados
- [ ] Usar 0,9 como limite para todos os campos, um valor conservador e bem comum

> A confiança do modelo só serve para rotear depois de calibrada com dados rotulados, campo a campo. Um limite fixo ignora como cada campo se comporta; a média esconde o campo ruim; sortear desperdiça a informação.
