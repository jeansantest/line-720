# Briefing
- Loop: continue on `tool_use`, finish on `end_turn`; never by text.
- The coordinator decomposes, picks subagents and merges results.
- Subagents do not inherit context: pass in the prompt all they need.
- A mandatory rule belongs in a hook or code prerequisite, not a prompt.
- Resume sessions when context is still valid; otherwise start from a summary.

# Questions

## orch-01

A custom loop ends when the model's response contains text. Sometimes it stops right after "I will look up the order now", without looking anything up. What should be fixed?

- Ask in the system prompt that the model never write text before calling tools
- Decide by `stop_reason`: go on at `tool_use`, stop at `end_turn`
- Search the text for phrases like "done" or "finished" before ending the loop
- End only after a fixed number of iterations, the same for every task

> The control signal is `stop_reason`, not text. Phrases and fixed counts are fragile heuristics; forbidding text does not change the loop's criterion.

## orch-02

A research coordinator always calls all four subagents (search, analysis, synthesis, report), even for questions one of them can answer. Cost tripled. Which change to the coordinator?

- Merge the four subagents into one, with a system prompt that describes all four functions
- Analyze the question and pick which subagents to call, not always the whole chain
- Run the four subagents in parallel, so that the extra cost at least does not raise latency
- Replace the coordinator with a smaller model, since it only passes tasks on to subagents

> The coordinator should decompose and select according to complexity. Parallelizing keeps the cost; a smaller model may decide worse; merging loses context isolation.

## orch-03

A report on "AI's impact on the creative industries" covered only music and film. Each subagent did its assigned task well, and the synthesis used everything that arrived. Where is the most likely failure?

- In the coordinator's decomposition, too narrow for the requested topic
- In the synthesis, which discarded the results about the other areas
- In the search, whose prompt should ask it to widen the topic on its own
- In the report, which over-summarized what the synthesis delivered

> Subagents did what they received; the narrowing started in the coordinator. Later steps cannot cover what was never requested.

## orch-04

The synthesis subagent writes conclusions without citing the sources search found. The coordinator only asks "synthesize the findings". What must change?

- Pass the complete search and analysis results, with sources, in the synthesis prompt
- Expect the synthesis to read the coordinator's history, where the results already are
- Give the synthesis a web search tool, so that it can find the sources again
- Ask search to store results in the memory shared between the subagents

> Subagents do not inherit the parent's context; what they need goes in the prompt. A new search duplicates work and leaves the synthesis role.

## orch-05

Three independent searches take 40 s each and the coordinator runs them one after another, in separate turns. How can latency drop without losing coverage?

- Emit the three subagent calls in the same coordinator response
- Merge the three searches into one subagent with a prompt covering all
- Create the subagents with `context: fork` so they inherit the chat
- Cut each search to half the sources so it fits in 20 s

> Several calls in one response run together; spread over turns they run in series. A single subagent stays serial; `context: fork` belongs to Skills and does not parallelize; cutting sources loses coverage.

## orch-06

A refund agent must verify the customer's identity before `process_refund`. The instruction is in the system prompt, but in 2% of cases it skips verification. The rule is mandatory. What should you do?

- Block `process_refund` in code until `verify_identity` has returned a valid ID
- Repeat the instruction at the end of the system prompt and add two examples of the flow
- Merge verification and refund into one tool, which the model calls when it sees fit
- Ask the model to confirm in text that it verified identity before refunding

> Instructions have a non-zero failure rate; a prerequisite in code guarantees it. A merged tool still depends on the model, and a text confirmation proves nothing.

## orch-07

When escalating to a human agent, the AI sends "unhappy customer, please check". The human cannot see the conversation and must go over everything again with the customer. What should the handoff carry?

- The full conversation transcript, so that the human agent has all of the details available
- A score from 1 to 10 for the customer's irritation, so the human agent can prioritize the case
- A link to the customer dashboard, where the human agent finds the history of orders
- A structured summary: customer ID, issue, cause, attempts and suggested action

> The receiver lacks the conversation: it needs facts and next steps ready. The transcript forces rereading; an irritation score and a link do not explain the case.

## orch-08

Three MCP tools return dates in different formats: Unix timestamp, ISO 8601 and "dd/mm/yy". The agent sometimes compares dates wrongly. The tools are third-party. Where do you normalize?

