title: Store support agent

# Context
An online store uses the Claude Agent SDK in a support agent that handles exchanges, billing and account problems. It reaches the backend through its own MCP tools: `get_customer`, `lookup_order`, `process_refund` and `escalate_to_human`. The goal is to resolve 80% of cases on first contact, knowing when to hand over to a person.

# Questions

## orch-501

The team already blocks `process_refund` in code until `get_customer` returns a verified customer, and wrongful refunds dropped to zero. But first-contact resolution fell: when the block fires, the agent tells the customer it cannot refund and closes. What should be adjusted?

- Replace the code block with a prompt instruction, which the model follows more naturally
- Keep the block and force `get_customer` with `tool_choice` on the first turn of every conversation
- Keep the block and add a hook after `process_refund` that logs each refusal for later analysis
- Make the block say which step is missing, so the agent verifies the customer and retries

> The block is right; the agent needs to be told how to get past it. Going back to the prompt reopens the failure; forcing `get_customer` in every chat hurts non-refund cases; logging refusals changes nothing.

## orch-502

`lookup_order` returns dates as Unix timestamps and the legacy billing system returns "dd/mm/yy". The agent gets the 30-day return window wrong in about 5% of cases, almost always when mixing the two sources. Which solution?

- A PreToolUse hook that validates the format of dates sent as parameters in each call
- A system prompt section explaining both formats, with conversion examples
- A step where the agent confirms the purchase date with the customer before computing the window
- A PostToolUse hook that converts both tools' dates to ISO 8601 before the model reads them

> Normalizing the result before it reaches the model removes the source of the error. PreToolUse sees the input, not the output; prompt explanations reduce but do not eliminate; asking the customer yields less reliable data than the system.

## orch-503

A customer brings three topics: exchanging defective sneakers, a double charge and a request to match a rival store's price. Policy covers the first two and says nothing about rival prices. How should the agent proceed?

- Resolve the two covered cases and ask the customer to open another ticket for the third
- Handle all three, applying the store's price rule to the third
- Resolve the two covered ones and escalate only the third, with a summary
- Escalate the whole conversation, since one of the topics needs a person's decision

> Decomposing lets the agent resolve what policy covers and escalate only the gap. Escalating everything misses the goal; another ticket moves work to the customer; applying the nearest rule decides something policy does not authorize.

## orch-504

To save tokens, the agent loop runs the requested tool and, on the next request, sends only the customer's original message and the system prompt. The agent began calling `lookup_order` several times in a row for the same order. What is the cause?

- A fixed iteration cap is missing, which should be the loop's main stopping criterion
- The result should come back as user text, not in a `tool_result` block
- The history must include the tool request and its matching `tool_result`
- The loop should end right after the first tool, since the result is already available

> The model decides the next step from history; without the result, it repeats the lookup. Stopping early prevents reasoning; a fixed cap is not the main criterion; user text loses the link to the call.

## tooling-501

The agent must decide on its own, at each `process_refund` failure, whether to retry, explain to the customer or escalate. What information should the tool's error carry? (Choose 2)

- The backend HTTP status code, which the agent can interpret on its own
- The service stack trace, so that the agent identifies the exact cause
- The name of the failing server, so the agent picks another on the next call
- The failure category: transient, validation, business rule or permission
- Whether retrying the call can succeed, as an explicit boolean field

> Category and "retryable" are what the decision needs. The HTTP code is ambiguous (a 400 may be validation or a rule); a stack trace is noise; the agent does not choose servers.

## tooling-502

The descriptions of `get_customer` and `lookup_order` were rewritten with inputs, outputs and examples, and each one's isolated tests pass. Still, when the customer says "my request to change my e-mail" (in Portuguese, "pedido", the same word as "order"), the agent calls `lookup_order`. The system prompt says "always check the order (pedido) before answering". What should be done?

- Rewrite the system prompt sentence, which ties the word "pedido" to the orders tool
- Add more account-question examples to the `get_customer` description
- Merge the two tools into one that decides internally whether to fetch account or order
- Force `get_customer` with `tool_choice` whenever the message mentions e-mail

> A keyword-sensitive instruction in the prompt can override good descriptions. More examples do not remove the trigger; merging hides the contracts; forcing by keyword creates another fragile shortcut.

## tooling-503

The team wants to connect the agent to the ticket system, an off-the-shelf product with a community-maintained MCP server, and to the store's own internal refund rules engine. Which path?

- Write custom servers for both, so the team controls all of the integration code
- Use the community server and adapt the rules engine to it
- Expose both through the Bash tool, with `curl` calls documented in the system prompt
- Community server for tickets and a custom server only for the rules engine

> Standard integrations reuse existing servers; a custom server is for what is unique to the company. Rewriting everything costs with no gain; adapting the engine to someone else's server inverts the dependency; `curl` via Bash loses descriptions and control.

## ctx-501

A customer writes "this is outrageous, it's the second time the size is wrong". They do not ask for a human, and the exchange is within what the agent handles. What should the agent do?

- Acknowledge the frustration and offer the exchange now, escalating if the customer insists on a person
- Escalate immediately, since the irritation signals a case that needs human attention
- First ask whether the customer prefers a person, before offering the exchange
- Make the exchange without mentioning the irritation, to solve it in the fewest turns

> Frustration is not a request for a human: the agent acknowledges, solves what it can and escalates if the customer repeats it. Sentiment is a poor trigger; offering a human first delays the fix; ignoring emotion worsens the experience.

## ctx-502

Long conversations are summarized every 15 turns. The team will create a facts block sent with every request, outside the summary. What should go in that block? (Choose 2)

- Order numbers, amounts and status of each open case
- Deadlines and promises made to the customer, such as "refund by the 15th"
- The refund policy rules that apply to this particular customer
- The full result of the latest `lookup_order` calls
- A summary of the conversation, redone every turn by the agent itself

> Transactional facts and stated expectations are what summaries tend to erase. Policy belongs in the system prompt; full results fill the context; another summary repeats the problem.

## ctx-503

The agent escalates 35% of cases (the target is 20%): it sends simple exchanges to humans and, at the same time, resolves policy exceptions that should go up. The system prompt says "escalate complex cases". What should change?

- Escalate only when the agent's self-reported confidence falls below a defined threshold
- A sentiment classifier that escalates the angriest chats
- A hook that blocks `escalate_to_human` until the agent tries to solve the case three times
- Explicit criteria for when to escalate, with examples of cases that go up and cases the agent handles

> "Complex" is vague; criteria with examples teach the boundary both ways. Self-confidence and sentiment measure real complexity poorly; forced attempts ignore legitimate requests for a human.
