# Briefing
- The description is what the model uses to choose a tool.
- Errors state the type, whether a retry helps and what happened.
- Each agent gets only its role's tools.
- Project `.mcp.json` for the team; user scope for personal servers.
- Grep searches content; Glob searches paths; Edit needs a unique anchor.

# Questions

## tooling-01

An agent has `analyze_content` and `analyze_document`, with nearly identical descriptions. It sends web pages to the second and PDFs to the first. Which fix?

- Rename them and rewrite the descriptions to state the input, the output and when to use each
- Keep the names and ask in the system prompt for care with the difference between the tools
- Merge both into a generic `analyze` tool that accepts any kind of content
- Remove one of the tools and let the other also handle the cases of the removed one

> The description is the main selection signal; clear names and contracts end the overlap. The prompt does not fix bad descriptions; a generic tool hides the problem.

## tooling-02

A search tool has a well-written description, but the agent ignores it whenever the user says "search the code". The system prompt says: "when searching the code, use Grep". What should be reviewed?

- The system prompt sentence, which ties the keyword to the wrong tool
- The tool description, enlarging it until it is longer than Grep's
- The tool order, putting the search tool before Grep in the list
- The model, switching to a larger one that understands descriptions

> Keyword-sensitive instructions in the system prompt can override a good description. Size and order do not remove the association.

## tooling-03

An order tool returns "Operation failed" for every error. The agent retries when the customer lacks permission and gives up on a mere timeout. Which change?

- Return the error type, whether a retry helps and a readable description
- Retry inside the tool up to three times before returning any error to the agent
- Return the original HTTP code, which the model can interpret without more context
- Instruct the agent to always retry once and then escalate to a human agent

> Error metadata enables the decision: retry the transient one, explain the permission one. Retrying everything or one fixed rule ignores the difference.

## tooling-04

A customer search returns an empty list both when nothing matches and when the database is down. The agent says "customer not found" during outages. How do you fix it?

- Return an error on every empty search, so the agent never concludes the customer is absent
- Make the agent retry every empty search, since it might have been a database outage
- Change the message to "no customer found or service unavailable" in both of the cases
- Tell the access failure, marked as an error, apart from a successful search with no results

> A valid empty result and an access failure call for different decisions. Treating every empty result as an error hides the legitimate "does not exist"; retrying all wastes; the ambiguous message keeps the doubt.

## tooling-05

A system has 45 tools available to all subagents. The synthesis subagent began running web searches and picking wrong tools. What should be done?

- Keep all 45 for everyone and state in each subagent's prompt which ones not to use
- Give the 45 only to the coordinator and no tools to subagents, who ask it for everything
- Merge the 45 tools into five generic tools, each with an operation parameter
- Give each subagent only its role's tools, with a few exceptions for frequent needs

> Too many and off-role tools worsen selection. Forbidding in the prompt is probabilistic; removing everything stalls subagents; generic tools hide contracts.

## tooling-06

An extractor has three schemas (invoice, contract, receipt) defined as tools and does not know the document type in advance. Sometimes the model answers in text. On a model that accepts forced choice, which `tool_choice`?

- `auto`, together with a sentence asking it to always call a tool
- Force the invoice tool, which is the most common document type
- `none`, letting the model describe the type and fields in text
- `any`, which requires calling a tool and lets the model choose which

> `any` guarantees a call without fixing the type. `auto` allows text; forcing one type fails the others; `none` blocks tools. Some recent models reject forcing: check the model's documentation.

## tooling-07

A team wants the Jira MCP server available to everyone in the repository, without exposing anyone's token in git. A dev also wants to try an experimental server just for themselves. How to configure?

- Jira and experimental in the project `.mcp.json`, with one dev's token shared by the whole team
- Jira at each dev's user scope and the experimental one in `.mcp.json`, for the team to evaluate
- Jira and experimental at user scope, with a README explaining to everyone how to install them
- Jira in `.mcp.json` with the token via `${VAR}`; the experimental one at user scope

> Project scope shares; user scope stays personal; `${VAR}` keeps the secret out of git. A shared token leaks; swapped scopes invert who gets what.

## tooling-08

An agent makes dozens of exploratory searches just to learn which tables exist in a database before querying. The MCP server is the team's own. What reduces those calls?

- Ask the agent to first guess the likely name of the table
- Create one tool per table, with its name in the tool's name
- Expose the catalog of tables and columns as an MCP server resource
- Raise the result limit of each of the tool's exploratory searches

> Resources give visibility of what exists without exploration calls. More results still need searches; guessing fails; one tool per table explodes the list.

## tooling-09

An agent must find all of the project's test files, which follow the pattern `*.test.tsx` and are spread across many folders. Which tool is most direct?

- Read, opening each folder until finding the tests
- Bash, listing the whole repository with `ls -R`
- Glob, with the pattern `**/*.test.tsx`
- Grep, searching for the word "test" in the files

> Glob finds files by path pattern. Grep searches content; Read and `ls -R` spend context for the same result.

## tooling-10

Claude must rename the constant `LIMIT_MB` to `LIMIT_MIB` in the three places it appears in a file, and Edit fails because the text is not unique. What should it do?

- Repeat the Edit with `replace_all`, which replaces every occurrence
- Read the file with Read and rewrite all of it with Write, already changed
- Use Bash with `sed` to replace the three lines in a single command
- Make three Edits, widening each excerpt with the neighboring lines

> When every occurrence must change, `replace_all` is Edit's own feature. Rewriting the whole file risks losing content; `sed` bypasses the tool and its review; three Edits work but take more effort and more chances to err. If only one occurrence should change, then widen the excerpt.

## tooling-11

A payments MCP tool returns `isError: true` with the text "Operation failed" for everything: timeout, invalid card, policy limit. The agent sometimes retries endlessly and sometimes gives up early. Which changes help? (Choose 2)

- Include an error category: transient, validation, permission or business rule
- Replace `isError` with a success response that carries the error text in the body
- State whether a retry makes sense and, for business rules, a reason for the customer
- Retry inside the tool itself until it works, so the agent never sees a failure
- End the agent session whenever the tool returns any kind of error

> Category and "retryable" let the agent decide: retry the timeout, fix the input, explain the refusal. A fake success hides the failure; endless retries stall on a permanent error; ending the session wastes what could be solved.

## tooling-12

The exchange tool refuses a request past the 30-day window and returns `{"isError": true, "errorCategory": "business", "isRetryable": false}`. The agent tells the customer "internal error, try again later". What is missing?

- Mark the error as transient, so the agent suggests trying again later
- A readable description of the reason in the error, which the agent can pass on
- Remove `isError` and return only the message, which sounds friendlier to customers
- Make the tool escalate every business-rule error to a human as it appears

> Category and "not retryable" tell the agent that insisting is useless, but without the reason it does not know what to explain. Marking it transient misleads; dropping `isError` hides the failure; escalating every business rule overloads the team.

## tooling-13

The function `sendPix` is re-exported by `payments/index.ts` under the name `pay`. A Grep for `sendPix` finds only two calls, but the logs show many more. How do you find them all?

- Open every file in `src/` with Read, which shows each call
- Check the index for the names it is exported under and Grep for each one
- Use Glob with `**/*pix*` to find the files that call the function
- Repeat the Grep for `sendPix` ignoring upper and lower case

> Callers that import through the module use the re-exported name. Listing the exported names and searching for each covers the aliases. Reading everything is expensive; Glob finds files by name, not calls; ignoring case does not find a different name.