- In the system prompt, explaining the three formats and asking for care when comparing
- In a `PreToolUse` hook, which changes the arguments to always ask for the same format
- In an extra conversion tool, which the model calls whenever it meets an odd date
- In a `PostToolUse` hook, which converts dates before the model sees the result

> `PostToolUse` intercepts the result and normalizes it deterministically. The prompt is probabilistic; changing arguments does not change a third party's format; an extra tool depends on the model remembering.

## orch-09

Policy forbids refunds above US$ 500 without a human. The agent already complies in 99% of cases by instruction. Legal demands 100% and a path for blocked cases. Which design meets it?

- A hook after the tool that logs the high refunds for a monthly audit review
- A few-shot example of refusing above US$ 500, added to the existing instruction
- An available escalation tool, which the agent uses when an amount seems high
- A pre-tool hook denying amounts over the limit and pointing to escalation

> Intercepting the outgoing call guarantees the limit and the response guides the detour. Logging afterwards does not prevent; an example and an optional tool remain probabilistic.

## orch-10

Which rules call for a hook instead of a prompt instruction? (Choose 2)

- Strip national ID numbers from tool results before the model reads them
- Answer in a friendly tone even when the customer is irritated
- Prefer short explanations when the customer is an experienced user
- Suggest related products when it makes sense for the conversation
- Never send e-mail to domains outside the approved list

> Checkable rules that must always hold belong in hooks. Tone, style and suggestions are judgment and fit instructions.

## orch-11

An agent is asked to "add comprehensive tests to a 400-file legacy system". It began with the first file alphabetically and spent the budget on trivial utilities. Which approach?

- Map the structure and follow an impact-ranked plan that adapts to findings
- Start with the modules with most recent commits and keep that order to the end
- Generate tests for the shortest files first, which finish quickly and raise the coverage
- Use plan mode to fix all 400 files in order before writing any test

> An open-ended task calls for adaptive, impact-driven decomposition. Commit order is a fair signal, but freezing it ignores findings; short files optimize volume; a rigid 400-file plan does not adapt.

## orch-12

A team analyzed a system for an hour and wants to compare two refactoring strategies from that same analysis, without one contaminating the other. What should it use?

- Fork the session into two, each one following one strategy
- Resume the same session twice in a row, one strategy at a time
- Start two new sessions and repeat the whole analysis in each
- Ask for both strategies in one session, alternating messages

> A fork creates independent branches from a common base. Resuming the same session piles both up; restarting repeats the hour of analysis.

## orch-13

Yesterday an agent analyzed a module. Today, after the team changed 30 of its 40 files, someone wants to resume the session. The old reads are in the history. What is most reliable?

- Start a new session with a structured summary of the analysis and a list of what changed
- Resume yesterday's session and ask the agent to continue where it stopped in the analysis
- Resume yesterday's session and let the agent discover by itself which files have changed
- Resume yesterday's session with a larger-window model, so that rereads fit as well

> With most material stale, old results mislead more than they help. Resuming pays off when context is still valid; flagging changes helps when they are few.

## orch-14

An Agent SDK coordinator has three subagents defined in `agents`, with clear descriptions, but it never delegates: it does everything itself. What should you check first?

- Whether the subagent tool (`Agent`, formerly `Task`) is among the allowed ones
- Whether every subagent uses the coordinator's same `model`, a condition for delegation
- Whether the coordinator prompt repeats the subagent list in step-by-step instructions
- Whether the subagents get the coordinator's history, without which they are not called

> Without the subagent tool the coordinator has no way to delegate, however good the definitions are. The model need not match; repeating the list in the prompt does not create the tool; a subagent never inherits the history.

## orch-15

Two subagents, `reviewer` and `auditor`, share the same `description`: "Analyzes code". The coordinator started sending style reviews to the security auditor. What should change?

- Give the auditor a more capable `model`, so it turns down style tasks on its own
- Rewrite each `description` to say when to use that subagent and when not to
- Merge both into one subagent with every tool and both specialties
- Restrict the auditor's `tools`, so it stops being chosen for style work

> The AgentDefinition `description` is what the coordinator reads to choose. Model and tools do not change the choice; merging the two loses specialization and isolation.
