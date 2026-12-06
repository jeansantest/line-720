# Guia da prova Architect

Os 30 itens (task statements) do guia oficial do exame CCAR-F v1.1, com títulos curtos nossos.
O jogo mostra o domínio de cada item e permite treinar só aquele item.

- **Itens:** `ts` é o número do guia; `linha` é o domínio do mapa.
- **Habilidades:** liga o `skill:` das questões da Architect (estações e simulado) a um item. O build falha se uma questão usar um skill fora desta tabela.
- **Reaproveitadas:** questões da Developer que entram nas linhas por `usa:` recebem o item aqui, uma por uma. O build falha se faltar alguma.

| ts | linha | titulo | title |
|---|---|---|---|
| 1.1 | orch | Loop agêntico | Agentic loop |
| 1.2 | orch | Coordenador e subagents | Coordinator and subagents |
| 1.3 | orch | Chamar subagents e passar contexto | Spawning subagents and passing context |
| 1.4 | orch | Fluxos com garantia e handoff | Enforced workflows and handoff |
| 1.5 | orch | Hooks do Agent SDK | Agent SDK hooks |
| 1.6 | orch | Decompor tarefas | Task decomposition |
| 1.7 | orch | Sessões: retomar e bifurcar | Sessions: resume and fork |
| 2.1 | tooling | Interface e descrição de tools | Tool interfaces and descriptions |
| 2.2 | tooling | Erros estruturados de tools | Structured tool errors |
| 2.3 | tooling | Distribuir tools e tool_choice | Tool distribution and tool_choice |
| 2.4 | tooling | Servidores MCP no fluxo de trabalho | MCP servers in the workflow |
| 2.5 | tooling | Tools nativas: Read, Edit, Grep, Glob | Built-in tools: Read, Edit, Grep, Glob |
| 3.1 | ccfg | Hierarquia do CLAUDE.md | CLAUDE.md hierarchy |
| 3.2 | ccfg | Comandos e Skills | Commands and skills |
| 3.3 | ccfg | Regras por caminho | Path-specific rules |
| 3.4 | ccfg | Plan mode ou execução direta | Plan mode or direct execution |
| 3.5 | ccfg | Refinamento iterativo | Iterative refinement |
| 3.6 | ccfg | Claude Code em CI/CD | Claude Code in CI/CD |
| 4.1 | output | Critérios explícitos | Explicit criteria |
| 4.2 | output | Few-shot | Few-shot prompting |
| 4.3 | output | Saída estruturada com schema | Structured output with schemas |
| 4.4 | output | Validação e retry | Validation and retry |
| 4.5 | output | Processamento em batch | Batch processing |
| 4.6 | output | Revisão independente e em passadas | Independent and multi-pass review |
| 5.1 | ctx | Contexto em conversas longas | Context in long conversations |
| 5.2 | ctx | Escalar e resolver ambiguidade | Escalation and ambiguity |
| 5.3 | ctx | Propagação de erros | Error propagation |
| 5.4 | ctx | Explorar bases de código grandes | Exploring large codebases |
| 5.5 | ctx | Revisão humana e confiança | Human review and confidence |
| 5.6 | ctx | Origem e incerteza na síntese | Provenance and uncertainty in synthesis |

| skill | ts |
|---|---|
| Agentic Loops | 1.1 |
| Agentic Loop | 1.1 |
| Coordinator-Subagent Orchestration | 1.2 |
| Coordinator and Subagents | 1.2 |
| Subagent Context Passing | 1.3 |
| Workflow Enforcement and Handoff | 1.4 |
| Agent SDK Hooks | 1.5 |
| Task Decomposition | 1.6 |
| Session State and Forking | 1.7 |
| Tool Interface Design | 2.1 |
| Structured Tool Errors | 2.2 |
| Tool Distribution and Tool Choice | 2.3 |
| MCP Server Integration | 2.4 |
| Built-in Tools | 2.5 |
| CLAUDE.md Hierarchy | 3.1 |
| Slash Commands and Skills | 3.2 |
| Path-Specific Rules | 3.3 |
| Plan Mode vs Direct Execution | 3.4 |
| Iterative Refinement | 3.5 |
| CI/CD Integration | 3.6 |
| Explicit Criteria | 4.1 |
| Prompt Criteria | 4.1 |
| Few-Shot Prompting | 4.2 |
| Structured Output with Schemas | 4.3 |
| Structured Output | 4.3 |
| Validation and Retry Loops | 4.4 |
| Validation and Retry | 4.4 |
| Batch Processing | 4.5 |
| Multi-Pass Review | 4.6 |
| Long Conversation Context | 5.1 |
| Escalation and Ambiguity | 5.2 |
| Error Propagation | 5.3 |
| Large Codebase Exploration | 5.4 |
| Human Review and Confidence | 5.5 |
| Provenance and Uncertainty | 5.6 |
| Information Provenance | 5.6 |

| questao | ts |
|---|---|
| agents-01 | 1.6 |
| agents-02 | 1.6 |
| agents-04 | 1.3 |
| agents-07 | 1.5 |
| agents-10 | 1.1 |
| agents-13 | 1.7 |
| agents-14 | 1.3 |
| agents-16 | 1.2 |
| agents-20 | 1.3 |
| agents-23 | 1.6 |
| agents-29 | 1.1 |
| agents-30 | 1.1 |
| agents-34 | 1.3 |
| agents-40 | 1.4 |
| agents-42 | 1.7 |
| tools-01 | 2.1 |
| tools-03 | 2.4 |
| tools-09 | 2.3 |
| tools-11 | 2.2 |
| tools-14 | 2.2 |
| tools-15 | 2.1 |
| tools-21 | 2.1 |
| tools-25 | 2.2 |
| code-20 | 2.4 |
| code-21 | 2.4 |
| code-01 | 3.1 |
| code-03 | 3.6 |
| code-04 | 3.2 |
| code-08 | 3.1 |
| code-10 | 3.1 |
| code-15 | 3.3 |
| code-16 | 3.1 |
| code-17 | 3.4 |
| code-18 | 3.6 |
| code-22 | 3.2 |
| code-23 | 3.2 |
| code-25 | 3.6 |
| apps-05 | 4.5 |
| apps-06 | 4.5 |
| apps-11 | 4.3 |
| apps-34 | 4.5 |
| prompt-01 | 4.1 |
| prompt-04 | 4.2 |
| prompt-08 | 4.4 |
| prompt-21 | 4.2 |
| prompt-22 | 4.2 |
| prompt-23 | 4.3 |
| prompt-32 | 4.3 |
| prompt-33 | 4.4 |
| agents-32 | 5.4 |
| agents-33 | 5.1 |
| agents-45 | 5.6 |
| prompt-05 | 5.1 |
| prompt-13 | 5.1 |
| prompt-26 | 5.1 |
| prompt-28 | 5.1 |
| prompt-31 | 5.6 |
| apps-15 | 5.1 |
