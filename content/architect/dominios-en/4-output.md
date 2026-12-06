# Briefing
- Concrete categorical criteria beat "be conservative".
- Few-shot examples fix format and teach ambiguous cases.
- A schema guarantees form, not coherence: validate in code.
- Retry with the specific error; useless if the data is not in the input.
- Batch for what can wait up to 24 h; synchronous for what blocks.

# Questions

## output-01

An automated PR reviewer has 40% false positives and devs began ignoring everything. The prompt says "be conservative and only flag high-confidence findings". What works best?

- Reinforce the instruction with "be VERY conservative" at the start and end of the prompt
- Switch to a larger model, which tends to have more judgment in its reviews
- Define categories to report (bugs, security) and to skip (style)
- Ask for a confidence score on each finding and show only those above 0.8

> Specific categorical criteria improve precision; vague instructions and self-confidence do not. A larger model without criteria repeats the problem.

## output-02

A reviewer flags too many "inaccurate" comments. The current instruction is "check whether comments are accurate". Which rewrite reduces false positives?

- "Check the comments and give each one an accuracy score from 1 to 10"
- "Flag a comment only if what it describes contradicts the code"
- "Check with extra care whether the code comments are accurate"
- "Flag inaccurate comments, but only when you are absolutely sure of it"

> A concrete, checkable criterion defines what counts as a problem. Emphasis, certainty and scores keep the rule vague.

## output-03

One reviewer category ("bad names") produces 70% of false positives and is eroding trust in the good categories. The team needs a few weeks to improve its prompt. What should it do now?

- Keep everything and ask devs to mark the false positives they find
- Temporarily disable that category while its prompt is being improved
- Keep the category and warn devs that it tends to produce false positives
- Disable the whole reviewer until every category becomes reliable

> Isolating the bad category protects trust in the rest. Warning does not remove noise; disabling everything loses what works; waiting for marks keeps the erosion.

## output-04

Detailed instructions do not make the format of review findings (location, issue, severity, fix) consistent. Each run uses a different structure. What should you do?

- Raise the token limit, so the full description has room to fit
- Include a few complete example findings in the desired format
- Repeat the format description in capitals at the start of the prompt
- Ask the model to choose the clearest format for each case

> Examples are the most effective way to fix format when instructions alone fail. Emphasis and freedom keep the variation; tokens are not the problem.

## output-05

A support agent keeps failing on ambiguous requests, such as "I want to cancel" when there is both an order and a subscription. Which few-shot examples help most?

- Examples with only the final answer, without the reasoning, to save tokens
- Ambiguous cases, showing the chosen action and why the alternatives were ruled out
- Simple, clear cases, so that the model learns the default behavior first
- Many examples of the same case, so that the model memorizes the exact answer

> Examples of the hard cases, with the why, let judgment generalize. Easy cases do not teach the hard one; repeating one case leads to copying.

## output-06

An extractor uses a tool with a JSON Schema. The JSON is always valid, but sometimes items do not add up to the total and values land in swapped fields. What does this show?

- The schema removes syntax errors, not semantic ones, which need validation
- The schema is not being applied, and the JSON only looks valid by chance
- The model needs a larger schema, with every one of the fields as required
- The tool should be replaced by a prompt that asks for the JSON in free text

> Guaranteed form does not guarantee coherence: sum and check in code. Required fields force invention; free text loses the form guarantee.

## output-07

A classification schema has a `category` field with five fixed values. New document types appear every month and are forced into wrong categories. How should the schema change?

- Add "other" with a detail field, and "unclear" for ambiguous cases
- Add to the enum every type that might appear over the next few years
- Replace the enum with free text, letting the model give any name it wants
- Keep the five values and ask in the prompt to pick the closest one

> "Other" with detail gives an honest exit and shows what to add later. A huge enum cannot foresee the new; free text loses standardization; "closest" keeps the error.

## output-08

An extraction failed validation because the date came as "Mar/24" instead of ISO. How should the retry be made?

