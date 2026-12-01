title: Claude Code in the CI/CD pipeline

# Context
A software company runs Claude Code in its continuous integration pipeline: it reviews each pull request, suggests missing tests and comments directly on the pull request. The pipeline has no one to answer questions and needs output a script can read. Devs complain when there are too many comments.

# Questions

## ccfg-510

Test suggestions follow the fixture conventions well, which are already in the project `CLAUDE.md`. The problem now is different: half of the suggested tests already exist in the suite. What fixes this?

- Limit suggestions to three tests per pull request
- Include in the job's context the existing test files of the changed modules
- Add to `CLAUDE.md` the list of every test that already exists in the repository
- Ask in the prompt for Claude Code to avoid suggesting tests that probably exist

> Seeing the existing tests of touched modules avoids repeating covered scenarios. A list of all tests in `CLAUDE.md` goes stale and weighs on every session; asking to avoid gives no information; capping at three does not prevent duplicates.

## ccfg-511

The job already runs with `-p` and exits on its own. But the script that posts comments breaks in 10% of runs: sometimes a paragraph comes before the JSON, sometimes a field has another name. What should be configured?

- `--output-format json` with `--json-schema`
- A prompt instruction asking to "answer only with JSON, with no additional text"
- A script step that extracts the first block between braces and ignores the rest
- Interactive mode with a virtual terminal, which makes output more predictable

> Structured output flags enforce shape and field names. The instruction reduces but does not guarantee; extracting braces does not fix renamed fields; interactive mode brings back the hanging problem.

## ccfg-512

Each new push to the same pull request triggers the review again, and it repeats comments the dev already resolved or answered. Earlier comments are available through the repository API. Which change?

- Pass the new review the earlier findings and ask only for new or still-unresolved ones
- Delete the bot's earlier comments before publishing the ones from the new review
- Review only the diff of the latest push, without looking at the rest of the pull request
- Run the review only when the dev asks for it, instead of on each new push

> With the history, the review focuses on what changed and what stayed open. Deleting loses the record of discussions; looking only at the last diff misses issues across pushes; on-demand review gives up the automation.

## output-503

Devs dismiss 40% of review findings, and the team does not know which kinds of code produce these false positives. Findings already come out as JSON. What makes it possible to discover the patterns?

- A `confidence` field in each finding, to hide those that come with a low score
- Ask devs to write a reason for each dismissal
- Lower the severity of all findings in the categories with the most dismissals
- A `detected_pattern` field in each finding, later crossed with the dismissed findings

> Recording which construct triggered each finding allows analyzing dismissals by pattern. Confidence does not say what caused the error; free-text reasons are irregular; lowering severity hides without understanding.

## output-504

The team enabled extended thinking with a high budget in the session that generates the code and then reviews it. The review still misses the same kinds of bugs. What tends to work better?

- Ask the same session for three consecutive rounds of self-critique before concluding
- Switch to a larger model in the same session only during the review step
- An independent instance, without the generation's reasoning, does the review
- Raise the thinking budget even further in the session that generates and reviews

> Reviewing without the generation context avoids confirming its own assumptions. More thinking, self-critique or a larger model in the same session still start from the same reasoning.

## output-505

A full code audit must be ready within 30 hours of each commit. The Message Batches API may take up to 24 hours to process a batch. How often should batches be submitted to meet the deadline?

- Once a day
- Every 12 hours
- Every 4 hours
- Every 8 hours

> A commit may wait until the next submission and then up to 24 h of processing: 4 + 24 = 28 h fits in 30 h. With 8 h the worst case is 32 h; with 12 h, 36 h; once a day, 48 h.

## output-506

The nightly batch audit uses a prompt in which the model calls the `read_file` tool several times, as it decides what to look at. It worked in synchronous tests, but in the batch the results come back incomplete. Which adjustment?

- Resubmit only the incomplete requests, identified by `custom_id`, until they finish
- Use `tool_choice: any` on the batch requests, to ensure the tool gets executed
- Send the files in the request itself, as batches do not run tools
- Increase each batch request's `max_tokens`, so that all of the tool calls fit

> A batch request has no one to run the tool and return the result: the content must go along. More tokens, resubmission or forcing the tool do not create that cycle.

## tooling-510

The job needs the GitHub MCP server to read the pull request, authenticated by a token. The same `.mcp.json` is used by devs on their own machines. How should the token be configured?

- The bot's token written in `.mcp.json`, since the repository is private and only the team has access
- A `~/.claude.json` created by the job on the runner, with the token written inside the file
- The token passed in the `-p` prompt text, for Claude Code to use when connecting
- `${GITHUB_TOKEN}` in `.mcp.json`, with the value from CI secrets and each dev's environment

> Variable expansion keeps one file and the secret out of git. A token in the file leaks with history; a user file on the runner creates a parallel config; the prompt exposes the secret to the model and logs.

## ctx-508

The suggested-tests stage sometimes times out on the API and, on a second attempt, works. Today any failure there brings down the whole job. What should be done?

- Treat the timeout as an empty list of tests and continue without any warning
- Remove the stage from the pipeline until the API becomes more stable
- Retry inside the stage and only propagate the failure if it persists
- Propagate every failure to the job, which decides whether to run the whole pipeline again

> Transient failures are handled locally; only what persists goes up, with context. Propagating everything kills the job needlessly; an empty list hides the failure; removing the stage loses the function.

## orch-514

The review loop always stops at the fifth iteration, by a fixed cap. On large pull requests the review comes out incomplete and nobody notices. Which stopping criterion?

- Stop at the first answer that comes without tool calls, even if it has text
- Stop by `stop_reason`, with a high cap only as a safeguard, warning when it is reached
- Raise the fixed cap to 20 iterations
- Stop when the answer contains the word "end", requested in the review prompt

> `stop_reason` signals the end; a cap may exist as a safety net, as long as it is visible. Just raising the cap keeps the silent cut; a word in the text is fragile. The last option comes close but ignores `stop_reason` and cases such as `max_tokens`.
