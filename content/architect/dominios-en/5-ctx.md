# Briefing
- Case facts (amounts, dates, IDs) stay outside the summary.
- Escalate when asked, when policy is silent or when there is no progress.
- A propagated error carries type, attempt and partial result.
- Notes in a file resist context degradation.
- Keep the claim-source link through every step.

# Questions

## ctx-01

A support agent summarizes history every 20 turns. After the summary, it began saying "previously agreed amount" instead of "US$ 1,240.00" and forgot the requested deadline. What should be done?

- Turn the summary off and always send the full history, even near the limit
- Keep case facts (amounts, dates, IDs) in a block outside the summary
- Summarize more often, so that each summary covers fewer turns of the conversation
- Ask for a longer summary, with at least double the word count of the current one

> Summaries tend to erase numbers and dates; critical facts need their own place. Summarizing more or longer keeps the risk; the full history hits the limit.

## ctx-02

An aggregator joins 12 subagent reports into one input. The synthesis often omits findings from the middle reports. Which adjustment helps?

- Merge the 12 reports into one continuous paragraph, with no distracting titles
- Open with a summary of findings and organize the rest in sections
- Sort the reports by size, leaving the smallest at the start of the input
- Ask the synthesis to read everything twice before writing the final text

> Models use the start and end best; an opening summary and clear sections reduce loss in the middle. Sorting by size does not address position; continuous text worsens it.

## ctx-03

A returns agent looks up orders and receives 40 fields per order but uses 5. In conversations with several orders, the context fills fast. What should come first?

- Limit the conversation to two orders and ask the customer to open another ticket
- Trim the lookup result to the relevant fields before it enters the context
- Switch to a model with a larger window, so that more orders fit per conversation
- Run `/compact` after every new order lookup made in the conversation

> Cutting what is unused at the source avoids accumulation. A larger window and compaction treat the symptom; limiting orders worsens service.

## ctx-04

A customer writes "I want to talk to a human" right at the start, about a simple exchange the agent could solve. What should the agent do?

- Ask for the reason before accepting the handover
- Hand over to a human immediately, as requested
- Solve the exchange first and offer the human afterwards
- Investigate the request to see whether it is really needed

> An explicit request for a human is honored at once, even for a simple case. Solving first or asking why makes service depend on something the customer did not ask for and usually worsens the experience.

## ctx-05

The pricing policy covers adjustments for the site's own promotions. A customer asks to match a competitor's price. Nothing in the policy mentions it. What should the agent do?

- Escalate to a human, since the policy does not cover the request
- Refuse, since the policy does not authorize price matching
- Accept, since the policy does not forbid price matching
- Apply the site's promotion rule as an approximation

> A policy gap is an escalation trigger. Refusing, accepting or approximating is the agent making up policy.

## ctx-06

A search for "Maria Souza" returns three customers. The agent picks the one with the most recent order and proceeds with the exchange. What is the right behavior?

- Ask for another identifier, such as e-mail or order number
- Pick the customer with the most orders, who tends to be the likeliest one
- Proceed with the most recent one, but record the choice for auditing
- Show the three full records and ask the customer to choose between them

> Multiple matches call for clarification, not heuristics. Showing full records exposes other people's data.

## ctx-07

The search subagent fails after a timeout and returns "search unavailable". The coordinator aborts the whole report. Which changes improve recovery? (Choose 2)

- The subagent retries transient failures locally before propagating
- The propagated error states what was tried, partial results and alternatives
- The subagent returns an empty list as success, so as not to break the flow
- The coordinator aborts the report on any failure, for the sake of safety
- The coordinator repeats the entire research from the start on each failure

> Local recovery and errors with context enable decisions. Hiding the failure and aborting everything are the two anti-patterns; restarting wastes.

## ctx-08

Two of a research task's six sources became unavailable, but the final report says nothing and reads as complete. How should the synthesis handle it?

- Indicate what is well supported and which areas lack sources
- Retry the two sources and, if they fail again, stop the whole report
- Swap the two sources for the closest ones found and continue without mentioning it
- Delay the report until all six sources are working normally once again

> Annotating coverage keeps the reader informed. Stopping everything over two sources is excessive; swapping silently hides the change; waiting may never end.

## ctx-09

An analysis subagent finds one corrupted PDF among 50. Today it raises an exception and the coordinator loses the 49 finished analyses. What should be done?

- Ignore the corrupted PDF and return the 49 analyses without mentioning it
- Keep the exception, so that someone fixes the PDF and reruns everything
- Retry the PDF up to three times and only then raise the exception
- Return the 49 analyses and a structured error about the corrupted PDF

