# Revisão adversarial – 24/11/2026

Revisor lendo as 112 questões contra a referência da API e os docs de Claude Code e MCP. Nenhum gabarito apontava a opção errada; todos os achados foram aplicados.

| Questão | Problema | Correção |
|---|---|---|
| model-12 | podar histórico pode invalidar o cache e custar mais | opção e explicação trocadas |
| code-02 | regra deny não cobre todas as variantes | enunciado e explicação |
| apps-24 | existia opção AWS com paridade quase total | enunciado fixado em Bedrock |
| tools-08, apps-11 | faltavam exceções `refusal`/`max_tokens` | explicação |
| apps-01, agents-11, agents-07 | explicações incompletas | explicação |

Também: 57 distratores reescritos (correta mais longa caiu de 69% para 15%).

## Não conferidas em fonte (só por raciocínio)
- Prática geral: agents-01, 02, 04, 08, 09, 12–14; apps-15–22; eval-01–10; model-05, 09, 11; prompt-01–04, 07–15; sec-01–05, 07–11; tools-01, 03, 04, 10, 11
- Fatos de API plausíveis: apps-12–14; model-07, 10, 13, 14; tools-07, 12; code-07

# Segunda revisão – 24/11/2026 (168 questões novas)
Revisor independente respondeu às cegas (em inglês): 168/168, nenhum gabarito errado. O acerto total também indica que várias saem por eliminação.
- Texto do gabarito corrigido: agents-29 (`pause_turn` não encerra o loop), sec-25 e agents-16 (redação PT).
- Enunciado: agents-38, tools-17. Explicação: agents-17, 18, 29, 30, 32, 38; apps-41; model-15; sec-13, 24; tools-16, 20.
- 14 distratores fracos trocados: agents-25, 45; model-23, 29, 30; prompt-34, 35.
- prompt-32 substituída: repetia apps-11.
- Conferir depois, distratores ainda fáceis: agents-40, 41; apps-53; prompt-28; tools-22; eval-25.
- Só por raciocínio: a maior parte das questões de princípio (design, evals, prompting, segurança); técnicas com risco maior: apps-27, 32, 40, 45; tools-13.

# Terceira revisão – 24/11/2026 (70 cenários do simulado)
- Revisor às cegas: 70/70 com o enunciado, nenhum gabarito errado. Só com as alternativas, sem enunciado, também 70/70: fáceis demais por eliminação.
- Corrigidos: agents-508, 510–512; apps-502, 509, 511, 513; eval-506; sec-503; textos e explicações. Mais de 50 distratores trocados por quase-certos.
- Reteste com modelo menor (Haiku, um só), sem enunciado: 67/70 nas nossas (96%) e 46/49 no PDF de referência (94%; uma das três falhas é erro de impressão do PDF). Dificuldade por eliminação parecida; não prova equivalência com a prova real.
- Só por raciocínio: tools-504, quotas por conta, retries padrão do SDK, Files API/PDF.
- O PDF é de terceiros; a prova real pode ser mais difícil.

# Quarta revisão – 30/11/2026 (Architect: 64 questões novas + 60 do simulado)
- Revisor às cegas: 124/124 com o enunciado, nenhum gabarito errado. Só com as alternativas: 124/124, mas contaminado por um defeito do gerador (a correta ficava na mesma letra em cada arquivo). Corrigido: agora a posição vem de um hash do ID. O jogo já embaralhava as alternativas na tela, então o jogador não via o padrão.
- Corrigidos: tooling-10 (contradizia a tooling-507 e ignorava `replace_all`), output-13 (confiança calibrada numa passada própria, diferente da autoconfiança usada como distrator), explicação da ctx-04.
- Endurecimento (mesmo dia): as 60 questões do simulado foram reescritas. Cada uma testa um ângulo do guia que a estação não cobre ou combina dois conceitos, e todas as alternativas soam como prática real; a certa depende de um detalhe do cenário. Nas estações, trocados os distratores fracos de orch-03, orch-05, orch-11, tooling-04, output-09, ctx-08, ctx-09, ctx-11, ctx-13 e ctx-14. Tamanho: a correta é a mais longa em 25% e a mais curta em ~20% (como o acaso).
- Reteste às cegas, com enunciado: 124/124, sem gabarito errado. Ambíguas corrigidas: ccfg-509 (`argument-hint` orienta, não bloqueia) e ctx-14 (objetivo explícito).
- Reteste só com alternativas: 121/124 (98%). O modelo reconhece a "boa prática" mesmo sem enunciado; o mesmo aconteceu com o PDF de referência do Developer (94%). Esse teste mede o conhecimento de um modelo de ponta, não a dificuldade para quem estuda.
- Estimativa do revisor: candidato bem preparado ~90%; não especialista esperto em provas ~70% (estações e simulado). Cerca de 10 questões do simulado ainda usam o mesmo mecanismo de uma estação (ex.: orch-502/orch-08, ccfg-505/ccfg-03), em situações diferentes.

# Conferência com o guia v1.1 – 06/12/2026
- Comparadas as 182 questões da Architect (estações, simulado e reaproveitadas) com os 30 itens do guia e os subitens de cada um. Todos os itens tinham questões; a maior parte dos subitens também.
- Lacunas fechadas com 10 questões novas de estação: orch-14 e orch-15 (tool de subagent e `description` da AgentDefinition), tooling-11 e tooling-12 (erro com categoria, "pode repetir" e motivo legível), output-14 e output-15 (thinking ou autorrevisão não substituem uma instância independente), ctx-17 e ctx-18 (formato por tipo de conteúdo; estabelecido versus contestado), tooling-13 (achar chamadas por nome reexportado) e ccfg-13 (`*` versus `**` em `paths`).
- Fato volátil conferido em code.claude.com/docs/en/agent-sdk/subagents: a tool de subagent aparece como `Agent` nos blocos `tool_use` (era `Task` antes do Claude Code v2.1.63) e ainda como `Task` na lista do `system:init`. A orch-14 cita os dois nomes e testa o princípio.
- Ainda sem revisão às cegas por outro modelo.