- Resend the document, the previous extraction and the specific validation error
- Repeat the same call, since natural variation may fix the format
- Resend only the document, with the instruction "get the format right this time"
- Convert the date in code and not record that the extraction failed

> Feedback with the concrete error guides the correction. Repeating as is relies on luck; a generic order says nothing. Converting in code is valid, but hiding the failure prevents measurement.

## output-09

A contract lacks its effective date; it is in an amendment that was not sent. Validation fails and the system retries three times. What should you conclude?

- Retries cannot fix missing information: record it as absent or request the amendment
- Resend with the validation error and the contract excerpt where the date usually is
- Ask in the retry for the model to estimate the most likely date from context
- Make the field required, so the model is forced to fill it in next time

> Retry with the error fixes format and structure, not data absent from the input. Pointing at the excerpt does not help when the date is in the amendment; estimating or requiring it leads to invention.

## output-10

Which workloads fit the Message Batches API? (Choose 2)

- An agent that calls tools several times within one request
- A weekly audit report over all of the month's contracts
- Nightly test generation for the modules changed that day
- A mandatory check that blocks the merge until it finishes
- An answer to a customer waiting in the store's chat

> Batch suits workloads that tolerate waiting up to 24 hours. Blocking checks and chat need synchronous answers; a batch cannot run tools mid-request.

## output-11

A batch of 20 thousand documents came back with 300 errors for exceeding the context limit. The rest is fine. What should be done?

- Discard the 300 and mark those documents as impossible to process
- Resend only the 300, identified by `custom_id`, split into smaller parts
- Resend the whole batch with a larger-window model, to guarantee consistency
- Resend the 300 as they are, since batch errors tend to be temporary

> Resend only what failed, fixing the cause. The whole batch pays again for what worked; repeating unchanged fails again; discarding loses recoverable data.

## output-12

A 30-file PR is reviewed in a single call. Findings are shallow and sometimes contradictory across files. Which architecture?

- One pass per file, without the integration pass, since each file was checked
- One pass per file plus an integration pass for the flow across them
- A single pass with a larger-window model, so the whole PR fits with room to spare
- Three identical passes over the whole PR, keeping the findings that repeat

> Splitting avoids attention dilution and the integration pass catches cross-file issues. A larger window keeps the dilution; identical passes repeat the flaw; without integration the flow is lost.

## output-13

A review finds many items, but humans only have time for 20% of them. The team wants to prioritize without losing the severe ones. What should be added?

- A verification pass that scores each finding, calibrated on past reviews
- A rule that shows only the first 20% of findings, in the order they came up
- A request for the model to produce 80% fewer findings in the same review
- A sorting of the findings by the size of the file in which each one appears

> A separate pass, with confidence calibrated against already-reviewed findings, lets you route attention. That differs from asking the generator for its own confidence, which is uncalibrated. Cutting by order or size is arbitrary; asking for fewer findings discards at random.

## output-14

An agent generates a database migration and, in the same session, is told "review your code carefully". It approves everything. Turning on thinking at high effort did not change the result. What tends to work?

- Repeat the review request three times in the same session, with growing emphasis
- Ask the agent to list its own mistakes before stating that the code is correct
- A fresh instance, without the generation reasoning, reviewing only the code
- Raise the effort even further, until thinking finds the problems on its own

> The generator carries the same assumptions and tends to confirm them, however much it thinks. An instance without that context sees the code as it is. Insisting in the same session inherits the bias.

## output-15

Same model, same configuration. Which review setup tends to catch more subtle issues in a freshly generated module?

- The same session, told to review as if it were someone else
- The same session, with extended thinking on and high effort for the review
- A new session with the code and the spec, without the generation conversation
- A new session that receives the whole generation conversation, for context

> Independence comes from not inheriting the reasoning. Pretending to be someone else or thinking more in the same session does not erase the assumptions; handing the generation conversation to the new session brings the bias back.