> Partial results with an explicit error preserve work and inform the decision. Ignoring hides; the exception wastes; retrying does not fix a corrupted file and still ends in an exception.

## ctx-10

After two hours exploring a large system, the agent started citing "typical patterns" instead of the classes it found earlier. What helps preserve what was discovered?

- Raise the reasoning effort, so the agent thinks more before answering
- Record findings in a scratchpad file and consult it later
- Reread every file already explored before answering each new question
- Ask the agent to try harder to remember the specific classes it found

> A scratchpad file survives context degradation. Rereading everything refills the context; asking for effort does not recover what was lost.

## ctx-11

An exploration coordinator with five agents must survive a process crash and resume where it stopped. What should be designed?

- Resume the coordinator session with `--resume`, which brings back all five agents' state
- Each agent exports state to a fixed place, loaded by the coordinator on resume
- Keep all state in the coordinator's context, which is saved at the end of the run
- Have the coordinator save a prose summary of the exploration every hour

> Each agent's structured state in a known location allows resuming. In-memory context is lost in a crash; resuming the coordinator session does not bring back other agents' state; an hourly prose summary loses details and what came after.

## ctx-12

An invoice extractor has 97% overall accuracy and the team wants to remove human review. Which checks come first? (Choose 2)

- Confirm the overall accuracy stayed above 95%
- Ask the model for a higher confidence score
- Run the same test set over one more time
- Measure accuracy per document type and per field
- Calibrate confidence thresholds with a labeled set

> Averages hide weak segments, and confidence only helps when calibrated on labeled data. The average, a requested score and repetition do not show where it fails.

## ctx-13

After automating high-confidence extractions, how does the team discover new errors that appear in them?

- Review a stratified random sample of those extractions on an ongoing basis
- Revalidate the whole model each quarter on the original labeled set
- Review only the extractions the customer complains about after using the data
- Review the lowest-confidence extractions among the high-confidence ones

> Ongoing stratified sampling measures the error rate and reveals new patterns. The original set lacks the new documents; complaints arrive late; looking only at the edge ignores the rest.

## ctx-14

Human reviewers have capacity for 15% of extractions, and the goal is to catch as many extraction errors as possible. Which should go to them?

- Low-confidence ones and those from ambiguous or contradictory documents
- The highest-value ones, where an error costs more
- Those from new suppliers, still without extraction history
- A uniform 15% sample, without looking at confidence or document

> Prioritize where error is most likely. High value and new suppliers may call for their own rules but do not indicate extraction errors; a uniform sample measures, it does not prioritize.

## ctx-15

Two reliable sources give different rates for the same indicator: 12% and 17%. The synthesis picked 12% without saying anything. What should it do?

- Show both values with sources and dates, flagging the conflict
- Use the average of the two rates, which balances the sources
- Pick the most recent value and omit the older one entirely
- Pick the most conservative value, which reduces the risk

> A conflict between reliable sources is information: record it with its origin. The date may explain the difference, but discarding or combining hides it.

## ctx-16

In the summarization step, claims lose their link to sources, and the final report cannot cite anything. What should subagents be required to produce?

- A list of sources consulted at the end of each summary, separate from the claims
- Longer summaries, so that the sources fit into the text of each claim
- That the synthesis search again for each claim's source before writing
- Claim-source pairs (URL, document, excerpt) that the synthesis preserves

> A structured claim-source mapping survives the steps. A loose list does not say which source supports what; searching again duplicates work.

## ctx-17

A research agent gathers quarterly revenue for five companies, this week's news and technical findings. The synthesis writes everything as running paragraphs, and readers cannot compare the numbers. What should you ask for?

- Format by type: numbers in a table, news as prose, findings as a list
- Everything in a table, the easiest format to compare for any content
- Everything as a bulleted list, so that each fact sits on a single line
- Shorter paragraphs, with the numbers in bold to draw attention

> Each content type has the format that serves it. News in a table loses context; everything as a list breaks the narrative; bold does not solve comparison.

## ctx-18

In a report, half the conclusions have several agreeing sources; the other half rest on a single study or on sources that disagree. Today everything appears with the same weight. How should it be structured?

- Remove the single-source conclusions, so that the report looks more reliable
- Separate sections for what is established and what is contested, with sources
- A 0-to-10 confidence score on each conclusion, given by the synthesis itself
- Present only the consensus and move the diverging sources to an appendix

> Separating established from contested, while keeping how each source characterizes the finding, lets readers weigh each item. Removing loses information; an unprincipled score looks precise and is not; the appendix hides the disagreement.
